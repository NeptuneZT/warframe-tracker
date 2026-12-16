// Persistance locale (localStorage) + calcul des périodes de reset.
// Les resets Warframe se font à 00:00 UTC (quotidien) et le lundi 00:00 UTC (hebdo).
window.WF = window.WF || {};

WF.storage = (function () {
  const KEY = 'wftracker:v1';

  const defaults = () => ({
    profile: { name: '', mr: '', plat: '', clan: '', notes: '' },
    goals: [],               // { id, text, done }
    shards: {},              // { crimson: 2, ... }
    custom: [],              // tâches perso { id, cat, name, info, max }
    hidden: [],              // ids de tâches masquées
    periods: {               // progression par période
      weekly: { id: null, progress: {} },
      daily: { id: null, progress: {} },
    },
    keyed: {},               // progression liée à un id du jeu (sortie, défis Nightwave...) { key: { value, expiry } }
    missionLog: [],          // historique des missions lues dans EE.log (persistant)
    builds: {},              // configurateur : { idÉquipement: { mods, pol, arc, sh, potato } }
    builderFavs: {},         // configurateur : équipements favoris { idÉquipement: true }
    reputation: {            // onglet Réputation (saisie manuelle)
      day: null,             // jour UTC du compteur "gagné aujourd'hui"
      ranks: {},             // { CetusSyndicate: 3, ... }
      standing: {},          // réputation actuelle dans le rang { CetusSyndicate: 52000 }
      today: {},             // gagné aujourd'hui par plafond { NORMAL: 12000, CETUS: 3000 }
    },
  });

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      return complete(JSON.parse(raw));
    } catch (e) {
      console.warn('Lecture du stockage impossible', e);
      return defaults();
    }
  }

  // Sauvegarde lue → état complet : parties absentes ou d'un mauvais type = valeurs par défaut
  function complete(p) {
    const d = defaults(), isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
    const out = { ...d, ...p };
    for (const [k, v] of Object.entries(d)) if (Array.isArray(v) ? !Array.isArray(out[k]) : !isObj(out[k])) out[k] = v;
    for (const k of ['profile', 'periods', 'reputation']) out[k] = { ...d[k], ...out[k] };
    for (const c of ['weekly', 'daily']) if (!isObj(out.periods[c]) || !isObj(out.periods[c].progress)) out.periods[c] = d.periods[c];
    for (const k of ['ranks', 'standing', 'today']) if (!isObj(out.reputation[k])) out.reputation[k] = {};
    return out;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { console.warn('Sauvegarde impossible', e); }
  }

  function dailyStart(now = new Date()) {
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  function weeklyStart(now = new Date()) {
    const d = dailyStart(now);
    const sinceMonday = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - sinceMonday);
    return d;
  }
  function nextReset(cat, now = new Date()) {
    const start = cat === 'weekly' ? weeklyStart(now) : dailyStart(now);
    const next = new Date(start);
    next.setUTCDate(next.getUTCDate() + (cat === 'weekly' ? 7 : 1));
    return next;
  }

  // Réinitialise la progression si on a changé de période, purge les clés expirées. Retourne vrai si l'état a changé.
  function rollover() {
    let changed = false;
    for (const cat of ['weekly', 'daily']) {
      const id = (cat === 'weekly' ? weeklyStart() : dailyStart()).toISOString().slice(0, 10);
      if (state.periods[cat].id !== id) {
        state.periods[cat] = { id, progress: {} };
        changed = true;
      }
    }
    const now = Date.now();
    for (const [k, v] of Object.entries(state.keyed)) {
      if (v.expiry && new Date(v.expiry).getTime() < now) { delete state.keyed[k]; changed = true; }
    }
    if (changed) save();
    return changed;
  }

  return {
    get state() { return state; },
    save,
    rollover,
    nextReset,
    dayId: () => dailyStart().toISOString().slice(0, 10),
    getProgress(cat, id) { return state.periods[cat].progress[id] || 0; },
    setProgress(cat, id, v) { state.periods[cat].progress[id] = v; save(); },
    getKeyed(key) { return state.keyed[key]?.value || 0; },
    setKeyed(key, value, expiry) { state.keyed[key] = { value, expiry }; save(); },
    exportJSON() { return JSON.stringify(state, null, 2); },
    // Sauvegarde complète de l'appli (et non un export de builds de la page web)
    isFull: (p) => !!p && typeof p === 'object' && !!p.periods && !!p.profile,
    replaceAll(p) { state = complete(p); save(); },
    reload() { state = load(); },   // page web : modifié dans un autre onglet
  };
})();
