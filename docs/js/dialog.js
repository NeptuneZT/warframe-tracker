// Boîtes de dialogue au thème de l'appli (remplacent confirm() / alert() natifs de Windows).
// WF.dialog.confirm(message, { title, ok, cancel, danger }) → Promise<boolean>
// WF.dialog.alert(message, { title, ok, error }) → Promise<void>
// WF.dialog.edit(message, { title, ok, text, hint }) → Promise<string|null> : aperçu, bouton « Modifier » = zone de texte (text)
//   pré-remplie ; renvoie le texte (modifié ou non), null si annulé.
// Entrée = valider (Ctrl+Entrée dans la zone de texte), Échap ou clic hors de la boîte = annuler.
(function () {
  window.WF = window.WF || {};
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function open({ title, message, ok, cancel, danger, error, edit, hint }) {
    return new Promise((resolve) => {
      const back = document.createElement('div');
      back.className = 'dlg-back';
      back.innerHTML = `<div class="dlg ${danger ? 'danger' : ''} ${error ? 'error' : ''}" role="dialog" aria-modal="true">
        <div class="dlg-title">${esc(title || 'Warframe Tracker')}</div>
        <p class="dlg-msg">${esc(message)}</p>
        <div class="dlg-btns">
          ${edit != null ? '<button class="btn ghost dlg-edit" data-dlg="e" title="Modifier le texte avant de valider">Modifier</button>' : ''}
          ${cancel ? `<button class="btn ghost" data-dlg="0">${esc(cancel)}</button>` : ''}
          <button class="btn ${danger ? 'danger' : ''}" data-dlg="1">${esc(ok || 'OK')}</button>
        </div></div>`;
      const prev = document.activeElement;
      let ta = null;
      const close = (v) => {
        if (edit != null) v = v ? (ta ? ta.value : edit) : null;
        document.removeEventListener('keydown', onKey, true);
        back.remove();
        prev?.focus?.();
        resolve(v);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close(false);
        } else if (e.key === 'Enter' && (!ta || e.ctrlKey)) {
          e.preventDefault();
          e.stopPropagation();
          close(true);
        }
      };
      back.addEventListener('mousedown', (e) => {
        if (e.target === back) close(false);
      });
      back.addEventListener('click', (e) => {
        const b = e.target.closest('[data-dlg]');
        if (!b) return;
        if (b.dataset.dlg !== 'e') return close(b.dataset.dlg === '1');
        const box = back.querySelector('.dlg');
        box.classList.add('editing');
        ta = document.createElement('textarea');
        ta.className = 'dlg-ta';
        ta.value = edit;
        ta.spellcheck = false;
        const msg = box.querySelector('.dlg-msg');
        msg.replaceWith(ta);
        if (hint) {
          const p = document.createElement('p');
          p.className = 'dlg-hint';
          p.textContent = hint;
          ta.after(p);
        }
        b.remove();
        ta.focus();
        ta.setSelectionRange(0, 0);
        ta.scrollTop = 0;
      });
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(back);
      back.querySelector('[data-dlg="1"]').focus();
    });
  }

  WF.dialog = {
    confirm: (message, o = {}) =>
      open({ message, title: o.title, ok: o.ok || 'Confirmer', cancel: o.cancel || 'Annuler', danger: o.danger }),
    edit: (message, o = {}) =>
      open({ message, title: o.title, ok: o.ok || 'Valider', cancel: o.cancel || 'Annuler', edit: String(o.text ?? ''), hint: o.hint }),
    alert: (message, o = {}) => open({ message, title: o.title, ok: o.ok || 'OK', error: o.error }).then(() => {}),
  };
})();
