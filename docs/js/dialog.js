// Boîtes de dialogue au thème de l'appli (remplacent confirm() / alert() natifs de Windows).
// WF.dialog.confirm(message, { title, ok, cancel, danger }) → Promise<boolean>
// WF.dialog.alert(message, { title, ok, error }) → Promise<void>
// Entrée = valider, Échap ou clic hors de la boîte = annuler.
(function () {
  window.WF = window.WF || {};
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function open({ title, message, ok, cancel, danger, error }) {
    return new Promise((resolve) => {
      const back = document.createElement('div');
      back.className = 'dlg-back';
      back.innerHTML = `<div class="dlg ${danger ? 'danger' : ''} ${error ? 'error' : ''}" role="dialog" aria-modal="true">
        <div class="dlg-title">${esc(title || 'Warframe Tracker')}</div>
        <p class="dlg-msg">${esc(message)}</p>
        <div class="dlg-btns">
          ${cancel ? `<button class="btn ghost" data-dlg="0">${esc(cancel)}</button>` : ''}
          <button class="btn ${danger ? 'danger' : ''}" data-dlg="1">${esc(ok || 'OK')}</button>
        </div></div>`;
      const prev = document.activeElement;
      const close = (v) => {
        document.removeEventListener('keydown', onKey, true);
        back.remove();
        prev?.focus?.();
        resolve(v);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); }
        else if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(true); }
      };
      back.addEventListener('mousedown', (e) => { if (e.target === back) close(false); });
      back.addEventListener('click', (e) => { const b = e.target.closest('[data-dlg]'); if (b) close(b.dataset.dlg === '1'); });
      document.addEventListener('keydown', onKey, true);
      document.body.appendChild(back);
      back.querySelector('[data-dlg="1"]').focus();
    });
  }

  WF.dialog = {
    confirm: (message, o = {}) => open({ message, title: o.title, ok: o.ok || 'Confirmer', cancel: o.cancel || 'Annuler', danger: o.danger }),
    alert: (message, o = {}) => open({ message, title: o.title, ok: o.ok || 'OK', error: o.error }).then(() => {}),
  };
})();
