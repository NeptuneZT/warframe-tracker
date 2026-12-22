// Historique des versions : clic sur le numéro de version à côté du titre (appli et page web). Données : changelog-data.js.
(function () {
  const ver = document.querySelector('.app-ver');
  const list = WF.CHANGELOG || [];
  if (!ver || !list.length) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const norm = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  ver.setAttribute('role', 'button');
  ver.tabIndex = 0;
  ver.title = "Voir les nouveautés et l'historique des versions";
  const cur = ver.textContent.trim().replace(/^v/, '');
  // « Configurateur : bouton… » → étiquette + texte ; `code` sans les accents graves
  const line = (l) => {
    const m = /^([A-ZÀ-Ý][^:«(]{1,22}?) : (.+)$/.exec(l),
      t = (s) => esc(s.replace(/`/g, ''));
    return `<li>${m ? `<b>${t(m[1])}</b> ${t(m[2].charAt(0).toUpperCase() + m[2].slice(1))}` : t(l)}</li>`;
  };
  const html = (q) =>
    list
      .filter((x) => !q || norm(x.v + ' ' + x.d + ' ' + x.l.join(' ')).includes(q))
      .map(
        (x) =>
          `<section><h4>${esc(x.v)}${x.v === cur ? '<em>version actuelle</em>' : ''}<small>${esc(x.d)}</small></h4><ul>${x.l
            .filter((l) => !q || norm(x.v + ' ' + x.d).includes(q) || norm(l).includes(q))
            .map(line)
            .join('')}</ul></section>`,
      )
      .join('') || '<p class="muted">Aucune version ne correspond.</p>';

  function open() {
    if (document.querySelector('.cl-dlg')) return;
    const back = document.createElement('div');
    back.className = 'dlg-back';
    back.innerHTML = `<div class="dlg cl-dlg" role="dialog" aria-modal="true" aria-label="Historique des versions"><div class="cl-head"><div class="dlg-title">Historique des versions</div>
      <input class="bd-search" type="search" placeholder="Rechercher (ex : Riven, Forma, 2.60)"></div><div class="cl-list">${html('')}</div>
      <div class="dlg-btns"><button class="btn">Fermer</button></div></div>`;
    const box = back.querySelector('.cl-list'),
      inp = back.querySelector('input');
    const close = () => {
      document.removeEventListener('keydown', key, true);
      back.remove();
      ver.focus({ preventScroll: true });
      ver.blur();
    };
    const key = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    };
    document.addEventListener('keydown', key, true);
    back.addEventListener('mousedown', (e) => {
      if (e.target === back) close();
    });
    back.querySelector('.btn').addEventListener('click', close);
    inp.addEventListener('input', () => {
      box.innerHTML = html(norm(inp.value.trim()));
      box.scrollTop = 0;
    });
    document.body.appendChild(back);
    inp.focus();
  }
  ver.addEventListener('click', open);
  ver.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open();
    }
  });
})();
