// Catégories d'équipement : LE fichier à modifier pour ajouter un type d'équipement (compagnon, amplificateur, Kitgun, Zaw…).
// Lu par le configurateur (src/configurateur/), les presets, le glossaire et les outils de génération (tools/build-*.js).
// Marche à suivre complète : tools/AJOUTER-UNE-CATEGORIE.md
//
// Vocabulaire
//   it : un équipement de builder-data.js { u: identifiant, n: nom anglais, f: nom français, cat: catégorie, wt: type d'arme, mc: classe de mêlée… }
//   m  : un mod { n, f, t: type de mod (clé de MOD_TYPES), c: équipement visé (texte anglais du jeu), x: 1 si compatible Exilus }
(function () {
  // ---------- Types de mods et d'arcanes importés ----------
  // Nom du type dans la source (@wfcd/items) → code court utilisé partout ensuite
  const MOD_TYPES = {
    'Warframe Mod': 'wf',
    'Primary Mod': 'pri',
    'Shotgun Mod': 'sg',
    'Secondary Mod': 'sec',
    'Melee Mod': 'mel',
    'Stance Mod': 'st',
    'Archwing Mod': 'aw',
    'Arch-Gun Mod': 'ag',
    'Arch-Melee Mod': 'am',
  };
  const ARCANE_TYPES = {
    'Warframe Arcane': 'wf',
    Arcane: 'wf',
    'Primary Arcane': 'pri',
    'Bow Arcane': 'bow',
    'Shotgun Arcane': 'sg',
    'Secondary Arcane': 'sec',
    'Melee Arcane': 'mel',
  };

  // ---------- Emplacements spéciaux (en plus des emplacements normaux) ----------
  // field : champ de l'équipement qui donne la polarité d'origine ; accepts : mods acceptés (règles de la catégorie en plus si base = true)
  const SLOT_KINDS = {
    aura: { label: 'Aura', field: 'aura', accepts: (it, m) => m.t === 'wf' && m.c.trim() === 'AURA' },
    stance: { label: 'Posture', field: 'st', accepts: (it, m) => m.t === 'st' && (!it.mc || m.c.trim() === it.mc || nameMatch(it, m.c)) },
    exilus: { label: 'Exilus', field: 'exi', base: true, accepts: (it, m) => !!m.x },
  };

  // Mod réservé à un équipement précis (augment, mod d'arme) : comparaison avec le nom anglais
  function nameMatch(it, c) {
    c = String(c || '').trim();
    if (!c) return false;
    const n = it.n;
    return n === c || n.startsWith(c + ' ') || n.endsWith(' ' + c) || n.includes(' ' + c + ' ');
  }

  // ---------- Catégories (dans l'ordre des boutons) ----------
  // label     : nom affiché
  // kind      : 'frame' (santé, boucliers, puissance…), 'gun' (arme à feu) ou 'melee' → choisit le calcul et le panneau de statistiques
  // special   : emplacements spéciaux, dans l'ordre (clés de SLOT_KINDS) ; normal : nombre d'emplacements normaux (8 si absent)
  // modFamily : famille de mods dans les codes de partage ; mods : types de mods de cette famille. Ne jamais renommer une famille publiée.
  // accepts   : ce mod va-t-il sur cet équipement ? (it, m, c = m.c nettoyé, helminth, b = build)
  // arcanes   : un élément par emplacement d'arcane = liste des types acceptés (ou fonction qui la donne) ; arcaneLabels : leurs noms
  // riven     : type de Riven (clé de riven-data.js) ou fonction ; absent = pas de Riven
  // Options   : umbra (Forma Umbra permise), abilities (pouvoirs, et stats Durée, Efficacité, Portée, Puissance), helminth, shards (fragments),
  //             energyTip (bulle Énergie), speedLabel (nom de la ligne de vitesse ; absent = pas de ligne),
  //             inPreset (a sa place dans un preset), ground (deux jeux de stats : espace / au sol)
  const CATEGORIES = {
    warframe: {
      label: 'Warframe',
      kind: 'frame',
      special: ['aura', 'exilus'],
      modFamily: 'm_wf',
      mods: ['wf'],
      accepts: (it, m, c, helminth, b) =>
        m.t === 'wf' &&
        c !== 'AURA' &&
        (!c || /^warframe$/i.test(c) || (nameMatch(it, c) && !helminth.replaced(it, m, b)) || helminth.infused(it, m, b)),
      arcanes: [['wf'], ['wf']],
      umbra: true,
      abilities: true,
      helminth: true,
      shards: true,
      energyTip: true,
      speedLabel: 'Vitesse de sprint',
      inPreset: true,
    },
    // Une arme exaltée suit les règles de l'arme dont elle prend la forme (champ `as`), sauf ce qui est écrit dans `except`
    exalted: {
      label: 'Armes exaltées',
      like: 'as',
      except: (base, as) => ({
        riven: null,
        ground: false,
        inPreset: false,
        // Techrot Encore : un emplacement d'arcane du type de l'arme ; pas pour les armes de Nécromechs (Arquebex, Ironbride)
        arcanes: ['primary', 'secondary', 'melee'].includes(as) ? base.arcanes : [],
        // Posture seulement si l'arme en a une
        special: (it) => (base.special || []).filter((k) => k !== 'stance' || it.st),
      }),
    },
    primary: {
      label: 'Arme principale',
      kind: 'gun',
      special: ['exilus'],
      modFamily: 'm_pri',
      mods: ['pri', 'sg'],
      accepts(it, m, c) {
        const wt = it.wt;
        if (wt === 'Shotgun') {
          if (m.t === 'sg') return c === 'Shotgun' || nameMatch(it, c);
          return m.t === 'pri' && (c === 'PRIMARY' || c === 'Shotgun' || nameMatch(it, c));
        }
        if (m.t !== 'pri') return false;
        if (c === 'Rifle' || c === 'PRIMARY') return true;
        if (c === 'Rifle (No Aoe)') return wt !== 'Launcher' || nameMatch(it, c);
        return (
          (c === 'Assault Rifle' && wt === 'Rifle') ||
          (c === 'Sniper' && wt === 'Sniper') ||
          (c === 'Bow' && wt === 'Bow') ||
          nameMatch(it, c)
        );
      },
      arcanes: [(it) => ['pri', ...(it.wt === 'Bow' ? ['bow'] : []), ...(it.wt === 'Shotgun' ? ['sg'] : [])]],
      riven: (it) => (it.wt === 'Shotgun' ? 'shotgun' : 'rifle'),
      inPreset: true,
    },
    secondary: {
      label: 'Arme secondaire',
      kind: 'gun',
      special: ['exilus'],
      modFamily: 'm_sec',
      mods: ['sec'],
      accepts: (it, m, c) =>
        m.t === 'sec' &&
        (c === 'Pistol' ||
          c === 'Pistol (No Aoe)' ||
          (c === 'Thrown' && it.wt === 'Throwing') ||
          (c === 'Tome' && /Grimoire/.test(it.n)) ||
          nameMatch(it, c)),
      arcanes: [['sec']],
      riven: 'pistol',
      umbra: true,
      inPreset: true,
    },
    melee: {
      label: 'Arme de mêlée',
      kind: 'melee',
      special: ['stance', 'exilus'],
      modFamily: 'm_mel',
      mods: ['mel', 'st'],
      accepts: (it, m, c) =>
        m.t === 'mel' && (c === 'Melee' || (c === 'Thrown Melee' && it.mc === 'Glaives') || (it.mc && c === it.mc) || nameMatch(it, c)),
      arcanes: [['mel']],
      riven: 'melee',
      umbra: true,
      inPreset: true,
    },
    archwing: {
      label: 'Archwing',
      kind: 'frame',
      modFamily: 'm_aw',
      mods: ['aw'],
      accepts: (it, m, c) => m.t === 'aw' && (c === 'Archwing' || nameMatch(it, c)),
      abilities: true,
      speedLabel: 'Vitesse de vol',
    },
    // Deux arcanes : une principale puis une secondaire (Archgun Arcane Adapter)
    archgun: {
      label: 'Arch-gun',
      kind: 'gun',
      modFamily: 'm_ag',
      mods: ['ag'],
      accepts: (it, m) => m.t === 'ag',
      arcanes: [['pri', 'sg'], ['sec']],
      arcaneLabels: ['Arcane principale', 'Arcane secondaire'],
      // Arcanes de fusils à pompe / pistolets jumeaux : seulement les arch-guns cités par le wiki
      arcaneOnly: { 'Shotgun Vendetta': /^(Corvas|Mandonel)/, 'Akimbo Slip Shot': /Dual Decurion/ },
      arcaneNoEffect: ['Shotgun Chipflip'], // se pose mais ne se déclenche jamais
      riven: 'archgun',
      ground: true,
    },
    archmelee: {
      noCombo: true, // pas de combo en Archwing
      label: 'Arch-mêlée',
      kind: 'melee',
      modFamily: 'm_am',
      mods: ['am'],
      accepts: (it, m) => m.t === 'am',
    },
  };

  // ---------- Lecture de la table ----------
  // Règles d'un équipement (mémorisées par catégorie : appelé des milliers de fois par les calculs)
  const memo = new Map();
  function rulesOf(it) {
    const cat = CATEGORIES[it?.cat];
    if (!cat) return NONE;
    if (!cat.like) return cat;
    const as = it[cat.like],
      key = it.cat + ':' + as;
    let r = memo.get(key);
    if (!r) {
      const base = CATEGORIES[as] || NONE;
      memo.set(key, (r = { ...base, ...cat.except(base, as), label: cat.label }));
    }
    return r;
  }
  const NONE = { label: '', kind: 'gun', modFamily: 'm_wf', mods: [], accepts: () => false };
  const valueFor = (v, it) => (typeof v === 'function' ? v(it) : v);

  const API = { CATEGORIES, MOD_TYPES, ARCANE_TYPES, SLOT_KINDS, rulesOf, valueFor, nameMatch };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else (window.WF = window.WF || {}).categories = API;
})();
