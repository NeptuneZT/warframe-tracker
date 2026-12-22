// Version web du configurateur, publiée sur GitHub Pages et claude.ai (générée par tools/build-web.js, ne pas modifier dans web/).
// 1. Images : regroupées en planches WebP (js/atlas.js), découpées ici une fois, puis WF.imgUrl(chemin) → adresse blob.
// 2. Le configurateur (js/builder.js) est chargé quand les images sont prêtes.
// 3. Sauvegarde : copie dans le navigateur (localStorage, comme l'appli) + compte claude.ai du visiteur (capacité db,
//    dossier privé data/users/<id>, un document par équipement) quand il a le droit d'y écrire ; sinon navigateur seul.
// 4. Exporter / Importer : fichier JSON (aussi celui de l'onglet Compte de l'appli de bureau).
(function () {
  window.WF = window.WF || {};
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  WF.activities = WF.activities || { esc };
  const $ = (s) => document.querySelector(s);
  const S = WF.storage;
  const PARTS = ['builds', 'buildSlots', 'rivens', 'builderFavs', 'presets'];

  // ---------- Images ----------
  const A = WF.ATLAS || { sheets: [], tiles: {} };
  const urls = new Map();
  const keyOf = (p) => {
    const i = p.lastIndexOf('/');
    let f = p.slice(i + 1).replace(/\.\w+$/, '');
    try { f = decodeURIComponent(f); } catch (e) { /* nom déjà décodé */ }
    return p.slice(0, i) + '/' + f;
  };
  // Découpe à la demande : une image pas encore prête est d'abord un GIF transparent qui porte sa clé (#…),
  // remplacé dès que la case de sa planche est découpée (MutationObserver : aussi dans les bulles et fenêtres).
  // Ensuite, le reste des planches se découpe en arrière-plan. Mods (sans transparence) en JPEG, le reste en WebP.
  const PH = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const encK = (k) => encodeURIComponent(k).replace(/[()'!*]/g, (c) => '%' + c.charCodeAt(0).toString(16));
  const pending = new Set();
  WF.imgUrl = (p) => {
    const k = keyOf(p);
    const u = urls.get(k);
    if (u) return u;
    if (!A.tiles[k]) return '';
    return PH + '#' + encK(k);
  };
  const bmps = new Map();
  const left = A.sheets.map(() => 0);
  for (const [, [s]] of Object.entries(A.tiles)) left[s]++;
  const sheetBmp = (s) => {
    if (!bmps.has(s)) bmps.set(s, fetch(A.sheets[s].f).then((r) => r.blob()).then((b) => createImageBitmap(b)));
    return bmps.get(s);
  };
  async function cut(k) {
    const [s, i] = A.tiles[k];
    const sh = A.sheets[s];
    const bmp = await sheetBmp(s);
    if (urls.has(k)) return;
    const type = /\/mods-/.test(sh.f) ? 'image/jpeg' : 'image/webp';
    let blob;
    if (typeof OffscreenCanvas === 'function') {
      const cv = new OffscreenCanvas(sh.t, sh.t);
      cv.getContext('2d').drawImage(bmp, (i % sh.c) * sh.t, Math.floor(i / sh.c) * sh.t, sh.t, sh.t, 0, 0, sh.t, sh.t);
      blob = await cv.convertToBlob({ type, quality: 0.9 });
    } else {
      const cv = Object.assign(document.createElement('canvas'), { width: sh.t, height: sh.t });
      cv.getContext('2d').drawImage(bmp, (i % sh.c) * sh.t, Math.floor(i / sh.c) * sh.t, sh.t, sh.t, 0, 0, sh.t, sh.t);
      blob = await new Promise((r) => cv.toBlob(r, type, 0.9));
    }
    if (urls.has(k)) return;
    urls.set(k, URL.createObjectURL(blob));
    if (--left[s] === 0) { bmp.close?.(); bmps.delete(s); }   // planche finie : mémoire libérée
  }
  let pumping = false;
  function need(k) { if (!urls.has(k)) { pending.add(k); if (!pumping) { pumping = true; queueMicrotask(pump); } } }
  async function pump() {
    while (pending.size) {
      const batch = [...pending].slice(0, 48);
      batch.forEach((k) => pending.delete(k));
      await Promise.all(batch.map((k) => cut(k).catch(() => {})));
      patchSoon();
    }
    pumping = false;
    idleFill();
  }
  // Remplacement des GIF d'attente dans la page ; une image n'est demandée que quand elle approche de l'écran
  const phKey = (im) => decodeURIComponent(im.getAttribute('src').split('#')[1] || '');
  const io = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) { io.unobserve(e.target); if (e.target.getAttribute('src').startsWith(PH)) need(phKey(e.target)); }
  }, { rootMargin: '300px' });
  const watched = new WeakSet();
  let patchQ = false;
  function patchSoon() { if (!patchQ) { patchQ = true; requestAnimationFrame(patch); } }
  function patch() {
    patchQ = false;
    for (const im of document.querySelectorAll('img[src^="data:image/gif;base64,R0lGOD"]')) {
      const k = phKey(im);
      const u = urls.get(k);
      if (u) { im.src = u; io.unobserve(im); } else if (k && !watched.has(im)) { watched.add(im); io.observe(im); }
    }
    for (const el of document.querySelectorAll('[style*="R0lGOD"]')) {
      el.setAttribute('style', el.getAttribute('style').replace(/data:image\/gif;base64,[A-Za-z0-9+/=]+#([^);\s]+)/g, (m, e) => {
        const k = decodeURIComponent(e);
        const u = urls.get(k);
        if (!u) need(k);
        return u || m;
      }));
    }
  }
  new MutationObserver(patchSoon).observe(document.body, { childList: true, subtree: true });
  WF.imgStats = () => ({ ready: urls.size, total: Object.keys(A.tiles).length, pending: pending.size, pumping });
  // Arrière-plan : le reste, par petits lots, quand la page est au repos
  let filling = false;
  function idleFill() {
    if (filling) return;
    const rest = Object.keys(A.tiles).filter((k) => !urls.has(k));
    if (!rest.length) return;
    filling = true;
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 200));
    idle(async () => {
      await Promise.all(rest.slice(0, 32).map((k) => cut(k).catch(() => {})));
      filling = false;
      patchSoon();
      if (!pumping) idleFill();
    });
  }

  // ---------- État de la sauvegarde ----------
  const syncEl = $('#web-sync');
  function status(t, cls = '') { syncEl.textContent = t; syncEl.className = `web-sync small ${cls}`; }
  const LOCAL_ONLY = 'Builds enregistrés dans ce navigateur uniquement : pense à Exporter de temps en temps.';

  // ---------- Compte claude.ai (db) ----------
  // Identifiant de document : lettres, chiffres, _ et - gardés ; le reste en +hh (octets UTF-8)
  const enc = (s) => Array.from(new TextEncoder().encode(String(s)), (b) => (/[A-Za-z0-9_-]/.test(String.fromCharCode(b)) && b < 128
    ? String.fromCharCode(b) : '+' + b.toString(16).padStart(2, '0'))).join('');
  const dec = (s) => new TextDecoder().decode(new Uint8Array(s.replace(/\+([0-9a-f]{2})|./g, (m, h) => String.fromCharCode(h ? parseInt(h, 16) : m.charCodeAt(0)))
    .split('').map((c) => c.charCodeAt(0))));
  // État du configurateur → documents { id: corps }
  function docsOf(st) {
    const out = {};
    const keys = new Set([...Object.keys(st.builds || {}), ...Object.keys(st.buildSlots || {})]);
    for (const u of keys) {
      const b = st.builds?.[u] ?? null, sl = st.buildSlots?.[u] ?? null;
      if (b || sl) out['b' + enc(u)] = { build: b, slots: sl };
    }
    for (const [f, list] of Object.entries(st.rivens || {})) if (list?.length) out['r' + enc(f)] = { list };
    if (Object.keys(st.builderFavs || {}).length) out.favs = { favs: st.builderFavs };
    for (const [id, p] of Object.entries(st.presets || {})) out['p' + enc(id)] = { preset: p };
    return out;
  }
  // Documents → parties de l'état (fusion : ce qui est dans le compte l'emporte, le reste du navigateur est gardé)
  function applyDocs(docs) {
    const st = S.state;
    for (const p of PARTS) st[p] = st[p] || {};
    for (const [id, d] of Object.entries(docs)) {
      if (id === 'favs') st.builderFavs = { ...st.builderFavs, ...(d.favs || {}) };
      else if (id[0] === 'b') {
        const u = dec(id.slice(1));
        if (d.build) st.builds[u] = d.build; else delete st.builds[u];
        if (d.slots) st.buildSlots[u] = d.slots; else delete st.buildSlots[u];
      } else if (id[0] === 'r') st.rivens[dec(id.slice(1))] = d.list || [];
      else if (id[0] === 'p' && d.preset) st.presets[dec(id.slice(1))] = d.preset;
    }
    st.fixes = { ...(st.fixes || {}), rivFam: true };
  }

  let col = null, writable = false, last = new Map(), timer = 0, busy = false, again = false;
  const json = (o) => JSON.stringify(o);
  function schedule() { if (!col || !writable) return; clearTimeout(timer); timer = setTimeout(flush, 1200); }
  async function flush() {
    if (!col || !writable) return;
    if (busy) { again = true; return; }
    busy = true;
    try {
      const now = docsOf(S.state);
      const todo = [];
      for (const [id, body] of Object.entries(now)) if (last.get(id) !== json(body)) todo.push([id, body]);
      for (const id of last.keys()) if (!(id in now)) todo.push([id, null]);
      if (todo.length) status('Enregistrement…');
      for (const [id, body] of todo) {
        const ref = col.doc(id);
        if (body) { await ref.set(body); last.set(id, json(body)); } else { await ref.delete(); last.delete(id); }
      }
      if (todo.length) status('Builds enregistrés dans ton compte claude.ai.', 'ok');
    } catch (e) {
      if (e?.code === 'quota_exceeded') status('Espace de sauvegarde plein : supprime des builds ou exporte-les.', 'warn');
      else { writable = false; status(LOCAL_ONLY, 'warn'); }
    } finally {
      busy = false;
      if (again) { again = false; schedule(); }
    }
  }
  // Toute sauvegarde de l'appli (S.save) déclenche l'envoi des documents changés
  const save0 = S.save;
  S.save = () => { save0(); schedule(); };

  // Page ouverte dans plusieurs onglets : builds enregistrés dans un autre onglet repris tout de suite ici, sinon le prochain
  // enregistrement de celui-ci les effacerait (pageshow : page remise en avant par le bouton Précédent du navigateur)
  const fromOther = () => { S.reload(); WF.builderRefresh?.(); };
  window.addEventListener('storage', (e) => { if (e.key === 'wftracker:v1' || e.key === null) fromOther(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) fromOther(); });
  // Sécurité en plus : retour sur cet onglet (mis en veille par le navigateur…) = relecture si l'enregistrement a changé
  const recheck = () => { const raw = localStorage.getItem('wftracker:v1'); if (raw && raw !== JSON.stringify(S.state)) fromOther(); };
  document.addEventListener('visibilitychange', recheck);
  window.addEventListener('focus', recheck);

  async function startSync() {
    status('Connexion au compte…');
    const db = window.claude?.use ? await window.claude.use('db') : null;
    const user = db ? await window.claude.use('user') : null;
    const uid = user ? await user.id() : null;
    if (!db || !uid) return status(LOCAL_ONLY, 'warn');
    if (user.can) { try { if ((await user.can('data.write')) === false) return status(LOCAL_ONLY, 'warn'); } catch (e) { /* inconnu : on essaie */ } }
    col = db.collection('data/users/' + uid);
    const slow = setTimeout(() => status('Compte injoignable pour l\'instant : builds gardés dans ce navigateur.', 'warn'), 10000);
    const stop = col.onSnapshot((snap) => {
      if (snap.metadata.fromCache) return;          // attendre une réponse définitive avant d'écrire quoi que ce soit
      clearTimeout(slow);
      stop();
      const docs = {};
      for (const d of snap.docs) docs[d.id] = d.data();
      last = new Map(Object.entries(docs).map(([id, b]) => [id, json(b)]));
      if (snap.size) { applyDocs(docs); save0(); WF.builderRefresh?.(); }
      writable = true;
      status('Builds enregistrés dans ton compte claude.ai.', 'ok');
      schedule();                                   // envoie ce qui n'existait que dans ce navigateur
    }, () => { clearTimeout(slow); status(LOCAL_ONLY, 'warn'); });
  }

  // ---------- Exporter / Importer ----------
  function exportData() {
    const st = S.state;
    const o = { app: 'wf-configurateur', v: 1, date: new Date().toLocaleString('fr-FR') };
    for (const p of PARTS) o[p] = st[p] || {};
    return JSON.stringify(o, null, 1);
  }
  function copyBox(text) {
    const back = document.createElement('div');
    back.className = 'dlg-back';
    back.innerHTML = `<div class="dlg" role="dialog" aria-modal="true"><div class="dlg-title">Exporter les builds</div>
      <p class="dlg-msg">Le téléchargement n'est pas proposé ici : copie ce texte et colle-le dans un fichier .json.</p>
      <textarea class="web-copy" readonly></textarea>
      <div class="dlg-btns"><button class="btn ghost" data-x="0">Fermer</button><button class="btn" data-x="1">Copier</button></div></div>`;
    back.querySelector('textarea').value = text;
    back.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-x]');
      if (!b && e.target !== back) return;
      if (b?.dataset.x === '1') {
        try { await navigator.clipboard.writeText(text); b.textContent = 'Copié'; return; }
        catch (err) { back.querySelector('textarea').select(); b.textContent = 'Ctrl+C pour copier'; return; }
      }
      back.remove();
    });
    document.body.appendChild(back);
  }
  $('#web-export').addEventListener('click', async () => {
    const text = exportData();
    // Site ordinaire (GitHub Pages) : vrai téléchargement. Sur claude.ai, la page ne peut pas en lancer : capacité downloads.
    if (!window.claude?.use) {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: 'builds-warframe.json' });
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      return;
    }
    const dl = await window.claude.use('downloads');
    if (dl) {
      try { await dl.save({ filename: 'builds-warframe.json', data: text }); return; } catch (e) { /* refusé : texte à copier */ }
    }
    copyBox(text);
  });
  $('#web-import').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const bad = (m) => WF.dialog.alert(m, { title: 'Importer', error: true });
    let o;
    try { o = JSON.parse(await f.text()); } catch (err) { return bad('Ce fichier n\'est pas un fichier JSON lisible.'); }
    if (!WF.importBuilds?.has(o)) return bad('Aucun build, Riven ou preset trouvé dans ce fichier.');
    return WF.importBuilds.ask(o);   // ajout sans rien remplacer (js/import.js)
  });

  // ---------- Onglets Configurations / Preset ----------
  const tabs = [...document.querySelectorAll('.tab')];
  for (const b of tabs) b.addEventListener('click', () => {
    for (const x of tabs) { x.classList.toggle('active', x === b); $('#tab-' + x.dataset.tab).classList.toggle('active', x === b); }
  });

  // ---------- Démarrage ----------
  const load = $('#web-load'), txt = $('#web-load-text');
  const sc = document.createElement('script');
  sc.src = 'js/builder.js';
  sc.onload = () => {
    load.hidden = true;
    const add = (src, next) => { const x = document.createElement('script'); x.src = src; x.onload = x.onerror = next; document.body.appendChild(x); };
    add('js/presets.js', () => add('js/import.js', startSync));   // onglet Preset, import de fichiers
  };
  sc.onerror = () => { txt.textContent = 'Le configurateur n\'a pas pu être chargé.'; };
  document.body.appendChild(sc);

  // ---------- Compteur de visites (demande de l'utilisateur, 22/12/2026) ----------
  // GoatCounter, sans cookie : https://neptunezt.goatcounter.com. Seulement sur la page GitHub (ni claude.ai, ni essais en local, ni tests Electron).
  // Version figée avec son empreinte (goatcounter.com/help/countjs-versions) : un script modifié ne serait pas chargé. Bloqué ou en panne : sans effet.
  // Ne plus compter ses propres visites : ouvrir une fois la page avec #toggle-goatcounter à la fin de l'adresse.
  if (location.hostname === 'neptunezt.github.io' && !/Electron/.test(navigator.userAgent)) {
    window.goatcounter = { path: location.pathname };   // sans les paramètres de l'adresse
    const gc = document.createElement('script');
    gc.async = true;
    gc.crossOrigin = 'anonymous';
    gc.integrity = 'sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ';
    gc.dataset.goatcounter = 'https://neptunezt.goatcounter.com/count';
    gc.src = 'https://gc.zgo.at/count.v5.js';
    document.body.appendChild(gc);
  }
})();
