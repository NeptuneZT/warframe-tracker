// Bulles d'information de l'application (remplacent les info-bulles natives de Windows).
// - Tout élément avec un attribut title : son texte s'affiche dans la bulle (l'attribut est retiré pour bloquer la bulle native).
// - data-tip-html : contenu HTML déjà échappé par l'appelant (ex : détail d'un pouvoir dans le configurateur).
(function () {
  const tip = document.createElement('div');
  tip.className = 'tip';
  tip.hidden = true;
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(tip));
  let owner = null;
  let timer = null;

  function place(el) {
    const r = el.getBoundingClientRect();
    const w = tip.offsetWidth,
      h = tip.offsetHeight;
    const vw = window.innerWidth,
      vh = window.innerHeight;
    // Sous l'élément si la place le permet, sinon au-dessus ; jamais hors de la fenêtre
    let top = r.bottom + 10;
    if (top + h > vh - 8) top = Math.max(8, r.top - h - 10);
    let left = r.left + r.width / 2 - w / 2;
    left = Math.max(8, Math.min(vw - w - 8, left));
    tip.style.left = left + 'px';
    tip.style.top = top + 'px';
  }

  function show(el) {
    const html = el.dataset.tipHtml;
    const text = el.dataset.tip;
    if (!html && !text) return;
    tip.classList.toggle('rich', !!html);
    if (html) tip.innerHTML = html;
    else tip.textContent = text;
    tip.hidden = false;
    place(el);
  }

  function hide() {
    clearTimeout(timer);
    owner = null;
    tip.hidden = true;
  }

  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest?.('[title], [data-tip], [data-tip-html]');
    if (el === owner) return;
    hide();
    if (!el) return;
    // Le texte passe de title à data-tip (sinon Windows affiche aussi sa propre bulle)
    if (el.hasAttribute('title')) {
      const t = el.getAttribute('title');
      el.removeAttribute('title');
      if (t) el.dataset.tip = t;
    }
    owner = el;
    timer = setTimeout(() => {
      if (owner === el && el.isConnected) show(el);
    }, 180);
  });
  document.addEventListener('mouseout', (e) => {
    if (owner && !owner.contains(e.relatedTarget)) hide();
  });
  for (const ev of ['mousedown', 'wheel', 'keydown']) document.addEventListener(ev, hide, true);
  window.addEventListener('blur', hide);
})();
