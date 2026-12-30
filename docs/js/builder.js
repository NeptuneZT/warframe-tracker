// Fichier généré par tools/assembler.js : ne pas modifier ici, le contenu vient de src/configurateur/.
(function () {

// ===== src/configurateur/01-base.js =====
// Raccourcis communs, chemins des images, polarités et petites icônes.

const S = WF.storage;
const { esc } = WF.activities;
const B = WF.BUILDER;
const $ = (s) => document.querySelector(s);
const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
// Images intégrées à l'application (tools/fetch-images.js) : aucune connexion nécessaire
const stem = (n) => encodeURIComponent(String(n).replace(/\.\w+$/, ''));
// Version web (web/, tools/build-web.js) : WF.imgUrl remplace le chemin par l'image découpée dans ses planches ;
// dans l'exe, WF.imgUrl n'existe pas et le chemin est utilisé tel quel.
const U = (p) => (WF.imgUrl ? WF.imgUrl(p) : p);
const P = {
  item: (n) => (n ? U(`img/items/${stem(n)}.png`) : ''),
  mod: (n) => (n ? U(`img/mods/${stem(n)}.jpg`) : ''),
  glo: (n, x) => (n ? U(`img/gloss/${stem(n)}.${x}`) : ''), // onglet Glossaire : mods (jpg) et arcanes (png) hors configurateur
  arc: (n) => (n ? U(`img/arcanes/${stem(n)}.png`) : ''),
  shard: (n) => (n ? U(`img/shards/${stem(n)}.png`) : ''),
};
const img = (src, cls = '') => (src ? `<img class="${cls}" loading="lazy" src="${src}" alt="">` : '');

// Règles par type d'équipement : app/js/categories.js
const { CATEGORIES, SLOT_KINDS, rulesOf, valueFor, nameMatch } = WF.categories;
const isFrame = (it) => rulesOf(it).kind === 'frame'; // Warframe ou Archwing : santé, puissance… au lieu de dégâts
const isMelee = (it) => rulesOf(it).kind === 'melee';
const CATS = Object.entries(CATEGORIES).map(([k, c]) => [k, c.label]);

// ---------- Polarités ----------
const POL = {
  madurai: 'Madurai',
  vazarin: 'Vazarin',
  naramon: 'Naramon',
  zenurik: 'Zenurik',
  unairu: 'Unairu',
  penjaga: 'Penjaga',
  umbra: 'Umbra',
  universal: 'Universelle',
};
// Icônes officielles du jeu (img/pol), teintées en CSS via un masque
// (masque en style en ligne : le chemin est résolu depuis la page et non depuis la feuille CSS)
const maskIcon = (file, cls = 'pol') => {
  const u = U(`img/pol/${file}.png`);
  return `<span class="${cls}" style="-webkit-mask-image:url(${u});mask-image:url(${u})"></span>`;
};
const polSvg = (p) => (POL[p] ? maskIcon(p) : '');
// Marqueurs Exilus (icône du jeu, wiki) et Aura (symbole d'aura officiel)
// (auraicon = icône des cartes d'aura du jeu ; "aura" reste le symbole de polarité)
const KIND_ICON = { exilus: 'exilus', aura: 'auraicon' };
const isAura = (m) => m.c.trim() === 'AURA';
const modMark = (m) =>
  m.x
    ? `<span class="bd-mod-mark" title="Compatible Exilus">${maskIcon('exilus')}</span>`
    : isAura(m)
      ? `<span class="bd-mod-mark" title="Aura">${maskIcon('auraicon')}</span>`
      : '';
const FORMA =
  '<svg class="forma" viewBox="0 0 24 24"><path d="M12 2l2.6 6.8L22 12l-7.4 3.2L12 22l-2.6-6.8L2 12l7.4-3.2z"/><path d="M12 7l1.3 3.7L17 12l-3.7 1.3L12 17l-1.3-3.7L7 12l3.7-1.3z" class="forma-in"/></svg>';

// ===== src/configurateur/02-fragments.js =====
// Fragments d'Archonte : couleurs, bonus et totaux.

// ---------- Fragments d'Archonte ----------
// Noms français du jeu (« Fragment d'Archonte Écarlate », « … Tauforgé »)
const SHARD_COLORS = [
  ['crimson', 'Écarlate', '#d6453d'],
  ['amber', 'Ambre', '#e8a83d'],
  ['azure', 'Azur', '#3d8fe8'],
  ['violet', 'Violet', '#9a5ae0'],
  ['emerald', 'Émeraude', '#3dbf6a'],
  ['topaz', 'Topaze', '#e07a2e'],
];
const SHARDS = [];
for (const t of [false, true])
  for (const [k, fr, c] of SHARD_COLORS) {
    SHARDS.push({ k: (t ? 't' : '') + k, name: `${fr}${t ? ' Tauforgé' : ''}`, color: c, tau: t, img: B.shardImg[(t ? 't' : '') + k] });
  }
const SHARD = new Map(SHARDS.map((s) => [s.k, s]));

// Bonus au choix par couleur, dans l'ordre et avec les textes du jeu en français. Tauforgé = valeur × 1,5.
// l : libellé court (colonne des statistiques) ; d : texte du jeu ({n} = valeur, {max} = plafond, {x} = bonus extra) ;
// u : unité affichée ; max : plafond par fragment ; extra : bonus supplémentaire par fragment Écarlate/Azur/Violet installé.
const SHARD_BONUS = {
  crimson: [
    { k: 'mcd', l: 'Dégâts critiques de mêlée', d: '+{n} % de Dégâts Critiques de Mêlée', v: 25, u: '%' },
    { k: 'psc', l: "Chances de statut d'arme principale", d: "+{n} % de Chances de Statut d'Arme Principale", v: 25, u: '%' },
    { k: 'scc', l: "Chances de critique d'arme secondaire", d: "+{n} % de Chances de Critique d'Arme Secondaire", v: 25, u: '%' },
    { k: 'str', l: 'Puissance de pouvoir', d: '+{n} % de Puissance de Pouvoir', v: 10, u: '%' },
    { k: 'dur', l: 'Durée de pouvoir', d: '+{n} % de Durée de Pouvoir', v: 10, u: '%' },
  ],
  amber: [
    { k: 'ien', l: "Énergie max remplie dès l'apparition", d: "+{n} % de l'Énergie Max est remplie dès l'apparition", v: 30, u: '%' },
    { k: 'hor', l: 'Efficacité des orbes de santé', d: "+{n} % d'Efficacité des Orbes de Santé", v: 100, u: '%' },
    { k: 'eor', l: "Efficacité des orbes d'énergie", d: "+{n} % d'Efficacité des Orbes d'Énergie", v: 50, u: '%' },
    { k: 'cast', l: 'Vitesse de lancement', d: '+{n} % de Vitesse de Lancement', v: 25, u: '%' },
    { k: 'park', l: 'Vitesse de parkour', d: '+{n} % de Vitesse de Parkour', v: 15, u: '%' },
  ],
  azure: [
    { k: 'hp', l: 'Santé', d: '+{n} points de Santé', v: 150, u: '' },
    { k: 'sh', l: 'Capacité de bouclier', d: '+{n} points de Capacité de Bouclier', v: 150, u: '' },
    { k: 'en', l: 'Énergie max', d: "+{n} points d'Énergie Max", v: 50, u: '' },
    { k: 'ar', l: 'Armure', d: "+{n} points d'Armure", v: 150, u: '' },
    { k: 'reg', l: 'Santé régénérée', d: '+{n} points de Santé régénérés/s', v: 5, u: '/s' },
  ],
  emerald: [
    {
      k: 'tox',
      l: 'Dégâts des effets de statut Poison',
      d: 'Les Effets de Statut de Poison infligent +{n} % de Dégâts en plus',
      v: 30,
      u: '%',
    },
    {
      k: 'toxhp',
      l: 'Santé récupérée par dégât de Poison',
      d: 'Récupérez +{n} de Santé à chaque fois que les ennemis subissent des Dégâts des Effets de Statut de Poison',
      v: 2,
      u: '',
    },
    {
      k: 'corab',
      l: 'Dégâts de pouvoirs sur ennemis sous Corrosif',
      d: 'Obtenez +{n} % de Dégâts de Pouvoirs sur les ennemis affectés par un Effet de Statut de Corrosif',
      v: 10,
      u: '%',
    },
    { k: 'corst', l: 'Cumuls max de Corrosif', d: "Augmente le nombre de cumuls max d'Effets de Statut Corrosifs de +{n}", v: 2, u: '' },
  ],
  topaz: [
    {
      k: 'blhp',
      l: 'Santé par élimination Explosive',
      d: 'Obtenez {n} de Santé/ennemis éliminés grâce à des Dégâts Explosifs. {max} points de Santé max.',
      v: 1,
      u: '',
      max: 300,
    },
    {
      k: 'blsh',
      l: 'Boucliers régénérés par élimination Explosive',
      d: 'Régénérez +{n} points de Boucliers lorsque vous éliminez un ennemi avec des Dégâts Explosifs.',
      v: 5,
      u: '',
    },
    {
      k: 'heatcc',
      l: 'Chance critique secondaire par élimination sous Feu',
      d: "Augmente la Chance de critique d'arme Secondaire de {n} % chaque fois que vous éliminez un ennemi affecté par un Effet de Statut de Feu. {max} % max.",
      v: 1,
      u: '%',
      max: 50,
    },
    {
      k: 'radab',
      l: 'Dégâts de pouvoirs sur ennemis sous Radiations',
      d: 'Obtenez +{n} % de Dégâts de Pouvoirs sur les ennemis affectés par un Effet de Statut de Radiations',
      v: 10,
      u: '%',
    },
  ],
  violet: [
    {
      k: 'elab',
      l: 'Dégâts de pouvoirs sur ennemis sous Électrique',
      d: 'Obtenez +{n} % de Dégâts de Pouvoirs sur les ennemis affectés par un Effet de Statut Électrique',
      v: 10,
      u: '%',
    },
    {
      k: 'pelec',
      l: "Dégâts Électriques à l'arme principale",
      d: "Obtenez +{n} % de Dégâts Électriques à l'arme Principale. Obtenez +{x} % supplémentaires par Fragment d'Archonte Écarlate, Azur ou Violet équipé. Les Dégâts Électriques se combineront aux Mods.",
      v: 30,
      u: '%',
      extra: 10,
    },
    {
      k: 'vmcd',
      l: 'Dégâts critiques de mêlée (×2 si Énergie max > 500)',
      d: "Obtenez +{n} % de Dégâts Critiques de Mêlée. Lorsque l'Énergie max est supérieure à 500, le boost des Dégâts est doublé.",
      v: 25,
      u: '%',
    },
    {
      k: 'pick',
      l: 'Récupérations Santé ↔ Énergie',
      d: "Les récupérations de Santé donnent +{n} % d'Énergie. Les récupérations d'Énergie donnent +{n} % de Santé.",
      v: 20,
      u: '%',
    },
  ],
};
const colorOf = (k) => String(k || '').replace(/^t(?=crimson|amber|azure|violet|emerald|topaz)/, ''); // « topaz » commence aussi par t
const shardBonus = (sk, bk) => (SHARD_BONUS[colorOf(sk)] || []).find((x) => x.k === bk) || null;
const fnum = (n) => Number(n.toFixed(1)).toLocaleString('fr-FR');
const fval = (v, u) => `+${fnum(v)}${u === '%' ? ' %' : u}`;
// Texte du jeu d'un bonus (m = ×1,5 si Tauforgé). html : valeurs surlignées, comme en jeu.
const shardText = (bo, m, html) => {
  const s = html ? esc(bo.d) : bo.d;
  return s.replace(/(\+?)\{(n|max|x)\}( %)?/g, (all, p, k, pc) => {
    const t = `${p}${fnum((k === 'n' ? bo.v : k === 'max' ? bo.max : bo.extra) * m)}${pc || ''}`;
    return html ? `<b>${t}</b>` : t;
  });
};
// Emplacement de fragment : { c: type, b: bonus } (ancien format : type seul)
const shardAt = (b, i) => {
  const x = b.sh[i];
  return !x ? null : typeof x === 'string' ? { c: x, b: null } : x;
};
const SHARD_IDX = [0, 1, 2, 3, 4]; // 5 emplacements de fragment

// Total des bonus des fragments installés, regroupés par bonus
function shardTotals(b) {
  const list = SHARD_IDX.map((i) => shardAt(b, i)).filter((x) => x && SHARD.get(x.c));
  const boosters = list.filter((x) => ['crimson', 'azure', 'violet'].includes(colorOf(x.c))).length;
  const tot = new Map();
  for (const x of list) {
    const bo = shardBonus(x.c, x.b);
    if (!bo) continue;
    const m = SHARD.get(x.c).tau ? 1.5 : 1;
    const t = tot.get(bo.k) || { bo, v: 0, max: 0, n: 0 };
    t.v += bo.v * m + (bo.extra ? bo.extra * m * boosters : 0);
    if (bo.max) t.max += bo.max * m;
    t.n++;
    tot.set(bo.k, t);
  }
  return [...tot.values()];
}

// ===== src/configurateur/03-effets-des-mods.js =====
// Lecture des effets des mods : éléments, bonus conditionnels (⚡), dégâts et statuts d'une attaque.

// ---------- Statistiques calculées ----------
// Noms et ordre comme dans l'arsenal du jeu (version française)
const ELEM_FR = {
  impact: 'Impact',
  puncture: 'Perforation',
  slash: 'Tranchant',
  heat: 'Feu',
  cold: 'Glace',
  electricity: 'Électrique',
  toxin: 'Poison',
  blast: 'Explosion',
  radiation: 'Radiations',
  gas: 'Gaz',
  magnetic: 'Magnétique',
  viral: 'Viral',
  corrosive: 'Corrosif',
  void: 'Néant',
  tau: 'Tau',
  bind: 'Bind',
  marrow: 'Marrow',
  rend: 'Rend', // Tau + physique (mise à jour 45) : pas de nom français dans les sources au 21/12/2026
};
const PHYS = ['impact', 'puncture', 'slash'];
const PRIMARY_EL = ['heat', 'cold', 'electricity', 'toxin'];
const COMBO = {
  'cold+heat': 'blast',
  'electricity+heat': 'radiation',
  'heat+toxin': 'gas',
  'cold+electricity': 'magnetic',
  'cold+toxin': 'viral',
  'electricity+toxin': 'corrosive',
};
// Tau + physique : seulement avec un mod Tau ET un mod de ce type physique (notes officielles 45, wiki Bind / Marrow / Rend)
const TAU_COMBO = { impact: 'bind', puncture: 'marrow', slash: 'rend' };
// Composition affichée à côté des éléments combinés : Radiations (Feu + Électrique)
const COMPOSE = {
  blast: ['heat', 'cold'],
  radiation: ['heat', 'electricity'],
  gas: ['heat', 'toxin'],
  magnetic: ['cold', 'electricity'],
  viral: ['cold', 'toxin'],
  corrosive: ['electricity', 'toxin'],
  bind: ['impact', 'tau'],
  marrow: ['puncture', 'tau'],
  rend: ['slash', 'tau'],
};
const dmgIcon = (k) => `<img class="bd-dmg-ico" src="${U(`img/dmg/${k}.png`)}" alt="">`;

// Mods conditionnels (sur élimination, tir à la tête, en visant…) : interrupteur ⚡ sur le mod posé (`b.mods[k].on`,
// demande de l'utilisateur). Effet au rang max et au maximum des cumuls (texte du jeu), ajusté au rang comme les
// autres effets, additif avec les mods. Clé = nom anglais. Non repris : bonus liés au premier tir du
// chargeur, aux attaques lourdes/glissées, et « par statut » des Galvanisés (déjà dans la Surcharge d'État).
const COND = {
  // Fusils, arcs, fusils de précision
  'Galvanized Chamber': [['ms', 150]], // 30 % × 5
  'Galvanized Scope': [['cc', 320]], // 120 % + 40 % × 5
  'Argon Scope': [['cc', 135]],
  'Bladed Rounds': [['cd', 120]],
  'Spring-Loaded Chamber': [['fr', 75]],
  'Spectral Serration': [['dmg', 330]], // invisible
  'Catalyzer Link': [['sc', 60]],
  'Proton Jet': [
    ['cc', 120],
    ['sc', 120],
  ], // accroché au mur
  'Split Flights': [['ms', 400]], // 100 % × 4
  'Lasting Purity': [['dmg', 60]], // Vulkar, en visant
  'Exposing Harpoon': [['cc', 300]], // Harpak
  'Unseen Dread': [['cd', 175]], // Dread, invisible
  'Critical Precision': [['cc', 500]], // Tiberon, plafond
  'Necrophagic Vigor': [
    ['cc', 360],
    ['cd', 360],
  ], // Hema, plafond
  'Biotic Rounds': [
    ['viral', 150],
    ['magnetic', 150],
    ['sc', 150],
  ], // AX-52
  // Fusils à pompe
  'Galvanized Hell': [['ms', 120]], // 30 % × 4
  'Laser Sight': [['cc', 120]],
  'Shrapnel Shot': [['cd', 99]],
  'Repeater Clip': [['fr', 105]],
  'Nano-Applicator': [['sc', 90]],
  // Pistolets
  'Galvanized Diffusion': [['ms', 120]], // 30 % × 4
  'Galvanized Crosshairs': [['cc', 320]], // 120 % + 40 % × 5
  'Hydraulic Crosshairs': [['cc', 135]],
  'Sharpened Bullets': [['cd', 75]],
  'Pressurized Magazine': [['fr', 90]],
  'Embedded Catalyzer': [['sc', 90]],
  'Leaded Gas': [
    ['gas', 300],
    ['sc', 300],
  ], // Vesper 77
  'Critical Mutation': [
    ['cc', 300],
    ['cd', 300],
  ], // Catabolyst, plafond
  // Mêlée
  'Galvanized Steel': [['cd', 120]], // 30 % × 4
  'Galvanized Elementalist': [['sc', 120]], // 30 % × 4
  'Galvanized Reflex': [['cini', 81.84]], // 20,46 × 4 (valeur exacte du wiki, arrondie à 20 en jeu)
  'Berserker Fury': [['fr', 70]], // 35 % × 2
  'Proton Snap': [
    ['toxin', 100],
    ['sc', 50],
  ],
  // Arch-guns
  'Critical Focus': [
    ['cc', 60],
    ['cd', 60],
  ],
  'Marked Target': [['sc', 120]],
  'Deadly Efficiency': [['dmg', 120]],
  'Primed Deadly Efficiency': [['dmg', 220]],
  'Archgun Ace': [
    ['fr', 50],
    ['rl', 100],
  ], // tir à la tête fatal
};
const COND_LBL = {
  dmg: 'Dégâts',
  cc: 'Chances de critique',
  cd: 'Dégâts critiques',
  ms: 'Multitir',
  sc: 'Chances de statut',
  fr: "Cadence de tir / Vitesse d'attaque",
  rl: 'Vitesse de rechargement',
  cini: 'Combo initial',
};
const condFmt = (fx, f = 1) =>
  fx.map(([k, v]) => `+${fnum(v * f)}${k === 'cini' ? '' : ' %'} ${COND_LBL[k] || ELEM_FR[k] || k}`).join(', ');
// Effet « en visant » (texte du jeu « when Aiming ») : jamais dans les stats normales, seulement dans les sous-lignes
// « En visant » (demande de l'utilisateur). Visée seule (Visée Durable, Cible Marquée, Concentration Critique) :
// pas de ⚡, toujours comptée en visant ; double condition (« On Weak Point Hit: … when Aiming ») : ⚡ + visée.
// Icône de l'interrupteur (SVG plutôt que l'émoji ⚡ : centrage identique quelle que soit la police / la taille)
const BOLT_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.2 0.4 6.6 13.6h4L8.3 23.6 17.4 9.4h-4.1z"/></svg>';
const condAim = (m) => !!COND[m.n] && /when Aiming/i.test(m.e || '');
const condAimOnly = (m) => condAim(m) && !/^On /i.test((m.e || '').trim());
const condActive = (m, eq, aim) => !!COND[m.n] && (condAimOnly(m) ? aim : eq.on && (aim || !condAim(m)));

// Effets des mods installés. Valeur au rang r = valeur max × (r+1)/(rang max+1). Aura (effet d'escouade) exclue.
// Ensembles (Umbra…) : bonus des mods de l'ensemble selon le nombre équipé. aim : en visant (sous-lignes).
// Attaque lourde (wiki Melee, « Interactions with Heavy Attacks ») : hcc = Chances de Critique comptées une 2e fois (variantes
// d'Acier Véritable et Riven, malus compris), hdmg = « Dégâts de Mêlée sur Attaque Lourde » (additif avec Point de Pression),
// hwind = vitesse d'élan. Les stats de Riven hdmg / hwind passent par RIV_FX.
function heavyFx(m) {
  const out = [],
    e = m.e || '',
    cc = (m.fx || []).find(([k]) => k === 'cc');
  if (cc && (m.riv ? m.hv : /x2 for Heavy Attacks/i.test(e))) out.push(['hcc', cc[1]]);
  const d = /\+([\d.]+)% Melee Damage on Heavy Attack/i.exec(e),
    w = /\+([\d.]+)% Heavy Attack Wind Up Speed/i.exec(e);
  if (d) out.push(['hdmg', Number(d[1])]);
  if (w) out.push(['hwind', Number(w[1])]);
  // Effets de statut : sdmg = Dégâts d'Effet de Statut ; hm / ib = chances de saignement sur critique / sur statut Impact
  const sd = /\+([\d.]+)% Status Damage/i.exec(e);
  if (sd) out.push(['sdmg', Number(sd[1])]);
  if (m.n === 'Hunter Munitions') out.push(['hm', 30]);
  if (m.n === 'Internal Bleeding' || m.n === 'Hemorrhage') out.push(['ib', 35]);
  out.push(...comboDpsFx(m));
  return out;
}
function modEffects(it, b, aim = false) {
  const sum = {},
    elems = [];
  const cnt = setCounts(b),
    bad = modIssues(it, b);
  for (const s of slotsOf(it)) {
    const eq = b.mods[s.k];
    const m = eq && MOD.get(eq.id);
    if (!m || s.kind === 'aura' || bad.has(s.k)) continue;
    const f = ((eq.r + 1) / (m.m + 1)) * setMult(m, cnt[m.set] || 0);
    const fx = condActive(m, eq, aim) ? [...(m.fx || []), ...COND[m.n]] : m.fx;
    for (const [k, v] of heavyFx(m)) sum[k] = (sum[k] || 0) + v * f;
    for (const [k, v] of comboFx(m)) if (!COMBO_DPS.has(k)) sum[k] = (sum[k] || 0) + v * f;
    if (!fx) continue;
    for (const [k, v] of fx) {
      if (ELEM_FR[k] && !PHYS.includes(k)) elems.push([k, v * f]);
      else sum[k] = (sum[k] || 0) + v * f * (k === 'fr' && it.wt === 'Bow' && (m.riv || /x2 for Bows/i.test(m.e || '')) ? 2 : 1);
      // Types physiques modifiés, dans l'ordre des emplacements : le Tau se combine au premier que l'arme possède
      if (PHYS.includes(k) && v && !(sum.phys ||= []).includes(k)) sum.phys.push(k);
    }
  }
  // Ensemble Gladiateur : +10 % de critique en mêlée par pièce et par palier de combo (pièces de cette arme seulement)
  if (cnt.Gladiator && hasCombo(it)) sum.cbcc = (sum.cbcc || 0) + 10 * cnt.Gladiator;
  return { sum, elems };
}

// Dégâts d'une attaque : physiques modifiés, puis éléments combinés dans l'ordre des mods (éléments innés en dernier)
function attackDamage(base, sum, elems, pg) {
  const pc = (k) => Math.max(0, 1 + (sum[k] || 0) / 100); // gros malus (Riven) : jamais moins de 0
  const base00 = base;
  // Bonus élémentaire (Kuva / Tenet / Coda) : % des dégâts de base ajouté comme élément inné (combiné en dernier)
  if (pg) {
    const t = Object.values(base).reduce((a, v) => a + v, 0);
    base = { ...base, [pg.k]: (base[pg.k] || 0) + (t * pg.v) / 100 };
  }
  const mult = pc('dmg');
  const baseTotal = Object.values(base).reduce((a, v) => a + v, 0);
  const out = {};
  for (const k of PHYS) if (base[k]) out[k] = base[k] * mult * pc(k);
  const seq = [
    ...elems.map(([k, v]) => [k, (baseTotal * mult * v) / 100]),
    ...Object.entries(base)
      .filter(([k]) => !PHYS.includes(k))
      .map(([k, v]) => [k, v * mult]),
  ];
  const order = [],
    amt = {};
  for (const [k, v] of seq) {
    amt[k] = (amt[k] || 0) + v;
    if (!order.includes(k)) order.push(k);
  }
  let pending = null;
  for (const k of order) {
    if (!PRIMARY_EL.includes(k)) {
      out[k] = (out[k] || 0) + amt[k];
      continue;
    }
    if (pending) {
      const c = COMBO[[pending, k].sort().join('+')];
      out[c] = (out[c] || 0) + amt[pending] + amt[k];
      pending = null;
    } else pending = k;
  }
  if (pending) out[pending] = (out[pending] || 0) + amt[pending];
  const tp = elems.some(([k, v]) => k === 'tau' && v > 0) && (sum.phys || []).find((k) => out[k] > 0);
  if (tp) {
    out[TAU_COMBO[tp]] = out[tp] + out.tau;
    delete out[tp];
    delete out.tau;
  }
  const total = Object.values(out).reduce((a, v) => a + v, 0);
  // unit : total sans les bonus de Dégâts (Surcharge d'État additive, coTotal)
  const unit = mult > 0 ? total / mult : sum.dmg ? attackDamage(base00, { ...sum, dmg: 0 }, elems, pg).total : total;
  return { out, total, baseTotal, unit };
}

// Dégâts moyens des effets de statut d'un coup, rapportés aux dégâts directs du même coup (wiki « Status Effect » et pages des types).
// Type tiré au prorata des dégâts ; par seconde pendant 6 s × Durée : saignement 35 %, Feu / Poison / Électrique / Gaz 50 % (× bonus de
// ce seul élément) de la base × Dégâts ; Explosif 30 % une fois. Critiques : même multiplicateur que le coup, donc absents du rapport.
// Non comptés : Viral, Magnétique, Corrosif… (affaiblissent la cible), statuts garantis de l'arme, zone, armure de la cible.
const DOT = { slash: 0.35, heat: 0.5, toxin: 0.5, electricity: 0.5, gas: 0.5 };
function statusRatio(d, sum, elems, sc, cc, fr) {
  if (!(d.total > 0)) return { r: 0, by: {} };
  const pos = (k) => Math.max(0, 1 + (sum[k] || 0) / 100),
    by = {};
  const base = (d.baseTotal * pos('dmg') * pos('sdmg')) / d.total,
    t = 6 * pos('sdur'),
    w = (k) => (d.out[k] || 0) / d.total;
  const el = (k) => Math.max(0, 1 + elems.reduce((n, [x, v]) => n + (x === k ? v : 0), 0) / 100);
  for (const k of Object.keys(DOT)) if (w(k)) by[k] = base * t * sc * w(k) * DOT[k] * (k === 'slash' ? 1 : el(k));
  if (w('blast')) by.blast = base * sc * w('blast') * 0.3;
  // Munitions du Chasseur et Hémorragie / Saignement Interne : un seul saignement si les deux se déclenchent (wiki)
  const p1 = (Math.min(1, cc) * (sum.hm || 0)) / 100,
    p2 = Math.min(1, sc * w('impact')) * Math.min(1, ((sum.ib || 0) / 100) * (fr < 2.5 ? 2 : 1));
  const p = 1 - (1 - p1) * (1 - p2);
  if (p > 0) by.slash = (by.slash || 0) + base * t * p * DOT.slash;
  return { r: Object.values(by).reduce((a, v) => a + v, 0), by };
}
// DPS contre une cible à 2700 d'armure (plafond du jeu), demande de l'utilisateur du 22/12/2026. Cumuls ESTIMÉS : statuts par seconde
// × part du type × durée, plafonnés (sinon 1 % de Viral vaudrait le bonus entier). Wiki, pages Armor, Viral, Corrosive, Heat, Slash :
// réduction = 90 % × √(armure / 2700) ; Viral +100 % puis +25 % par cumul (10, 6 s) ; Corrosif 26 % puis 6 % par cumul (8 s, 10 cumuls,
// jusqu'à 14 avec des fragments Émeraude : ui.corMax) ; Feu −50 % (6 s) ; le saignement ignore l'armure mais profite du Viral.
const COR_MAX = [
  [10, '10 (sans fragment)'],
  [12, '12 (1 Émeraude)'],
  [13, '13 (1 Émeraude Tauforgée)'],
  [14, '14 (2 Émeraudes)'],
];
const corMax = () => (COR_MAX.some(([n]) => n === +ui.corMax) ? +ui.corMax : 10);
// d : dégâts d'un coup ; hits : coups par seconde ; v : DPS direct ; st : statusRatio ; k : part des effets de statut (Surcharge d'État exclue)
function armorDps(d, sum, sc, hits, v, st, k = 1) {
  const pos = Math.max(0, 1 + (sum.sdur || 0) / 100),
    cm = corMax();
  const n = (e, t, max) => (d.total > 0 ? Math.min(max, ((sc * hits * (d.out[e] || 0)) / d.total) * t * pos) : 0);
  const ramp = (x, first, next) => (x <= 1 ? x * first : first + (x - 1) * next);
  const vir = n('viral', 6, 10),
    cor = n('corrosive', 8, cm),
    heat = n('heat', 6, 1);
  const net = Math.max(0, 1 - ramp(cor, 0.26, 0.06)) * (1 - heat * 0.5);
  const hp = 1 + ramp(vir, 1, 0.25),
    arm = 1 - 0.9 * Math.sqrt(net);
  const dot = Object.entries(st.by).reduce((t, [e, x]) => t + x * (e === 'slash' ? 1 : arm), 0);
  return { v: v * hp * (arm + dot * k), vir, cor, heat, net, cm };
}
// « Viral 7/10 · Corrosif 3/12 · Feu · armure restante 45 % »
const armorTxt = (a) =>
  [
    a.vir > 0 && `Viral ${fnum(a.vir)}/10`,
    a.cor > 0 && `Corrosif ${fnum(a.cor)}/${a.cm}`,
    a.heat > 0 && `Feu actif ${Math.round(a.heat * 100)} % du temps`,
    `armure restante ${Math.round(a.net * 100)} %`,
  ]
    .filter(Boolean)
    .join(' · ');
// Nom français d'une attaque (données : nom anglais)
const incDirect = (a) => /^Incarnon/i.test(a.n || '') && !/AoE|Radial|Explosion/i.test(a.n);
// Tirs d'une arme à charge : leur `fall` est aussi la baisse avec la distance
const SHOTS = [
  [/^(Base )?Uncharged\b.*Shot$/i, 'Tir non chargé'],
  [/^Partially Charged Shot$/i, 'Tir partiellement chargé'],
  [/^Quick Shot$/i, 'Tir rapide'],
  [/^Perfect Shot$/i, 'Tir parfait'],
  [/^(Base )?Charged\b.*Shot$/i, 'Tir chargé'],
  [/^Incarnon Form Charged Shot$/i, 'Forme Incarnon'],
];
const shotName = (a) => SHOTS.find(([re]) => re.test(a.n || ''))?.[1];
function attackTitle(a, first) {
  const n = a.n || '';
  if (first || /^(Normal Attack|Default|Normal)$/i.test(n)) return 'Dégâts';
  if (shotName(a)) return shotName(a);
  // Tir direct de la Forme Incarnon : son `fall` est la baisse des dégâts avec la distance, pas une explosion
  let t =
    /Explosion|Radial|AoE/i.test(n) || (a.fall && !incDirect(a))
      ? 'Attaque radiale'
      : /Throw/i.test(n)
        ? 'Lancer'
        : /Alt|Secondary/i.test(n)
          ? 'Tir secondaire'
          : n;
  t = t.replace(/Incarnon Form/i, 'Forme Incarnon');
  if (/\bCharged/i.test(n)) t += t === 'Attaque radiale' ? ' chargée' : ' chargé';
  if (/Recall/i.test(n)) t += ' (rappel)';
  return t;
}

// ===== src/configurateur/04-arcanes.js =====
// Effets des arcanes : toujours actifs, déclenchés (⚡), sur les armes ; statistiques d'une Warframe.

// ---------- Arcanes calculables sur l'équipement seul (rang max) ----------
// Effets permanents qui ne dépendent que des statistiques de l'équipement. Les arcanes déclenchées
// (sur élimination, sur dégâts subis…) ou liées à un autre équipement ne sont pas comptées.
const arcsOf = (b) => (b.arc || []).map((id) => ARC.get(id)).filter(Boolean);
const numOf = (s) => Number(String(s).replace(/,/g, ''));

// Arcanes déclenchées (sur élimination, invisible, sur pouvoir…) : interrupteur ⚡ sur l'emplacement.
// Activée = effet au maximum des cumuls (texte du jeu, rang max), compté seulement sur les stats de
// l'équipement qui la porte. % = additif avec les mods ; ar / hp = valeur fixe ajoutée après les mods.
const TRIG = {
  'Molt Augmented': [['str', 60]], // +0,24 % × 250 éliminations
  'Arcane Crepuscular': [['str', 30]], // invisible
  'Arcane Ice Storm': [
    ['str', 40],
    ['dur', 40],
  ], // 2 % × 20
  'Molt Efficiency': [['dur', 36]], // boucliers actifs, 6 %/s jusqu'à 36 %
  'Molt Vigor': [['str', 45]], // prochain pouvoir après un pouvoir d'Opérateur
  'Arcane Power Ramp': [['str', 36]], // 9 % × 4
  'Arcane Camisado': [['str', 60]], // invocations, prochain pouvoir
  'Arcane Concentration': [['dur', 60]], // après un pouvoir, 3 s
  // Statuts uniques infligés par les pouvoirs : 13 types (Tau et Néant exclus, trop spécifiques)
  'Arcane Impetus': [
    ['str', 78],
    ['eff', 39],
  ], // 6 % / 3 % × 13
  'Arcane Guardian': [['ar', 900]],
  'Arcane Ultimatum': [['ar', 1200]],
  'Arcane Reaper': [['ar', 660]],
  'Arcane Tanker': [['ar', 1200]],
  'Arcane Blessing': [['hp', 1200]], // +24 × 50
  'Arcane Intention': [['hp', 250]], // par pouvoir canalisé actif (1 compté)
  'Primary Merciless': [['dmg', 360]],
  'Secondary Merciless': [['dmg', 360]], // 30 % × 12
  'Primary Dexterity': [['dmg', 360]],
  'Secondary Dexterity': [['dmg', 360]], // 60 % × 6
  'Primary Deadhead': [['dmg', 360]],
  'Secondary Deadhead': [['dmg', 360]], // 120 % × 3
  'Cascadia Flare': [['dmg', 480]], // 12 % jusqu'à 480 %
  'Cascadia Overcharge': [['cc', 300]], // surboucliers actifs
  'Primary Frostbite': [
    ['cd', 120],
    ['ms', 90],
  ], // × 40
  'Primary Blight': [
    ['cd', 144],
    ['ms', 72],
  ], // × 40
  'Conjunction Voltage': [
    ['rl', 60],
    ['ms', 120],
  ], // × 40
  'Primary Crux': [['sc', 300]], // 30 % × 10
  'Primary Bulwark': [['dmg', 500]], // +1 % par point d'Armure au-delà de 1 000 (Armure ≥ 1 500)
  'Primary Compression': [['comp', 100]], // en visant, par mètre de rayon perdu (04b-compression.js)
  'Fractalized Reset': [['rl', 240]],
  'Shotgun Vendetta': [
    ['ms', 180],
    ['rl', 75],
  ],
  // Pile ou face (refonte 45.0.4, wiki) : 3 plombs aux points faibles = Critique, 3 plombs ailleurs = Dégâts Critiques ; les deux se cumulent
  'Shotgun Chipflip': [
    ['cc', 150],
    ['cd', 150],
  ],
  // Mêlée (wiki, additives) : Animosité 42 % × 10 coups, Assimilation (Boucliers endommagés), Représailles (2 800 Boucliers)
  'Melee Animosity': [['hcc', 420]],
  'Melee Assimilation': [['hdmg', 150]],
  'Melee Retaliation': [['dmg', 420]],
  'Arcane Sculptor': [['effLock', 175]], // Efficacité FIXÉE à 175 % (pas ajoutée), rang max
};
// Arcanes dont le déclencheur dépend des pouvoirs de la Warframe (Helminth compris) : pouvoir valable ou null.
// Arcane Sculpteur : pouvoirs qui créent un objet (wiki « Arcane Sculptor », Valid Objects).
const SCULPT_AB = new Set([
  'Tectonics',
  'Prismatic Gem',
  'Seek',
  'Resupply',
  'Shadowgraph',
  'Self Portrait',
  'Snow Globe',
  'Mass Vitrify',
  'Dread Mirror',
  'Arcsphere',
  'Coil Horizon',
  'Quiver',
  "Light's Judgment",
  'Strangledome',
  'Kumihimo',
  'Transmutation Probe',
  'Catalyze',
  'Decoy',
  'Prism',
  'Stinkbrain',
  'Brightbonnet',
  'Sporespring',
  'Wormhole',
  'Mallet',
  'Resonator',
  'Astral Shell',
  'Grenade Fan',
  'Blaze Artillery',
  'Dispensary',
  'Chyrinka Pillar',
  'Molt',
  'Tesla Nervos',
  'Minelayer',
  'Bastille',
  'Electric Shield',
  'Reservoirs',
  'Wil-O-Wisp',
  'Aquablades',
]);
const curAbs = (it, b) => (AB.frames[it.u]?.a || []).map((u, k) => AB.abilities[b?.hel && b.hel.k === k ? b.hel.u : u]).filter(Boolean);
const ARC_NEED = {
  'Arcane Sculptor': (it, b) =>
    curAbs(it, b)
      .filter((a) => SCULPT_AB.has(a.en))
      .map((a) => a.n)
      .join(', ') || null,
};
// Pile ou face : les arch-guns peuvent la porter, mais elle ne s'y déclenche jamais (wiki « Shotgun Chipflip »)
const trigFx = (a, it) =>
  rulesOf(it).arcaneNoEffect?.includes(a.n) || (a.n === 'Primary Compression' && !hasComp(it)) ? undefined : TRIG[a.n];
const arcNeedOk = (a, it, b) => !ARC_NEED[a.n] || !it || !!ARC_NEED[a.n](it, b);
const TRIG_LBL = {
  str: 'Puissance',
  dur: 'Durée',
  eff: 'Efficacité',
  ar: 'Armure',
  hp: 'Santé',
  dmg: 'Dégâts',
  cc: 'Chances de critique',
  cd: 'Dégâts critiques',
  ms: 'Multitir',
  sc: 'Chances de statut',
  rl: 'Vitesse de rechargement',
  hcc: 'Chances de critique en attaque lourde',
  hdmg: 'Dégâts en attaque lourde',
};
const trigFmt = (fx) =>
  fx
    .map(([k, v]) =>
      k === 'effLock'
        ? `Efficacité fixée à ${fnum(v)} %`
        : k === 'comp'
          ? `en visant, +${fnum(v)} % Dégâts et +${fnum(COMP_AE)} % Efficacité des Munitions par mètre de rayon perdu`
          : `+${fnum(v)}${k === 'ar' || k === 'hp' ? '' : ' %'} ${TRIG_LBL[k]}`,
    )
    .join(', ');
// Arcanes déclenchées activées du build : { sum: {clé: total}, extra: [[nom, texte]] }
function trigOf(b, it) {
  const sum = {};
  const extra = [];
  (b.arc || []).forEach((id, i) => {
    const a = ARC.get(id);
    const fx = a && b.arcOn?.[i] && arcNeedOk(a, it, b) && trigFx(a, it);
    if (!fx) return;
    for (const [k, v] of fx) sum[k] = (sum[k] || 0) + v;
    extra.push([a.f, `déclenchée : ${trigFmt(fx)}`]);
  });
  return { sum, extra };
}

// Statistiques d'une Warframe / Archwing : mods (avec ensembles), fragments et arcanes. extra = arcanes comptées.
function frameTotals(it, b) {
  const bs = it.bs;
  const { sum } = modEffects(it, b);
  const pc = (k) => 1 + (sum[k] || 0) / 100;
  const sh = {};
  for (const t of shardTotals(b)) sh[t.bo.k] = t.v;
  const extra = [];
  const arcs = arcsOf(b);
  const find = (re) => {
    for (const a of arcs) {
      const m = re.exec(a.e);
      if (m) return [a, m];
    }
    return null;
  };
  let x;
  const tr = trigOf(b, it); // arcanes déclenchées activées (⚡)
  const tv = (k) => tr.sum[k] || 0;
  const hp = bs.hp * pc('hp') + (sh.hp || 0) + tv('hp');
  const ar = bs.ar * pc('ar') + (sh.ar || 0) + tv('ar');
  let str = 100 + (sum.str || 0) + (sh.str || 0) + tv('str');
  extra.push(...tr.extra);
  // Arcane Belliqueux : puissance selon la santé max
  if ((x = find(/Gain ([\d.]+)% Ability Strength for every ([\d,]+) Max Health up to ([\d.]+)%/i))) {
    const v = Math.min(numOf(x[1][3]), Math.floor(hp / numOf(x[1][2])) * numOf(x[1][1]));
    str += v;
    extra.push([x[0].f, `+${fnum(v)} % Puissance`]);
  }
  let shv = bs.sh * pc('sh') + (sh.sh || 0);
  // Arcane Expertise : les bonus de puissance s'appliquent aussi aux boucliers max
  if ((x = find(/(\d+)% of Ability Strength modifiers are also applied to Max Shields/i))) {
    const add = (((bs.sh * (str - 100)) / 100) * numOf(x[1][1])) / 100;
    shv += add;
    extra.push([x[0].f, `${add >= 0 ? '+' : ''}${Math.floor(add)} Boucliers`]);
  }
  // Boucliers Catalysants : « x0.20 de capacité max des Boucliers » (rang 3) = multiplicateur du total (wiki : x0,80 → x0,20)
  for (const e of Object.values(b.mods)) {
    const m = MOD.get(e.id);
    const mm =
      m &&
      /^x([\d.]+) Max Shield Capacity/m.test(m.e || '') &&
      /x([\d.,]+) de capacité max des Boucliers/i.exec(m.s[Math.min(e.r, m.s.length - 1)] || '');
    if (mm) shv *= parseFloat(mm[1].replace(',', '.'));
  }
  // Arcane Persistance : boucliers retirés
  if ((x = find(/^Remove all Shields/i))) {
    shv = 0;
    extra.push([x[0].f, 'Boucliers retirés' + (ar > 700 ? ', dégâts limités à 500/s' : ' (armure ≤ 700 : protection inactive)')]);
  }
  let en = bs.en * pc('en') + (sh.en || 0);
  // Arcane Batterie : énergie max selon l'armure
  if ((x = find(/Gain ([\d.]+) maximum Energy per Armor point, up to ([\d,]+) Energy/i))) {
    const v = Math.min(numOf(x[1][2]), numOf(x[1][1]) * ar);
    en += v;
    extra.push([x[0].f, `+${Math.floor(v)} Énergie`]);
  }
  return {
    hp,
    sh: shv,
    ar,
    en,
    spd: bs.spd * pc('spd'),
    str,
    dur: Math.max(12.5, 100 + (sum.dur || 0) + (sh.dur || 0) + tv('dur')),
    // Arcane Sculpteur déclenchée : Efficacité fixée (wiki : remplace la valeur, même si elle était plus haute)
    effRaw: tv('effLock') || 100 + (sum.eff || 0) + tv('eff'),
    eff: tv('effLock') || Math.min(175, 100 + (sum.eff || 0) + tv('eff')),
    rng: Math.max(34, 100 + (sum.arng || 0)),
    extra,
  };
}

// Arcanes d'arme : bonus permanents de rang max (Impitoyable : +30 % de vitesse de rechargement)
const ARC_WFX = { 'Reload Speed': 'rl' };
function weaponArcanes(it, b, sum) {
  const extra = [];
  for (const a of arcsOf(b)) {
    const lines = [...new Set(a.e.split('\n').slice(1))];
    for (const l of lines) {
      const m = /^\+(\d+(?:\.\d+)?)% (.+)$/.exec(l.trim());
      const k = m && ARC_WFX[m[2]];
      if (!k) continue;
      sum[k] = (sum[k] || 0) + Number(m[1]);
      extra.push([a.f, `+${fnum(Number(m[1]))} % ${k === 'rl' ? 'Vitesse de rechargement' : m[2]}`]);
    }
  }
  // Arcanes déclenchées activées (⚡) : bonus au maximum des cumuls, additifs avec les mods
  const tr = trigOf(b, it);
  for (const [k, v] of Object.entries(tr.sum)) sum[k] = (sum[k] || 0) + v;
  extra.push(...tr.extra);
  return extra;
}

// ===== src/configurateur/04b-compression.js =====
// Compression Principale : en visant, l'explosion perd 80 % de son rayon ; chaque mètre perdu donne des Dégâts et de l'Efficacité des Munitions.

// ---------- Compression Principale (wiki « Primary Compression », lu le 30/12/2026) ----------
// Vérifié en jeu par l'utilisateur (Kuva Ogris, 30/12/2026) : rien sans viser ; en visant, le bonus vaut pour l'explosion ET l'impact.
// Le rayon perdu se compte sur le rayon moddé (Tempête de Feu). Bonus multiplicatif, sauf `add` (additif avec Dentelure).
// Une ligne par famille : armes, puis [attaques concernées, explosion qui donne le rayon, options].
// Options : add ; keep = rayon affiché non réduit ; r = rayon absent des données ; fix = rayon fixe (+3 m de Retour rapide volatil) ignoré.
// Arme absente de la liste = effet non calculé : sans effet d'après le wiki (Enkaus, Ignis, Glaxion Vandal, Cernos Mutaliste), boguée (Bubonico,
// Shedu, Trumna), règle particulière (Simulor, Vectis, Battacor), explosion sans section à elle (Quanta Mutaliste) ou arch-gun (le wiki se contredit).
const COMP_KEEP = 0.2; // part du rayon gardée
const COMP_AE = 5.5; // Efficacité des Munitions par mètre perdu (%)
const AE_MAX = 75; // plafond de l'Efficacité des Munitions (%)
const COMP_RULES = [
  ['Acceltra, Acceltra Prime, Ogris, Kuva Ogris, Tenet Envoy', [/^Rocket|^Grenade/, 'Rocket Explosion']],
  ['Tonkor, Kuva Tonkor', [/^Grenade/, 'Grenade Explosion']],
  ['Penta, Carmine Penta, Secura Penta', [/^Grenade/, 'Grenade Detonation']],
  ['Zarr, Kuva Zarr', [/^Cannon Mode (Projectile|Explosion)$/, 'Cannon Mode Explosion']],
  ['Kuva Bramma', [/^(Charged Shot|Radial Attack)$/, 'Radial Attack']],
  ['Lenz, Prisma Lenz', [/./, 'Bubble Collapse']],
  ['Kuva Chakkhurr', [/./, 'Explosion']],
  ['Komorex', [/./, '3.5x Zoom Radial Attack']],
  ['Zhuge Prime', [/^Arrow/, 'Arrow Explosion']],
  ['Afentis, Afentis Prime', [/^(Semi|Radial Attack)$/, 'Radial Attack']],
  ['Basmu', [/^(Auto|Radial Attack)$/, 'Radial Attack']],
  ['Panthera', [/^Normal Attack$/, '', { r: 1.6 }]],
  ['Panthera Prime', [/^(Normal|Radial) Attack$/, 'Radial Attack']],
  ['Astilla, Astilla Prime', [/./, 'Glass Explosion']],
  ['Sporothrix, Coda Sporothrix', [/./, 'AoE', { fix: true }]],
  ['Torid', [/^(Grenade Impact|Poison Cloud)$/, 'Poison Cloud', { keep: true }]],
  ['Evensong', [/^Charged/, 'Charged Radial Attack']],
  ['Proboscis Cernos', [/^Charged Shot/, 'Charged Shot Explosion']],
  ['Miter', [/^Charged Shot$/, '', { r: 0.2 }], [/^Incarnon/, 'Incarnon Form Radial Attack']],
  ['Ferrox, Tenet Ferrox', [/^(Charged Shot|Radial Attack)$/, 'Radial Attack', { add: true }]],
  ['Opticor, Opticor Vandal', [/^Charged/, 'Charged Shot AoE', { add: true }], [/^Quick/, 'Quick Shot AoE', { add: true }]],
  ['Javlok', [/^Projectile/, 'Projectile Explosion'], [/^Spear/, 'Spear Throw Explosion']],
  ['Scourge', [/^(Projectile Impact|Explosion)$/, 'Explosion'], [/^Spear/, 'Spear Throw Explosion']],
  ['Scourge Prime', [/^(Projectile Impact|Explosion)$/, 'Explosion'], [/^Spear/, 'Spear Explosion']],
  // Tirs secondaires
  ['Aeolak', [/^Alt-Fire/, 'Alt-Fire Explosion']],
  ['Alternox, Alternox Prime', [/Contact|Explosion/, 'Alt-Fire Explosion'], [/Damage over Time/, 'Alt-Fire Explosion', { keep: true }]],
  ['Ambassador', [/^Charge/, 'Charged AoE', { add: true, keep: true }]],
  ['Cedo, Cedo Prime', [/Glaive/, 'Glaive Radial Attack']],
  ['Corinth, Corinth Prime', [/^Air Burst/, 'Air Burst Explosion']],
  ['Phantasma, Phantasma Prime', [/^Plasma Bomb/, 'Plasma Bomb Explosion']],
  [
    'Quanta, Quanta Vandal, Tenet Quanta',
    [/^Cube (Explosion|\(direct)/, 'Cube Explosion'],
    [/shot by player/, 'Cube Explosion', { keep: true }],
  ],
  ['Stahlta', [/^Alt-Fire/, 'Alt-Fire AoE']],
  ['Tenet Tetra', [/^Grenade/, 'Grenade AoE']],
  // Formes Incarnon
  ['Braton, Braton Prime, Braton Vandal, Mk1-Braton', [/^Incarnon/, 'Incarnon Form AoE', { add: true }]],
  ['Burston, Burston Prime', [/^Incarnon/, 'Incarnon Form Radial Attack', { add: true }]],
  [
    'Gorgon, Gorgon Wraith, Prisma Gorgon, Latron, Latron Prime, Latron Wraith, Strun, Strun Prime, Strun Wraith, Mk1-Strun',
    [/^Incarnon/, 'Incarnon Form AoE'],
  ],
];
const COMP = new Map(COMP_RULES.flatMap(([names, ...rules]) => names.split(', ').map((n) => [n, rules])));
const hasComp = (it) => COMP.has(it?.n);

// Effet sur une attaque : { k multiplicateur des dégâts, add : bonus additif, ae, keep }, ou null.
// sum.comp = Dégâts par mètre perdu (%), posé par l'arcane déclenchée (⚡ = en visant) ; atks = attaques de l'arme, évolutions comprises.
function compOf(it, a, atks, sum) {
  if (!sum.comp) return null;
  const rule = COMP.get(it.n)?.find(([re]) => re.test(a.n));
  if (!rule) return null;
  const [, boom, opt = {}] = rule,
    r0 = opt.r ?? atks.find((x) => x.n === boom)?.fall?.e;
  if (!r0) return null;
  const r = Math.max(0, r0 * Math.max(0, 1 + (sum.radp || 0) / 100) + (opt.fix ? 0 : sum.radf || 0)),
    lost = r * (1 - COMP_KEEP),
    bonus = (lost * sum.comp) / 100,
    dmg = Math.max(0, 1 + (sum.dmg || 0) / 100);
  return {
    k: opt.add ? (dmg ? 1 + bonus / dmg : 1) : 1 + bonus,
    add: !!opt.add,
    bonus: bonus * 100,
    ae: Math.min(AE_MAX, lost * COMP_AE),
    keep: !!opt.keep,
  };
}
// Dégâts d'une attaque, Compression comprise
function hitDamage(a, c, sum, elems, pg) {
  if (!c) return attackDamage(a.dmg, sum, elems, pg);
  const d = attackDamage(Object.fromEntries(Object.entries(a.dmg).map(([t, v]) => [t, v * c.k])), sum, elems, pg);
  if (c.add) d.kAdd = c.k; // la Surcharge d'État s'ajoute à côté du bonus additif, elle n'est pas multipliée (coTotal)
  return d;
}
// Pourquoi l'arcane n'a pas de % dans la liste (fenêtre des arcanes)
const COMP_NULLE = /^(Enkaus|Ignis|Ignis Wraith|Glaxion Vandal|Mutalist Cernos)$/;
const COMP_BUG = /^(Bubonico|Coda Bubonico|Shedu|Trumna|Trumna Prime)$/;
const compWhy = (it) =>
  hasComp(it)
    ? "Pas d'effet sur le tir principal : compté sur l'autre tir (secondaire ou Forme Incarnon), visible dans la colonne des stats une fois l'arcane activée (⚡)."
    : COMP_NULLE.test(it.n)
      ? 'Sans effet sur cette arme (wiki).'
      : COMP_BUG.test(it.n)
        ? 'Boguée sur cette arme (wiki) : non calculée.'
        : it.bs?.atk?.some((a) => RADIAL_RE.test(a.n))
          ? 'Non calculée sur cette arme.'
          : "Cette arme n'a pas d'explosion : sans effet.";

// ===== src/configurateur/05-surcharge-etat.js =====
// Bonus « par statut sur la cible » (Surcharge d'État, mods galvanisés).

// ---------- Surcharge d'État (bonus « par statut sur la cible », wiki : Condition Overload (Mechanic)) ----------
const CO_MAX = 16; // statuts différents choisissables
const CO_INNATE = { Cedo: 60, 'Cedo Prime': 60 }; // bonus inné de l'arme (wiki)
// Sources du build : % par statut (rang du mod ; Galvanisés : cumuls max, obtenus sur élimination)
function coSources(it, b) {
  const src = [];
  let pct = 0;
  for (const s of slotsOf(it)) {
    const eq = b.mods[s.k];
    const m = eq && MOD.get(eq.id);
    const x =
      m && /\+([\d.]+)% (?:Melee|Direct) Damage per Status Type affecting the target(?:[^.]*\. Stacks up to (\d+)x)?/i.exec(m.e || '');
    if (!x) continue;
    const st = Number(x[2] || 1);
    const v = ((Number(x[1]) * (eq.r + 1)) / (m.m + 1)) * st;
    pct += v;
    src.push([m.f, `+${fnum(v)} % / statut${st > 1 ? ` (${st} cumuls)` : ''}`]);
  }
  if (CO_INNATE[it.n]) {
    pct += CO_INNATE[it.n];
    src.push([it.f, `+${CO_INNATE[it.n]} % / statut (inné)`]);
  }
  // Évolution Incarnon « +X% Direct Damage per Status Type affecting the target »
  for (const { pk, fx } of incChosen(it, b))
    for (const x of fx)
      if (x.k === 'co') {
        pct += x.v;
        src.push([pk.n, `+${fnum(x.v)} % / statut (évolution)`]);
      }
  return { pct, src };
}
// Comportement d'une attaque : wiki si l'attaque y est listée, sinon additif 100 % (explosions : ne s'applique pas)
// Variante Kuva / Tenet / Coda / Prime absente du wiki : comportement de l'arme de base (vérifié en jeu sur le
// Bubonico Coda le 13/12/2026 : multiplicatif comme le Bubonico)
const coBase = (n) => n.replace(/^(Kuva|Tenet|Coda) /, '').replace(/ Prime$/, '');
const coW = (it) => WF.CO?.[it.n] || WF.CO?.[coBase(it.n)];
function coOf(it, a) {
  const w = coW(it)?.[a.n];
  if (w) return w;
  return /Radial|Explosion|AoE|Detonation/i.test(a.n) ? { m: 'none', p: 0 } : { m: 'add', p: 100 };
}
const CO_TIP =
  "Additif : s'ajoute aux bonus de Dégâts des mods (Dentelure…), comme prévu par le jeu. " +
  'Multiplicatif : multiplie les dégâts déjà moddés (plus fort). % = part des dégâts de base prise en compte (wiki).';
// Attaques du wiki sans équivalent dans les données (WF.CO[arme]['']) : nom français
const CO_WIKI_FR = {
  'Charged AoE Toxin Cloud': 'Nuage toxique (tir chargé)',
  'Normal Attack Hitscan AoE': 'Zone du rayon',
  'Primary Fire Lightning Strikes': 'Éclairs du tir principal',
  'Alt-fire Disk Bonk': 'Disque du tir secondaire',
  'Alt-Fire Turret Bullets': 'Balles de la tourelle',
  'Alt-Fire Grab': 'Saisie (tir secondaire)',
  'Spectral Rapiers': 'Rapières spectrales',
  'Heavy Attack Wave 1': "Onde de l'attaque lourde 1",
  'Heavy Attack Wave 2': "Onde de l'attaque lourde 2",
  'Final Verse Wordwarden': 'Verset Final : Gardien',
  'Light Waves': 'Vagues (attaque légère)',
  'Heavy Waves': 'Vagues (attaque lourde)',
};
const coText = (c) => (c.m === 'none' ? "Ne s'applique pas" : `${c.m === 'mul' ? 'Multiplicatif' : 'Additif'} · ${fnum(c.p)} %`);
// Dégâts totaux avec n statuts sur la cible
function coTotal(d, c, co, n, sum) {
  if (c.m === 'none' || !co.pct || !n) return d.total;
  const x = ((co.pct / 100) * n * c.p) / 100;
  if (c.m === 'mul') return d.total * (1 + x);
  return d.unit * Math.max(0, 1 + (sum.dmg || 0) / 100 + x / (d.kAdd || 1));
}

// ===== src/configurateur/05b-combo.js =====
// Combo de mêlée : multiplicateur, combo initial, efficacité et rythme des attaques lourdes.

// ---------- Combo de mêlée (wiki « Melee Combo », lu le 23/12/2026 ; pas comparé à des dégâts relevés en jeu) ----------
// Un palier tous les 20 points : 2x à 20 … 12x à 220. Le combo ne multiplie PAS les coups normaux : il augmente le critique (Coup de Sang,
// ensemble Gladiateur) et le statut (Blessures Suintantes) de X % par palier au-dessus de 1x, et multiplie l'attaque lourde, qui le dépense.
// `ui.combo` : palier choisi par l'utilisateur (colonne des stats), commun à toutes les mêlées comme `ui.corMax` ; le combo initial est un minimum.
// Clés de `sum` : cini = combo initial, heff = efficacité, cbcc / cbsc = critique / statut par palier, cdur (s) et cdurp (%) = durée, cch = points en plus.
const COMBO_ARMES = { 'Dex Nikana': { pas: 11, max: 11 }, 'Venka Prime': { max: 13 }, Xoris: { infini: true } };
const COMBO_INNE = { 'Synoid Heliocor': 20, 'Furax Wraith': 20, 'Fragor Prime': 30 }; // combo initial de l'arme
const COMBO_REGEN = 40; // points de combo initial rendus par seconde après une attaque lourde
const HEFF_MAX = 90; // efficacité plafonnée (%)
const hasCombo = (it) => isMelee(it) && !rulesOf(it).noCombo;
const comboRule = (it) => ({ pas: 20, max: 12, ...COMBO_ARMES[it.n] });
const comboTier = (it, pts) => {
  const c = comboRule(it);
  return pts < c.pas ? 1 : Math.min(c.max, Math.floor(pts / c.pas + 1e-6) + 1);
};
const comboPick = (it) => Math.max(1, Math.min(comboRule(it).max, Math.round(+ui.combo) || 1));
// Bonus « par palier » : s'arrêtent à 12x (wiki Venka Prime)
const comboSteps = (m) => Math.min(12, m) - 1;

// Effets d'un mod sur le combo (texte anglais au rang max). Les effets sous condition (Réflexe Galvanisé) sont dans COND.
const comboMemo = new WeakMap(); // relu des milliers de fois par « Build auto »
function comboFx(m) {
  const hit = comboMemo.get(m);
  if (hit) return hit;
  const out = [],
    e = m.e || '';
  const get = (re, k, sign = 1) => {
    const x = re.exec(e);
    if (x) out.push([k, sign * Number(x[1])]);
  };
  get(/([+-][\d.]+)% Heavy Attack Efficiency/i, 'heff');
  get(/([+-][\d.]+) Initial Combo(?! for)/i, 'cini');
  get(/\+([\d.]+)% Critical Chance stacks with Combo Multiplier/i, 'cbcc');
  get(/\+([\d.]+)% Status Chance per Combo Multiplier/i, 'cbsc');
  get(/([+-][\d.]+)s Combo Duration/i, 'cdur');
  get(/([+-][\d.]+)% Combo Duration/i, 'cdurp');
  get(/([+-][\d.]+)% (?:Additional )?Combo Count Chance(?! (?:while|on))/i, 'cch');
  comboMemo.set(m, out);
  return out;
}
// Ceux qui changent les dégâts (les autres sont affichés seulement)
const COMBO_DPS = new Set(['heff', 'cini', 'cbcc', 'cbsc']);
const comboDpsFx = (m) => comboFx(m).filter(([k]) => COMBO_DPS.has(k));

// État du combo d'un build. m = palier des coups et de l'attaque lourde affichée ; mi = palier donné par le combo initial seul
function comboState(it, sum) {
  const ini = Math.max(0, (sum.cini || 0) + (COMBO_INNE[it.n] || 0)),
    mi = comboTier(it, ini),
    rule = comboRule(it),
    base = it.bs.combo || 5;
  return {
    ini,
    mi,
    m: Math.max(comboPick(it), mi),
    pick: comboPick(it),
    max: rule.max,
    eff: Math.max(0, Math.min(HEFF_MAX, sum.heff || 0)),
    chance: sum.cch || 0,
    dur0: rule.infini ? Infinity : base,
    dur: rule.infini ? Infinity : Math.max(0.1, base * (1 + (sum.cdurp || 0) / 100) + (sum.cdur || 0)),
  };
}
// Attaques lourdes enchaînées avec le combo initial seul. Une attaque toutes les : élan + animation (un coup à la vitesse d'attaque,
// estimation), ou le temps de reconstituer le combo dépensé si c'est plus long. Palier retenu : le plus rentable parmi ceux possibles.
function heavyChain(it, st, hit, wind, speed) {
  const { pas } = comboRule(it),
    act = wind + 1 / Math.max(0.05, speed);
  let best = null;
  for (let m = 1; m <= st.mi; m++) {
    const t = Math.max(act, ((1 - st.eff / 100) * (m - 1) * pas) / COMBO_REGEN),
      v = (hit(m) * m) / t;
    if (!best || v > best.v) best = { v, m, t };
  }
  return best;
}

// ===== src/configurateur/06-stats.js =====
// Calcul principal : computeStats(équipement, build) donne toutes les statistiques affichées.

// ---------- Bonus élémentaire des armes Kuva / Tenet / Coda (25 à 60 %, Valence) ----------
const PG_EL = ['impact', 'heat', 'cold', 'electricity', 'toxin', 'magnetic', 'radiation'];
const PG_MIN = 25,
  PG_MAX = 60;
const isPg = (it) => /^(Kuva|Tenet|Coda) /.test(it.n || '');
const pgOf = (it, b) =>
  isPg(it) && b.pg && PG_EL.includes(b.pg.k) ? { k: b.pg.k, v: Math.min(PG_MAX, Math.max(PG_MIN, Number(b.pg.v) || PG_MIN)) } : null;

// Sections affichées : [{ title, rows: [[libellé, base, valeur, format, plusPetitEstMieux]], dmg }]
// Un mod à effet « en visant » actif dans le build (sous-lignes « En visant » à afficher)
const hasAim = (it, b) =>
  slotsOf(it).some((s) => {
    const eq = b.mods[s.k];
    const m = eq && MOD.get(eq.id);
    return m && condAim(m) && condActive(m, eq, true);
  });

// Explosions d'une arme que le build proposé peut viser (« Attaque » de la fenêtre ✦). Reconnues au nom : `fall` est aussi la baisse
// des dégâts avec la distance. L'attaque principale n'y est pas (déjà le choix par défaut), ni les frappes au sol,
// ni le lancer chargé des glaives (objectif « Attaque lourde »).
const GLAIVE_BOOM = 'Charged Throw Recall Explosion'; // détonation du glaive lancé (chargé) = son attaque lourde
const RADIAL_RE = /Explosion|Radial|AoE|Detonation|Cloud|Blast|Bubble Collapse|Singularity/i;
const mainAtk = (atks) => atks.find((a) => /^(Normal Attack|Default|Normal)$/i.test(a.n)) || atks[0];
const radialsOf = (it) => {
  const l = it?.bs?.atk || [],
    m = mainAtk(l);
  return l.filter(
    (a) => a !== m && RADIAL_RE.test(a.n) && !/Slam|^Charged Throw/i.test(a.n) && Object.values(a.dmg || {}).some((v) => v > 0),
  );
};
// Explosion du tir principal (même cadence) : ses plombs et son chargeur comptent ; sinon tir secondaire, Forme Incarnon… sans rechargement
const radialShared = (it, a) => {
  const m = mainAtk(it.bs.atk);
  return Math.abs(a.spd / m.spd - 1) < 0.05 && !/Alt|Incarnon|Throw|Reload|Air Burst|Headshot|Cluster/i.test(a.n);
};

// Tirs par seconde d'une attaque (wiki Fire Rate) : 1 / (charge + 1 / cadence) ; arcs : 1 / (charge + rechargement) ; Lanka : 1 / charge.
// k, r : multiplicateurs de cadence et de rechargement. Charge au plus 10 fois plus longue. Sans charge : cadence de l'attaque.
const chOf = (it) => WF.EXTRA?.ch?.[it.n];
const isBowCycle = (it, a) => !!(chOf(it)?.b && !/Incarnon/i.test(a.n));
function shotRate(it, a, f0, k = 1, r = 1) {
  const c = chOf(it),
    t = c?.t[a.n] || 0;
  if (!t) return f0 * k;
  const wait = isBowCycle(it, a) ? it.bs.rl / r : c.n ? 0 : f0 * k > 0 ? 1 / (f0 * k) : Infinity;
  return 1 / (t / Math.max(0.1, k) + wait);
}

let noTips = false;
// atk : nom d'une explosion visée ; sections.dps.rad = ses valeurs (mêmes clés que sections.dps)
function computeStats(it, b, aim = false, atk = '') {
  const bs = it.bs;
  if (!bs) return null;
  const { sum, elems } = modEffects(it, b, aim);
  const pc = (k) => Math.max(k === 'rl' ? 0.01 : 0, 1 + (sum[k] || 0) / 100); // gros malus (Riven) : jamais moins de 0
  const cdOf = (a) => Math.max(Math.min(1, a.cd), a.cd * pc('cd')); // un critique ne fait pas moins qu'un coup normal

  if (isFrame(it)) {
    const rules = rulesOf(it);
    const t = frameTotals(it, b);
    const notes = [];
    if (t.effRaw > 175) notes.push('Efficacité plafonnée à 175 %');
    // Arrondi vers le bas, comme dans l'arsenal du jeu
    const fl = (v) => Math.floor(v + 1e-6);
    const tp = frameTips(it, b, t); // bulles comme en jeu
    const secs = [
      {
        title: 'Statistiques',
        sub: 'rang 30',
        notes,
        rows: [
          ['Santé', bs.hp, fl(t.hp), 0],
          ['Boucliers', bs.sh, fl(t.sh), 0, false, '', tp.sh],
          ['Armure', bs.ar, fl(t.ar), 0, false, '', tp.ar],
          ['Énergie', bs.en, fl(t.en), 0, false, '', tp.en],
          ...(rules.speedLabel ? [[rules.speedLabel, bs.spd, t.spd, 2]] : []),
          // Ordre de l'arsenal du jeu (demande de l'utilisateur)
          ...(rules.abilities
            ? [
                ['Durée', 100, t.dur, '%'],
                ['Efficacité', 100, t.eff, '%'],
                ['Portée', 100, t.rng, '%'],
                ['Puissance', 100, t.str, '%'],
              ]
            : []),
        ],
      },
    ];
    secs.arcs = t.extra;
    return secs;
  }
  const arcExtra = weaponArcanes(it, b, sum);

  // Évolutions Incarnon choisies : % additifs avec les mods, stats de base modifiées par attaque (incAttack)
  const chosen = incChosen(it, b);
  let bMag = 0,
    bAmmo = 0,
    sAmmo = 0;
  for (const { fx } of chosen)
    for (const x of fx) {
      if (x.sum) sum[x.k] = (sum[x.k] || 0) + x.v;
      else if (x.k === 'bmag') bMag += x.v;
      else if (x.k === 'bammo') bAmmo += x.v;
      else if (x.k === 'sammo') sAmmo = x.v;
    }
  // Canonnade semi-auto : cadence de tir fixée à celle de l'arme, bonus et malus ignorés (wiki Semi-Rifle Cannonade)
  if (Object.values(b.mods).some((e) => CANNON_RE.test(MOD.get(e.id)?.n || ''))) sum.fr = 0;
  // Combo : bonus par palier ajoutés au critique et au statut des coups ; refaits pour chaque palier de l'attaque lourde (ccHeavy)
  const cb = hasCombo(it) ? comboState(it, sum) : null;
  const comboCC = cb ? (sum.cbcc || 0) * comboSteps(cb.m) : 0;
  if (cb) {
    sum.cc = (sum.cc || 0) + comboCC;
    sum.sc = (sum.sc || 0) + (sum.cbsc || 0) * comboSteps(cb.m);
  }
  const atks0 = bs.atk && bs.atk.length ? bs.atk : [{ n: 'Normal Attack', spd: bs.fr, cc: bs.cc, cd: bs.cd, sc: bs.sc, dmg: bs.dmg || {} }];
  const atks = atks0.map((a) => incAttack(a, chosen));
  const main = mainAtk(atks);
  const o = main._o;
  const pg = pgOf(it, b);
  // Compression Principale : effet par attaque ; hit(a) = dégâts de l'attaque, cet effet compris
  const compA = (a) => compOf(it, a, atks, sum),
    hit = (a) => hitDamage(a, compA(a), sum, elems, pg),
    magAe = (a) => 1 / (1 - (compA(a)?.ae || 0) / 100); // coups par chargeur en plus (Efficacité des Munitions)
  const md = hit(main);
  const base0 = Object.values(o.dmg).reduce((s, v) => s + v, 0);
  const ratio = base0 ? md.total / base0 : 1;
  // Chances finales : base × mods + bonus fixe après les mods (évolutions Incarnon)
  const ccOf = (a) => a.cc * pc('cc') + (a.ccF || 0);
  const scOf = (a) => a.sc * pc('sc') + (a.scF || 0);
  // Bulle de « Statut », comme en jeu : chance de chaque type = chance de statut × sa part dans les dégâts
  const scTip = (sc, d) => {
    if (noTips) return '';
    const l = Object.entries(d.out)
      .filter(([, v]) => v > 0)
      .sort((x, y) => y[1] - x[1]);
    if (!(sc > 0) || !l.length) return '';
    return tipBox('Chance par type de statut', 'Répartie selon la part de chaque type dans les dégâts, pour chaque projectile ou coup.', [
      ...l.map(([k, v]) => `${dmgIcon(k)}${ELEM_FR[k] || k} : <b>${fnum((sc * 100 * v) / d.total)} %</b>`),
      ...(sc > 1 ? ["Au-dessus de 100 % au total : un statut assuré, et une chance d'en infliger un de plus."] : []),
    ]);
  };
  const critRows = (a, d) => [
    ['Chances de critique', a._o.cc * 100, ccOf(a) * 100, '%'],
    ['Dégâts critiques', a._o.cd, cdOf(a), 'x'],
    ['Statut', a._o.sc * 100, scOf(a) * 100, '%', false, '', scTip(scOf(a), d)],
  ];
  const sections = [];
  sections.dps = { main: 0, inc: 0, heavy: 0, hdps: 0, status: 0, armor: 0 }; // valeurs de référence (gain des mods et arcanes, GOALS)
  sections.dps.el = md.out; // types de dégâts de l'attaque principale (contrôle des éléments du build proposé, autoBuild)
  const melee = isMelee(it);
  const co = coSources(it, b);
  const coN = Math.min(CO_MAX, Math.max(0, b.coN || 0));
  const coF = md.total ? coTotal(md, coOf(it, main), co, coN, sum) / md.total : 1; // facteur sur l'attaque principale
  // Effets de statut de l'attaque principale. Kohm : « Single Pellet » porte le statut de tous les plombs réunis, d'où bs.sc
  const pellet = main.n === 'Single Pellet';
  // Tirs (ou coups) par seconde de l'attaque principale, charge comprise : sans mod, avec les mods
  const f0 = melee ? bs.fr : shotRate(it, main, bs.fr),
    f1 = melee ? bs.fr * pc('fr') : shotRate(it, main, bs.fr, pc('fr'), pc('rl'));
  const d00 = attackDamage(o.dmg, {}, [], null),
    stB = statusRatio(d00, {}, [], pellet ? bs.sc : o.sc, o.cc, f0),
    st0 = stB.r;
  const st1 = statusRatio(md, sum, elems, pellet ? bs.sc * pc('sc') : scOf(main), ccOf(main), f1);
  // Surcharge d'État : ajoutée aux dégâts directs seulement (prudent)
  const statusRows = (d0, d1) => {
    sections.dps.status = d1 * (1 + st1.r / (coF || 1));
    const all = noTips
      ? []
      : Object.entries(st1.by)
          .filter(([, v]) => v > 0)
          .sort((a, c) => c[1] - a[1])
          .map(([k, v]) => `${ELEM_FR[k] || k} : <b>${Math.round((d1 * v) / (coF || 1)).toLocaleString('fr-FR')}</b> par seconde`);
    const per = (v, dmg, cc, cd) => (dmg > 0 ? v / (dmg * (1 + cc * (cd - 1))) : 0); // coups par seconde, rechargement compris
    const a0 = armorDps(d00, {}, pellet ? bs.sc : o.sc, per(d0, base0, o.cc, o.cd), d0, stB);
    const a1 = armorDps(
      md,
      sum,
      pellet ? bs.sc * pc('sc') : scOf(main),
      per(d1, md.total * coF, ccOf(main), cdOf(main)),
      d1,
      st1,
      1 / (coF || 1),
    );
    sections.dps.armor = a1.v;
    sections.dps.arm = a1;
    return [
      [
        'DPS avec statuts',
        d0 * (1 + st0),
        sections.dps.status,
        0,
        false,
        '',
        noTips
          ? ''
          : tipBox(
              'DPS avec effets de statut',
              'Dégâts directs, plus les dégâts dans la durée des effets de statut (saignement, Feu, Poison, Électrique, Gaz, Explosif).',
              [
                ...all,
                'Estimation : cible qui survit assez longtemps pour subir tous les effets.',
                "Non comptés : Viral, Magnétique, Corrosif, armure de la cible et statuts garantis de l'arme.",
              ],
            ),
      ],
      [
        'DPS contre armure',
        a0.v,
        a1.v,
        0,
        false,
        '',
        noTips
          ? ''
          : tipBox(
              "DPS contre une cible à 2700 d'armure",
              "Dégâts directs et effets de statut, avec les cumuls que l'arme peut maintenir seule.",
              [
                `Estimation : ${armorTxt(a1)}.`,
                "Viral : jusqu'à +325 %. Corrosif et Feu retirent de l'armure. Le saignement l'ignore.",
                'Suppose que la cible survit assez longtemps, sans boucliers. Magnétique non compté.',
              ],
            ),
      ],
    ];
  };

  if (melee) {
    const dps = (d, a, f) => d * (1 + ccOf(a) * (cdOf(a) - 1)) * f;
    sections.dps.main = dps(md.total * coF, main, bs.fr * pc('fr'));
    sections.push({
      title: 'Mêlée',
      rows: [
        ["Vitesse d'attaque", bs.fr, bs.fr * pc('fr'), 2],
        ['Portée', bs.rng, bs.rng + (sum.rngf || 0), 'm'],
        ...((main.slam ?? bs.slam) ? [['Frappe au sol', main.slam ?? bs.slam, (main.slam ?? bs.slam) * ratio, 1]] : []),
        ...((main.slide ?? bs.slide) ? [['Attaque glissée', main.slide ?? bs.slide, (main.slide ?? bs.slide) * ratio, 1]] : []),
        ...(bs.ft ? [['Enchaînement', bs.ft * 100, bs.ft * 100, '%']] : []),
        ['Dégâts par seconde', base0 * (1 + o.cc * (o.cd - 1)) * bs.fr, dps(md.total * coF, main, bs.fr * pc('fr')), 0],
        ...statusRows(base0 * (1 + o.cc * (o.cd - 1)) * bs.fr, sections.dps.main),
      ],
    });
    if (cb) {
      sections.combo = cb;
      const inne = COMBO_INNE[it.n] || 0;
      sections.push({
        title: 'Combo',
        rows: [
          [
            'Combo initial',
            inne,
            cb.ini,
            0,
            false,
            '',
            noTips
              ? ''
              : tipBox('Combo initial', `Points de combo toujours disponibles : <b>${Math.floor(cb.ini)}</b>, soit <b>${cb.mi}x</b>.`, [
                  `Un palier tous les ${comboRule(it).pas} points, jusqu'à ${cb.max}x.`,
                  `Après une attaque lourde, ils reviennent à raison de ${COMBO_REGEN} par seconde.`,
                ]),
          ],
          cb.dur === Infinity ? ['Durée du combo', 0, 'illimitée', 'txt'] : ['Durée du combo', cb.dur0, cb.dur, 's'],
          [
            'Efficacité attaque lourde',
            0,
            cb.eff,
            '%',
            false,
            '',
            noTips
              ? ''
              : tipBox('Efficacité des attaques lourdes', 'Part du combo gardée après une attaque lourde (plafond du jeu : 90 %).', [
                  ...((sum.heff || 0) > HEFF_MAX ? [`Ton build atteint ${fnum(sum.heff)} % : le surplus est perdu.`] : []),
                ]),
          ],
          ...(cb.chance ? [['Points de combo en plus', 0, cb.chance, '%']] : []),
        ],
      });
    }
    if (bs.heavy) {
      // Glaives : l'attaque lourde est la détonation du lancer (chargé) ; le coup direct n'a pas ces bonus (wiki)
      const boom = atks.find((x) => x.n === GLAIVE_BOOM);
      const h = boom || main,
        sumH = { ...sum, dmg: (sum.dmg || 0) + (sum.hdmg || 0) };
      const dm = attackDamage(main.dmg, sumH, elems, pg),
        dh = boom ? attackDamage(boom.dmg, sumH, elems, pg) : dm,
        rH = base0 ? dm.total / base0 : 1;
      const h0 = boom ? Object.values(boom._o.dmg).reduce((x, v) => x + v, 0) : bs.heavy,
        h1 = boom ? dh.total : bs.heavy * rH;
      const ccHeavy = (m) =>
        h.cc * Math.max(0, 1 + ((sum.cc || 0) - comboCC + (sum.cbcc || 0) * (cb ? comboSteps(m) : 0) + (sum.hcc || 0)) / 100) +
        (h.ccF || 0);
      const mH = cb ? cb.m : 1,
        ccH = ccHeavy(mH);
      const avg = (d, cc, cd) => d * (1 + cc * (cd - 1));
      sections.dps.heavy = avg(h1, ccH, cdOf(h)) * mH;
      const wind = bs.wind ? bs.wind / Math.max(0.01, 1 + (sum.hwind || 0) / 100) : 0;
      // Enchaînées : sans mod (combo initial de l'arme seul), puis avec le build. Pas pour un glaive (durée du lancer inconnue)
      const chain = cb && wind && !boom ? heavyChain(it, cb, (m) => avg(h1, ccHeavy(m), cdOf(h)), wind, bs.fr * pc('fr')) : null;
      const chain0 = chain && heavyChain(it, comboState(it, {}), () => avg(h0, h._o.cc, h._o.cd), bs.wind, bs.fr);
      if (chain) sections.dps.hdps = chain.v;
      sections.push({
        title: 'Attaque lourde',
        sub: boom ? 'lancer chargé + détonation' : '',
        rows: [
          [
            boom ? 'Détonation' : 'Dégâts',
            h0,
            h1,
            1,
            false,
            '',
            tipBox(
              boom ? 'Détonation du glaive' : "Dégâts de l'attaque lourde",
              "Sans le multiplicateur de combo, comme dans l'arsenal : voir « Moyenne à … de combo » plus bas.",
              [
                "« Dégâts de Mêlée sur Attaque Lourde » (Coup Mortel, Riven) s'additionne à Point de Pression.",
                ...(boom ? ["Valeurs du lancer chargé. Le coup direct du glaive n'a pas les bonus d'attaque lourde."] : []),
              ],
            ),
          ],
          [
            'Chances de critique',
            h._o.cc * 100,
            ccH * 100,
            '%',
            false,
            '',
            tipBox(
              'Chances de critique en attaque lourde',
              'Les bonus « x2 pour les Attaques Lourdes » (Acier Véritable et ses variantes, Riven) comptent deux fois.',
              boom ? ["Bug du jeu signalé par le wiki : pas doublées si le glaive a été lancé en l'air."] : [],
            ),
          ],
          ['Dégâts critiques', h._o.cd, cdOf(h), 'x'],
          ['Moyenne avec critiques', avg(h0, h._o.cc, h._o.cd), avg(h1, ccH, cdOf(h)), 0],
          ...(mH > 1 ? [[`Moyenne à ${mH}x de combo`, avg(h0, h._o.cc, h._o.cd), sections.dps.heavy, 0]] : []),
          ...(chain
            ? [
                [
                  'DPS attaque lourde',
                  chain0.v,
                  chain.v,
                  0,
                  false,
                  '',
                  noTips
                    ? ''
                    : tipBox('Attaques lourdes enchaînées', 'Avec le combo initial seul, sans frapper normalement entre deux.', [
                        `Ici : une attaque à <b>${chain.m}x</b> toutes les <b>${fnum(chain.t)} s</b>.`,
                        `Combo initial : ${COMBO_REGEN} points rendus par seconde. L'efficacité réduit les points dépensés, donc l'attente.`,
                        "Estimation : durée d'une attaque = élan + un coup à ta vitesse d'attaque.",
                      ]),
                ],
              ]
            : []),
          ...(bs.hslam ? [['Frappe au sol', bs.hslam, bs.hslam * rH, 1]] : []),
          ...(bs.wind ? [['Élan', bs.wind, wind, 's', true]] : []),
        ],
        dmg: boom ? dh : undefined,
      });
    }
  } else {
    const fr = f1,
      ch = chOf(it),
      ct = ch?.t[main.n] || 0,
      bow = !!ct && isBowCycle(it, main),
      ms = (bs.ms || 1) * pc('ms');
    const mag = Math.max(1, Math.round((bs.mag + bMag) * pc('mag'))),
      rl = bs.rl / pc('rl');
    const burst = (d, a, f, m) => d * m * (1 + ccOf(a) * (cdOf(a) - 1)) * f;
    const b0 = base0 * (bs.ms || 1) * (1 + o.cc * (o.cd - 1)) * f0;
    const b1 = burst(md.total * coF, main, fr, ms);
    const rows = [
      [
        'Cadence de tir',
        f0,
        fr,
        2,
        false,
        '',
        ct && !noTips
          ? tipBox(
              'Cadence du tir chargé',
              bow
                ? 'Arc : charge, puis rechargement à chaque tir.'
                : ch.n
                  ? 'Temps de charge seul : pas de délai entre deux tirs.'
                  : 'Temps de charge, puis délai entre deux tirs.',
              [
                it.wt === 'Bow'
                  ? 'Les bonus de cadence réduisent la charge et comptent double sur les arcs.'
                  : 'Les bonus de cadence réduisent la charge.',
              ],
            )
          : '',
      ],
      ...(ct ? [['Temps de charge', ct, ct / Math.max(0.1, pc('fr')), 's', true]] : []),
      ['Multitir', bs.ms || 1, ms, 2],
    ];
    if (bs.mag) rows.push(['Chargeur', bs.mag, mag, 0], ['Rechargement', bs.rl, rl, 's', true]);
    // Munitions max (réserve, chargeur non compris) : arrondi vers le bas (wiki Trick Mag / Ammo Drum) ; absentes des armes à batterie
    // Arch-gun dans l'espace : pas de réserve (le chargeur se recharge tout seul)
    const am = it.bsS && it.bs !== it.bsS ? 0 : WF.EXTRA?.am?.[it.n];
    if (am) rows.push(['Munitions max', am, Math.floor(((sAmmo || am) + bAmmo) * pc('ammo') + 1e-6), 0]);
    rows.push(['Dégâts par seconde', b0, b1, 0]);
    sections.dps.main = b1;
    if (bs.mag && fr > 0) {
      // Arcs : le rechargement est déjà dans la cadence
      const sus = (bb, m, f, r0) => (bow || (ct && ch.r) ? bb : (bb * (m / f)) / (m / f + r0));
      sections.dps.main = sus(b1, mag * magAe(main), fr, rl);
      rows.push(['DPS avec rechargement', sus(b0, bs.mag, f0, bs.rl), sus(b1, mag * magAe(main), fr, rl), 0]);
      rows.push(...statusRows(sus(b0, bs.mag, f0, bs.rl), sections.dps.main));
    } else rows.push(...statusRows(b0, b1));
    sections.push({ title: 'Arme', rows });
  }

  const ra = atk && atks.find((x) => x.n === atk);
  if (ra) {
    const dr = hit(ra),
      c = coOf(it, ra),
      tot = coTotal(dr, c, co, coN, sum);
    let v = tot * (1 + ccOf(ra) * (cdOf(ra) - 1)); // dégâts moyens d'une explosion (mêlée : on s'arrête là)
    const f = melee ? bs.fr : shotRate(it, ra, ra.spd, pc('fr'), pc('rl'));
    let hits = melee ? bs.fr * pc('fr') : 0;
    if (!melee) {
      const own = radialShared(it, ra);
      v *= f * pc('ms') * (own ? bs.ms || 1 : WF.EXTRA?.inc?.[it.n]?.[ra.n] || 1);
      const c1 = chOf(it),
        charged = c1?.t[ra.n] > 0;
      if (own && bs.mag && f > 0 && !(charged && (c1.r || isBowCycle(it, ra)))) {
        const t = (Math.max(1, Math.round((bs.mag + bMag) * pc('mag'))) * magAe(ra)) / f;
        v *= t / (t + bs.rl / pc('rl'));
      }
      const one = tot * (1 + ccOf(ra) * (cdOf(ra) - 1));
      hits = one > 0 ? v / one : 0;
    }
    const st = statusRatio(dr, sum, elems, scOf(ra), ccOf(ra), f);
    const ar = armorDps(dr, sum, scOf(ra), hits, v, st, tot ? dr.total / tot : 1);
    sections.dps.rad = {
      main: v,
      status: v * (1 + st.r * (tot ? dr.total / tot : 1)),
      armor: ar.v,
      arm: ar,
      inc: 0,
      heavy: 0,
      hdps: 0,
      el: dr.out,
    };
  }

  // Une section par attaque (attaque normale, lancer, attaque radiale…), sans les doublons ni les frappes au sol
  const seen = new Set();
  for (const a of atks) {
    if (melee && /Slam/i.test(a.n)) continue;
    // Kohm, Kohm Kuva, Kohmak, Kohmak Jumeaux : « Fully Spooled » = mêmes dégâts que l'attaque principale (la cadence
    // pleine est déjà dans le DPS) ; son `fall` (baisse avec la distance) la faisait passer pour une « Attaque radiale »
    if (a !== main && /Fully Spooled/i.test(a.n)) continue; // (Soma Prime : c'est l'attaque principale, gardée)
    if (/^Charged/i.test(a.n) && atks.some((x) => x.n === a.n.replace(/^Charged /i, ''))) continue;
    const title = attackTitle(a, a === main);
    if (seen.has(title)) continue;
    seen.add(title);
    const d = hit(a);
    const rows = critRows(a, d);
    // Forme Incarnon : sa cadence, ses plombs (wiki, WF.EXTRA.inc) et son DPS, explosion du même tir comprise
    if (!melee && incDirect(a)) {
      const same = new Set([a.n, a.n + ' AoE', a.n + ' Radial Attack', a.n.replace(/ Attack$/, ' Radial Attack')]);
      const ms0 = (x) => WF.EXTRA?.inc?.[it.n]?.[x.n] || 1;
      let i0 = 0,
        i1 = 0,
        aoe = false;
      for (const x of atks.filter((y) => same.has(y.n))) {
        const dx = hit(x);
        i0 += Object.values(x._o.dmg).reduce((p, v) => p + v, 0) * ms0(x) * (1 + x._o.cc * (x._o.cd - 1)) * shotRate(it, x, x._o.spd);
        i1 +=
          coTotal(dx, coOf(it, x), co, coN, sum) *
          ms0(x) *
          pc('ms') *
          (1 + ccOf(x) * (cdOf(x) - 1)) *
          shotRate(it, x, x.spd, pc('fr'), pc('rl'));
        if (x !== a) aoe = true;
      }
      rows.unshift(
        ['Cadence de tir', shotRate(it, a, a._o.spd), shotRate(it, a, a.spd, pc('fr'), pc('rl')), 2],
        ['Multitir', ms0(a), ms0(a) * pc('ms'), 2],
        [
          'Dégâts par seconde',
          i0,
          i1,
          0,
          false,
          '',
          tipBox('DPS de la Forme Incarnon', aoe ? 'Tir direct et explosion du même tir, additionnés.' : 'Tir direct.', [
            "Sans rechargement : compté tant qu'il reste des charges Incarnon.",
            'Critiques en moyenne, sans les dégâts des effets de statut.',
          ]),
        ],
      );
      sections.dps.inc ||= i1;
    }
    // Rayon d'explosion : % (Tempête de Feu, Fulmination) puis mètres fixes (Retour rapide volatil +3)
    const boom = a.fall && !incDirect(a) && (a === main || !shotName(a));
    const comp = compA(a);
    if (boom)
      rows.push([
        'Portée',
        a.fall.e,
        (a.fall.e * pc('radp') + (sum.radf || 0)) * (comp && !comp.keep && RADIAL_RE.test(a.n) ? COMP_KEEP : 1),
        'm',
      ]);
    if (comp) rows.push(['Efficacité des munitions', 0, comp.ae, '%']);
    // Surcharge d'État : comportement de l'attaque, puis total avec les statuts choisis
    const c = coOf(it, a);
    const after = boom && a.fall.r != null ? [['Diminution', a.fall.r * 100, a.fall.r * 100, '%', true]] : [];
    after.push(["Surcharge d'État", 0, coText(c), 'txt', false, CO_TIP]);
    // coRow(n) : la même ligne pour un autre nombre de statuts (fenêtre « Comparer »)
    const coRow = (n) =>
      c.m === 'none' ? null : [`Dégâts totaux avec ${n} statut${n > 1 ? 's' : ''}`, d.total, coTotal(d, c, co, n, sum), 1];
    if (co.pct && coN && c.m !== 'none') after.push(coRow(coN));
    sections.push({ title, rows, dmg: d, after, coRow });
    if (sections.length >= (cb ? 8 : 7)) break; // « Combo » en plus pour les mêlées
  }
  sections.arcs = arcExtra;
  sections.co = { ...co, n: coN, other: coW(it)?.[''] || [] };
  return sections;
}

// ===== src/configurateur/07-bulles-stats.js =====
// Bulles des statistiques Santé, Boucliers, Armure et Énergie.

// ---------- Bulles Boucliers / Armure / Énergie (mêmes informations qu'en jeu) ----------
// Formules du wiki (Shield, Energy, Armor), vérifiées sur les captures de l'utilisateur (15/12/2026) : 370 boucliers →
// 1,4 s et 33,5/s ; 282 d'armure → 48,5 % ; énergie de départ 50 sans capacité libre.
const tipBox = (title, intro, lines) =>
  `<div class="tip-ab-name">${title}</div><p class="tip-ab-desc">${intro}</p>` +
  (lines.length ? `<div class="tip-game">${lines.map((l) => `<p>${l}</p>`).join('')}</div>` : '');
// Somme d'un effet lu dans le texte anglais des mods posés (valeur au rang) : [total, noms]
function modSum(it, b, re) {
  let v = 0;
  const names = [];
  for (const s of slotsOf(it)) {
    const eq = b.mods[s.k],
      m = eq && MOD.get(eq.id),
      x = m && m.t === 'wf' && !augTarget(m) && re.exec(m.e || '');
    if (x) {
      v += (Number(x[1]) * (eq.r + 1)) / (m.m + 1);
      names.push(m.f);
    }
  }
  return [v, names];
}
function frameTips(it, b, t) {
  const n1 = (v) => `<b>${fnum(v)}</b>`,
    from = (l) => (l.length ? ` <small>(${l.map(esc).join(', ')})</small>` : '');
  const sh = Math.floor(t.sh + 1e-6),
    ar = Math.floor(t.ar + 1e-6),
    en = Math.floor(t.en + 1e-6);
  const [rec, recN] = modSum(it, b, /\+([\d.]+)% Shield Recharge(?! Delay)/i);
  const [del, delN] = modSum(it, b, /-([\d.]+)% Shield Recharge Delay/i);
  const cataly = Object.values(b.mods).some((e) => MOD.get(e.id)?.n === 'Catalyzing Shields');
  const hild = /^Hildryn/.test(it.n);
  const gate = hild ? 3.5 : cataly ? 1.33 : sh < 53 ? sh / 180 + 1 / 3 : sh <= 1150 ? (sh / 350) ** 0.65 + 1 / 3 : 2.5;
  const k = 1 - Math.min(80, del) / 100;
  const out = {};
  out.sh =
    sh <= 0
      ? tipBox('Boucliers', 'Pas de Boucliers avec cette configuration.', [])
      : tipBox(
          'Boucliers',
          "Les Boucliers réduisent les dégâts de <b>50 %</b> pour tous les types de dégâts, à l'exception du Poison, qui contourne les Boucliers.",
          [
            `En cas de bris de Boucliers, invulnérable pendant ${n1(gate)} s ou jusqu'à ce que les Boucliers soient récupérés.${hild ? ' <small>(durée propre à Hildryn)</small>' : cataly ? ' <small>(durée fixée par les Boucliers Catalysants)</small>' : sh >= 1150 ? ' <small>(maximum atteint)</small>' : ''}`,
            `Rechargement après ${n1(k)} s sans subir de dégâts, ${n1(4 * k)} s si les Boucliers ont été vidés.${from(delN)}`,
            `Rechargement de ${n1((15 + 0.05 * sh) * (1 + rec / 100))} points par seconde.${from(recN)}`,
            ...(/^Gauss/.test(it.n) ? ['<small>Le passif de Gauss accélère la recharge selon sa batterie : non compté ici.</small>'] : []),
          ],
        );
  out.ar = tipBox('Armure', `Réduit les Dégâts à la Santé de ${n1((ar / (ar + 300)) * 100)} %.`, [
    "Les Boucliers ne sont pas affectés par l'Armure.",
  ]);
  if (rulesOf(it).energyTip) {
    if (en <= 0) out.en = tipBox('Énergie', "Cette Warframe n'utilise pas d'Énergie.", []);
    else {
      const base = WF.EXTRA?.en?.[it.n] ?? 50,
        free = Math.max(0, capacity(it, b).left);
      const [prep, prepN] = modSum(it, b, /\+([\d.]+)% Maximum Energy is filled on Spawn/i);
      const amb = shardTotals(b).find((x) => x.bo.k === 'ien')?.v || 0;
      const [reg, regN] = modSum(it, b, /\+([\d.]+) Energy Regen\/s/i);
      const harrow = /^Harrow/.test(it.n);
      const start = harrow ? en : Math.min(en, base + 5 * free + (en * (prep + amb)) / 100);
      const parts = [
        `${fnum(base)} de base`,
        ...(free ? [`${fnum(5 * free)} pour ${free} de capacité libre`] : []),
        ...(prep ? [`${fnum(prep)} % de l'Énergie max (${prepN.map(esc).join(', ')})`] : []),
        ...(amb ? [`${fnum(amb)} % de l'Énergie max (fragments)`] : []),
      ];
      out.en = tipBox('Énergie', "La Capacité de Mod non utilisée augmente la quantité d'Énergie de la Warframe au début des missions.", [
        `Début de mission avec ${n1(Math.floor(start))} points d'Énergie. <small>(${harrow ? 'passif de Harrow : Énergie pleine' : parts.join(' + ') + (start >= en ? " ; limité à l'Énergie max" : '')})</small>`,
        `Énergie récupérée : ${n1(reg)} par seconde.${from(regN)}`,
      ]);
    }
  }
  return out;
}

// ===== src/configurateur/08-gains.js =====
// Gain de DPS de chaque mod ou arcane, selon l'objectif choisi.

// ---------- Gain d'un mod de la liste ou d'une arcane ----------
// Objectif au choix (`ui.goal`, demande de l'utilisateur du 20/12/2026) : DPS (avec rechargement à distance), attaque lourde (dégâts moyens
// d'un coup) ou DPS contre armure ; mêmes calculs que la colonne des stats. Le mod est posé là où un clic le mettrait ; sans
// emplacement libre, à la place du mod qui donne le meilleur résultat. Effet conditionnel (⚡, en visant) : compté comme si la
// condition était remplie, et signalé.
// Tri du 22/12/2026 (choix de l'utilisateur) : « contre armure » par défaut ; « DPS avec statuts » n'est plus un objectif, seulement une ligne des stats.
const GOALS = {
  armor: { l: 'DPS contre armure', s: 'DPS armure', k: 'armor' },
  dps: { l: 'DPS brut', k: 'main' },
  heavy: { l: 'Attaque lourde', k: 'heavy' },
  hdps: { l: 'DPS attaque lourde', s: 'DPS lourde', k: 'hdps' },
};
// Limites du calcul, visibles sous « Objectif » et dans la fenêtre des arcanes (demande de l'utilisateur)
const ARMOR_NOTE =
  "Estimation : cible à 2700 d'armure, sans boucliers, qui survit assez longtemps. Cumuls de Viral et de Corrosif et retrait d'armure du Feu : ce que l'arme peut maintenir seule. Non comptés : Magnétique, pouvoirs et équipiers.";
const GOAL_NOTE = { armor: ARMOR_NOTE };
const isHeavyGoal = (g) => g === 'heavy' || g === 'hdps'; // pas pour une explosion visée
const isGlaive = (it) => !!it.bs?.atk?.some((a) => a.n === GLAIVE_BOOM);
const goalsOf = (it) =>
  !it || isFrame(it)
    ? []
    : Object.keys(GOALS).filter((g) => !isHeavyGoal(g) || (it.bs?.heavy && (g === 'heavy' || (it.bs.wind && !isGlaive(it))))); // glaives : durée du lancer inconnue
const goalOf = (it) => (goalsOf(it).includes(ui.goal) ? ui.goal : 'armor');
// noTips : bulles d'aide sautées pendant les recherches (des milliers de calculs, seules les valeurs servent)
const dpsVal = (it, b, aim, atk) => {
  noTips = true;
  try {
    const d = computeStats(it, b, aim, atk)?.dps;
    return (atk ? d?.rad : d) || null;
  } finally {
    noTips = false;
  }
};
function dpsGains(it, b, list) {
  const out = new Map();
  if (!it || isFrame(it)) return out;
  const goal = goalOf(it),
    gk = GOALS[goal].k;
  const slots = slotsOf(it).filter((s) => s.kind !== 'stance');
  const b0 = dpsVal(it, b, false),
    a0 = dpsVal(it, b, true);
  if (!b0?.[gk]) return out;
  const used = new Set(Object.values(b.mods).map((e) => e.id));
  for (const m of list) {
    if (
      used.has(m.u) ||
      conflictSlot(it, b, m) ||
      (!m.fx?.length && !COND[m.n] && !heavyFx(m).length && !/Damage per Status Type/i.test(m.e || ''))
    )
      continue;
    const aim = condAim(m),
      cond = !!COND[m.n],
      ref = aim ? a0 : b0;
    const e = { id: m.u, r: m.rr ?? m.m, ...(cond ? { on: true } : {}) };
    const ok = slots.filter((s) => fits(it, m, s)),
      free = ok.filter((s) => !b.mods[s.k]);
    const s =
      ok.find((x) => x.k === target) || (m.x && free.find((x) => x.kind === 'exilus')) || free.find((x) => x.kind !== 'exilus') || free[0];
    let best = null,
      rep = null,
      nb = null;
    for (const x of s ? [s] : ok) {
      const b2 = { ...b, mods: { ...b.mods, [x.k]: e } },
        d = dpsVal(it, b2, aim);
      if (!d) continue;
      // À gain égal (mods sans effet sur l'objectif) : celui qui laisse le plus de capacité
      const same = best && Math.abs(d[gk] - best[gk]) <= 1e-9 * Math.abs(best[gk]);
      if (!best || (same ? capacity(it, b2).left > capacity(it, nb).left : d[gk] > best[gk])) {
        best = d;
        nb = b2;
        rep = b.mods[x.k] ? MOD.get(b.mods[x.k].id) : null;
      }
    }
    if (best)
      out.set(m.u, {
        goal,
        p: (best[gk] / ref[gk] - 1) * 100,
        pi: goal === 'dps' && ref.inc ? (best.inc / ref.inc - 1) * 100 : null,
        d0: ref[gk],
        d1: best[gk],
        cond,
        aim,
        rep,
        b: nb,
        left: capacity(it, nb).left,
      });
  }
  return out;
}
// Forma à ajouter à partir des polarités ACTUELLES du build (elles servent de stock, comme celles d'origine dans bestFormat)
function formaMore(it, b) {
  const p = Object.fromEntries(slotsOf(it).map((s) => [s.k, polOf(b, s)]));
  return bestFormat(
    { ...it, pol: Array.from({ length: 8 }, (_, i) => p['s' + i] || ''), exi: p.exilus || '', st: it.st == null ? it.st : p.stance || '' },
    { ...b, pol: {} },
    false,
    0,
  );
}
// Gain de chaque arcane calculable, par rapport au build SANS arcane (toutes comparables, celle posée comprise), ⚡ au maximum
function arcGains(it, b, list, idx) {
  const out = new Map(),
    goal = goalOf(it),
    gk = GOALS[goal].k;
  if (!goalsOf(it).length) return out;
  const set = (u) => {
    const arc = [...(b.arc || [])],
      arcOn = [...(b.arcOn || [])];
    arc[idx] = u;
    arcOn[idx] = !!u;
    return { ...b, arc, arcOn };
  };
  const ref = dpsVal(it, set(null), false)?.[gk];
  if (!ref) return out;
  for (const a of list) {
    const p = ((dpsVal(it, set(a.u), false)?.[gk] || 0) / ref - 1) * 100;
    if (Math.abs(p) >= 0.05) out.set(a.u, p);
  }
  return out;
}
const pctTxt = (p) => `${p > 0 ? '+' : '−'}${Math.abs(p).toLocaleString('fr-FR', { maximumFractionDigits: Math.abs(p) >= 10 ? 0 : 1 })} %`;
function dpsBadge(g, it = current()) {
  if (!g || (Math.abs(g.p) < 0.05 && !(Math.abs(g.pi || 0) >= 0.05))) return '';
  const n0 = (v) => Math.round(v).toLocaleString('fr-FR');
  const tip =
    `${GOALS[g.goal].l} : ${n0(g.d0)} → ${n0(g.d1)}${g.pi != null ? `\nForme Incarnon : ${Math.abs(g.pi) < 0.05 ? 'inchangée' : pctTxt(g.pi)}` : ''}` +
    (g.rep ? `\nEn remplaçant ${g.rep.f} (aucun emplacement libre)` : '') +
    (g.cond ? `\nSous condition remplie${g.aim ? ' (en visant)' : ''}, cumuls au maximum` : '') +
    (g.goal === 'armor'
      ? '\nEstimation : Viral, Corrosif, Feu et effets de statut compris'
      : g.goal === 'heavy'
        ? `\nDégâts moyens d'un coup, multipliés par le combo (${comboPick(it)}x choisi, ou le combo initial s'il donne plus)`
        : g.goal === 'hdps'
          ? '\nAttaques lourdes enchaînées avec le combo initial (estimation)'
          : '\nSans les dégâts des effets de statut');
  // Cadre en haut à gauche : gain, puis mod à remplacer (demande de l'utilisateur) ; en bas, dépassement de capacité (Forma : fitJobs)
  const foot =
    g.left < 0
      ? `<div class="bd-foot"><span class="bd-nofit" data-fit="${esc(
          g.b &&
            Object.values(g.b.mods)
              .map((e) => e.id)
              .join('|'),
        )}" title="Dépasse la capacité de ${-g.left}">−${-g.left}</span></div>`
      : '';
  return `<span class="bd-dps ${Math.abs(g.p) < 0.05 ? '' : g.p > 0 ? 'up' : 'down'}" title="${esc(tip)}"><b>${Math.abs(g.p) < 0.05 ? '0 %' : pctTxt(g.p)}</b>${g.cond ? '<small>sous condition</small>' : ''}${g.rep ? `<span class="bd-rep">↔ ${esc(g.rep.f)}</span>` : ''}</span>${foot}`;
}

// ===== src/configurateur/09-forma-auto.js =====
// « Forma auto » : polarités qui font tenir le build avec le moins de Forma.

// ---------- Formatage automatique : polarités qui font tenir la configuration avec le moins de Forma ----------
// Les polarités d'origine peuvent changer de place (comme en jeu, Aura comprise ; Posture et Exilus à part : polFixed) ; une polarité d'origine
// inutile reste sur un emplacement (le sien ou un vide de préférence) sauf si une Forma la remplace. Pas d'Omni ; Forma Umbra seulement
// si la configuration ne tient pas sans, ou si ce build en a déjà. À égalité : le plus de polarités restées à leur place.
// noUmb : aucune Forma Umbra (build proposé, case décochée) ; les polarités Umbra d'origine servent toujours
// min : Forma obligatoires (rang 40, voir formaMin) ; jusque-là elles ne coûtent rien de plus, donc placées pour laisser le plus de capacité
function bestFormat(it, b, noUmb = false, min = formaMin(it)) {
  const slots = slotsOf(it),
    cap0 = it.cap * (b.potato === false ? 1 : 2);
  const modAt = (s) => {
    const e = b.mods[s.k],
      m = e && MOD.get(e.id);
    return m ? { s, m, r: e.r } : null;
  };
  const cost = (x, p) => drainOf(x.m, x.r, p, x.s.kind).v;
  const can = (p, s) => p !== 'umbra' || s.kind === 'normal';
  const swap = slots.filter((s) => !polFixed(s));
  const placed = swap.map(modAt).filter(Boolean);
  const empty = swap.filter((s) => !modAt(s));
  const innate = swap.map((s) => s.pol).filter(Boolean);
  const umbHave = swap.filter((s) => polOf(b, s) === 'umbra').length - innate.filter((p) => p === 'umbra').length;
  // Posture et Exilus : polarité d'origine ou celle du mod (une Forma), toutes les combinaisons
  let spec = [{ u: 0, pol: {} }];
  for (const s of slots.filter(polFixed)) {
    const x = modAt(s),
      p = x?.m.p === 'universal' ? s.pol || 'madurai' : x?.m.p, // mod universel : n'importe quelle polarité lui convient
      want = p && p !== s.pol ? p : '';
    const opts = [
      { u: x ? cost(x, s.pol) : 0, pol: { [s.k]: s.pol } },
      ...(want && want !== 'umbra' ? [{ u: cost(x, want), pol: { [s.k]: want } }] : []),
    ];
    spec = spec.flatMap((a) => opts.map((o) => ({ u: a.u + o.u, pol: { ...a.pol, ...o.pol } })));
  }
  // Choix des n polarités d'origine gardées parmi celles qui restent (choix équivalents essayés une seule fois)
  const picks = (pool, n) => {
    const out = new Map(),
      go = (i, cur) => {
        if (cur.length === n) {
          out.set(cur.join(), cur);
          return;
        }
        for (let j = i; j <= pool.length - (n - cur.length); j++) go(j + 1, [...cur, pool[j]]);
      };
    go(0, []);
    return [...out.values()];
  };
  let best = null;
  for (let mask = 0; mask < 1 << placed.length; mask++) {
    const pool = [...innate].sort(),
      pol0 = {},
      rest = [],
      wild = [],
      lack = [];
    let bad = false;
    const put = (x, p) => {
      const j = pool.indexOf(p);
      if (j >= 0) pool.splice(j, 1);
      pol0[x.s.k] = p;
      return j >= 0;
    };
    let f = 0;
    for (let i = 0; i < placed.length && !bad; i++) {
      const x = placed[i],
        p = x.m.p;
      if (!((mask >> i) & 1)) rest.push(x);
      else if (p === 'universal')
        wild.push(x); // n'importe quelle polarité lui convient
      else if (!p || !can(p, x.s)) bad = true;
      else if (pool.includes(p)) put(x, p);
      else lack.push(x);
    }
    // Sans polarité d'origine identique : une Universelle d'origine (jamais pour un mod Umbra), sinon une Forma
    for (const x of lack.sort((a, c) => (c.s.pol === 'universal') - (a.s.pol === 'universal'))) {
      const p = x.m.p;
      if (p !== 'umbra' && pool.includes('universal')) put(x, 'universal');
      else {
        put(x, p);
        f++;
        if (p === 'umbra' && (noUmb || !umbraOk(it))) bad = true;
      }
    }
    if (bad) continue;
    for (const x of wild) {
      const p = pool.includes(x.s.pol) ? x.s.pol : pool.find((q) => can(q, x.s));
      if (p) put(x, p);
      else {
        f++;
        pol0[x.s.k] = 'madurai';
      }
    }
    // Polarités d'origine restantes : écrasées par les Forma posées, puis à leur place, sur les vides, sur le mod le moins pénalisé
    for (const keep of picks(pool, Math.max(0, pool.length - f))) {
      const pol = { ...pol0 },
        left = [...keep],
        free = [...empty];
      const drop = (s) => {
        const j = left.indexOf(s.pol);
        if (!s.pol || j < 0) return false;
        left.splice(j, 1);
        pol[s.k] = s.pol;
        return true;
      };
      for (const s of [...free]) if (drop(s)) free.splice(free.indexOf(s), 1);
      const more = left.filter((p) => {
        const i = free.findIndex((s) => can(p, s));
        if (i < 0) return true;
        pol[free.splice(i, 1)[0].k] = p;
        return false;
      });
      // Plus de vide : sur les mods non assortis, au total le moins pénalisant (0,01 : préférence pour la place d'origine)
      if (more.length) {
        const val = (x, p) => cost(x, p) - cost(x, '') - (x.s.pol === p ? 0.01 : 0);
        let st = new Map([[0, { v: 0, at: [] }]]);
        for (const p of more) {
          const nx = new Map();
          for (const [used, c] of st)
            rest.forEach((x, i) => {
              if ((used >> i) & 1 || !can(p, x.s)) return;
              const k = used | (1 << i),
                v = c.v + val(x, p);
              if (!nx.has(k) || v < nx.get(k).v) nx.set(k, { v, at: [...c.at, i] });
            });
          st = nx;
        }
        const b1 = [...st.values()].sort((a, c) => a.v - c.v)[0];
        b1?.at.forEach((i, n) => {
          pol[rest[i].s.k] = more[n];
        });
      }
      const u = placed.reduce((n, x) => n + cost(x, pol[x.s.k] || ''), 0);
      const kept = swap.filter((s) => (pol[s.k] || '') === s.pol).length;
      const umbra = Math.max(0, Object.values(pol).filter((p) => p === 'umbra').length - innate.filter((p) => p === 'umbra').length);
      for (const sp of spec) {
        const leftCap = cap0 - u - sp.u,
          all = { ...pol, ...sp.pol },
          out = {};
        for (const s of slots) {
          const p = all[s.k] || '';
          if (p !== (s.pol || '')) out[s.k] = p;
        }
        const c = {
          ok: leftCap >= 0,
          umbra,
          more: Math.max(0, umbra - umbHave),
          n: formaSlots(it, { pol: out }).size,
          left: leftCap,
          kept,
          pol: out,
        };
        c.f = Math.max(min, c.n);
        const order = (x) => (x.ok ? [1, -x.more, -x.f, x.left, x.kept] : [0, x.left, -x.f, x.kept, 0]);
        const a = order(c),
          z = best && order(best),
          i = z ? a.findIndex((v, n) => v !== z[n]) : -1;
        if (!best || (i >= 0 && a[i] > z[i])) best = c;
      }
    }
  }
  return best;
}
async function autoFormat(it) {
  const b = getBuild(it);
  if (!Object.keys(b.mods).length)
    return WF.dialog.alert("Pose d'abord des mods : le formatage cherche les polarités qui les font tenir avec le moins de Forma.", {
      title: 'Formatage automatique',
    });
  const r = bestFormat(it, b),
    n0 = formaCount(it, b),
    min = formaMin(it),
    c0 = capacity(it, b).left;
  const fs = (n) => `${n} Forma`;
  const msg =
    `Actuel : ${fs(n0)}, capacité restante ${c0}.\nProposé : ${fs(r.f)}${r.umbra ? ` (dont ${r.umbra} Umbra)` : ''}, capacité restante ${r.left}.` +
    (r.ok ? '' : "\n\nMême ainsi la configuration ne tient pas : baisse le rang d'un mod ou retires-en un.") +
    (b.potato === false ? `\n\nCalculé sans ${isFrame(it) ? 'Réacteur' : 'Catalyseur'}.` : '') +
    (min
      ? `\n\n${min} Forma sont obligatoires pour monter cette arme au rang ${it.cap} : elles sont placées pour laisser le plus de capacité possible.${r.n < min ? ` ${min - r.n} d'entre elles ${min - r.n > 1 ? 'restent libres' : 'reste libre'} : à poser où tu veux.` : ''}`
      : '') +
    '\n\nLes polarités actuelles de ce build seront remplacées.';
  if (!(await WF.dialog.confirm(msg, { title: 'Formatage automatique', ok: 'Appliquer' })) || current() !== it) return;
  editBuild(it).pol = r.pol;
  commit(it);
}

// ===== src/configurateur/10-incarnon.js =====
// Évolutions Incarnon : lecture des textes, effets, attaques.

// ---------- Évolutions Incarnon (wiki, textes anglais) ----------
// Palier I : la Forme Incarnon (description) ; paliers suivants : un choix par palier, enregistré dans b.inc { palier: n° }.
// Genesis : valeurs X / Y propres à chaque variante (Braton, Mk1, Vandal, Prime…). Affichage seulement (pas de calcul).
const INC = WF.INCARNON || { items: {}, pages: {} };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
function incText(pg, it, pk, s) {
  const v = pk.v?.[pg.cols ? pg.cols.indexOf(it.n) : 0];
  return (v ? s.replace(/(?<![A-Za-z])([A-Z])(?![A-Za-z])/g, (m, k) => v[k] ?? m) : s).replace(/%%/g, '%');
}
// Effets chiffrés d'une évolution (texte du wiki, valeurs de la variante) ; les effets conditionnels sont ignorés.
// base : ajouté aux stats de base de l'arme (Genesis « Increase Base … ») ; sum : % additifs avec les mods ;
// flat : ajouté après les mods (« +20% Status Chance » des armes Incarnon, note du wiki) ; co : % par statut.
// Portée (sc) : 'normal' / 'inc' d'après les notes du wiki (« does not apply to the Incarnon form »…), sinon les deux.
const INC_SUM = {
  'Reload Speed': 'rl',
  'Fire Rate': 'fr',
  'Attack Speed': 'fr',
  'Magazine Capacity': 'mag',
  Multishot: 'ms',
  'Critical Damage': 'cd',
  'Status Duration': 'sdur',
};
// Clé « arbre|évolution ». Angstrum, Haven Foray (relevé de l'utilisateur, 10/12/2026, Angstrum Prisma) :
// +50 de base sur la forme normale (300 / 350 avec boucliers) mais +100 en Forme Incarnon (150 / 200) ;
// Paladin Virtue donne bien +75 sur les deux formes.
const INC_FIX = {
  'Angstrum|Haven Foray': (fx) => {
    const i = fx.findIndex((x) => x.k === 'bdmg' && !x.sc);
    if (i >= 0) fx.splice(i, 1, { k: 'bdmg', v: fx[i].v, sc: 'normal' }, { k: 'bdmg', v: fx[i].v * 2, sc: 'inc' });
  },
};
function incEffects(pg, it, pk) {
  const fx = [],
    cond = [],
    labs = [];
  let sc = '';
  const no = pk.no || '';
  if (/(does not|doesn't) (apply|affect)[^.]*Incarnon|only affects (the )?untransformed/i.test(no)) sc = 'normal';
  else if (/only (affects|applies to) (the )?Incarnon Form|does not affect (the )?(normal|untransformed)/i.test(no)) sc = 'inc';
  for (let l of incText(pg, it, pk, pk.d).split('\n')) {
    // « +18%% » : % déjà présent dans la valeur substituée ; « Status » sans « Chance » (Ballistica Prime)
    l = l
      .replace(/^•\s*/, '')
      .replace(/%%/g, '%')
      .replace(/Base Status by/i, 'Base Status Chance by')
      .trim();
    let lsc = sc;
    // « Effect doubles in Incarnon Form » : valeur normale, double en Forme Incarnon
    const dbl = /\.?\s*Effect doubles in Incarnon Form\.?$/i.exec(l);
    if (dbl) {
      l = l.slice(0, dbl.index);
      const m = /^Increase Base (Critical|Status) Chance by \+?([\d.]+)%?$/i.exec(l);
      if (m) {
        const k = /Crit/i.test(m[1]) ? 'bcc' : 'bsc',
          v = parseFloat(m[2]);
        fx.push({ k, v, sc: 'normal' }, { k, v: v * 2, sc: 'inc' });
      }
      continue;
    }
    if (/ for Incarnon Form\.?$/i.test(l)) {
      lsc = 'inc';
      l = l.replace(/ for Incarnon Form\.?$/i, '.');
    }
    // Conditionnel (« On Headshot: … for 12 seconds. Stacks up to 3 times. », « With Overshields: … ») :
    // compté seulement si la coche du palier est activée, au maximum des cumuls (fx.cond)
    if (/^(On |With |While |When |Enemies|Hitting)|Stacks| for \d/i.test(l)) {
      let st = 1,
        lab = '',
        r = l;
      const s = /\.?\s*Stacks(?: up to)? (\d+)\s*(?:x|times)\.?/i.exec(r);
      if (s) {
        st = Number(s[1]);
        r = r.replace(s[0], '.');
      }
      const ci = r.indexOf(':');
      if (ci > 0) {
        lab = r.slice(0, ci).trim();
        r = r.slice(ci + 1).trim();
      }
      r = r.replace(/\s+for \d+(?:\.\d+)?\s*(?:s|seconds?)\b/gi, '');
      const got = [];
      for (const part of r
        .split(/\.(?:\s+|$)/)
        .map((x) => x.trim())
        .filter(Boolean))
        incParse(part, lsc, got);
      got.forEach((x) => {
        x.v *= st;
      });
      if (got.length) {
        cond.push(...got);
        if (lab && !labs.includes(lab)) labs.push(lab);
      }
      continue;
    }
    if (/^(Gain |For each|Reload |Collecting|Impaled)|per projectile|of current|chance to/i.test(l)) continue;
    incParse(l, lsc, fx);
  }
  // Même stat donnée à part « for Incarnon Form » : la valeur sans précision ne vaut que pour la forme normale
  for (const x of fx) if (!x.sc && !x.sum && fx.some((y) => y.k === x.k && y.sc === 'inc')) x.sc = 'normal';
  // Corrections relevées en jeu, absentes du wiki
  INC_FIX[`${INC.items[it.n]}|${pk.n}`]?.(fx);
  fx.cond = cond;
  fx.labs = labs;
  return fx;
}
// Une phrase d'effet → fx (rien si la formulation n'est pas reconnue)
function incParse(l, lsc, fx) {
  const n = (s) => parseFloat(String(s).replace(',', '.'));
  let m;
  if ((m = /^Increase Base Damage by \+?([\d.]+)\.?$/i.exec(l))) fx.push({ k: 'bdmg', v: n(m[1]), sc: lsc });
  else if ((m = /^Increase Base Critical Chance by \+?([\d.]+)%?\.?$/i.exec(l))) fx.push({ k: 'bcc', v: n(m[1]), sc: lsc });
  else if ((m = /^Increase Base Status Chance by \+?([\d.]+)%?\.?$/i.exec(l))) fx.push({ k: 'bsc', v: n(m[1]), sc: lsc });
  else if ((m = /^Increase Base Critical Damage Multiplier by \+?([\d.]+)x?\.?$/i.exec(l))) fx.push({ k: 'bcd', v: n(m[1]), sc: lsc });
  else if ((m = /^(?:Increase Base Magazine Capacity by \+?([\d.]+)|\+?([\d.]+) Base Magazine Capacity)\.?$/i.exec(l)))
    fx.push({ k: 'bmag', v: n(m[1] ?? m[2]), sc: lsc });
  else if ((m = /^Increase Base Ammo Capacity (by|to) \+?([\d.]+?)\.?$/i.exec(l)))
    fx.push({ k: m[1] === 'by' ? 'bammo' : 'sammo', v: n(m[2]), sc: lsc });
  else if ((m = /^([+-]?[\d.]+)% (Critical Chance|Status Chance)\.?$/i.exec(l)))
    fx.push({ k: /Crit/i.test(m[2]) ? 'fcc' : 'fsc', v: n(m[1]), sc: lsc });
  else if (
    (m = /^([+-]?[\d.]+)% (Reload Speed|Fire Rate|Attack Speed|Magazine Capacity|Multishot|Critical Damage|Status Duration)\.?$/i.exec(l))
  )
    fx.push({ k: INC_SUM[Object.keys(INC_SUM).find((x) => x.toLowerCase() === m[2].toLowerCase())], v: n(m[1]), sum: true });
  else if ((m = /^\+([\d.]+) Initial Combo\.?$/i.exec(l))) fx.push({ k: 'cini', v: n(m[1]), sum: true });
  else if ((m = /^\+([\d.]+)% Heavy Attack Efficiency\.?$/i.exec(l))) fx.push({ k: 'heff', v: n(m[1]), sum: true });
  else if ((m = /^\+([\d.]+)% Heavy Attack Wind Up Speed\.?$/i.exec(l))) fx.push({ k: 'hwind', v: n(m[1]), sum: true });
  else if ((m = /^([+-]?[\d.]+) Range\.?$/i.exec(l))) fx.push({ k: 'rngf', v: n(m[1]), sum: true });
  else if ((m = /^([+-]?[\d.]+)% Direct Damage per Status Type affecting the target\.?$/i.exec(l))) fx.push({ k: 'co', v: n(m[1]) });
}
const INC_LBL = {
  bdmg: 'dégâts de base',
  bcc: '% de critique de base',
  bsc: '% de statut de base',
  bcd: 'x multiplicateur critique de base',
  bmag: ' au chargeur de base',
  bammo: ' aux munitions max de base',
  sammo: ' munitions max de base',
  fcc: ' % de critique (après les mods)',
  fsc: ' % de statut (après les mods)',
  rl: ' % de rechargement',
  fr: ' % de cadence / vitesse',
  mag: ' % de chargeur',
  ms: ' % de multitir',
  cd: ' % de dégâts critiques',
  sdur: ' % de durée de statut',
  rngf: ' m de portée',
  cini: ' de combo initial',
  heff: " % d'efficacité des attaques lourdes",
  hwind: " % de vitesse d'élan",
  co: ' % de dégâts par statut',
};
const incFxText = (fx) =>
  fx
    .map(
      (x) =>
        `${x.v > 0 && x.k !== 'sammo' ? '+' : ''}${fnum(x.v)}${['bdmg'].includes(x.k) ? ' ' : ''}${INC_LBL[x.k]}${x.sc === 'normal' ? ' (forme normale)' : x.sc === 'inc' ? ' (Forme Incarnon)' : ''}`,
    )
    .join(', ');
// Évolutions choisies du build : [{ pk, fx }]
function incChosen(it, b) {
  const pg = INC.pages[INC.items[it.n]];
  if (!pg || !b.inc) return [];
  const out = [];
  for (const t of pg.tiers) {
    const pk = t.t > 1 && t.p[b.inc[t.t]];
    if (!pk) continue;
    const fx = incEffects(pg, it, pk);
    // Coche « condition remplie » du palier (b.incOn) : effets conditionnels comptés en plus
    out.push({ pk, fx: b.incOn?.[t.t] ? [...fx, ...fx.cond] : fx });
  }
  return out;
}
// Attaque modifiée par les évolutions (copie ; a._o = attaque d'origine pour la colonne « avant »)
function incAttack(a, chosen) {
  const isInc = /Incarnon/i.test(a.n || '');
  const out = { ...a, dmg: { ...a.dmg }, _o: a, ccF: 0, scF: 0 };
  for (const { fx } of chosen)
    for (const x of fx) {
      if (x.sum || x.k === 'co' || /^(bmag|bammo|sammo)$/.test(x.k)) continue;
      if ((x.sc === 'normal' && isInc) || (x.sc === 'inc' && !isInc)) continue;
      if (x.k === 'bdmg') {
        const tot = Object.values(out.dmg).reduce((s, v) => s + v, 0);
        if (tot > 0) for (const k of Object.keys(out.dmg)) out.dmg[k] *= (tot + x.v) / tot;
      } else if (x.k === 'bcc') out.cc += x.v / 100;
      else if (x.k === 'bsc') out.sc += x.v / 100;
      else if (x.k === 'bcd') out.cd += x.v;
      else if (x.k === 'fcc') out.ccF += x.v / 100;
      else if (x.k === 'fsc') out.scF += x.v / 100;
    }
  return out;
}

function incarnonHtml(it, b) {
  const pg = INC.pages[INC.items[it.n]];
  if (!pg) return '';
  const sel = b.inc || {};
  const tip = (t, pk) => `<div class="tip-ab-name">${ROMAN[t.t]}. ${esc(pk.n)}</div>
      <p class="tip-ab-desc">${esc(incText(pg, it, pk, pk.d)).replace(/\n/g, '<br>')}</p>
      ${
        t.t > 1
          ? (() => {
              const fx = incEffects(pg, it, pk);
              return (
                (fx.length ? `<div class="tip-sec inc">Compté dans les stats</div><p class="tip-ab-desc">${esc(incFxText(fx))}</p>` : '') +
                (fx.cond.length
                  ? `<div class="tip-sec inc">Avec la coche « condition remplie »</div><p class="tip-ab-desc">${esc(incFxText(fx.cond))}</p>`
                  : '') +
                (!fx.length && !fx.cond.length ? '<p class="tip-ab-desc muted">Sans stat affichée : non compté dans les stats.</p>' : '')
              );
            })()
          : ''
      }
      ${pk.no ? `<div class="tip-sec">Notes</div><p class="tip-ab-desc muted">${esc(pk.no).replace(/\n/g, '<br>')}</p>` : ''}
      ${t.c ? `<div class="tip-sec">Défi</div><p class="tip-ab-desc muted">${esc(t.c)}</p>` : ''}`;
  const ico = (pk) => (pk.img ? `<img src="${U(`img/incarnon/${encodeURIComponent(pk.img)}`)}" alt="">` : '');
  const rows = pg.tiers
    .map((t) => {
      if (t.t === 1) {
        const pk = t.p[0];
        return `<div class="bd-inc-tier first"><span class="bd-inc-num">I</span>
          <span class="bd-inc-ico on" data-tip-html="${esc(tip(t, pk))}">${ico(pk)}</span>
          <div class="bd-inc-desc">${esc(incText(pg, it, pk, pk.d)).replace(/\n/g, '<br>')}</div></div>`;
      }
      const cur = sel[t.t];
      // Évolution choisie à effet conditionnel : coche sous le palier pour le compter (au maximum des cumuls)
      const cfx = cur != null && t.p[cur] ? incEffects(pg, it, t.p[cur]) : null;
      const on = !!b.incOn?.[t.t];
      const cond = cfx?.cond.length
        ? `<button class="bd-inc-cond ${on ? 'on' : ''}" data-inc-on="${t.t}"
          title="${on ? 'Condition remplie : effet compté dans les stats (cumuls au maximum)' : 'Cocher pour compter cet effet dans les stats (cumuls au maximum)'}">
          <span class="bd-inc-box">${on ? '✓' : ''}</span><span class="bd-inc-cond-t">${cfx.labs.length ? esc(cfx.labs.join(' · ')) : 'Condition remplie'}</span>
          <span class="bd-inc-cond-v">${esc(incFxText(cfx.cond))}</span></button>`
        : '';
      return cond ? `<div class="bd-inc-wrap">${tierRow(t, cur)}${cond}</div>` : tierRow(t, cur);
    })
    .join('');
  return `<div class="bd-inc">${rows}</div>`;
  function tierRow(t, cur) {
    return `<div class="bd-inc-tier"><span class="bd-inc-num">${ROMAN[t.t]}</span><div class="bd-inc-perks">${t.p
      .map(
        (pk, i) =>
          `<button class="bd-inc-ico ${cur === i ? 'on' : ''}" data-inc="${t.t}:${i}" data-tip-html="${esc(tip(t, pk) + `<p class="tip-ab-desc muted">Clic : ${cur === i ? 'retirer ce choix' : 'choisir cette évolution'}</p>`)}">${ico(pk)}</button>`,
      )
      .join('')}</div>
        <span class="bd-inc-name">${cur != null && t.p[cur] ? esc(t.p[cur].n) : '<span class="muted">—</span>'}</span></div>`;
  }
}

// ===== src/configurateur/11-panneau-stats.js =====
// Panneau des statistiques à gauche des emplacements.

const COMBO_TIP =
  "Multiplicateur de combo atteint en combat. Il ne multiplie pas les coups normaux : il augmente Coup de Sang, Blessures Suintantes et l'ensemble Gladiateur, et multiplie l'attaque lourde.";
const comboList = (it) => Array.from({ length: comboRule(it).max }, (_, i) => [i + 1, `${i + 1}x`]);
function statsHtml(it, b) {
  const secs = computeStats(it, b);
  if (!secs) return '';
  const f = (v, d) =>
    d === '%'
      ? `${fnum(v)} %`
      : d === 'x'
        ? `${fnum(v)}x`
        : d === 'm'
          ? `${fnum(v)} m`
          : d === 's'
            ? `${fnum(v)} s`
            : Number(v).toLocaleString('fr-FR', { maximumFractionDigits: typeof d === 'number' ? d : 1 });
  const row = ([l, b0, v, d, lowerBetter, tip, tipH]) => {
    if (d === 'txt')
      return `<div class="bd-stat"${tip ? ` title="${esc(tip)}"` : ''}><span>${l}</span><span class="bd-stat-v"><strong>${esc(v)}</strong></span></div>`;
    const diff = v - b0;
    const same = Math.abs(diff) < 1e-6;
    const cls = same ? '' : diff > 0 !== !!lowerBetter ? 'up' : 'down';
    return `<div class="bd-stat ${cls}"${tipH ? ` data-tip-html="${esc(tipH)}"` : ''}><span>${l}${tipH ? ' <i class="bd-stat-i">◆</i>' : ''}</span><span class="bd-stat-v">${same ? '' : `<small>${f(b0, d)} →</small> `}<strong>${f(v, d)}</strong></span></div>`;
  };
  // Dégâts : combinés, puis élémentaires, puis physiques (Impact, Perforation, Tranchant), comme en jeu
  const dmgRows = (d) => {
    const rank = (k) => (COMPOSE[k] ? 0 : PRIMARY_EL.includes(k) ? 1 : PHYS.includes(k) ? 3 : 2);
    const list = Object.entries(d.out)
      .filter(([, v]) => v > 0.05)
      .sort((a, c) => rank(a[0]) - rank(c[0]) || (rank(a[0]) === 3 ? PHYS.indexOf(a[0]) - PHYS.indexOf(c[0]) : c[1] - a[1]));
    return (
      list
        .map(
          ([k, v]) =>
            `<div class="bd-stat bd-dmgrow el-${k}"><span>${dmgIcon(k)}${ELEM_FR[k] || k}${
              COMPOSE[k] ? ` <span class="bd-compose">(${dmgIcon(COMPOSE[k][0])} + ${dmgIcon(COMPOSE[k][1])})</span>` : ''
            }</span><strong>${fnum(v)}</strong></div>`,
        )
        .join('') + `<div class="bd-stat bd-total"><span>Total</span><strong>${fnum(d.total)}</strong></div>`
    );
  };
  // Évolutions Incarnon : juste sous le titre « Forme Incarnon » (sinon section à part après la première)
  const inc = incarnonHtml(it, b);
  const incAt = secs.findIndex((s) => /^Forme Incarnon/.test(s.title));
  // Sous-ligne « En visant » sous chaque stat qui change quand on vise (mods à effet « when Aiming »)
  const secsA = hasAim(it, b) ? computeStats(it, b, true) : null;
  const aimRow = (r, ra) =>
    ra && r[3] !== 'txt' && Math.abs(ra[2] - r[2]) > 1e-6
      ? `<div class="bd-stat bd-stat-aim"><span>↳ En visant</span><span class="bd-stat-v"><strong>${f(ra[2], ra[3])}</strong></span></div>`
      : '';
  const rowsA = (list, listA) => list.map((r, j) => row(r) + aimRow(r, listA?.[j])).join('');
  const html = secs
    .map(
      (s, i) => `<div class="bd-stat-sec">
        <div class="bd-stats-title">${s.title}${s.sub ? ` <small>${s.sub}</small>` : ''}</div>${i === incAt ? inc : ''}
        <div class="bd-stat-grid">${rowsA(s.rows, secsA?.[i]?.rows)}${s.dmg ? dmgRows(s.dmg) : ''}${rowsA(s.after || [], secsA?.[i]?.after)}</div>
        ${s.notes && s.notes.length ? `<p class="muted small bd-stat-note">${s.notes.join(' · ')}</p>` : ''}</div>${
          i === 0 && incAt < 0 && inc ? `<div class="bd-stat-sec"><div class="bd-stats-title">Forme Incarnon</div>${inc}</div>` : ''
        }`,
    )
    .join('');

  // Bonus des fragments (Warframe) : sous les statistiques
  const totals = rulesOf(it).shards ? shardTotals(b) : [];
  const shards = totals.length
    ? `<div class="bd-stat-sec">
        <div class="bd-stats-title">Bonus des fragments</div>
        <div class="bd-stat-grid">${totals
          .map(
            (t) => `<div class="bd-stat" title="${t.n} fragment${t.n > 1 ? 's' : ''}">
          <span>${esc(t.bo.l)}</span><span class="bd-stat-v"><strong>${fval(t.v, t.bo.u)}</strong>${t.max ? ` <small>(max ${fnum(t.max)}${t.bo.u === '%' ? ' %' : ''})</small>` : ''}</span></div>`,
          )
          .join('')}</div></div>`
    : '';
  // Arcanes comptées dans les statistiques
  const arcs =
    secs.arcs && secs.arcs.length
      ? `<div class="bd-stat-sec">
        <div class="bd-stats-title">Arcanes comptées <small>rang max</small></div>
        <div class="bd-stat-grid">${secs.arcs
          .map(([n, v]) => {
            // Arcane déclenchée : mention discrète, puis un effet par ligne (jamais coupé au milieu)
            const tm = /^déclenchée : (.*)$/.exec(v);
            const val = tm
              ? `<small class="bd-arc-tag">déclenchée</small>${tm[1]
                  .split(', ')
                  .map((x) => `<strong class="bd-arc-fx">${esc(x).replace(/(\d) %/g, '$1&nbsp;%')}</strong>`)
                  .join('')}`
              : `<strong>${esc(v)}</strong>`;
            return `<div class="bd-stat bd-stat-wrap"><span>${esc(n)}</span><span class="bd-stat-v">${val}</span></div>`;
          })
          .join('')}</div></div>`
      : '';
  // Surcharge d'État : nombre de statuts sur la cible (enregistré dans le build) et sources du bonus
  const co = secs.co;
  const coBox = co
    ? `<div class="bd-stat-sec bd-co">
        <div class="bd-stats-title">Statuts sur la cible <small>Surcharge d'État</small></div>
        <div class="bd-co-step"><button class="task-btn" data-co-step="-1"${co.n <= 0 ? ' disabled' : ''}>−</button>
          <strong>${co.n}</strong><button class="task-btn" data-co-step="1"${co.n >= CO_MAX ? ' disabled' : ''}>+</button>
          <span class="muted small">statut${co.n > 1 ? 's' : ''} différent${co.n > 1 ? 's' : ''}</span></div>
        <div class="bd-stat-grid">${
          co.src.length
            ? co.src
                .map(
                  ([n, v]) =>
                    `<div class="bd-stat bd-stat-wrap"><span>${esc(n)}</span><span class="bd-stat-v"><strong>${esc(v)}</strong></span></div>`,
                )
                .join('')
            : '<p class="muted small bd-stat-note">Aucun bonus par statut équipé (Surcharge d\'État, mods Galvanisés…).</p>'
        }
        ${co.other.map((c) => `<div class="bd-stat" title="${esc(CO_TIP)}"><span>${esc(CO_WIKI_FR[c.w] || c.w)} <small class="muted">(wiki)</small></span><span class="bd-stat-v"><strong>${esc(coText(c))}</strong></span></div>`).join('')}</div></div>`
    : '';
  // Bonus élémentaire des armes Kuva / Tenet / Coda : élément + %
  const pgB = isPg(it) ? b.pg || {} : null;
  const pgBox = pgB
    ? `<div class="bd-stat-sec bd-pg">
        <div class="bd-stats-title">Bonus élémentaire <small>${esc(it.n.split(' ')[0])}</small></div>
        <div class="bd-pg-row"><select id="bd-pg-el" class="bd-pg-el"><option value="">Aucun</option>${PG_EL.map((k) => `<option value="${k}"${pgB.k === k ? ' selected' : ''}>${ELEM_FR[k]}</option>`).join('')}</select>
          <input id="bd-pg-v" class="bd-pg-v" type="number" min="${PG_MIN}" max="${PG_MAX}" step="0.5" value="${pgB.v || PG_MAX}"${pgB.k ? '' : ' disabled'}><span class="muted small">% des dégâts de base (${PG_MIN} à ${PG_MAX})</span></div></div>`
    : '';
  // Combo de mêlée : palier commun à toutes les mêlées (ui.combo, demande de l'utilisateur, 23/12/2026)
  const cb = secs.combo;
  const comboBox = cb
    ? `<div class="bd-stat-sec bd-combo"><label class="bd-combo-pick" title="${esc(COMBO_TIP)}"><span class="bd-stats-title">Combo atteint</span>
        <select id="bd-combo" class="rep-input">${comboList(it)
          .map(([v, l]) => `<option value="${v}"${v === cb.pick ? ' selected' : ''}>${l}</option>`)
          .join('')}</select></label>${
          cb.mi > cb.pick ? `<p class="muted small bd-stat-note">Compté à ${cb.mi}x : c\'est ce que donne ton combo initial.</p>` : ''
        }</div>`
    : '';
  const note = isFrame(it)
    ? ''
    : `<p class="muted small bd-stat-note">${cb ? 'Combo et bonus par statut : selon les réglages en haut de la colonne' : "Sans combo ni bonus conditionnels autres que la Surcharge d'État (selon le nombre de statuts choisi)"} ; mods conditionnels et arcanes déclenchées comptés seulement si ⚡ est activé (max des cumuls), effets « en visant » seulement dans les lignes « En visant ». Critiques : moyenne pour le DPS.</p>`;
  // Arch-gun : réglage commun à tous (ui.sol, demande de l'utilisateur, 22/12/2026)
  const solBox = it.bsS
    ? `<div class="bd-sol" role="group" aria-label="Où l'arme est utilisée">${[
        [0, 'Espace', 'En Archwing'],
        [1, 'Au sol', 'Appelée avec le Lance-Archgun, en mission normale'],
      ]
        .map(
          ([v, l, h]) =>
            `<button data-sol="${v}" class="${!!ui.sol === !!v ? 'on' : ''}" aria-pressed="${!!ui.sol === !!v}" title="${h}">${l}</button>`,
        )
        .join('')}</div>`
    : '';
  return solBox + comboBox + coBox + pgBox + html + shards + arcs + note;
}

// ===== src/configurateur/12-index.js =====
// Corrections des données et index : MOD, ARC, ITEM, CONFLICT.

// ---------- Index ----------
// Effets chiffrés absents des données (texte non reconnu par tools/build-builder.js)
// Extend (arch-mêlée) : « +3 Melee Range », libellé non reconnu par build-builder
const FX_FIX = { "Warrior's Rest": [['str', 15]], Extend: [['rngf', 3]] }; // « la Puissance de Pouvoir d'Umbra augmente de +15% »
for (const m of B.mods) if (FX_FIX[m.n] && !m.fx?.length) m.fx = FX_FIX[m.n];
const MOD = new Map(
  B.mods.map((m, i) => {
    m.i = i;
    m.q = norm(`${m.n} ${m.f} ${m.e} ${m.s[m.s.length - 1] || ''}`);
    return [m.u, m];
  }),
);
// Texte des arcanes : lignes de bonus en double dans les données (« +30% de Vitesse de Recharge » ×2) retirées
// Bulle d'une arcane : nom FR + nom anglais à côté (petit, gris ; recherche anglaise déjà possible via a.q), puis le texte
const arcTip = (a) =>
  `<div class="tip-arc-head"><strong>${esc(a.f)}</strong>${a.n && a.n !== a.f ? ` <span class="tip-arc-en">${esc(a.n)}</span>` : ''}</div>` +
  `<div class="tip-arc-txt">${esc(a.s)}</div>`;
const ARC = new Map(
  B.arcanes.map((a, i) => {
    a.i = i;
    a.s = [
      ...new Set(
        String(a.s || '')
          .split('\n')
          .map((l) => l.trimEnd()),
      ),
    ].join('\n');
    a.q = norm(`${a.n} ${a.f} ${a.e} ${a.s}`);
    return [a.u, a];
  }),
);
// Conflits : nom anglais → noms des mods incompatibles (variantes Primed / Archon / Amalgam / Galvanized…)
const CONFLICT = new Map();
for (const g of B.conflicts || [])
  for (const n of g) {
    const s = CONFLICT.get(n) || new Set();
    for (const x of g) if (x !== n) s.add(x);
    CONFLICT.set(n, s);
  }
// Type d'arme faux dans @wfcd (classe du wiki) : décide des mods compatibles
const WT_FIX = { 'Coda Bubonico': 'Shotgun', 'Mutalist Cernos': 'Bow' };
for (const x of B.items) if (WT_FIX[x.n]) x.wt = WT_FIX[x.n];
// Armes à charge : le tir chargé passe en tête (attaque principale) (WF.EXTRA.ch, build-extra.js)
// Arch-guns : deux jeux de stats, dans l'espace (bsE) et au sol (bsS, WF.EXTRA.sol) ; setSol choisit celui que lisent tous les calculs (bs)
for (const x of B.items) {
  const s = rulesOf(x).ground && WF.EXTRA?.sol?.[x.n];
  if (s) {
    x.bsE = x.bs;
    x.bsS = s;
  }
  const c = WF.EXTRA?.ch?.[x.n];
  for (const bs of [x.bs, x.bsS]) {
    const i = c?.m ? (bs?.atk || []).findIndex((a) => a.n === c.m) : -1;
    if (i > 0) bs.atk.unshift(...bs.atk.splice(i, 1));
  }
}
const setSol = (on) => {
  for (const x of B.items) if (x.bsS) x.bs = on ? x.bsS : x.bsE;
};
const ITEM = new Map(
  B.items.map((x) => {
    x.q = norm(`${x.n} ${x.f}`);
    return [x.u, x];
  }),
);

// ===== src/configurateur/13-riven.js =====
// Mods Riven : bibliothèque, valeurs possibles, mod virtuel.

// ---------- Mods Riven (saisis à la main) ----------
// Bibliothèque de Riven par arme : S.state.rivens[arme] = [{ id, n: nom, p: polarité, c: coût affiché, r: rang,
// st: [{ k: stat, v: valeur affichée }] }]. Chacun devient un mod « virtuel » (MOD 'riven:<arme>:<id>') listé en tête
// des mods et posé comme les autres (emplacement normal, un seul Riven par build, comme en jeu).
// Valeurs saisies telles qu'affichées en jeu au rang r ; Faction : multiplicateur saisi (x1,45), gardé en bonus % (45).
// Fourchette (wiki « Riven Mods ») : base × 1,2 × bonus/malus (selon 2-3 bonus, 0-1 malus) × 0,9–1,1 × (r+1)/9.
const RIV = WF.RIVEN || { D: 1.2, L: {}, types: {} };
const RIV_FX = {
  WeaponDamageAmountMod: 'dmg',
  WeaponMeleeDamageMod: 'dmg',
  WeaponCritChanceMod: 'cc',
  WeaponCritDamageMod: 'cd',
  WeaponStunChanceMod: 'sc',
  WeaponProcTimeMod: 'sdur',
  WeaponFireIterationsMod: 'ms',
  WeaponFireRateMod: 'fr',
  WeaponClipMaxMod: 'mag',
  WeaponAmmoMaxMod: 'ammo',
  WeaponReloadSpeedMod: 'rl',
  WeaponMeleeRangeIncMod: 'rngf',
  WeaponImpactDamageMod: 'impact',
  WeaponArmorPiercingDamageMod: 'puncture',
  WeaponSlashDamageMod: 'slash',
  WeaponFireDamageMod: 'heat',
  WeaponFreezeDamageMod: 'cold',
  WeaponElectricityDamageMod: 'electricity',
  WeaponToxinDamageMod: 'toxin',
  WeaponGasDamageMod: 'gas',
  WeaponCorrosiveDamageMod: 'corrosive',
  WeaponViralDamageMod: 'viral',
  WeaponRadiationDamageMod: 'radiation',
  WeaponBlastDamageMod: 'blast',
  WeaponMagneticDamageMod: 'magnetic',
  WeaponMeleeHeavyAttackDamageMod: 'hdmg',
  WeaponMeleeHeavyAttackChargeMod: 'hwind',
  WeaponStatusDamage: 'sdmg',
  WeaponMeleeComboInitialBonusMod: 'cini',
  WeaponMeleeComboEfficiencyMod: 'heff',
  ComboDurationMod: 'cdur',
  WeaponMeleeComboPointsOnHitMod: 'cch',
  WeaponMeleeComboBonusOnHitMod: 'cch',
};
const RIV_POLS = ['madurai', 'vazarin', 'naramon'];
// Famille Riven (wiki « Family ») : la bibliothèque est partagée par toutes les armes de la famille
// (Angstrum + Prisma Angstrum ; Cernos + Cernos Prime + Rakta Cernos ; Mutalist Cernos seul). Clé = nom anglais de la famille.
const rivFam = (it) => RIV.fam?.[it.n] || it.n;
const famNames = (it) => {
  const f = rivFam(it);
  return B.items.filter((x) => x !== it && rivFam(x) === f && x.cat === it.cat).map((x) => x.f);
};
const rivId = (it, id) => `riven:${rivFam(it)}:${id}`;
const rivLib = (it) => S.state.rivens?.[rivFam(it)] || []; // lecture seule
const editLib = (it) => ((S.state.rivens ||= {})[rivFam(it)] ||= []); // créée si besoin
// Ancien rangement (par arme, clé = chemin interne) → par famille, une seule fois ; ids des builds renommés
function rivMigrate() {
  if (S.state.fixes?.rivFam || !S.state.rivens) return;
  const ren = {};
  for (const [k, lib] of Object.entries(S.state.rivens)) {
    if (!k.startsWith('/')) continue;
    const it = ITEM.get(k);
    delete S.state.rivens[k];
    if (!it || !lib.length) continue;
    const dst = (S.state.rivens[rivFam(it)] ||= []);
    for (const rv of lib) {
      let id = rv.id;
      if (dst.some((x) => x.id === id)) id = `${id}${Math.random().toString(36).slice(2, 5)}`;
      ren[`riven:${k}:${rv.id}`] = `riven:${rivFam(it)}:${id}`;
      dst.push({ ...rv, id });
    }
  }
  const fix = (b) => {
    if (b?.mods) for (const x of Object.values(b.mods)) if (ren[x.id]) x.id = ren[x.id];
  };
  Object.values(S.state.builds || {}).forEach(fix);
  Object.values(S.state.buildSlots || {}).forEach((s) => (s.saved || []).forEach(fix));
  S.state.fixes = { ...(S.state.fixes || {}), rivFam: true };
  S.save();
}
const rivType = (it) => valueFor(rulesOf(it).riven, it) || null; // clé de riven-data.js ; null = pas de Riven
const rivStats = (it) => RIV.types[rivType(it)]?.st || [];
const rivStat = (it, k) => rivStats(it).find((s) => s.k === k);
// Malus : valeur de signe opposé à la valeur de base (le Recul de base est négatif : un Recul positif est un malus)
const isCurse = (s, v) => Math.sign(v) !== Math.sign(s.v);
const fnum2 = (n) => Number(n.toFixed(2)).toLocaleString('fr-FR');
function rivLine(s, v) {
  if (s.u === 'x') return s.t.replace('|val|', fnum2(1 + v / 100));
  return s.t.replace('|val|', `${v > 0 ? '+' : ''}${fnum(v)}`);
}
// Fourchette possible d'une stat (valeurs affichées au rang r) ; null si le nombre de bonus/malus est invalide
function rivRange(s, curse, nb, nc, r) {
  const L = RIV.L[`${nb}-${nc}`];
  if (!L) return null;
  const m = (Math.abs(s.v) * RIV.D * (curse ? L[1] : L[0]) * (r + 1)) / 9;
  return [m * 0.9, m * 1.1];
}
function rivenMod(it, rv) {
  const r = Math.max(0, Math.min(8, rv.r ?? 8));
  const list = (rv.st || []).map((x) => ({ s: rivStat(it, x.k), v: x.v })).filter((x) => x.s && x.v);
  const fx = [];
  for (const { s, v } of list) if (RIV_FX[s.k]) fx.push([RIV_FX[s.k], (v * 9) / (r + 1)]);
  // Plusieurs éléments sur un même Riven : le jeu les combine de bas en haut (wiki « Riven Mods », vu en jeu le 24/12/2026 :
  // Glace, Électrique, Poison = Corrosif + Glace)
  const isEl = ([k]) => ELEM_FR[k] && !PHYS.includes(k);
  fx.splice(0, fx.length, ...fx.filter((x) => !isEl(x)), ...fx.filter(isEl).reverse());
  // Texte à chaque rang, à partir des valeurs saisies au rang r
  const s = Array.from({ length: 9 }, (_, k) => list.map((x) => rivLine(x.s, (x.v * (k + 1)) / (r + 1))).join('\n'));
  return {
    u: rivId(it, rv.id),
    riv: rivFam(it),
    rid: rv.id,
    n: 'Riven',
    f: rv.n || 'Mod Riven',
    img: '',
    p: rv.p || '',
    r: 'riv',
    d: (rv.c || 0) - r,
    m: 8,
    rr: r,
    t: '',
    c: '',
    a: 0,
    x: 0,
    s,
    e: '',
    fx,
    q: '',
    hv: rivType(it) === 'melee',
  };
}
// Recrée les mods virtuels de l'arme d'après la bibliothèque (un Riven supprimé disparaît des builds via getBuild)
function syncRiven(it) {
  rivMigrate();
  const pre = `riven:${rivFam(it)}:`;
  for (const k of [...MOD.keys()]) if (k.startsWith(pre)) MOD.delete(k);
  if (rivType(it)) for (const rv of rivLib(it)) MOD.set(rivId(it, rv.id), rivenMod(it, rv));
}

// ===== src/configurateur/14-ensembles.js =====
// Ensembles de mods.

// ---------- Ensembles de mods ----------
const SETS = B.sets || {};
// Nombre de mods de chaque ensemble dans la configuration
function setCounts(b) {
  const c = {};
  for (const e of Object.values(b.mods)) {
    const m = MOD.get(e.id);
    if (m?.set) c[m.set] = (c[m.set] || 0) + 1;
  }
  return c;
}
// Multiplicateur des effets d'un mod d'ensemble (Umbra : ×1,3 à 2 mods, ×1,8 / ×1,75 à 3)
const setMult = (m, n) => (m.sv && n >= 2 ? 1 + (m.sv[Math.min(n - 2, m.sv.length - 1)] || 0) : 1);
// Barre d'ensemble comme en jeu : un segment par mod, rempli selon le nombre équipé
const setBar = (m, n, cls = '') => {
  const st = SETS[m.set];
  if (!st) return '';
  n = Math.min(n, st.n);
  return `<div class="bd-setbar ${cls}" title="Ensemble ${esc(st.f)} : ${n}/${st.n}">${'<i class="on"></i>'.repeat(n)}${'<i></i>'.repeat(st.n - n)}</div>`;
};
// Texte du mod au rang donné ; mod d'ensemble amélioré : valeurs recalculées (en surbrillance)
function modText(m, rank, mult) {
  if (mult === 1) return esc(m.s[Math.min(rank, m.s.length - 1)] || '');
  const f = ((rank + 1) / (m.m + 1)) * mult;
  return esc(m.s[m.s.length - 1] || '').replace(
    /([+-])(\d+(?:[.,]\d+)?)/g,
    (_, sg, n) => `<em class="bd-set-up">${sg}${fnum(parseFloat(n.replace(',', '.')) * f)}</em>`,
  );
}

// ===== src/configurateur/15-etat.js =====
// État de l'interface et build affiché.

// ---------- État de l'interface ----------
const LS = 'wftracker:builder';
let ui = { cat: 'warframe', sel: {}, sort: 'name', polf: '', kindf: '' };
try {
  Object.assign(ui, JSON.parse(localStorage.getItem(LS) || '{}'));
} catch (e) {
  /* stockage indisponible */
}
// Ancien filtre unique : « exilus » / « aura » rangés avec les polarités → filtre de type à part (combinable)
if (ui.polf === 'exilus' || ui.polf === 'aura') {
  ui.kindf = ui.polf;
  ui.polf = '';
}
setSol(ui.sol);
let target = null; // emplacement visé (clic sur un emplacement vide)
let itemQ = '',
  modQ = '';
let augPick = null; // filtre « augments d'un pouvoir » de la liste des mods : { item, u: Set, label }
const saveUi = () => {
  try {
    localStorage.setItem(LS, JSON.stringify(ui));
  } catch (e) {
    /* ignoré */
  }
};

const current = () => ITEM.get(ui.sel[ui.cat]) || null;
const builds = () => (S.state.builds ||= {});
const newBuild = () => ({ mods: {}, pol: {}, arc: [], sh: [], potato: true });
const EMPTY = newBuild();
// Mods qui n'existent plus dans les données (mise à jour) : emplacement libéré
function getBuild(it) {
  const b = builds()[it.u];
  syncRiven(it);
  if (!b) return EMPTY;
  for (const [k, e] of Object.entries(b.mods)) if (!MOD.has(e.id)) delete b.mods[k];
  return b;
}
const editBuild = (it) => (builds()[it.u] ||= newBuild());

// ===== src/configurateur/16-builds.js =====
// Les builds d'un équipement : changer, renommer, ajouter, supprimer.

// ---------- 4 builds par équipement ----------
// Le build affiché reste dans S.state.builds[u] (compatible avec l'existant) ; les 3 autres sont rangés dans
// S.state.buildSlots[u] = { cur: n° du build affiché, names: [4 noms], saved: [builds non affichés, null pour cur] }.
// 4 au départ ; n = nombre d'emplacements s'il y en a plus (bouton « + »), jamais moins de 4.
const NB_BUILDS = 4,
  MAX_BUILDS = 20;
const nbOf = (it) => Math.min(MAX_BUILDS, Math.max(NB_BUILDS, S.state.buildSlots?.[it.u]?.n || 0));
const newSlots = () => ({ cur: 0, names: [], saved: [] });
const slotState = (it) => (S.state.buildSlots ||= {})[it.u] || newSlots(); // lecture seule
const editSlots = (it) => ((S.state.buildSlots ||= {})[it.u] ||= newSlots()); // créé si besoin
const hasAnyBuild = (u) => !!builds()[u] || !!S.state.buildSlots?.[u]?.saved?.some(Boolean);
function switchBuild(it, j) {
  const st = editSlots(it);
  if (j === st.cur) return;
  st.saved[st.cur] = builds()[it.u] || null;
  if (st.saved[j]) builds()[it.u] = st.saved[j];
  else delete builds()[it.u];
  st.saved[j] = null;
  st.cur = j;
  S.save();
}
function renameBuild(it, j, name) {
  const st = editSlots(it);
  st.names[j] = String(name || '')
    .trim()
    .slice(0, 24);
  S.save();
}
// Emplacement vide de plus, en bout de liste ; renvoie son n° (null au maximum)
function addBuild(it) {
  const n = nbOf(it);
  if (n >= MAX_BUILDS) return null;
  editSlots(it).n = n + 1;
  return n;
}
// Suppression d'un emplacement (il en reste toujours au moins 4) ; les suivants se décalent
function removeBuild(it, j) {
  const st = editSlots(it),
    n = nbOf(it);
  if (n <= NB_BUILDS) return;
  const arr = Array.from({ length: n }, (_, x) => (x === st.cur ? builds()[it.u] || null : st.saved[x] || null));
  const names = Array.from({ length: n }, (_, x) => st.names[x] || '');
  arr.splice(j, 1);
  names.splice(j, 1);
  const cur = st.cur > j ? st.cur - 1 : Math.min(st.cur, n - 2);
  if (arr[cur]) builds()[it.u] = arr[cur];
  else delete builds()[it.u];
  st.saved = arr.map((x, i) => (i === cur ? null : x));
  st.names = names;
  st.cur = cur;
  if (n - 1 > NB_BUILDS) st.n = n - 1;
  else delete st.n;
  S.save();
}
// Échange des emplacements a et b (glisser-déposer des boutons) : build + nom suivent ; le build affiché reste affiché.
// Un nom vide (ou juste un chiffre) = nom par défaut = n° de position, donc l'ordre 1-2-3-4 reste croissant.
function swapBuilds(it, a, b) {
  const st = editSlots(it);
  if (a === b) return;
  const arr = Array.from({ length: nbOf(it) }, (_, x) => (x === st.cur ? builds()[it.u] || null : st.saved[x] || null));
  const names = Array.from({ length: nbOf(it) }, (_, x) => (/^\d*$/.test(st.names[x] || '') ? '' : st.names[x]));
  [arr[a], arr[b]] = [arr[b], arr[a]];
  [names[a], names[b]] = [names[b], names[a]];
  const cur = st.cur === a ? b : st.cur === b ? a : st.cur;
  if (arr[cur]) builds()[it.u] = arr[cur];
  else delete builds()[it.u];
  st.saved = arr.map((x, i) => (i === cur ? null : x));
  st.names = names;
  st.cur = cur;
  S.save();
}
// Deux lignes (demande de l'utilisateur, 22/12/2026) : les builds et « + », puis les actions sur le build affiché, symbole + mot
const ACT_ICO = {
  auto: '<path d="M8 1.5l1.6 4.9 4.9 1.6-4.9 1.6L8 14.5l-1.6-4.9L1.5 8l4.9-1.6z" fill="currentColor" stroke="none"/>',
  cmp: '<path d="M2 5.5h11M10.5 3L13 5.5 10.5 8M14 10.5H3M5.5 8L3 10.5 5.5 13"/>',
  copy: '<rect x="2" y="2" width="8.5" height="8.5" rx="1.5"/><path d="M13.5 5.5V12a1.5 1.5 0 0 1-1.5 1.5H5.5"/>',
  share: '<path d="M8 10V2M5 4.7L8 1.8l3 2.9M3 8.5V13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V8.5"/>',
  del: '<path d="M4 4l8 8M12 4l-8 8"/>',
  reset: '<path d="M2.5 4.5h11M6 4.5V2.5h4v2M4 4.5l.7 9h6.6l.7-9"/>',
};
const actBtn = (k, attr, label, tip) =>
  `<button class="bd-act bd-act-${k}" ${attr} title="${esc(tip)}"><svg viewBox="0 0 16 16" aria-hidden="true">${ACT_ICO[k]}</svg><span>${label}</span></button>`;
function buildsHtml(it) {
  const st = slotState(it),
    has = !!builds()[it.u];
  const tabs =
    Array.from({ length: nbOf(it) }, (_, j) => {
      const name = st.names[j] || '';
      const filled = j === st.cur ? has : !!st.saved[j];
      const tip = `${name || 'Build ' + (j + 1)}${filled ? '' : ' (vide)'}\n${j === st.cur ? 'Clic : renommer' : 'Clic : afficher ce build'}\nGlisser sur un autre : échanger`;
      return `<button class="bd-bslot ${j === st.cur ? 'active' : ''} ${filled ? 'filled' : ''}" data-bslot="${j}" draggable="true" title="${esc(tip)}">${esc(name || String(j + 1))}</button>`;
    }).join('') +
    (nbOf(it) < MAX_BUILDS
      ? '<button class="bd-bslot bd-bcopy bd-badd" data-badd title="Ajouter un build"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2v10M2 7h10"/></svg></button>'
      : '');
  const acts = [
    goalsOf(it).length &&
      actBtn('auto', 'data-bauto', 'Build auto', 'Build auto : les mods choisis par le calcul selon un objectif et des éléments'),
    filledSlots(it).length > 1 && actBtn('cmp', 'data-bcmp', 'Comparer', 'Comparer deux builds côte à côte'),
    has && actBtn('copy', 'data-bcopy', 'Copier', 'Copier le build affiché vers un autre emplacement'),
    has && actBtn('share', 'data-bshare', 'Partager', 'Copier le code du build affiché, à envoyer à un ami (Riven compris)'),
    has && actBtn('reset', 'id="bd-reset"', 'Vider', 'Vider le build affiché (demande confirmation)'),
    nbOf(it) > NB_BUILDS && actBtn('del', 'data-bdel', 'Supprimer', `Supprimer le build affiché (« ${buildLabel(st, st.cur)} »)`),
  ]
    .filter(Boolean)
    .join('');
  return `<div class="bd-builds"><div class="bd-btabs">${tabs}</div>${acts ? `<div class="bd-bacts">${acts}</div>` : ''}</div>`;
}
const buildLabel = (st, j) => st.names[j] || 'Build ' + (j + 1);

// ===== src/configurateur/17-comparaison.js =====
// Comparaison de deux builds.

// ---------- Comparaison de deux builds du même équipement (demande de l'utilisateur, 20/12/2026) ----------
// Fenêtre par-dessus l'appli : statistiques côte à côte (écart de B par rapport à A), puis mods, arcanes, capacité et Forma.
const buildAt = (it, j) => {
  const st = slotState(it);
  return j === st.cur ? builds()[it.u] || null : st.saved[j] || null;
};
const filledSlots = (it) => Array.from({ length: nbOf(it) }, (_, j) => j).filter((j) => buildAt(it, j));
let cmp = null; // { a, b, diff } : emplacements comparés, « différences seulement »
function compareHtml(it) {
  const st = slotState(it),
    A = buildAt(it, cmp.a),
    Bb = buildAt(it, cmp.b);
  if (!A || !Bb) return '';
  const f = (v, d) =>
    d === '%'
      ? `${fnum(v)} %`
      : d === 'x'
        ? `${fnum(v)}x`
        : d === 'm'
          ? `${fnum(v)} m`
          : d === 's'
            ? `${fnum(v)} s`
            : Number(v).toLocaleString('fr-FR', { maximumFractionDigits: typeof d === 'number' ? d : 1 });
  const sa = computeStats(it, A) || [],
    sb = computeStats(it, Bb) || [];
  // Lignes rapprochées par titre de section puis par libellé (une section ou une ligne peut n'exister que d'un côté)
  // Le nombre de statuts est réglé build par build : la ligne « avec n statuts » de l'un est calculée aussi pour l'autre
  const coNs = [...new Set([sa.co, sb.co].filter((c) => c?.pct && c.n).map((c) => c.n))].sort((a, b) => a - b);
  const rowsOf = (sec) => [
    ...sec.rows,
    ...(sec.dmg ? [['Dégâts totaux', 0, sec.dmg.total, 1]] : []),
    ...(sec.after || []),
    ...coNs.map((n) => sec.coRow?.(n)).filter(Boolean),
  ];
  const titles = [...new Set([...sa, ...sb].map((x) => x.title))];
  const pick = (list, t) => list.find((x) => x.title === t);
  let shown = 0;
  const body = titles
    .map((t) => {
      const ra = pick(sa, t) ? rowsOf(pick(sa, t)) : [],
        rb = pick(sb, t) ? rowsOf(pick(sb, t)) : [];
      const labels = [...new Set([...ra, ...rb].map((x) => x[0]))];
      const lines = labels
        .map((l) => {
          const x = ra.find((y) => y[0] === l),
            y = rb.find((z) => z[0] === l),
            d = (x || y)[3],
            low = !!(x || y)[4];
          if (d === 'txt') {
            const same = x && y && x[2] === y[2];
            if (same && cmp.diff) return '';
            return `<tr class="${same ? 'same' : ''}"><td>${l}</td><td>${x ? esc(x[2]) : '—'}</td><td>${y ? esc(y[2]) : '—'}</td><td></td></tr>`;
          }
          const va = x ? x[2] : null,
            vb = y ? y[2] : null;
          const same = va != null && vb != null && Math.abs(va - vb) <= 1e-6 * Math.max(1, Math.abs(va));
          if (same && cmp.diff) return '';
          let gap = '',
            cls = '';
          if (va != null && vb != null && !same) {
            cls = vb > va !== low ? 'up' : 'down';
            gap = Math.abs(va) > 1e-9 ? pctTxt((vb / va - 1) * 100) : (vb > va ? '+' : '−') + f(Math.abs(vb - va), d);
          }
          // Meilleure valeur de la ligne encadrée (rien à égalité)
          const val = (v, best) => (v == null ? '—' : best ? `<span class="bd-cmp-best">${f(v, d)}</span>` : f(v, d));
          return `<tr class="${same ? 'same' : cls}"><td>${l}</td><td>${val(va, cls === 'down')}</td><td>${val(vb, cls === 'up')}</td><td>${gap}</td></tr>`;
        })
        .join('');
      if (!lines) return '';
      shown++;
      return `<tr class="bd-cmp-sec"><td colspan="4">${t}</td></tr>${lines}`;
    })
    .join('');
  // Équipement : mods (rang compris), arcanes, Helminth, capacité, Forma
  const modList = (b) =>
    slotsOf(it)
      .map((x) => b.mods[x.k])
      .filter((e) => e && MOD.get(e.id))
      .map((e) => ({ id: e.id, r: e.r, n: MOD.get(e.id).f }));
  const ma = modList(A),
    mb = modList(Bb);
  const only = (p, q) => p.filter((m) => !q.some((o) => o.id === m.id)).map((m) => esc(m.n));
  const rank = ma
    .filter((m) => mb.some((o) => o.id === m.id && o.r !== m.r))
    .map((m) => `${esc(m.n)} (rang ${m.r} → ${mb.find((o) => o.id === m.id).r})`);
  const arcs = (b) =>
    (b.arc || [])
      .filter(Boolean)
      .map((u) => ARC.get(u)?.f)
      .filter(Boolean);
  const hel = (b) => (b.hel ? AB.abilities[b.hel.u]?.n || '' : '');
  const ca = capacity(it, A),
    cb = capacity(it, Bb),
    fa = formaCount(it, A),
    fb = formaCount(it, Bb);
  const line = (l, a, b) => `<tr${a === b ? ' class="same"' : ''}><td>${l}</td><td>${a || '—'}</td><td>${b || '—'}</td><td></td></tr>`;
  const opt = (sel) =>
    filledSlots(it)
      .map(
        (j) => `<option value="${j}" ${j === sel ? 'selected' : ''}>${esc(buildLabel(st, j))}${j === st.cur ? ' (affiché)' : ''}</option>`,
      )
      .join('');
  return `<div class="bd-cmp" role="dialog" aria-modal="true">
      <div class="bd-cmp-head"><b>Comparer</b> <span class="muted">${esc(it.f)}</span>
        <label class="bd-cmp-diff"><input type="checkbox" data-cmp-diff ${cmp.diff ? 'checked' : ''}> Différences seulement</label>
        <button class="task-btn" data-cmp-close title="Fermer (Échap)">Fermer</button></div>
      <div class="bd-cmp-pick">
        <select class="rep-input" data-cmp="a">${opt(cmp.a)}</select>
        <button class="task-btn" data-cmp-swap title="Inverser A et B">⇄</button>
        <select class="rep-input" data-cmp="b">${opt(cmp.b)}</select>
      </div>
      <div class="bd-cmp-scroll"><table class="bd-cmp-t">
        <thead><tr><th></th><th>A · ${esc(buildLabel(st, cmp.a))}</th><th>B · ${esc(buildLabel(st, cmp.b))}</th><th>En passant à<br>${esc(buildLabel(st, cmp.b))}</th></tr></thead>
        <tbody>${body || `<tr><td colspan="4" class="muted">${shown ? '' : 'Aucune différence dans les statistiques.'}</td></tr>`}
        <tr class="bd-cmp-sec"><td colspan="4">Équipement</td></tr>
        ${line('Capacité restante', String(ca.left) + ' / ' + ca.total, String(cb.left) + ' / ' + cb.total)}
        ${line('Forma', String(fa), String(fb))}
        ${line('Arcanes', arcs(A).map(esc).join('<br>'), arcs(Bb).map(esc).join('<br>'))}
        ${rulesOf(it).helminth ? line('Helminth', esc(hel(A)), esc(hel(Bb))) : ''}
        <tr${only(ma, mb).length + only(mb, ma).length ? '' : ' class="same"'}><td>Mods différents</td><td>${only(ma, mb).join('<br>') || '—'}</td><td>${only(mb, ma).join('<br>') || '—'}</td><td></td></tr>
        ${rank.length ? `<tr><td>Rangs différents</td><td colspan="2">${rank.join('<br>')}</td><td></td></tr>` : ''}
        </tbody></table></div>
      <p class="muted small bd-cmp-note">Dernière colonne : ce qui change en passant de « ${esc(buildLabel(st, cmp.a))} » à « ${esc(buildLabel(st, cmp.b))} ». Vert : c'est mieux ; rouge : c'est moins bien. Encadré : la meilleure valeur de la ligne. Mêmes réglages que dans chaque build (arcanes ⚡, mods conditionnels, statuts sur la cible).</p></div>`;
}
function openCompare() {
  const it = current();
  if (!it) return;
  const list = filledSlots(it);
  if (list.length < 2) return;
  const cur = slotState(it).cur,
    a = list.includes(cur) ? cur : list[0];
  cmp = { a, b: list.find((j) => j !== a), diff: cmp?.diff || false };
  closePop();
  let back = document.querySelector('.bd-cmp-back');
  if (!back) {
    back = document.createElement('div');
    back.className = 'bd-cmp-back';
    back.addEventListener('mousedown', (e) => {
      if (e.target === back) closeCompare();
    });
    back.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.cmp) cmp[t.dataset.cmp] = +t.value;
      else if ('cmpDiff' in t.dataset) cmp.diff = t.checked;
      else return;
      back.innerHTML = compareHtml(current());
    });
    back.addEventListener('click', (e) => {
      if (e.target.closest('[data-cmp-close]')) return closeCompare();
      if (e.target.closest('[data-cmp-swap]')) {
        [cmp.a, cmp.b] = [cmp.b, cmp.a];
        back.innerHTML = compareHtml(current());
      }
    });
    document.body.appendChild(back);
    document.addEventListener('keydown', cmpKey, true);
  }
  back.innerHTML = compareHtml(it);
}
const cmpKey = (e) => {
  if (e.key === 'Escape' && document.querySelector('.bd-cmp-back')) {
    e.preventDefault();
    e.stopPropagation();
    closeCompare();
  }
};
function closeCompare() {
  document.querySelector('.bd-cmp-back')?.remove();
  document.removeEventListener('keydown', cmpKey, true);
}

// ===== src/configurateur/18-build-auto.js =====
// « Build auto » : recherche du meilleur build.

// ---------- Build proposé automatiquement (armes, demande de l'utilisateur du 21/12/2026) ----------
// Modèle = objectif (GOALS) + éléments voulus. Les mods sont choisis par le calcul (même valeur que la colonne des stats) :
// ajout un par un du mod qui rapporte le plus, puis échanges tant qu'ils améliorent ; capacité estimée avec les polarités
// d'origine et au plus « forma » Forma, puis vérifiée par bestFormat (mod le moins utile retiré si ça ne tient pas).
// Pas de Riven ; arcanes, posture, fragments, bonus Kuva / Tenet et Incarnon repris du build affiché. Viral, Corrosif… ne sont
// pas comptés par le calcul : le choix des éléments sert à imposer ceux qu'on veut.
const AUTO_EL = {
  free: { l: 'Au mieux du calcul' },
  'viral-heat': { l: 'Viral + Chaleur', ok: ['viral', 'heat'] },
  viral: { l: 'Viral', ok: ['viral'] },
  'corrosive-heat': { l: 'Corrosif + Chaleur', ok: ['corrosive', 'heat'] },
  corrosive: { l: 'Corrosif', ok: ['corrosive'] },
  radiation: { l: 'Radiation', ok: ['radiation'] },
  gas: { l: 'Gaz', ok: ['gas'] },
  magnetic: { l: 'Magnétique', ok: ['magnetic'] },
  blast: { l: 'Explosif', ok: ['blast'] },
  heat: { l: 'Chaleur', ok: ['heat'] },
  electricity: { l: 'Électrique', ok: ['electricity'] },
  toxin: { l: 'Poison', ok: ['toxin'] },
  cold: { l: 'Froid', ok: ['cold'] },
  // req = types dont un mod est imposé ; les autres éléments restent libres
  impact: { l: 'Impact', req: ['impact'] },
  puncture: { l: 'Perforation', req: ['puncture'] },
  slash: { l: 'Tranchant', req: ['slash'] },
  tau: { l: 'Tau', req: ['tau'] },
  bind: { l: 'Bind (Tau + Impact)', req: ['impact', 'tau'] },
  marrow: { l: 'Marrow (Tau + Perforation)', req: ['puncture', 'tau'] },
  rend: { l: 'Rend (Tau + Tranchant)', req: ['slash', 'tau'] },
  none: { l: 'Aucun élément ajouté', ok: [] },
};
const fxHas = (m, k) => (m.fx || []).some(([x, v]) => x === k && v > 0);
// Modèle possible sur cette attaque : type physique présent dans ses dégâts de base (un mod n'en crée pas) et mod posable
function autoElOk(it, key, a) {
  const req = AUTO_EL[key]?.req;
  if (!req) return !!AUTO_EL[key];
  const pg = pgOf(it, getBuild(it)),
    dmg = (a || mainAtk(it.bs?.atk || []))?.dmg || it.bs?.dmg || {};
  return req.every(
    (k) => (k === 'tau' || dmg[k] > 0 || pg?.k === k) && B.mods.some((m) => !m.riv && fxHas(m, k) && anyFit(it, m) && !condAimOnly(m)),
  );
}
// Contre armure, éléments libres : Viral et Corrosif demandent deux mods, que l'ajout un par un peut manquer. On part donc aussi de chaque
// mélange utile, puis le meilleur est repris sans contrainte d'éléments.
function autoBuild(it, o = {}) {
  const r = autoBuild0(it, o);
  // Un mod Umbra (surtout au coût plein, sans Forma Umbra) bloque souvent un emplacement : essayé aussi sans ces mods, le meilleur est gardé
  if (o.noUm || !Object.values(r.b.mods).some((e) => MOD.get(e.id)?.p === 'umbra')) return r;
  const x = autoBuild0(it, { ...o, noUm: true }),
    evals = r.evals + x.evals;
  return { ...(x.v > r.v && x.elK === r.elK ? x : r), evals };
}
function autoBuild0(it, o = {}) {
  const best = autoBuild1(it, o);
  if (best.goal !== 'armor' || best.elK !== 'free') return best;
  let top = best,
    evals = best.evals;
  for (const el of ['viral', 'viral-heat', 'corrosive', 'corrosive-heat']) {
    const x = autoBuild1(it, { ...o, el });
    evals += x.evals;
    if (x.v > top.v) top = x;
  }
  if (top !== best) {
    const x = autoBuild1(it, { ...o, seed: top.b.mods });
    evals += x.evals;
    top = x.v >= top.v ? x : { ...top, elK: 'free' };
  }
  return { ...top, evals };
}
function autoBuild1(it, o = {}) {
  const ra = radialsOf(it).find((x) => x.n === o.atk),
    atk = ra ? ra.n : ''; // explosion visée (sinon attaque principale)
  const goal = goalsOf(it).includes(o.goal) && !(atk && isHeavyGoal(o.goal)) ? o.goal : 'armor',
    gk = GOALS[goal].k,
    maxF = Math.max(o.forma ?? 6, formaMin(it)),
    elK = autoElOk(it, o.el, ra) ? o.el : 'free',
    el = AUTO_EL[elK];
  const src = getBuild(it),
    slots = slotsOf(it);
  const stance = slots.find((s) => s.kind === 'stance');
  const base = { ...JSON.parse(JSON.stringify(src)), mods: {}, pol: {} };
  if (stance && src.mods[stance.k]) base.mods[stance.k] = { ...src.mods[stance.k] };
  // Pas de posture dans le build affiché : celle qui donne le plus de capacité (sans elle, une arme de mêlée n'a que 60 points)
  let addedStance = null;
  if (stance && !base.mods[stance.k]) {
    const gain = (m) => -drainOf(m, m.m, stance.pol, 'stance').v;
    addedStance = B.mods.filter((m) => fits(it, m, stance)).sort((x, y) => gain(y) - gain(x) || x.f.localeCompare(y.f))[0] || null;
    if (addedStance) base.mods[stance.k] = { id: addedStance.u, r: addedStance.m };
  }
  const free = slots.filter((s) => s.kind === 'normal' || s.kind === 'exilus');
  // Éléments permis : ceux du modèle (composés = leurs deux éléments de base), plus ceux de l'arme elle-même
  const main = ra || mainAtk(it.bs.atk || []) || { dmg: it.bs.dmg || {} };
  const innate = Object.keys(main.dmg || {}).filter((k) => !PHYS.includes(k));
  const pg = pgOf(it, base);
  if (pg) innate.push(pg.k);
  const okEnd = el.ok && new Set([...el.ok, ...innate]);
  const okMod = el.ok && new Set(el.ok.flatMap((k) => COMPOSE[k] || [k]));
  const elOf = (m) => (m.fx || []).map(([k]) => k).filter((k) => ELEM_FR[k] && !PHYS.includes(k));
  const cands = B.mods.filter(
    (m) =>
      !m.riv &&
      !(o.noUm && m.p === 'umbra') &&
      anyFit(it, m) &&
      !condAimOnly(m) &&
      (o.cond !== false || !COND[m.n]) &&
      (m.fx?.length || COND[m.n] || heavyFx(m).length || /Damage per Status Type/i.test(m.e || '')) &&
      free.some((s) => fits(it, m, s)) &&
      (!okMod || elOf(m).every((k) => okMod.has(k))),
  );
  const entry = (m) => ({ id: m.u, r: m.rr ?? m.m, ...(COND[m.n] ? { on: true } : {}) });
  const need = [];
  let reqOn = false;
  const val = (b) => {
    const d = dpsVal(it, b, false, atk);
    if (!d || !(d[gk] > 0)) return 0;
    if (okEnd && Object.keys(d.el || {}).some((k) => !PHYS.includes(k) && d.el[k] > 0 && !okEnd.has(k))) return -1;
    // Élément composé demandé et déjà obtenu : il doit rester (le calcul ne compte pas Viral / Corrosif, un échange le retirerait)
    if (need.some((k) => !(d.el?.[k] > 0))) return -1;
    if (reqOn && !el.req.every((k) => Object.values(b.mods).some((e) => fxHas(MOD.get(e.id), k)))) return -1;
    return d[gk];
  };
  // Capacité estimée : polarités d'origine (Universelle comprise), puis les « maxF » plus grosses économies par Forma
  const cap0 =
    it.cap * (base.potato === false ? 1 : 2) -
    (stance && base.mods[stance.k] ? drainOf(MOD.get(base.mods[stance.k].id), base.mods[stance.k].r, stance.pol, 'stance').v : 0);
  const innatePol = free
    .filter((s) => !polFixed(s))
    .map((s) => s.pol)
    .filter(Boolean);
  const capLeft = (b) => {
    const list = free
      .filter((s) => b.mods[s.k])
      .map((s) => {
        const e = b.mods[s.k],
          m = MOD.get(e.id),
          full = m.d + e.r;
        return { p: m.p, own: polFixed(s) && [s.pol].filter(Boolean), full, save: full - Math.ceil(full / 2) };
      })
      .sort((x, y) => y.save - x.save);
    const shared = [...innatePol];
    let used = 0,
      f = maxF;
    for (const x of list) {
      const pool = x.own || shared, // l'Exilus ne sert que de sa propre polarité
        j = pool.indexOf(x.p),
        u = x.p !== 'umbra' ? pool.indexOf('universal') : -1;
      if (x.p === 'universal' || j >= 0 || u >= 0) {
        if (x.p !== 'universal') pool.splice(j >= 0 ? j : u, 1);
        used += x.full - x.save;
      } else if (f > 0 && x.p && (x.p !== 'umbra' || (o.umb !== false && umbraOk(it)))) {
        f--;
        used += x.full - x.save;
      } // Forma Umbra : voir umbraOk
      else used += x.full;
    }
    return cap0 - used;
  };
  const usedIds = (b) => new Set(Object.values(b.mods).map((e) => e.id));
  // Positions à essayer pour un mod : un élément de base se combine selon sa place parmi les autres éléments
  const placeOpts = (b, m) => {
    const ok = free.filter((s) => !b.mods[s.k] && fits(it, m, s));
    if (!ok.length) return [];
    if (!elOf(m).some((k) => PRIMARY_EL.includes(k)))
      return [(m.x && ok.find((s) => s.kind === 'exilus')) || ok.find((s) => s.kind !== 'exilus') || ok[0]];
    return ok;
  };
  let b = o.seed ? { ...base, mods: { ...o.seed } } : base,
    cur = val(b),
    evals = 0;
  // Éléments composés voulus (Viral = Froid + Poison…) : leurs deux mods se posent ensemble (un seul ne serait pas permis).
  // Pour chaque élément de base : les 3 mods qui rapportent le plus seuls (éléments non contrôlés pour ce classement)
  const pairs = [];
  if (el.ok) {
    const solo = (m) => {
      const s = free.find((x) => fits(it, m, x));
      const d = s && dpsVal(it, { ...base, mods: { ...base.mods, [s.k]: entry(m) } }, false, atk);
      return d ? d[gk] : 0;
    };
    const top = {};
    for (const k of PRIMARY_EL)
      top[k] = cands
        .filter((m) => {
          const e = elOf(m);
          return e.length === 1 && e[0] === k;
        })
        .map((m) => [m, solo(m)])
        .sort((x, y) => y[1] - x[1])
        .slice(0, 3)
        .map((x) => x[0]);
    for (const c of el.ok) if (COMPOSE[c]) for (const m1 of top[COMPOSE[c][0]]) for (const m2 of top[COMPOSE[c][1]]) pairs.push([m1, m2]);
  }
  // Élément composé demandé : chaque élément voulu est posé d'abord (meilleure paire), sinon les mods simples prennent
  // toutes les places avant qu'une paire passe devant
  for (const c of el.ok || []) {
    if (!COMPOSE[c]) continue;
    let best = null;
    for (const [m1, m2] of pairs) {
      if (!COMPOSE[c].every((k) => elOf(m1).includes(k) || elOf(m2).includes(k)) || conflictSlot(it, b, m1) || conflictSlot(it, b, m2))
        continue;
      const ok1 = free.filter((s) => !b.mods[s.k] && fits(it, m1, s)),
        ok2 = free.filter((s) => !b.mods[s.k] && fits(it, m2, s));
      for (const s1 of ok1)
        for (const s2 of ok2) {
          if (s1 === s2) continue;
          const b2 = { ...b, mods: { ...b.mods, [s1.k]: entry(m1), [s2.k]: entry(m2) } };
          if (capLeft(b2) < 0) continue;
          const v = val(b2);
          evals++;
          if (v > 0 && (!best || v > best.v)) best = { v, b: b2 };
        }
    }
    if (best) {
      b = best.b;
      cur = best.v;
      need.push(c);
    }
  }
  // Type physique, Tau ou leur combinaison : le meilleur mod (ou la meilleure paire) est posé d'abord et gardé
  if (el.req) {
    const solo = (m) => {
      const s = free.find((x) => fits(it, m, x));
      return s ? val({ ...base, mods: { ...base.mods, [s.k]: entry(m) } }) : 0;
    };
    const tops = el.req.map((k) =>
      cands
        .filter((m) => fxHas(m, k))
        .map((m) => [m, solo(m)])
        .sort((x, y) => y[1] - x[1])
        .slice(0, 5)
        .map((x) => x[0]),
    );
    need.push(elK);
    reqOn = true;
    let best = null;
    const put = (b0, i) => {
      if (i === tops.length) {
        if (capLeft(b0) >= 0) {
          const v = val(b0);
          evals++;
          if (v > 0 && (!best || v > best.v)) best = { v, b: b0 };
        }
        return;
      }
      for (const m of tops[i])
        if (!usedIds(b0).has(m.u) && !conflictSlot(it, b0, m))
          for (const s of placeOpts(b0, m)) put({ ...b0, mods: { ...b0.mods, [s.k]: entry(m) } }, i + 1);
    };
    put(b, 0);
    if (best) {
      b = best.b;
      cur = best.v;
    } else {
      need.pop();
      reqOn = false;
    }
  }
  // 1) Ajouts successifs du mod (ou de la paire) qui rapporte le plus ; 2) échanges ; 3) un mod cher contre deux moins chers
  for (let round = 0; round < 3; round++) {
    const b00 = b;
    for (;;) {
      let best = null;
      const have = usedIds(b);
      const tryB = (b2) => {
        if (capLeft(b2) < 0) return;
        const v = val(b2);
        evals++;
        if (v > cur * 1.0005 && (!best || v > best.v)) best = { v, b: b2 };
      };
      for (const m of cands) {
        if (have.has(m.u) || conflictSlot(it, b, m)) continue;
        for (const s of placeOpts(b, m)) tryB({ ...b, mods: { ...b.mods, [s.k]: entry(m) } });
      }
      for (const [m1, m2] of pairs) {
        if (have.has(m1.u) || have.has(m2.u) || conflictSlot(it, b, m1) || conflictSlot(it, b, m2)) continue;
        const ok1 = free.filter((s) => !b.mods[s.k] && fits(it, m1, s)),
          ok2 = free.filter((s) => !b.mods[s.k] && fits(it, m2, s));
        for (const s1 of ok1)
          for (const s2 of ok2) if (s1 !== s2) tryB({ ...b, mods: { ...b.mods, [s1.k]: entry(m1), [s2.k]: entry(m2) } });
      }
      if (!best) break;
      b = best.b;
      cur = best.v;
    }
    // 2) Échanges : un mod posé contre un mod non posé (même emplacement), tant que ça améliore
    for (let pass = 0; pass < 3; pass++) {
      let better = false;
      for (const s of free) {
        const e = b.mods[s.k];
        if (!e) continue;
        const have = usedIds(b);
        for (const m of cands) {
          if (have.has(m.u) || !fits(it, m, s)) continue;
          const rest = { ...b.mods };
          delete rest[s.k];
          if (conflictSlot(it, { ...b, mods: rest }, m)) continue;
          const b2 = { ...b, mods: { ...rest, [s.k]: entry(m) } };
          if (capLeft(b2) < 0) continue;
          const v = val(b2);
          evals++;
          if (v > cur * 1.0005) {
            b = b2;
            cur = v;
            better = true;
            break;
          }
        }
      }
      if (!better) break;
    }
    // Emplacements restés vides faute de capacité : un mod posé remplacé par deux moins chers, si l'ensemble rapporte plus
    if (free.some((s) => !b.mods[s.k])) {
      const have = usedIds(b),
        spare = free.find((s) => !b.mods[s.k]);
      const top = cands
        .filter((m) => !have.has(m.u) && !conflictSlot(it, b, m) && fits(it, m, spare))
        .map((m) => [m, val({ ...b, mods: { ...b.mods, [spare.k]: entry(m) } })])
        .filter((x) => x[1] > cur * 1.0005)
        .sort((x, y) => y[1] - x[1])
        .slice(0, 15)
        .map((x) => x[0]);
      evals += top.length;
      let best = null;
      for (const s of free) {
        if (!b.mods[s.k]) continue;
        const rest = { ...b.mods };
        delete rest[s.k];
        for (let i = 0; i < top.length; i++)
          for (let k = i + 1; k < top.length; k++) {
            const m1 = top[i],
              m2 = top[k];
            if (!fits(it, m1, s) || conflictSlot(it, { ...b, mods: rest }, m1)) continue;
            const r1 = { ...rest, [s.k]: entry(m1) };
            const s2 = free.find((x) => !r1[x.k] && fits(it, m2, x));
            if (!s2 || conflictSlot(it, { ...b, mods: r1 }, m2)) continue;
            const b2 = { ...b, mods: { ...r1, [s2.k]: entry(m2) } };
            if (capLeft(b2) < 0) continue;
            const v = val(b2);
            evals++;
            if (v > cur * 1.0005 && (!best || v > best.v)) best = { v, b: b2 };
          }
      }
      if (best) {
        b = best.b;
        cur = best.v;
      }
    }
    if (b === b00) break;
  }
  // 3) Polarités réelles (bestFormat) ; si ça ne tient pas en « maxF » Forma : retrait du mod le moins utile
  let fmt = bestFormat(it, b, o.umb === false);
  while ((!fmt.ok || fmt.f > maxF) && Object.keys(b.mods).some((k) => k !== stance?.k)) {
    let drop = null;
    for (const s of free) {
      if (!b.mods[s.k]) continue;
      const rest = { ...b.mods };
      delete rest[s.k];
      const v = val({ ...b, mods: rest });
      evals++;
      if (!drop || v > drop.v) drop = { v, mods: rest };
    }
    b = { ...b, mods: drop.mods };
    cur = drop.v;
    fmt = bestFormat(it, b, o.umb === false);
  }
  b = { ...b, pol: fmt.pol };
  return {
    b,
    v: cur,
    goal,
    gk,
    atk,
    elK,
    forma: fmt.f,
    left: fmt.left,
    umbra: fmt.umbra,
    evals,
    el: dpsVal(it, b, false, atk)?.el || {},
    arm: goal === 'armor' ? dpsVal(it, b, false, atk)?.arm : null,
    stance: addedStance && { m: addedStance, cap: -drainOf(addedStance, addedStance.m, stance.pol, 'stance').v },
  };
}

// ===== src/configurateur/19-build-auto-fenetre.js =====
// « Build auto » : fenêtre de choix et enregistrement.

// Fenêtre « Build auto » : réglages, aperçu recalculé à chaque changement, ajout dans un emplacement vide (jamais d'écrasement)
let auto = null; // { goal, el, forma, cond, r }
const AUTO_GOAL_L = Object.fromEntries(Object.entries(GOALS).map(([k, g]) => [k, g.l]));
const AUTO_GOAL_RAD = { armor: 'Explosion contre armure', dps: 'Explosion, DPS brut' }; // attaque radiale visée
const freeBuildSlot = (it) => Array.from({ length: nbOf(it) }, (_, j) => j).find((j) => !buildAt(it, j));
function autoHtml(it) {
  const r = auto.r,
    st = slotState(it),
    cur = builds()[it.u];
  const n0 = (x) => Math.round(x).toLocaleString('fr-FR');
  // Build affiché compté avec les mêmes règles que la proposition : effets sous condition tous actifs (ou tous éteints)
  const same = cur && JSON.parse(JSON.stringify(getBuild(it)));
  if (same)
    for (const e of Object.values(same.mods)) {
      const m = MOD.get(e.id);
      if (m && COND[m.n]) e.on = !!auto.cond;
    }
  const v0 = same ? dpsVal(it, same, false, r.atk)?.[GOALS[r.goal].k] : null;
  // Explosions visables ; nom des données (anglais) seulement s'il faut les distinguer
  const rads = radialsOf(it),
    melee = isMelee(it);
  const radL = (a) =>
    `Attaque radiale : ${n0(Object.values(a.dmg).reduce((s, v) => s + v, 0))} de base${rads.length > 1 ? ` (${a.n.replace(/Incarnon Form/i, 'Forme Incarnon')})` : ''}`;
  const ra = r.atk && rads.find((a) => a.n === r.atk);
  const goalL = !ra
    ? GOALS[r.goal].l
    : (melee ? "Dégâts moyens d'une explosion" : "DPS de l'explosion") + (r.goal === 'armor' ? ' contre armure (2700)' : '');
  const sel = (k, list) =>
    `<select class="rep-input" data-auto="${k}">${list.map(([v, l]) => `<option value="${v}" ${String(auto[k]) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const rows = slotsOf(it)
    .filter((s) => s.kind === 'normal' || s.kind === 'exilus')
    .map((s) => {
      const e = r.b.mods[s.k],
        m = e && MOD.get(e.id);
      const p = r.b.pol[s.k] ?? s.pol;
      return `<tr${m ? '' : ' class="same"'}><td>${s.kind === 'exilus' ? 'Exilus' : 'Emplacement ' + (+s.k.slice(1) + 1)}</td><td class="bd-prop-pol">${p ? polSvg(p) : ''}</td>
        <td>${m ? `${esc(m.f)}${COND[m.n] ? ' <span class="bd-prop-cond" title="Effet sous condition, compté au maximum">⚡</span>' : ''}` : '—'}</td><td>${m ? 'rang ' + e.r : ''}</td></tr>`;
    })
    .join('');
  const els =
    Object.entries(r.el)
      .filter(([k, v]) => v > 0 && (!PHYS.includes(k) || r.elK === k))
      .sort((x, y) => y[1] - x[1])
      .map(([k]) => `${dmgIcon(k)} ${ELEM_FR[k] || k}`)
      .join(' · ') || 'aucun';
  const nb = Object.keys(r.b.mods).filter((k) => /^s\d|exilus/.test(k)).length;
  const j = freeBuildSlot(it),
    canAdd = nb && (j != null || nbOf(it) < MAX_BUILDS);
  return `<div class="bd-cmp bd-prop" role="dialog" aria-modal="true">
      <div class="bd-cmp-head"><b>Build auto</b> <span class="muted">${esc(it.f)}</span>
        <button class="task-btn" data-auto-close title="Fermer (Échap)" style="margin-left:auto">Fermer</button></div>
      <div class="bd-prop-opts">
        ${
          rads.length
            ? `<label>Attaque ${sel(
                'atk',
                [['', 'Tir principal'], ...rads.map((a) => [a.n, radL(a)])].map((x) => (melee && !x[0] ? ['', 'Attaque principale'] : x)),
              )}</label>`
            : ''
        }
        <label>Objectif ${sel(
          'goal',
          goalsOf(it)
            .filter((g) => !(ra && isHeavyGoal(g)))
            .map((g) => [g, (ra ? AUTO_GOAL_RAD : AUTO_GOAL_L)[g]]),
        )}</label>
        ${r.goal === 'armor' ? `<label title="Cumuls de Corrosif possibles : 10, +2 par fragment Émeraude, +3 par Émeraude Tauforgée">Corrosif max ${sel('cor', COR_MAX)}</label>` : ''}
        ${hasCombo(it) && r.goal !== 'hdps' ? `<label title="${esc(COMBO_TIP)}">Combo ${sel('combo', comboList(it))}</label>` : ''}
        <label>Éléments ${sel(
          'el',
          Object.entries(AUTO_EL)
            .filter(([k]) => autoElOk(it, k, ra))
            .map(([k, x]) => [k, x.l]),
        )}</label>
        <label${formaMin(it) ? ` title="${formaMin(it)} Forma obligatoires pour monter cette arme au rang ${it.cap}"` : ''}>Forma au plus ${sel('forma', Array.from({ length: 11 }, (_, i) => [i, String(i)]).slice(formaMin(it)))}</label>
        <label class="bd-cmp-diff"><input type="checkbox" data-auto="cond" ${auto.cond ? 'checked' : ''}> Mods sous condition (Galvanisés, sur élimination…)</label>
        ${umbraOk(it) ? `<label class="bd-cmp-diff" title="Décoché : aucune Forma Umbra. Un mod Umbra peut rester proposé, à son coût plein."><input type="checkbox" data-auto="umb" ${auto.umb ? 'checked' : ''}> Autoriser les Forma Umbra</label>` : ''}
      </div>
      <div class="bd-cmp-scroll">${
        nb
          ? `<table class="bd-cmp-t bd-prop-t"><tbody>${rows}</tbody></table>
        <div class="bd-prop-sum">
          <span>${goalL} : <b>${n0(r.v)}</b>${v0 ? ` <span class="${r.v >= v0 ? 'up' : 'down'}">(${pctTxt((r.v / v0 - 1) * 100)} par rapport à « ${esc(buildLabel(st, st.cur))} »${auto.cond ? ', effets sous condition comptés pareil' : ''})</span>` : ''}</span>
          <span>Forma : <b>${r.forma}</b>${r.umbra ? ` (dont ${r.umbra} Umbra)` : ''} · capacité restante <b>${r.left}</b></span>
          <span>Éléments : ${els}</span>
          ${r.arm ? `<span>Cumuls estimés : ${armorTxt(r.arm)}</span>` : ''}
          ${r.stance ? `<span class="muted">Posture ajoutée pour la capacité : ${esc(r.stance.m.f)} (+${r.stance.cap}), à changer selon ton goût.</span>` : ''}</div>`
          : '<p class="muted">Le calcul ne trouve aucun mod utile pour cet objectif (dégâts de cette arme non calculés).</p>'
      }</div>
      <p class="muted small bd-cmp-note">Mods choisis par le calcul de la colonne des stats, au rang maximum. Pas de Riven ; arcanes, posture, fragments et réglages repris du build affiché.
        ${r.goal === 'armor' ? `${ARMOR_NOTE} Tau, Bind, Marrow et Rend non plus.` : "Viral, Magnétique, Corrosif, Tau (et Bind, Marrow, Rend) et l'armure des ennemis ne sont pas comptés : imposer un de ces éléments peut baisser le chiffre, alors qu'il reste utile en jeu."}${ra ? `<br>Explosion : seuls ses dégâts comptent, sur une cible au centre${melee || radialShared(it, ra) ? '' : ', sans le rechargement'}. Le rayon et le nombre d'ennemis touchés ne sont pas comptés, donc les mods de rayon ne sont pas proposés.` : ''}</p>
      <div class="bd-prop-btns"><button class="btn ghost" data-auto-close>Annuler</button>
        <button class="btn" data-auto-add ${canAdd ? '' : 'disabled'}>${j != null ? `Ajouter dans « ${esc(buildLabel(st, j))} »` : 'Ajouter dans un nouveau build'}</button></div></div>`;
}
function autoRun(it) {
  const back = document.querySelector('.bd-cmp-back.bd-prop-back');
  auto.r = autoBuild(it, auto);
  auto.goal = auto.r.goal;
  auto.el = auto.r.elK; // choix impossibles sur cette attaque (attaque lourde, type physique absent) : retour au défaut
  if (back) back.innerHTML = autoHtml(it);
}
function openAuto() {
  const it = current();
  if (!it || !goalsOf(it).length) return;
  auto = {
    goal: goalOf(it),
    cor: corMax(),
    combo: comboPick(it),
    atk: '',
    el: auto?.el || 'free',
    forma: auto?.forma ?? 6,
    cond: auto?.cond ?? true,
    umb: ui.autoUmb === true,
  }; // Forma Umbra rares : décochées au départ, choix gardé
  closePop();
  const back = document.createElement('div');
  back.className = 'bd-cmp-back bd-prop-back';
  back.addEventListener('mousedown', (e) => {
    if (e.target === back) closeAuto();
  });
  back.addEventListener('change', (e) => {
    const k = e.target.dataset.auto;
    if (!k) return;
    auto[k] =
      k === 'cond' || k === 'umb' ? e.target.checked : k === 'forma' || k === 'cor' || k === 'combo' ? +e.target.value : e.target.value;
    if (k === 'umb') {
      ui.autoUmb = auto.umb;
      saveUi();
    }
    if (k === 'cor' || k === 'combo') {
      ui.corMax = auto.cor;
      ui.combo = auto.combo;
      saveUi();
      renderMain();
      renderMods();
    }
    autoRun(current());
  });
  back.addEventListener('click', (e) => {
    if (e.target.closest('[data-auto-close]')) return closeAuto();
    if (e.target.closest('[data-auto-add]')) saveAuto(current());
  });
  document.body.appendChild(back);
  document.addEventListener('keydown', autoKey, true);
  autoRun(it);
}
const autoKey = (e) => {
  if (e.key === 'Escape' && document.querySelector('.bd-prop-back')) {
    e.preventDefault();
    e.stopPropagation();
    closeAuto();
  }
};
function closeAuto() {
  document.querySelector('.bd-prop-back')?.remove();
  document.removeEventListener('keydown', autoKey, true);
}
// Ajout dans le premier emplacement vide (sinon un emplacement de plus), nommé d'après le modèle, puis affiché
function saveAuto(it) {
  if (!it || !auto?.r) return;
  let j = freeBuildSlot(it);
  if (j == null) j = addBuild(it);
  if (j == null) return;
  const st = editSlots(it),
    b = JSON.parse(JSON.stringify(auto.r.b));
  const name =
    (auto.r.atk ? 'Rad. ' : 'Auto ') +
    (auto.el !== 'free' ? AUTO_EL[auto.el].l.replace(/ \(.*/, '') : GOALS[auto.r.goal].l.replace(/ \(.*/, ''));
  if (j === st.cur) builds()[it.u] = b;
  else st.saved[j] = b;
  st.names[j] = name.slice(0, 24);
  switchBuild(it, j);
  closeAuto();
  commit(it);
}

// ===== src/configurateur/20-copie-et-liens.js =====
// Copie d'un build et liens Warframe ↔ arme exaltée.

// Copie du build affiché vers l'emplacement j (remplace son contenu), puis affichage de la copie
async function copyBuild(it, j) {
  const st = editSlots(it);
  const src = builds()[it.u];
  if (!src || j === st.cur) return false;
  if (j === 'new') {
    j = addBuild(it);
    if (j == null) return false;
  }
  if (
    st.saved[j] &&
    !(await WF.dialog.confirm(`Remplacer « ${buildLabel(st, j)} » par une copie de « ${buildLabel(st, st.cur)} » ?`, {
      title: 'Copier le build',
      ok: 'Remplacer',
      danger: true,
    }))
  )
    return false;
  st.saved[j] = JSON.parse(JSON.stringify(src));
  if (!st.names[j] && st.names[st.cur]) st.names[j] = (st.names[st.cur] + ' (copie)').slice(0, 24);
  switchBuild(it, j);
  return true;
}
function openCopy(anchor) {
  const it = current();
  const st = slotState(it);
  openPop(
    anchor,
    `<div class="bd-pop-title">Copier « ${esc(buildLabel(st, st.cur))} » vers</div>
      <div class="bd-pop-copy">${Array.from({ length: nbOf(it) }, (_, j) => j)
        .filter((j) => j !== st.cur)
        .map(
          (j) =>
            `<button class="bd-bslot ${st.saved[j] ? 'filled' : ''}" data-copy-to="${j}" title="${st.saved[j] ? 'Remplace le build existant' : 'Emplacement vide'}">${esc(buildLabel(st, j))}${st.saved[j] ? '' : ' (vide)'}</button>`,
        )
        .join('')}${nbOf(it) < MAX_BUILDS ? '<button class="bd-bslot" data-copy-to="new">+ Nouveau build</button>' : ''}</div>`,
    { type: 'copy' },
  );
}

// Lien réciproque Warframe ↔ arme(s) exaltée(s), sous le nom (clic = ouvrir l'autre équipement)
function linksHtml(it) {
  const list = (it.ex || it.wf || []).map((u) => ITEM.get(u)).filter(Boolean);
  if (!list.length) return '';
  const lbl = it.ex ? (list.length > 1 ? 'Armes exaltées' : 'Arme exaltée') : 'Warframe';
  return `<div class="bd-xlinks">${lbl} : ${list
    .map((x) => `<button class="bd-xlink" data-goto="${esc(x.u)}" title="Ouvrir ${esc(x.f)}">${esc(x.f)}</button>`)
    .join(' · ')}</div>`;
}

// ===== src/configurateur/21-regles.js =====
// Règles du jeu : emplacements, mods et arcanes acceptés, capacité, Forma.

// ---------- Règles ----------
// Emplacements d'un équipement : spéciaux (Aura, Posture, Exilus : SLOT_KINDS), puis normaux.
// L'ordre compte : les codes de preset déjà partagés désignent un mod par la position de son emplacement.
function slotsOf(it) {
  const r = rulesOf(it),
    out = [];
  for (const k of valueFor(r.special, it) || []) {
    const kind = SLOT_KINDS[k];
    out.push({ k, kind: k, pol: it[kind.field] || '', label: kind.label });
  }
  for (let i = 0; i < (r.normal || 8); i++) out.push({ k: 's' + i, kind: 'normal', pol: it.pol[i] || '' });
  // Deuxième Aura (Jade) : toujours en dernier
  if (it.aura2 != null) out.push({ k: 'aura2', kind: 'aura', pol: it.aura2, label: 'Aura' });
  return out;
}

// Arcanes : nombre d'emplacements, types acceptés par l'emplacement idx (absent = tous), nom de l'emplacement
const arcaneSlots = (it) => rulesOf(it).arcanes?.length || 0;
function arcaneTypes(it, idx) {
  const slots = rulesOf(it).arcanes || [];
  return (idx == null ? slots : slots.slice(idx, idx + 1)).flatMap((types) => valueFor(types, it));
}
function arcOk(it, a, idx) {
  const only = rulesOf(it).arcaneOnly?.[a.n]; // arcane réservée à certaines armes de la catégorie
  return arcaneTypes(it, idx).includes(a.t) && (!only || only.test(it.n));
}
const arcaneLabel = (it, i) => rulesOf(it).arcaneLabels?.[i] || 'Arcane';

// Ce mod va-t-il sur cet équipement ? (règle « accepts » de la catégorie)
// b : build examiné (augment du pouvoir Helminth : dépend de SON pouvoir infusé) ; absent = build affiché
const HELMINTH_AUGS = { infused: helAugOk, replaced: helAugOff };
const baseCompat = (it, m, b) => rulesOf(it).accepts(it, m, m.c.trim(), HELMINTH_AUGS, b);
// Augment du pouvoir infusé par l'Helminth (wiki Helminth : « The appropriate Warframe Augment Mods can be used to
// augment an infused ability ») : mod de la Warframe d'origine dont le texte « Augmentation de <pouvoir> » vise ce pouvoir
const augTarget = (m) => {
  const mt = (m.t === 'wf' || m.t === 'aw') && AUG_RE.exec(m.s[m.s.length - 1] || '');
  return mt ? abNorm(mt[1]) : null;
};
const augOf = (m, a) => {
  const t = augTarget(m);
  return !!t && !!a && augFor([{ target: t }], a).length > 0;
};
function helAugOk(it, m, b = getBuild(it)) {
  const h = b?.hel && helOf(b.hel.u);
  return !!h?.f && m.c.trim() === h.f && augOf(m, AB.abilities[b.hel.u]);
}
// Augment du pouvoir remplacé par l'Helminth : retiré en jeu (wiki : « the Augment Mod will automatically unequip »),
// donc plus proposé (demande de l'utilisateur, éviter les fausses manipulations)
function helAugOff(it, m, b = getBuild(it)) {
  const u0 = b?.hel && AB.frames[it.u]?.a[b.hel.k];
  return !!u0 && augOf(m, AB.abilities[u0]);
}
// Tous les augments d'un pouvoir : ceux de la Warframe (src = null) ou ceux de la Warframe d'origine du pouvoir Helminth
function abilityAugs(it, a, src) {
  return B.mods.filter((m) => (m.t === 'wf' || m.t === 'aw') && (src ? m.c.trim() === src : nameMatch(it, m.c)) && augOf(m, a));
}
// Mods « Canonnade » : armes à déclencheur semi-automatique seulement (wiki ; `semi` = trigger « Semi » de @wfcd). Forme Incarnon :
// ses deux modes doivent être semi-auto, seules les Genesis Latron, Vectis, Strun, Bronco, Lato et Lex le sont. Exceptions du wiki :
// Nagantaka (Prime comprise) et EFV-8 Mars (tir secondaire chargé).
const CANNON_RE = /^Semi-(Rifle|Shotgun|Pistol) Cannonade$/;
const CANNON_INC = /^(Latron|Vectis|Strun|Bronco|Lato|Lex)\b/;
const cannonOk = (it) => !!it.bs?.semi && !/^(Nagantaka|EFV-8 Mars)/.test(it.n) && (!INC.items[it.n] || CANNON_INC.test(it.n));
// Mods posés que le jeu refuserait (build importé, code de preset, ancienne version : Canonnade sur une arme automatique…) :
// signalés en rouge sur l'emplacement et non comptés (stats, gains, comparaison, build proposé). Conflit : le premier dans
// l'ordre des emplacements reste compté. Polarité Umbra là où le jeu ne la permet pas : signalée (umbraOk).
const issueMemo = new Map(); // appelé à chaque calcul de stats (build proposé : des milliers) → mémorisé par mods posés
function modIssues(it, b) {
  const key =
    it.u +
    '|' +
    (b.hel ? b.hel.k + b.hel.u : '') +
    '|' +
    Object.entries(b.mods || {})
      .map(([k, e]) => k + ':' + e.id)
      .join(',');
  const hit = issueMemo.get(key);
  if (hit) return hit;
  if (issueMemo.size > 20000) issueMemo.clear();
  const out = new Map(),
    seen = { mods: {} };
  for (const s of slotsOf(it)) {
    const e = b.mods?.[s.k],
      m = e && MOD.get(e.id);
    if (!m) continue;
    if (!fits(it, m, s, b))
      out.set(
        s.k,
        CANNON_RE.test(m.n) ? 'Canonnade : armes à tir semi-automatique seulement' : 'Ce mod ne se pose pas sur cet emplacement',
      );
    else {
      const c = conflictSlot(it, seen, m);
      if (c) out.set(s.k, `Incompatible avec ${MOD.get(seen.mods[c].id)?.f || 'un autre mod posé'}`);
      else seen.mods[s.k] = e;
    }
  }
  issueMemo.set(key, out);
  return out;
}
// Même contrôle pour un build reçu (import, code de preset) : ce que le jeu refuserait est retiré ; renvoie le nombre d'éléments retirés
function legalize(it, b) {
  let n = 0;
  for (const k of modIssues(it, b).keys()) {
    delete b.mods[k];
    n++;
  }
  for (const s of slotsOf(it))
    if (polBad(it, s, b.pol?.[s.k])) {
      delete b.pol[s.k];
      n++;
    }
  return n;
}
const polBad = (it, s, p) => p === 'umbra' && (!umbraOk(it) || s.kind !== 'normal');
function fits(it, m, slot, b) {
  if (CANNON_RE.test(m.n) && !cannonOk(it)) return false;
  if (m.riv) return m.riv === rivFam(it) && slot.kind === 'normal';
  const kind = SLOT_KINDS[slot.kind]; // emplacement spécial : sa propre règle, et celle de la catégorie si `base`
  if (kind && (!kind.accepts(it, m) || !kind.base)) return kind.accepts(it, m);
  return baseCompat(it, m, b);
}
const anyFit = (it, m) => slotsOf(it).some((s) => fits(it, m, s));

// Coût d'un mod dans un emplacement. Aura et posture ajoutent de la capacité (valeur négative).
// Universelle : convient à tout sauf aux mods Umbra (wiki Polarity : « Any polarity except Umbra »).
// Polarité identique : coût divisé par 2 (bonus ×2 pour aura/posture) ; différente : +25 % (bonus −20 %).
function drainOf(m, rank, slotPol, kind) {
  const match = slotPol && (m.p === slotPol || (slotPol === 'universal' && m.p !== 'umbra') || m.p === 'universal');
  const miss = slotPol && m.p && !match;
  if (kind === 'aura' || kind === 'stance') {
    let b = Math.abs(m.d) + rank;
    if (match) b *= 2;
    else if (miss) b = Math.round(b * 0.8);
    return { v: -b, match, miss };
  }
  let d = m.d + rank;
  if (match) d = Math.ceil(d / 2);
  else if (miss) d = Math.round(d * 1.25);
  return { v: d, match, miss };
}
// Forma Umbra (wiki « Umbra Forma ») : Warframes, armes de mêlée et secondaires (mods de Tau des pistolets), emplacements normaux
// seulement (jamais directement l'Exilus ni l'Aura) ; pas d'arme principale, Archwing, Arch-gun, Arch-mêlée ni Nécromech.
const umbraOk = (it) => !!rulesOf(it).umbra;
const polOf = (b, s) => (s.k in b.pol ? b.pol[s.k] : s.pol);
function setPol(b, s, p) {
  if (p === s.pol)
    delete b.pol[s.k]; // retour à la polarité d'origine
  else b.pol[s.k] = p;
}

function capacity(it, b) {
  const total0 = it.cap * (b.potato === false ? 1 : 2);
  let bonus = 0,
    used = 0;
  for (const s of slotsOf(it)) {
    const eq = b.mods[s.k];
    const m = eq && MOD.get(eq.id);
    if (!m) continue;
    const d = drainOf(m, eq.r, polOf(b, s), s.kind).v;
    if (d < 0) bonus -= d;
    else used += d;
  }
  const total = total0 + bonus;
  return { total, used, left: total - used };
}
// Armes de rang 40 (Kuva, Tenet, Coda) : +2 rangs par Forma au-delà de 30, donc 5 Forma obligatoires pour la capacité affichée.
// formaCount : nombre de Forma à afficher (au moins ces 5 dès qu'un mod est posé)
const formaMin = (it) => Math.max(0, Math.ceil((it.cap - 30) / 2));
const formaCount = (it, b) => Math.max(formaSlots(it, b).size, Object.keys(b.mods || {}).length ? formaMin(it) : 0);
// Emplacements dont la polarité d'origine reste à sa place : la Posture (échange impossible en jeu, wiki Polarity) et l'Exilus
// (il faut un adaptateur pour y toucher, que tout le monde ne pose pas : règle de l'utilisateur du 23/12/2026)
const polFixed = (s) => s.kind === 'stance' || s.kind === 'exilus';
// Emplacements qui ont demandé une Forma (nombre = taille). Les autres polarités d'origine (Aura comprise, règle de
// l'utilisateur du 16/12/2026) forment un stock : retrouvées sur n'importe quel emplacement, elles ne coûtent rien. Une Forma change
// une polarité en une autre, en ajoute une ou en retire une : nombre = le plus grand entre polarités ajoutées et polarités disparues.
function formaSlots(it, b) {
  const out = new Set(),
    swap = [];
  for (const s of slotsOf(it)) {
    if (!polFixed(s)) swap.push(s);
    else if (polOf(b, s) !== s.pol) out.add(s.k);
  }
  const pool = swap.map((s) => s.pol).filter(Boolean);
  const take = (p) => {
    const i = pool.indexOf(p);
    if (i < 0) return false;
    pool.splice(i, 1);
    return true;
  };
  // D'abord les polarités restées à leur place, puis celles déplacées ; les autres sont ajoutées
  const moved = swap.filter((s) => polOf(b, s) && !(polOf(b, s) === s.pol && take(s.pol)));
  const added = moved.filter((s) => !take(polOf(b, s)));
  for (const s of added) out.add(s.k);
  // Polarités disparues en plus : emplacements vidés (d'abord ceux dont la polarité n'est nulle part ailleurs)
  let n = pool.length - added.length;
  const bare = swap.filter((s) => s.pol && !polOf(b, s));
  for (const s of [...bare.filter((x) => pool.includes(x.pol)), ...bare])
    if (n > 0 && !out.has(s.k)) {
      out.add(s.k);
      n--;
    }
  return out;
}

// ===== src/configurateur/22-cartes.js =====
// Catégories, liste des équipements, cartes de mod et emplacements.

// ---------- Affichage ----------
function renderCats() {
  $('#bd-cats').innerHTML = CATS.map(
    ([k, l]) => `<button class="bd-cat ${ui.cat === k ? 'active' : ''}" data-cat="${k}">${l}</button>`,
  ).join('');
  if (WF.builderApi?.codeBox) $('#bd-cats').append(WF.builderApi.codeBox); // champ « Code d'un build » (presets.js)
}

const favs = () => (S.state.builderFavs ||= {});
const isFav = (u) => !!favs()[u];
// Étoile de favori (modèle fourni par l'utilisateur, repère 1024) : contour seul = pas favori,
// contour + tourbillon central = favori
const STAR_OUT =
  'M304.576 869.824C304.992 869.309 305.393 868.771 305.835 868.278C314.521 858.599 323.458 849.147 332.679 839.976C332.681 839.975 333.502 839.161 333.503 839.16C338.986 833.756 344.526 828.41 350.132 823.134C350.134 823.133 351.055 822.283 351.057 822.281C357.121 816.662 363.291 811.158 369.426 805.614C369.427 805.613 370.413 804.732 370.414 804.731C379.658 796.539 389.046 788.515 398.52 780.591C398.521 780.59 399.031 780.167 399.032 780.166C408.763 772.21 418.665 764.468 428.464 756.595C428.465 756.594 428.962 756.2 428.964 756.199C440.267 747.39 451.749 738.817 463.193 730.192C463.194 730.191 464.057 729.556 464.058 729.555C473.623 722.653 483.246 715.832 492.969 709.154C492.97 709.153 493.576 708.74 493.578 708.739C499.21 704.91 504.864 701.109 510.589 697.42C511.125 697.075 511.679 696.762 512.246 696.471C513.468 697.229 514.682 698 515.868 698.814C528.594 707.552 541.335 716.272 553.857 725.301C564.682 733.107 575.351 741.129 585.907 749.297C585.908 749.298 586.585 749.825 586.586 749.826C595.165 756.552 603.776 763.236 612.262 770.079C612.264 770.08 613.127 770.782 613.128 770.783C613.13 770.784 613.866 771.389 613.867 771.39C624.044 779.645 634.109 788.005 644.063 796.527C644.656 797.034 645.243 797.548 645.824 798.069C655.166 806.448 664.508 814.825 673.811 823.246C680.659 829.444 687.18 835.994 693.726 842.51C693.727 842.511 695.482 844.273 695.484 844.274C700.582 849.439 705.629 854.657 710.575 859.968C713.554 863.166 716.446 866.448 719.136 869.892C717.957 869.253 716.81 868.56 715.612 867.956C708.982 864.614 702.19 861.533 695.421 858.484C680.416 851.726 664.918 846.101 649.223 841.152C649.222 841.151 648.519 840.929 648.518 840.929C636.45 837.19 624.276 833.791 611.979 830.892C605.939 829.468 599.85 828.262 593.769 827.019C593.768 827.019 592.949 826.857 592.947 826.857C587.216 825.796 581.465 824.839 575.706 823.938C575.705 823.938 574.856 823.81 574.854 823.81C567.23 822.74 559.594 821.758 551.945 820.889C551.943 820.889 550.889 820.783 550.887 820.783C546.621 820.401 542.359 819.946 538.082 819.713C516.511 818.538 494.85 818.719 473.347 820.797C473.346 820.797 472.409 820.897 472.408 820.897C466.02 821.681 459.631 822.446 453.257 823.333C412.339 829.028 372.546 840.038 334.463 855.872C327.358 858.825 320.415 862.148 313.451 865.419C311.611 866.283 309.781 867.169 307.994 868.137C306.82 868.773 305.792 869.272 304.576 869.824ZM934.149 433.224C931.489 436.718 928.734 440.14 926.146 443.689C921.189 450.486 916.266 457.307 911.39 464.163C911.389 464.164 911.033 464.671 911.032 464.673C907.817 469.29 904.652 473.942 901.55 478.635C901.549 478.637 900.811 479.771 900.81 479.772C897.453 484.974 894.133 490.2 890.924 495.494C890.923 495.496 890.318 496.49 890.317 496.492C887.1 501.85 883.916 507.227 880.821 512.656C880.82 512.657 879.997 514.114 879.996 514.115C877.996 517.742 876.003 521.372 874.069 525.034C874.068 525.035 873.506 526.111 873.506 526.112C868.313 536.187 863.346 546.381 858.793 556.761C858.793 556.763 858.007 558.566 858.007 558.568C853.445 569.418 849.12 580.372 845.328 591.515C840.319 606.234 836.379 621.948 833.128 637.115C833.127 637.116 832.84 638.457 832.84 638.459C831.49 645.288 830.148 652.119 828.935 658.974C828.935 658.975 828.815 659.677 828.815 659.679C827.956 665.154 827.203 670.645 826.383 676.127C826.383 676.129 826.318 676.595 826.318 676.597C825.363 683.866 824.566 691.154 823.828 698.449C823.828 698.451 823.774 699.035 823.773 699.036C823.536 701.893 823.353 704.755 823.137 707.613C822.651 714.033 822.355 720.462 821.869 726.88C821.869 726.882 821.824 727.583 821.824 727.585C821.332 736.45 821.368 745.496 821.414 754.372C821.479 767.063 822.482 779.725 823.271 792.392C822.459 791.434 821.716 790.42 821.037 789.364C815.47 780.72 811.28 774.481 805.78 765.496C805.779 765.494 804.962 764.134 804.961 764.132C802.848 760.573 800.723 757.02 798.654 753.436C798.653 753.434 798.098 752.453 798.097 752.452C793.73 744.732 789.465 736.955 785.323 729.112C785.323 729.11 784.83 728.173 784.829 728.172C782.262 723.269 779.761 718.332 777.312 713.369C777.312 713.368 776.897 712.525 776.896 712.523C775.486 709.637 774.106 706.735 772.704 703.844C769.592 697.431 766.764 690.881 763.668 684.466C763.667 684.464 763.314 683.704 763.313 683.703C759.201 674.734 755.29 665.675 751.314 656.644C751.314 656.643 750.907 655.701 750.906 655.699C741.86 634.21 733.209 612.559 724.49 590.935C722.804 586.752 720.781 582.662 719.219 578.44C719.58 578.074 719.936 577.702 720.309 577.348C726.142 571.802 732.142 566.415 738.112 561.016C738.113 561.015 739.089 560.143 739.09 560.142C745.918 554.076 752.911 548.198 759.852 542.262C765.925 537.069 773.45 531.388 779.159 526.781C779.161 526.78 780.186 525.961 780.187 525.96C781.25 525.143 782.326 524.345 783.39 523.53C788.786 519.398 794.323 515.459 799.749 511.374C799.75 511.373 800.385 510.918 800.386 510.917C800.387 510.916 801.482 510.125 801.483 510.124C809.3 504.545 817.092 498.969 825.038 493.571C834.049 487.45 843.269 481.645 852.472 475.817C852.474 475.816 853.046 475.46 853.047 475.459C868.57 466.022 883.941 457.366 900.045 449.007C901.187 448.414 902.337 447.835 903.494 447.271C914.786 441.76 923.289 437.819 934.149 433.224ZM89.5782 433.196C90.6765 433.574 91.7447 434.033 92.8139 434.486C102.721 438.686 112.443 443.314 122.044 448.175C122.045 448.176 122.776 448.548 122.778 448.549C130.442 452.495 138.055 456.542 145.622 460.672C145.623 460.673 147.453 461.688 147.454 461.689C153.214 464.924 158.878 468.325 164.568 471.68C164.57 471.681 165.398 472.179 165.4 472.18C174.277 477.619 183.092 483.157 191.76 488.923C201.655 495.505 212.724 503.012 222.504 510.243C242.94 525.352 263.633 541.071 282.568 558.24C289.889 564.878 297.278 571.46 304.467 578.24C297.616 594.663 291.433 611.355 284.735 627.841C284.734 627.842 284.302 628.897 284.301 628.899C283.697 630.347 283.096 631.796 282.492 633.245C277.018 646.383 271.39 659.437 265.703 672.485C265.702 672.487 265.292 673.423 265.291 673.425C257.782 690.177 250.019 706.822 241.65 723.161C241.649 723.163 240.973 724.466 240.973 724.467C232.78 740.052 224.084 755.368 215.048 770.48C214.398 771.567 213.726 772.641 213.044 773.709C209.285 779.599 204.708 787.032 200.43 792.72C201.561 785.324 201.527 777.807 202.122 770.349C202.228 769.021 202.257 767.687 202.297 766.355C202.639 754.884 202.573 743.404 202.241 731.932C202.211 730.874 202.186 729.816 202.114 728.76C201.699 722.657 201.604 716.536 201.185 710.432C201.185 710.431 201.13 709.729 201.13 709.728C200.539 703.701 200.232 697.649 199.536 691.634C198.691 684.328 197.845 677.023 196.798 669.743C195.419 660.15 193.654 650.617 191.737 641.117C191.737 641.115 191.566 640.296 191.566 640.294C190.789 636.686 190.01 633.079 189.167 629.486C189.166 629.485 189.06 629.048 189.06 629.046C187.561 622.988 186.023 616.94 184.37 610.922C175.2 577.542 163.298 550.287 147.182 520.166C147.181 520.164 146.58 519.05 146.579 519.049C144.677 515.542 142.763 512.04 140.776 508.581C140.775 508.579 140.303 507.772 140.302 507.77C130.691 491.214 120.749 475.988 109.84 460.34C107.712 457.287 105.547 454.261 103.313 451.285C98.7807 445.248 94.4985 438.924 89.5782 433.196ZM434.774 86.6936C434.112 95.4673 433.244 104.223 432.222 112.963C432.124 113.806 432.021 114.649 431.895 115.488C431.895 115.49 431.83 115.956 431.829 115.958C429.937 130.273 427.237 144.468 424.298 158.606C424.233 158.92 424.164 159.234 424.088 159.546C424.088 159.547 423.846 160.601 423.846 160.603C420.214 177.738 415.74 194.686 410.741 211.473C410.741 211.475 410.277 213 410.276 213.002C406.829 223.993 403.438 235.005 399.552 245.848C396.058 255.597 392.463 265.313 388.566 274.908C384.012 286.12 379.162 297.207 374.282 308.281C374.281 308.283 373.729 309.515 373.729 309.516C373.061 310.988 372.386 312.456 371.704 313.92C370.106 317.349 368.596 320.866 366.849 324.218C365.927 324.295 365.01 324.379 364.086 324.439C358.127 324.828 352.168 325.253 346.204 325.55C342.493 325.734 338.775 326.088 335.067 326.23C328.221 326.492 321.381 326.922 314.536 327.194C314.534 327.194 313.569 327.227 313.568 327.227C310.357 327.312 307.145 327.424 303.934 327.495C295.282 327.687 286.621 328.098 277.97 328.187C277.968 328.187 275.504 328.206 275.503 328.206C254.116 328.337 232.724 328.108 211.356 327.214C211.354 327.214 210.535 327.172 210.533 327.172C202.585 326.753 194.627 326.511 186.684 326.004C186.682 326.004 186.216 325.972 186.214 325.971C184.724 325.856 183.242 325.784 181.749 325.71C169.634 325.111 157.538 324.179 145.447 323.223C138.226 322.652 131.03 321.569 123.787 321.641C124.849 321.168 125.904 320.675 127.003 320.294C127.004 320.294 127.588 320.095 127.59 320.094C135.802 317.391 144.087 314.922 152.261 312.095C152.263 312.094 154.001 311.486 154.003 311.486C160.378 309.193 166.724 306.82 173.053 304.402C173.054 304.401 173.877 304.085 173.878 304.084C191.615 297.139 208.967 289.249 226.213 281.162C236.046 276.553 245.611 271.395 255.177 266.255C262.567 262.284 269.794 258.017 276.983 253.692C276.985 253.691 277.412 253.431 277.413 253.43C289.882 245.647 302.149 237.497 313.636 228.327C319.372 223.748 325.166 219.229 330.623 214.321C340.722 205.24 349.496 196.74 359.001 186.768C359.002 186.767 360.03 185.681 360.031 185.68C365.99 179.258 371.934 172.819 377.572 166.113C381.733 161.163 385.806 156.14 389.844 151.089C389.846 151.087 390.306 150.506 390.307 150.504C400.158 137.783 408.55 126.596 417.497 113.591C417.498 113.589 417.85 113.076 417.851 113.075C421.689 107.375 425.455 101.626 429.161 95.8393C429.162 95.8378 429.625 95.1076 429.626 95.1061C431.368 92.3175 433.004 89.4641 434.774 86.6936ZM589.384 87.4035C595.207 96.8422 601.106 106.24 607.401 115.371C611.828 121.791 616.397 128.113 620.978 134.424C620.979 134.425 621.917 135.714 621.918 135.716C625.035 139.92 628.218 144.076 631.454 148.19C631.455 148.192 631.803 148.63 631.804 148.632C648.724 169.855 663.856 187.141 684.015 206.047C684.016 206.048 684.922 206.892 684.924 206.893C692.558 213.941 700.321 220.868 708.561 227.198C720.072 236.041 730.554 243.349 742.637 251.059C742.638 251.06 743.211 251.422 743.212 251.423C747.886 254.288 752.545 257.179 757.286 259.933C757.287 259.934 758.013 260.347 758.015 260.348C770.933 267.648 783.905 274.415 797.267 280.959C797.269 280.96 797.957 281.292 797.959 281.293C807.847 285.975 817.766 290.595 827.777 295.008C845.17 302.673 862.973 309.397 881.01 315.392C881.012 315.392 881.919 315.694 881.92 315.695C885.054 316.714 888.195 317.715 891.334 318.719C894.33 319.677 897.349 320.523 900.352 321.45C898.414 321.601 896.463 321.623 894.531 321.821C889.526 322.334 884.506 322.73 879.493 323.186C879.492 323.186 879.025 323.224 879.023 323.225C874.716 323.52 870.408 323.946 866.1 324.204C861.437 324.483 856.78 324.937 852.119 325.209C846.635 325.53 841.154 325.85 835.671 326.189C835.67 326.189 835.086 326.221 835.084 326.221C827.838 326.529 820.597 326.947 813.349 327.206C813.347 327.206 812.529 327.231 812.527 327.231C799.681 327.522 786.84 328.044 773.992 328.195C773.99 328.195 772.349 328.211 772.347 328.211C763.026 328.28 753.705 328.235 744.385 328.089C744.384 328.089 743.095 328.066 743.093 328.066C725.423 327.693 707.761 327.056 690.107 326.209C690.106 326.208 689.169 326.154 689.167 326.154C683.14 325.792 677.098 325.548 671.075 325.146C666.379 324.832 661.669 324.622 656.98 324.243C654.888 318.909 652.202 313.831 649.819 308.621C649.819 308.619 649.455 307.813 649.454 307.812C637.614 281.212 626.81 254.13 617.87 226.421C617.869 226.419 617.645 225.713 617.644 225.712C611.592 206.718 606.967 190.376 602.393 171.058C600.014 161.012 598.084 150.868 596.048 140.746C596.048 140.745 595.805 139.463 595.805 139.461C595.018 134.919 594.195 130.383 593.488 125.827C593.488 125.825 593.329 124.771 593.329 124.769C592.478 118.943 591.712 113.106 590.973 107.264C590.141 100.673 589.818 94.0326 589.384 87.4035Z';
const STAR_SWIRL =
  'M512.382 125.161C512.97 128.235 513.329 131.353 514.035 134.403C515.615 141.227 517.01 148.098 518.897 154.845C520.697 161.283 522.561 167.703 524.541 174.088C528.712 187.541 533.949 200.638 539.368 213.639C539.669 214.361 539.976 215.079 540.292 215.794C544.895 226.206 549.483 236.628 554.516 246.838C556.887 251.649 559.139 256.529 561.611 261.288C568.836 275.197 576.156 289.08 583.074 303.144C589.022 315.236 594.258 327.686 598.552 340.458C606.064 362.803 609.214 383.036 608.694 406.028C608.206 427.581 603.354 449.928 594.309 469.476C587.837 483.462 578.51 498.639 567.988 509.947C560.602 517.884 553.015 524.944 544.06 531.086C546.053 524.743 548.025 518.393 549.856 512.001C549.857 511.999 550.162 510.969 550.163 510.967C559.898 475.734 560.581 447.172 551.122 412.374C545.317 391.016 535.113 370.621 523.715 351.75C517.45 341.378 510.371 331.524 503.224 321.74C497.828 314.353 491.99 307.3 486.412 300.05C483.91 296.799 480.775 293.041 478.603 289.61C478.602 289.611 477.96 290.314 477.959 290.315C465.222 303.778 448.844 315.995 433.152 325.853C424.969 330.994 416.735 336.065 408.249 340.689C404.359 342.81 399.763 345.292 395.769 347.122C396.555 346.26 397.352 345.431 398.174 344.605C403.453 339.297 408.473 333.664 413.503 328.122C416.513 324.806 419.322 321.315 422.237 317.915C425.201 314.458 427.919 310.804 430.792 307.274C430.793 307.272 431.455 306.434 431.456 306.432C433.385 303.903 435.269 301.34 437.189 298.803C437.19 298.802 437.594 298.253 437.595 298.252C444.33 288.857 450.945 279.365 456.887 269.449C476.997 235.885 493.045 196.971 503.479 160.25C506.488 149.662 509.122 138.976 511.775 128.294C511.825 128.096 511.871 127.897 511.905 127.696C512.058 126.797 512.181 126.116 512.382 125.161ZM263.885 836.295C268.181 827.259 272.386 818.18 276.372 809.003C279.382 802.072 282.019 794.985 284.631 787.895C284.632 787.893 284.85 787.284 284.85 787.282C291.384 769.064 295.861 753.573 300.591 734.873C300.592 734.871 300.678 734.518 300.678 734.516C302.37 727.212 303.914 719.877 305.54 712.558C305.541 712.556 305.669 711.961 305.669 711.959C308.02 700.016 310.443 688.088 312.655 676.118C314.272 667.366 316.032 658.653 317.802 649.932C317.802 649.93 317.959 649.224 317.96 649.222C320.359 638.921 322.775 628.938 326.118 618.792C336.426 587.511 352.098 561.736 376.125 539.894C386.6 530.373 400.573 521.014 413.313 514.843C420.345 511.438 427.619 508.544 435.047 506.121C450.442 501.098 464.345 499.08 480.162 499.401C483.188 499.462 486.202 499.846 489.221 499.876C488.78 500.213 488.351 500.566 487.888 500.872C484.416 503.166 480.821 505.264 477.363 507.588C477.361 507.589 476.4 508.234 476.399 508.235C466.082 515.271 458.983 520.836 449.829 529.557C436.347 542.402 426.064 556.539 417.2 572.9C407.099 591.543 399.261 616.387 395.818 636.391C394.889 641.786 394.149 647.212 393.359 652.63C393.359 652.632 393.296 653.098 393.295 653.1C392.754 657.556 392.321 662.023 391.833 666.485C391.832 666.487 391.774 667.079 391.773 667.081C391.219 673.415 390.771 679.758 390.564 686.113C390.189 697.626 390.546 709.145 390.243 720.654C390.229 721.172 390.127 721.677 390.12 722.195C398.303 720.341 406.592 718.908 414.958 718.276C438.691 716.486 462.66 717.829 486.042 722.275C483.201 722.918 480.322 723.372 477.461 723.918C452.165 728.742 422.6 737.702 398.815 747.803C389.748 751.653 380.872 755.94 372.086 760.395C372.084 760.396 371.354 760.77 371.352 760.771C360.685 766.316 352.632 770.9 342.432 777.138C342.431 777.139 341.319 777.824 341.317 777.825C325.969 787.507 311.249 798.153 296.887 809.244C296.885 809.245 296.206 809.785 296.204 809.786C295.765 810.142 295.327 810.499 294.881 810.845C290.626 814.149 286.527 817.632 282.316 820.987C276.071 825.962 270.077 831.257 263.885 836.295ZM479.786 539.231C480.002 539.905 480.195 540.551 480.376 541.23C484.54 556.832 491.181 573.83 499.297 587.785C500.904 590.547 502.519 593.303 504.168 596.04C504.278 596.224 504.406 596.395 504.531 596.568C506.878 599.822 509.039 603.207 511.418 606.437C526.881 627.43 547.417 643.548 570.098 656.181C578.849 661.055 587.872 665.459 597.196 669.116C610.053 674.16 623.049 678.911 636.403 682.437C644.997 684.706 653.601 686.901 662.224 689.059C667.478 690.373 672.837 691.442 678.036 692.943C677.984 692.116 677.967 691.286 678.035 690.46C678.402 686.035 678.417 681.575 679.083 677.184C679.636 673.532 680.127 669.867 680.913 666.258C685.69 644.336 693.744 625.09 704.589 605.411C703.22 617.418 702.178 636.043 702.95 647.813C703.281 652.868 703.318 658.438 703.962 663.556C704.606 668.685 705.154 673.825 705.856 678.946C705.857 678.948 706.033 680.119 706.034 680.121C706.618 683.685 707.17 687.254 707.793 690.812C707.793 690.814 707.899 691.398 707.899 691.399C711.05 708.203 714.617 721.472 719.357 737.711C719.357 737.712 719.829 739.264 719.83 739.265C720.993 742.849 722.101 746.451 723.298 750.024C723.299 750.026 723.809 751.524 723.81 751.526C726.627 759.488 729.355 767.488 732.567 775.299C737.82 788.075 741.945 797.508 747.757 809.666C752.035 818.612 756.633 827.392 760.966 836.306C758.202 834.342 755.467 832.329 752.753 830.296C743.221 823.157 733.604 816.12 723.633 809.608C723.631 809.607 722.463 808.854 722.462 808.853C715.884 804.693 706.903 798.925 699.504 794.886C688.68 788.975 677.849 783.061 666.736 777.712C640.048 764.867 612.722 753.387 586.015 740.581C559.752 727.989 536.421 713.305 516.501 692.661C513.996 690.065 511.456 687.496 509.136 684.734C492.363 664.774 481.858 644.817 475.539 619.262C472.872 608.475 471.685 597.349 471.67 586.251C471.665 582.207 471.935 578.285 472.22 574.267C473.211 560.316 475.866 552.36 479.786 539.231ZM125.72 404.504C126.579 404.593 127.431 404.742 128.294 404.777C138.236 405.179 148.185 405.401 158.135 405.548C175.614 405.807 193.099 405.233 210.533 403.96C210.535 403.96 211.471 403.881 211.473 403.881C211.786 403.849 212.099 403.813 212.413 403.786C221.761 403.006 231.081 401.973 240.406 400.965C240.408 400.965 240.96 400.9 240.962 400.899C250.609 399.665 261.761 398.405 271.743 396.909C276.786 396.153 281.861 395.579 286.899 394.806C294.172 393.689 301.491 392.873 308.77 391.816C319.757 390.222 330.804 389.029 341.882 388.303C341.884 388.303 342.35 388.276 342.351 388.276C347.833 388.016 353.312 387.675 358.799 387.647C366.499 387.607 371.041 387.838 378.185 388.239C419.197 390.54 458.353 405.292 488.472 433.791C496.115 441.023 502.818 449.2 508.832 457.835C516.264 468.507 522.809 482.575 526.028 495.29C525.687 495.035 525.343 494.784 525.007 494.522C521.219 491.564 517.556 488.446 513.739 485.517C494.425 470.699 475.312 460.594 451.495 454.853C437.009 451.361 421.324 449.678 406.263 449.916C385.877 450.238 367.095 452.531 346.934 457.269C328.589 461.581 310.541 467.124 292.888 473.718C285.867 476.341 278.813 479.183 271.722 481.569C282.851 499.659 291.424 523.621 296.156 543.818C297.309 548.737 298.604 554.236 299.448 559.217C300.109 563.117 300.692 567.029 301.338 570.931C299.431 568.182 297.996 565.139 296.253 562.283C288.375 549.376 280.164 536.648 270.998 524.621C267.688 520.278 264.31 515.796 260.735 511.676C255.679 505.849 247.613 496.547 241.992 490.878C233.479 482.293 227.552 476.538 218.58 468.465C218.578 468.464 218.007 467.958 218.006 467.957C214.067 464.503 210.087 461.096 206.059 457.746C206.058 457.745 204.893 456.784 204.892 456.783C193.024 447.172 182.04 438.752 169.106 430.325C159.918 424.339 150.558 418.624 141.108 413.061C136.049 410.083 130.761 407.498 125.72 404.504ZM657.365 374.279C665.158 377.252 672.913 380.321 680.761 383.146C693.283 387.653 706.073 391.398 719.009 394.524C733.981 398.141 747.181 400.207 762.127 402.226C762.128 402.227 762.594 402.287 762.596 402.287C768.811 403.054 775.029 403.834 781.276 404.289C792.31 405.092 803.358 405.667 814.407 406.231C816.402 406.333 818.4 406.364 820.398 406.386C833.166 406.527 845.933 406.388 858.698 406.13C871.078 405.881 883.445 405.056 895.824 404.781C896.832 404.759 897.815 404.631 898.817 404.521C898.408 404.791 898.005 405.072 897.584 405.325C897.584 405.325 897.223 405.531 897.222 405.531C895.37 406.554 893.474 407.497 891.614 408.506C882.978 413.193 874.656 418.432 866.334 423.655C861.195 426.879 856.227 430.366 851.274 433.87C851.273 433.871 850.612 434.348 850.61 434.349C843.071 439.902 835.595 445.543 828.334 451.455C820.353 457.952 812.553 464.626 804.79 471.382C804.789 471.383 804.057 472.034 804.055 472.035C792.27 482.671 780.472 493.293 768.92 504.182C760.859 511.781 752.56 519.12 744.216 526.407C735.448 534.066 726.863 540.994 717.358 547.684C695.028 563.4 668.423 576.51 641.469 581.763C638.814 582.281 636.145 582.717 633.479 583.177C633.477 583.177 633.128 583.236 633.126 583.236C624.986 584.533 616.218 585.258 607.985 585.393C578.957 585.868 550.07 579.333 525.091 564.293C522.284 562.602 519.527 560.83 516.792 559.024C521.696 558.985 526.6 558.988 531.503 558.884C541.25 558.678 550.963 557.689 560.638 556.485C577.343 554.405 594.734 548.952 609.512 542.069C649.386 523.497 679.584 492.663 706.54 457.958C711.019 452.19 715.234 446.234 719.655 440.426C723.195 435.777 726.351 430.725 730.19 426.316C709.552 418.202 686.8 401.053 670.22 386.2C665.866 382.301 661.743 378.143 657.365 374.279Z';
const starSvg = (cls, on) =>
  `<svg class="${cls}${on ? ' on' : ''}" viewBox="0 0 1024 1024" aria-hidden="true"><path d="${STAR_OUT}"/>${on ? `<path transform="translate(512 499) scale(.88) translate(-512 -518)" d="${STAR_SWIRL}"/>` : ''}</svg>`;

function renderItems() {
  const q = norm(itemQ);
  const all = B.items.filter((x) => x.cat === ui.cat && (!q || x.q.includes(q)));
  // Favoris en tête, par ordre alphabétique ; le reste garde l'ordre habituel
  const fav = all.filter((x) => isFav(x.u)).sort((a, c) => a.f.localeCompare(c.f, 'fr'));
  const list = [...fav, ...all.filter((x) => !isFav(x.u))];
  $('#bd-item-list').innerHTML =
    list
      .map(
        (x, i) => `
      <button class="bd-item ${ui.sel[ui.cat] === x.u ? 'active' : ''} ${hasAnyBuild(x.u) ? 'has-build' : ''} ${isFav(x.u) ? 'fav' : ''} ${fav.length && i === fav.length - 1 && list.length > fav.length ? 'fav-last' : ''}" data-item="${esc(x.u)}" title="${esc(x.n)}">
        ${img(P.item(x.img), 'bd-item-img')}<span class="bd-item-txt"><span class="bd-item-name">${esc(x.f)}</span>${x.f !== x.n ? `<span class="bd-item-en">${esc(x.n)}</span>` : ''}</span>${isFav(x.u) ? starSvg('bd-item-star wf-star', true) : ''}
      </button>`,
      )
      .join('') || '<p class="muted small" style="padding:10px">Aucun résultat</p>';
}

// Points de rang sous la carte, comme en jeu
const pips = (r, max) =>
  `<div class="bd-pips ${r >= max ? 'max' : ''}">${'<i class="on"></i>'.repeat(r)}${'<i></i>'.repeat(Math.max(0, max - r))}</div>`;
// Carte repliée façon jeu : illustration en fond, nom centré, rang en points. Les effets s'affichent au survol (zoom).
// Cadre du jeu (app/img/frames, tools/build-frames.js) : selon la rareté, ou propre au type de mod
const FRAME = '<i class="bd-fr"></i>';
const frameCls = (m) =>
  'rar-' +
  m.r +
  ' fr-' +
  (m.riv
    ? 'riv'
    : /^Archon /.test(m.n)
      ? 'archon'
      : /^Galvanized /.test(m.n)
        ? 'galva'
        : /^Amalgam /.test(m.n)
          ? 'amalgam'
          : m.r.toLowerCase());
function modCard(m, rank, extra = '') {
  return `<span class="bd-face">${img(P.mod(m.img), 'bd-mod-img')}</span>${FRAME}${modMark(m)}
      <div class="bd-mod-name">${esc(m.f)}</div>${pips(rank, m.m)}${extra}`;
}
// Libellé du bas de la carte agrandie (type d'équipement)
const COMPAT_FR = {
  WARFRAME: 'Warframe',
  AURA: 'Aura',
  Rifle: 'Fusil',
  'Assault Rifle': "Fusil d'assaut",
  Shotgun: 'Fusil à pompe',
  Pistol: 'Pistolet',
  Melee: 'Mêlée',
  PRIMARY: 'Principale',
  Sniper: 'Fusil de précision',
  Bow: 'Arc',
  Archgun: 'Arch-gun',
  Archmelee: 'Arch-mêlée',
  Archwing: 'Archwing',
  'Thrown Melee': 'Mêlée de lancer',
  Thrown: 'Lancer',
  'Rifle (No Aoe)': 'Fusil',
  'Pistol (No Aoe)': 'Pistolet',
};
const compatLabel = (m) => COMPAT_FR[m.c.trim()] || m.c.trim() || '';

// ctx : calculs communs à tous les emplacements, faits une fois par affichage (Forma, ensembles)
function slotHtml(it, b, s, ctx) {
  const p = polOf(b, s);
  const changed = ctx.forma.has(s.k);
  const pBad = polBad(it, s, p);
  const polBtn = `<button class="bd-polbtn ${changed ? 'changed' : ''} ${pBad ? 'bad' : ''}" data-polslot="${s.k}" title="Polarité : ${POL[p] || 'aucune'}${changed ? ' (Forma)' : ''}${pBad ? ' : impossible en jeu ici (Forma Umbra : emplacements normaux des Warframes, armes de mêlée et secondaires)' : ''} — cliquer pour changer">${polSvg(p) || '<span class="bd-nopol"></span>'}</button>`;
  // Emplacement spécial (Aura, Exilus, Posture) : bandeau doré bien visible, avec son icône
  const kIcon = KIND_ICON[s.kind] ? maskIcon(KIND_ICON[s.kind]) : '';
  const label = s.label ? `<span class="bd-slot-kind">${kIcon}${s.label}</span>` : '';
  const eq = b.mods[s.k];
  const m = eq && MOD.get(eq.id);
  if (!m) {
    return `<div class="bd-slot empty ${target === s.k ? 'target' : ''} kind-${s.kind}" data-slot="${s.k}">
        ${polBtn}${s.label ? `<span class="bd-slot-big">${kIcon ? maskIcon(KIND_ICON[s.kind], 'bd-slot-bigicon') : ''}<span>${s.label}</span></span>` : ''}
        <span class="bd-slot-empty">${target === s.k ? 'Choisis un mod ci-dessous' : s.label ? '' : 'Vide'}</span></div>`;
  }
  const d = drainOf(m, eq.r, p, s.kind);
  const cost = `<span class="bd-drain ${d.match ? 'match' : d.miss ? 'miss' : ''}">${d.v < 0 ? '+' + -d.v : d.v}${polSvg(m.p)}</span>`;
  const ctl = `<div class="bd-rankctl" style="--pw:${m.m * 8}px"><span>${eq.r}/${m.m}</span>
        <button data-rank="-1" title="Rang −">−</button><button data-rank="1" title="Rang +">+</button>
        <button data-remove title="Retirer (ou clic droit)">×</button></div>`;
  const sb = m.set ? setBar(m, ctx.cnt[m.set] || 0, 'mini') : '';
  // ⚡ : effet conditionnel du mod compté ou non (au maximum des cumuls)
  // (visée seule : pas de ⚡, l'effet est toujours dans les sous-lignes « En visant »)
  const cfx = !condAimOnly(m) && COND[m.n];
  const aimTxt = condAim(m) ? ' (en visant : sous-lignes « En visant » des stats)' : '';
  const trig = cfx
    ? `<button class="bd-mod-trig ${eq.on ? 'on' : ''}" data-mod-trig="${s.k}"
      title="${eq.on ? 'Effet conditionnel activé (max des cumuls) : compté dans les stats' : "Effet conditionnel non compté : cliquer pour l'activer au maximum"}\n${esc(condFmt(cfx, (eq.r + 1) / (m.m + 1)) + aimTxt)}">${BOLT_ICO}</button>`
    : '';
  const bad = ctx.bad?.get(s.k);
  const badTag = bad
    ? `<span class="bd-slot-bad" title="${esc(bad)} : impossible en jeu, non compté dans les stats">${esc(bad)} · non compté</span>`
    : '';
  return `<div class="bd-slot full ${frameCls(m)} kind-${s.kind} ${eq.on && cfx ? 'trig' : ''} ${bad ? 'bad' : ''}" data-slot="${s.k}" draggable="true">
      ${polBtn}${label}${cost}${trig}${badTag}${modCard(m, eq.r, sb + ctl)}</div>`;
}

// ===== src/configurateur/23-pouvoirs.js =====
// Pouvoirs : valeurs selon les mods et bulle.

// ---------- Pouvoirs de la Warframe (passif + 4 pouvoirs) ----------
// Valeurs au rang max du wiki, recalculées avec la configuration : la puissance agit sur les valeurs
// "Puissance", la durée et la portée sur les leurs ; l'efficacité réduit le coût en énergie.
const AB = WF.ABILITIES || { abilities: {}, frames: {} };
const abIcon = (a) => (a.icon ? U(`img/abilities/${stem(a.icon.split('/').pop())}.png`) : '');
const nf = (v) => Number(v.toFixed(Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2)).toLocaleString('fr-FR');

function powerMods(it, b) {
  const t = frameTotals(it, b);
  return { str: t.str / 100, dur: t.dur / 100, eff: t.eff / 100, rng: t.rng / 100 };
}

// Abréviations anglaises du wiki retirées (le libellé dit déjà Santé / Boucliers / Énergie / Armure, demande de
// l'utilisateur) ; libellés « /s (Santé par seconde) », « /PB (…) », « /PE (…) » : on garde le texte entre parenthèses.
const AB_UNIT_DROP = new Set(['HP', 'SP', 'EP', 'AP']);
function tipRow(x0, mult, fallback, add = 0) {
  let x = x0;
  const m = /^(\/s|\/PB|\/PE|\/PV|m\/s) \((.+)\)$/.exec(x.fr || '');
  const tDrop = x.t && /\s?\b(HP|SP|EP|AP)\b/.test(x.t);
  if (AB_UNIT_DROP.has(x.u) || x.u === 'e/s' || m || tDrop) {
    let u = AB_UNIT_DROP.has(x.u) ? '' : x.u === 'e/s' ? '/s' : x.u || '';
    if (m?.[1] === '/s' && u !== '/s') u += '/s';
    if (m?.[1] === 'm/s' && !u) u = 'm/s';
    const fr = m ? m[2].charAt(0).toUpperCase() + m[2].slice(1) : x.fr;
    x = { ...x, u, fr, ...(tDrop ? { t: x.t.replace(/\s?\b(HP|SP|EP|AP)\b/g, '') } : {}) };
  }
  const label = esc(x.fr || fallback);
  // x.o : partie fixe non affectée par la stat (ex. Nourrir Helminth = 1 + 0,6 × Puissance) ; x.cap : plafond du jeu
  const val = (base0, unit) => {
    const o = x.o || 0;
    const base = o + base0;
    let v = o + base0 * mult + add;
    const capped = x.cap != null && v > x.cap;
    if (capped) v = x.cap;
    const ch = Math.abs(v - base) > 1e-6;
    return `${ch ? `<s>${nf(base)}</s> ` : ''}<em class="${ch ? (v > base ? 'up' : 'down') : ''}">${nf(v)}${unit}</em>${capped ? ' <small class="tip-cap">max</small>' : ''}`;
  };
  if (x.v != null) {
    const unit = x.u === '%' ? ' %' : x.u === '°' ? '°' : x.u === 'x' ? '×' : x.u ? ' ' + x.u : '';
    return `<div class="tip-row"><span>${label}</span><b>${val(x.v, unit)}</b></div>`;
  }
  if (x.t) {
    const t =
      mult === 1
        ? esc(x.t)
        : esc(x.t).replace(
            /\d+(?:[.,]\d+)?/g,
            (n) => `<em class="${mult > 1 ? 'up' : 'down'}">${nf(parseFloat(n.replace(',', '.')) * mult)}</em>`,
          );
    return `<div class="tip-row"><span>${label}</span><b>${t}</b></div>`;
  }
  return `<div class="tip-row note"><span>${label}</span></div>`;
}

// ===== src/configurateur/24-augments.js =====
// Augments de pouvoir : lien avec le pouvoir, effets chiffrés.

// ---------- Augments de pouvoir ----------
// Texte du jeu : « Augmentation de <pouvoir> : effet ». Effet affiché dans la bulle du pouvoir ;
// les bonus chiffrés de Puissance / Durée / Portée / Efficacité du pouvoir lui-même s'ajoutent à ceux des mods.
const AUG_RE = /^Augmentation (?:de la |de l'|de l’|de |d'|d’|des |du )?(.+?)\s*:\s*/i;
// « du » = « de » : le jeu écrit « Purge du Noyau » dans l'augment et « Purge de Noyau » dans le pouvoir
const abNorm = (s) =>
  norm(
    String(s || '')
      .replace(/^(les|la|le|l'|l’)\s*/i, '')
      .replace(/ du /gi, ' de '),
  );
const AUG_STAT = { puissance: 'str', durée: 'dur', portée: 'rng', efficacité: 'eff' };
function frameAugments(b) {
  const out = [];
  for (const e of Object.values(b.mods)) {
    const m = MOD.get(e.id);
    const txt = m && m.s[Math.min(e.r, m.s.length - 1)];
    const mt = txt && AUG_RE.exec(txt);
    if (!mt) continue;
    const target = abNorm(mt[1]);
    const body = txt.slice(mt[0].length);
    // Bonus permanents du pouvoir (hors effets conditionnels : prochain lancement, pendant, cumul…)
    const bonus = {};
    for (const sentence of body.split(/(?<=\.)\s+/)) {
      if (/prochain|pendant|lorsque|quand|chaque|au lancement|cumul|convertit|chance de base|par ennemi/i.test(sentence)) continue;
      // « +40% de Portée de Pouvoir », « +200% de Durée du Pouvoir » ou « Jugement gagne +40% de Portée. »
      // (majuscule obligatoire : « 50% d'efficacité » sur les alliés n'est pas un bonus du pouvoir)
      for (const x of sentence.matchAll(
        /\+?(\d+(?:[.,]\d+)?)\s*%\s*(?:de |d')?(Puissance|Durée|Portée|Efficacité)(?: d[eu] Pouvoir|(?!\s+d[eu'’]))/g,
      )) {
        const k = AUG_STAT[x[2].toLowerCase()];
        bonus[k] = (bonus[k] || 0) + parseFloat(x[1].replace(',', '.')) / 100;
      }
    }
    out.push({ m, r: e.r, target, passive: /^passi(f|ve)$/.test(target), body, bonus });
  }
  return out;
}
const augFor = (augs, a) =>
  augs.filter(
    (g) =>
      !g.passive &&
      [a.n, a.en].some((n) => {
        const x = abNorm(n);
        return x && (x === g.target || x.startsWith(g.target) || g.target.startsWith(x));
      }),
  );
// Augments qui changent des valeurs précises du pouvoir (règles du wiki, pourcentages lus dans le texte du mod au rang choisi).
// add(n, base) : valeur ajoutée après la Puissance ; rows : lignes ajoutées à la bulle (sec = section, v = valeur de base).
// Champs possibles (clé = libellé français de la ligne du pouvoir, ou « section:libellé » ; « rng: » = Portée sans libellé) :
//   set : nouvelle valeur de base ; mul : base × facteur ; add : valeur ajoutée après la Puissance/Durée/Portée ;
//   rows : lignes en plus (sec = str/dur/rng/misc, fix = non affectée par la section) ;
//   bonus : Puissance/Durée/Portée en plus pour ce pouvoir (additif aux mods) ;
//   cost / costAdd / drain : coût de base, coût ajouté non affecté par l'Efficacité, drain par seconde.
// nums = nombres du texte du mod au rang choisi ; r = rang ; pm = multiplicateurs des mods.
const last = (a) => a[a.length - 1];
const AUG_FX = {
  // Flibuste : +375 d'armure max et +100 % de bonus Corrosif max au rang max, non affectés par la Puissance ;
  // soin par ennemi touché, affecté par la Puissance.
  'Rousing Plunder': (n) => ({
    add: { 'Armure max': (b) => (b * n[0]) / 100, 'Bonus de dégâts Corrosifs max': (b) => (b * n[0]) / 100 },
    rows: [{ sec: 'str', v: n[1], u: '', fr: 'Soin des alliés par ennemi (augment)' }],
  }),
  // Accalmie : passif +50 % de la durée de sommeil de base (+10 s), sans effet de la Durée (wiki)
  'Endless Lullaby': () => ({ add: { 'Durée du sommeil': (b) => b * 0.5 } }),
  // Gemme Prismatique : passif +N % de durée, multiplicatif (45 s de base au rang max)
  'Prismatic Companion': (n) => ({ mul: { 'Durée de la gemme': 1 + last(n) / 100 } }),
  // Magnétisation : passif +N % de Portée, additif aux mods
  'Magnetized Discharge': (n) => ({ bonus: { rng: last(n) / 100 } }),
  // Absorption : rayon divisé par deux, drain de N Énergie/s (Efficacité et Durée), durée infinie
  Assimilate: (n) => ({ mul: { 'Rayon minimum': 0.5, 'Rayon maximum': 0.5 }, drain: n[0] }),
  // Hystérie : coût 50, plus de drain, durée max 15 s (Durée) ; +N % de dégâts et de chance critique (non affectés)
  Enraged: (n) => ({
    cost: 50,
    drain: 0,
    rows: [
      { sec: 'dur', v: 15, u: 's', fr: 'Durée max et temps de recharge (augment)' },
      { sec: 'misc', v: n[0], u: '%', fr: 'Bonus de dégâts et de chance critique (augment)' },
    ],
  }),
  // Golems : un seul, N % de Santé et N % de Dégâts (Puissance sur la base) ; impact au sol 200-500 sur 15 m
  'Titanic Rumbler': (n, r) => ({
    set: { 'Nombre de Golems': 1 },
    mul: { Santé: n[0] / 100, "Dégâts d'Impact en mêlée": n[1] / 100, "Dégâts d'Impact des rochers": n[1] / 100 },
    rows: [
      { sec: 'str', v: 100 * (r + 2), u: '', fr: "Dégâts d'Impact de l'impact au sol (augment)" },
      { sec: 'rng', v: 15, u: 'm', fr: "Rayon de l'impact au sol (augment)" },
    ],
  }),
  // Boule de Neige attachée à Frost : rayon de base 2,25 m
  'Cold Front': () => ({ set: { Rayon: 2.25 } }),
  // Deux Maillets, portée réduite de N %
  'Partitioned Mallet': (n) => ({ mul: { 'rng:': 1 - n[0] / 100 }, set: { 'Nombre max de maillets': 2 } }),
  // N tornades en plus (moitié de la taille)
  'Funnel Clouds': (n) => ({ add: { 'Nombre de tornades': () => n[0] } }),
  // Trois flèches, N Énergie en plus non affectée par l'Efficacité
  'Power Of Three': (n) => ({ set: { 'Flèches par lancement': 3 }, costAdd: n[0] }),
  // Raz-de-Marée : coût de base 15 ; immunité aux statuts de 12 s (Durée)
  'Tidal Impunity': (n) => ({
    cost: n[1] ?? 15,
    rows: [{ sec: 'dur', v: n[0], u: 's', fr: 'Immunité aux effets de statut (augment)' }],
  }),
  // Profanation : plus d'Énergie, N points de Santé par corps (Efficacité)
  Despoil: (n, r, pm) => ({
    cost: 0,
    drain: 0,
    rows: [{ sec: 'misc', v: n[0] * (2 - pm.eff), u: '', fr: 'Coût en Santé par corps (augment)' }],
  }),
  // Festin : N points de Santé au lancement (Efficacité) au lieu d'Énergie ; +150 d'armure par ennemi (non affecté)
  Gourmand: (n, r, pm) => ({
    cost: 0,
    rows: [
      { sec: 'misc', v: n[0] * (2 - pm.eff), u: '', fr: 'Coût en Santé au lancement (augment)' },
      { sec: 'misc', v: n[1], u: '', fr: 'Armure par ennemi avalé (augment)' },
    ],
  }),
  // Contrôle Mental : +N % de dégâts et +25 % de vitesse (Puissance), en plus des 750 % de base
  'Mind Freak': (n) => ({
    rows: [
      { sec: 'str', v: n[0], u: '%', fr: 'Bonus de dégâts de la cible (augment)' },
      { sec: 'str', v: n[1], u: '%', fr: "Vitesse de déplacement et d'attaque de la cible (augment)" },
    ],
  }),
  // Tectonique : 2 murs (rangs 0-1) ou 3 murs (rangs 2-3)
  'Tectonic Fracture': (n, r) => ({ set: { 'Remparts actifs max': r >= 2 ? 3 : 2 } }),
  // Lances Divines : portée de base 14 m ; dégâts des statuts ×N au retrait (Puissance)
  'Divine Retribution': (n) => ({
    set: { 'rng:': 14 },
    rows: [{ sec: 'str', v: n[0], u: 'x', fr: 'Multiplicateur des dégâts de statut (augment)' }],
  }),
  // Explosion du Creuset canalisée : drain de N Énergie/s (+0,5/s chaque seconde)
  'Fused Crucible': (n) => ({
    drain: n[0],
    rows: [{ sec: 'misc', v: 0.5, u: '', fr: 'Hausse du drain par seconde (augment)', fix: true }],
  }),
  // Effigie guidée : N dégâts/s en vol (Puissance), N Énergie rendue par ennemi
  'Guided Effigy': (n) => ({
    rows: [
      { sec: 'str', v: n[0], u: '', fr: 'Dégâts par seconde en vol (augment)' },
      { sec: 'misc', v: n[1], u: '', fr: 'Énergie rendue par ennemi (augment)' },
    ],
  }),
};
function augFx(augs, pm) {
  const fx = { set: {}, mul: {}, add: {}, rows: [], bonus: {} };
  for (const g of augs) {
    const f = AUG_FX[g.m.n];
    if (!f) continue;
    const r = f(
      (g.body.match(/\d+(?:[.,]\d+)?/g) || []).map((n) => parseFloat(n.replace(',', '.'))),
      g.r,
      pm,
    );
    for (const k of ['set', 'mul', 'add', 'bonus']) Object.assign(fx[k], r[k] || {});
    fx.rows.push(...(r.rows || []));
    for (const k of ['cost', 'costAdd', 'drain']) if (r[k] != null) fx[k] = r[k];
  }
  return fx;
}
const augHtml = (g) => `<div class="tip-sec aug">Augment <small>${esc(g.m.f)} · rang ${g.r}/${g.m.m}</small></div>
    <p class="tip-ab-desc tip-aug">${esc(g.body).replace(/\n/g, '<br>')}</p>`;

// Liste de tous les augments du pouvoir dans la bulle : celui qui est posé est encadré (effet au rang posé),
// les autres atténués (effet au rang max)
function augListHtml(all, mine) {
  const list = [...all, ...mine.map((g) => g.m).filter((m) => !all.includes(m))];
  if (!list.length) return '';
  return (
    `<div class="tip-sec aug">Augment${list.length > 1 ? 's' : ''}${list.length > 1 ? ' <small>un seul posé à la fois</small>' : ''}</div>` +
    list
      .map((m) => {
        const g = mine.find((x) => x.m.u === m.u);
        const body = g ? g.body : (m.s[m.s.length - 1] || '').replace(AUG_RE, '');
        return `<div class="tip-aug-item ${g ? 'on' : ''}"><div class="tip-aug-name">${esc(m.f)}${g ? ` <small>posé · rang ${g.r}/${m.m}</small>` : ''}</div>
          <p class="tip-ab-desc tip-aug">${esc(body).replace(/\n/g, '<br>')}</p></div>`;
      })
      .join('')
  );
}
function abilityTip(a, pm0, key, augs = [], all = null) {
  // Bonus des augments de ce pouvoir, ajoutés aux multiplicateurs des mods
  const pm = { ...pm0 };
  for (const g of augs) for (const [k, v] of Object.entries(g.bonus)) pm[k] += v;
  const fx = augFx(augs, pm0);
  for (const [k, v] of Object.entries(fx.bonus)) pm[k] += v;
  if (pm.eff !== pm0.eff) pm.eff = Math.min(pm.eff, 1.75);
  const cost = (fx.cost ?? a.cost) * (2 - pm.eff) + (fx.costAdd || 0);
  const drain = fx.drain ?? a.drain;
  const costTxt = (base, v) =>
    Math.abs(v - base) > 1e-6 ? `<s>${nf(base)}</s> <em class="${v < base ? 'up' : 'down'}">${nf(v)}</em>` : nf(base);
  const rowsOf = (k) => [...(a[k] || []), ...fx.rows.filter((x) => x.sec === k)];
  // Ligne du pouvoir modifiée par un augment : base barrée d'origine, valeur finale = nouvelle base × section + ajout
  const row = (x, mult, title, sec) => {
    if (x.fix) mult = 1;
    // Clé « section:libellé » (ex. « rng: » = ligne de Portée sans libellé) prioritaire sur le libellé seul
    const k = [sec + ':' + (x.fr || ''), x.fr || ''].find((c) => c in fx.set || c in fx.mul || c in fx.add);
    if (x.v == null || x.sec || k == null || (!x.fr && !k.includes(':'))) return tipRow(x, mult, title);
    const nb = (fx.set[k] ?? x.v) * (fx.mul[k] ?? 1);
    return tipRow(x, mult, title, (nb - x.v) * mult + (fx.add[k] ? fx.add[k](x.v) : 0));
  };
  const secs = [
    ['str', 'Puissance', pm.str],
    ['dur', 'Durée', pm.dur],
    ['rng', 'Portée', pm.rng],
    ['misc', 'Autres effets', 1],
  ]
    .filter(([k]) => rowsOf(k).length)
    .map(
      ([k, title, mult]) =>
        `<div class="tip-sec">${title}${k !== 'misc' ? ` <small>${nf(mult * 100)} %</small>` : ''}</div>${rowsOf(k)
          .map((x) => row(x, mult, title, k))
          .join('')}`,
    )
    .join('');
  const baseCost = fx.cost ?? a.cost;
  return `<div class="tip-ab-head">${img(abIcon(a), 'tip-ab-ico')}<div>
        <div class="tip-ab-name">${key}. ${esc(a.n || a.en || '')}</div>
        <div class="tip-ab-cost">Énergie : ${baseCost || fx.costAdd ? costTxt(a.cost, cost) : a.cost ? `<s>${nf(a.cost)}</s> <em class="up">0</em>` : '—'}${drain || a.drain ? ` · ${costTxt(a.drain, drain * (2 - pm.eff))}/s` : ''}</div>
      </div></div>
      ${a.d ? `<p class="tip-ab-desc">${esc(a.d)}</p>` : ''}
      ${secs || '<p class="tip-ab-desc muted">Valeurs chiffrées indisponibles pour ce pouvoir.</p>'}
      ${all ? augListHtml(all, augs) : augs.map(augHtml).join('')}`;
}

// ===== src/configurateur/25-helminth.js =====
// Pouvoirs Helminth et ligne des pouvoirs.

const helOf = (u) => (AB.helminth || []).find((h) => h.u === u);
// Petit symbole de la pastille « transmis à l'Helminth » (gueule à crocs stylisée)
const HEL_ICO =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5c3.6 0 6 2.6 6 6 0 3.8-2.7 7-6 7s-6-3.2-6-7c0-3.4 2.4-6 6-6z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 6.5l1 3 1-2.4L8 10l1-2.9 1 2.4 1-3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';

// Plafonds du jeu sur les pouvoirs d'origine (wiki), clé « section:libellé »
const AB_CAP = {
  Eclipse: { 'str:Réduction des dégâts': 90 },
  Smite: { 'str:Dégâts en pourcentage': 75, 'str:Dégâts de zone en pourcentage': 30 },
  'Wyrd Scythes': { 'str:Ralentissement': 95 },
  Gloom: { 'str:Ralentissement': 95 },
  'Self Portrait': { 'str:Réduction des dégâts max': 90 },
};
// Version Helminth des pouvoirs (wiki, champ « helminth » de chaque pouvoir) : valeurs réduites (set),
// plafonds (cap), lignes retirées (rm : morceau de clé), ajoutées (add), coût (cost), restrictions (note).
const HEL_FX = {
  Roar: { set: { 'str:': { v: 30 } } },
  Eclipse: {
    set: {
      'str:Réduction des dégâts': { cap: 75 },
      "str:Bonus de dégâts d'arme et de mêlée": { v: 30 },
      'misc:Réduction des dégâts max': { v: 75 },
    },
  },
  Warcry: { set: { "str:Bonus de vitesse d'attaque": { v: 30 } } },
  'Fractured Blast': {
    set: {
      "str:Dégâts d'Impact et Tranchants": { v: 250 },
      "str:Chance d'orbe de Santé": { v: 25 },
      "str:Chance d'orbe d'Énergie": { v: 10 },
    },
  },
  Evade: { set: { 'dur:Durée max': { v: 15 } }, note: 'Durée max plafonnée à 25 s (plafond actuellement bugué en jeu).' },
  'Wyrd Scythes': { set: { 'str:Ralentissement': { v: 26, cap: 71 } } },
  'Fire Blast': { note: "Réduction d'armure plafonnée à 75 % par lancement. Flamme Curative ne donne pas de Surgarde." },
  'Self Portrait': {
    set: { 'str:Réduction des dégâts max': { cap: 75 }, 'misc:Réduction des dégâts max': { v: 75 } },
    note: "N'applique pas Tache d'Encre.",
  },
  'Thermal Sunder': {
    set: { 'str:Dégâts de Froid': { t: '450' } },
    add: { str: [{ v: 900, u: '', fr: 'Dégâts de Feu' }] },
    note: 'Dégâts = 50 % de la batterie de Gauss ; bonus du statut Feu plafonné à 10× les dégâts.',
  },
  Nourish: {
    set: {
      "str:Multiplicateur d'Énergie": { v: 0.6, o: 1 },
      'str:Bonus de dégâts Viraux': { v: 45 },
      'misc:Cumuls de statut Viral': { v: 1 },
    },
    rm: ['str:Soin personnel'],
    note: "Pas de soin ; l'explosion n'applique qu'un cumul Viral.",
  },
  'Wrathful Advance': {
    set: { 'str:Chance critique finale en mêlée': { v: 100 }, 'rng:Distance de téléportation': { v: 12.5 } },
    note: 'Portée réduite pour le ciblage seulement (la téléportation maintenue garde sa portée).',
  },
  Pull: { set: { 'rng:Portée de ciblage': { v: 12.5 } } },
  Larva: { set: { 'rng:Rayon de saisie': { v: 8 } }, rm: ['rng:Rayon de saisie (version Helminth)', 'rng:'] },
  Brightbonnet: { set: { 'str:Énergie restaurée': { v: 10 }, 'str:Bonus de Puissance de Pouvoir': { v: 20, cap: 100 } } },
  'Null Star': { set: { 'misc:Réduction des dégâts max': { v: 75 } } },
  Smite: {
    set: {
      'str:Dégâts en pourcentage': { cap: 50 },
      'str:Dégâts de zone en pourcentage': { cap: 20 },
      'misc:Dégâts en pourcentage max': { v: 50 },
      'misc:Dégâts de zone en pourcentage max': { v: 20 },
    },
  },
  'Webbed Embrace': { set: { 'rng:Rayon': { v: 6.67 } } },
  Dispensary: { set: { 'dur:': { v: 12.5 } } },
  Reave: { rm: ['str:Points de vie drainés / restaurés sur les esclaves'] },
  Remedium: { set: { 'str:Santé restaurée': { v: 35 } }, rm: ['Gulphagor'], note: "N'invoque pas les démons d'Uriel." },
  "Lycath's Hunt": {
    set: {
      "misc:Chance d'orbe de Santé à l'élimination en mêlée": { v: 50 },
      "misc:Chance d'orbe d'Énergie à l'élimination d'un tir à la tête": { v: 50 },
    },
    rm: ['(passif)'],
    note: "N'active pas le passif.",
  },
  Defy: { note: "Bonus d'armure plafonné à 750." },
  Pillage: {
    cost: 50,
    note: "Coûte de l'Énergie au lieu des Boucliers. Pas de Boucliers pour Inaros, Nidus et Kullervo. Augment Pillage Ardent inutilisable.",
  },
  'Vial Rush': { cost: 0, note: "Coût 0, temps de recharge de 5 s ; pas d'imprégnation Froid en maintenant." },
  'Well of Life': { note: 'Temps de recharge de la réanimation porté à 120 s.' },
  Omamori: { note: "10 à 20 charmes ; pas d'invulnérabilité." },
  'Sentient Wrath': { rm: ['misc:Effet de statut Tau'], note: 'Frappe seulement en cône devant soi, sans effet de statut Tau.' },
  'Ophanim Eyes': { rm: ['Réanimation'], note: 'Ne réanime pas les alliés à terre.' },
  'Astral Shell': { note: "Ne permet pas d'échanger de Warframe." },
  'Jade Stars': { note: "Ne permet pas d'échanger de Warframe." },
  'Fire Walker': { note: "Pas d'explosion à la téléportation (synergie propre à Nezha)." },
};
// Pouvoirs de bonus qui ne se cumulent pas : sur ces Warframes, ils ne peuvent remplacer que ce pouvoir-là (wiki)
const HEL_ONLY = new Set(['Eclipse', 'Roar', "Xata's Whisper"]);
const HEL_SLOT = {
  Chroma: 'Vex Armor',
  'Cyte-09': 'Resupply',
  Mirage: 'Eclipse',
  Octavia: 'Amp',
  Oraxia: 'Silken Stride',
  Rhino: 'Roar',
  Temple: "Ripper's Wail",
  Xaku: "Xata's Whisper",
  Uriel: 'Demonium',
};
// Touche interdite pour ce pouvoir Helminth sur cette Warframe ? → nom du seul pouvoir remplaçable, sinon null
function helOnlySlot(it, h) {
  const need = HEL_ONLY.has(AB.abilities[h]?.en) && HEL_SLOT[String(it.n).replace(/ (Prime|Umbra)$/, '')];
  return need || null;
}
// Pouvoir tel qu'il s'applique : plafonds du jeu, et version Helminth si transmis
function abEff(a, helm) {
  const caps = AB_CAP[a.en] || {};
  const h = helm ? HEL_FX[a.en] || {} : {};
  const out = { ...a };
  for (const sec of ['str', 'dur', 'rng', 'misc']) {
    const rows = (a[sec] || [])
      .filter((x) => !(h.rm || []).some((r) => (r.endsWith(':') ? `${sec}:${x.fr || ''}` === r : `${sec}:${x.fr || ''}`.includes(r))))
      .map((x) => {
        const k = `${sec}:${x.fr || ''}`;
        return { ...x, ...(caps[k] != null ? { cap: caps[k] } : {}), ...(h.set?.[k] || {}) };
      });
    rows.push(...(h.add?.[sec] || []));
    if (rows.length) out[sec] = rows;
    else delete out[sec];
  }
  if (h.cost != null) out.cost = h.cost;
  out.helNote = h.note || '';
  return out;
}

// Légende des repères des pouvoirs (bouton « i » en haut à droite du bloc, au survol)
const AB_LEGEND = `<div class="tip-ab-name">Légende des pouvoirs</div><div class="ab-leg">
    <div><span class="leg-ab"><span class="leg-key">1</span></span>Numéro du pouvoir (touche)</div>
    <div><span class="leg-ab"><span class="leg-pill give">${HEL_ICO}</span></span>Pouvoir que l'Helminth récupère quand on absorbe cette Warframe</div>
    <div><span class="leg-ab hel"><span class="leg-key hel">3</span></span>Pouvoir Helminth infusé à la place du pouvoir d'origine (clic sur un pouvoir : choisir)</div>
    <div><span class="leg-ab"><span class="leg-pill aug">2</span></span>Nombre d'augments du pouvoir (clic : les afficher dans la liste des mods)</div>
    <div><span class="leg-ab aug"><span class="leg-pill aug on">2</span></span>Un augment de ce pouvoir est posé (liseré violet, pastille dorée)</div>
    <div><span class="leg-ab hel aug"></span>Pouvoir Helminth avec son augment posé</div>
    <p class="tip-ab-desc muted">Survol d'un pouvoir : valeurs avec tes mods et liste de ses augments (le posé est encadré en doré).</p></div>`;
// Archwing (demande de l'utilisateur, 22/12/2026) : ni passif ni Helminth
function abilitiesHtml(it, b) {
  const aw = !rulesOf(it).helminth;
  const fr = AB.frames[it.u];
  if (!fr) return '';
  const pm = powerMods(it, b);
  const augs = frameAugments(b);
  const passive = (fr.passive || '').replace(/\|[A-Z_0-9]+\|/g, '…').replace(/<[^>]+>/g, '');
  const passTip = `<div class="tip-ab-head">${img(P.item(it.img), 'tip-ab-ico')}<div><div class="tip-ab-name">Passif</div></div></div>
      <p class="tip-ab-desc">${esc(passive) || 'Aucun passif.'}</p>${augs
        .filter((g) => g.passive)
        .map(augHtml)
        .join('')}`;
  const btns = fr.a
    .slice(0, 4)
    .map((u0, i) => {
      // Pouvoir transmis par l'Helminth à la place de celui-ci (un seul par configuration)
      const hel = b.hel?.k === i && AB.abilities[b.hel.u] ? b.hel : null;
      const a0 = AB.abilities[hel ? hel.u : u0];
      if (!a0) return '';
      const a = abEff(a0, !!hel);
      const mine = augFor(augs, a);
      const from = hel ? helOf(hel.u) : null;
      const note = hel
        ? `<div class="tip-sec hel">Helminth <small>${from?.f ? `pouvoir de ${esc(from.f)} · ` : ''}remplace ${esc(AB.abilities[u0]?.n || '')}</small></div>${a.helNote ? `<p class="tip-ab-desc">${esc(a.helNote)}</p>` : ''}`
        : '';
      // Pouvoir que l'Helminth récupère quand on absorbe cette Warframe (pastille + ligne dans la bulle)
      const given = !hel && helOf(u0);
      const giveNote = given
        ? '<p class="tip-ab-desc tip-hel-give">Pouvoir transmis à l\'Helminth quand on absorbe cette Warframe.</p>'
        : '';
      // Pastille en bas à droite : nombre d'augments du pouvoir (dorée si l'un est posé) ; clic = filtre la liste des mods
      const all = abilityAugs(it, a0, from ? from.f : null);
      const augBadge = all.length ? `<span class="bd-ab-aug ${mine.length ? 'on' : ''}" data-ab-augs="${i}">${all.length}</span>` : '';
      const help =
        (all.length ? 'Clic sur la pastille : afficher ses augments dans la liste des mods<br>' : '') +
        (aw ? '' : 'Clic : choisir un pouvoir Helminth');
      return `<button class="bd-ab ${mine.length ? 'has-aug' : ''} ${hel ? 'hel' : ''}" ${aw ? '' : `data-ab="${i}"`} data-tip-html="${esc(abilityTip(a, pm, i + 1, mine, all) + note + giveNote + `<p class="tip-ab-desc muted">${help}</p>`)}"><span class="bd-ab-key">${i + 1}</span>${given ? `<span class="bd-ab-give">${HEL_ICO}</span>` : ''}${augBadge}${img(abIcon(a), 'bd-ab-img')}</button>`;
    })
    .join('');
  return `<div class="bd-abil">
      <button class="bd-ab-info" data-tip-html="${esc(AB_LEGEND)}" aria-label="Légende des pouvoirs">i</button>
      ${aw ? '' : `<button class="bd-ab passive" data-tip-html="${esc(passTip)}">${img(P.item(it.img), 'bd-ab-img')}</button>`}
      <div class="bd-ab-row">${btns}</div></div>`;
}

// ===== src/configurateur/26-panneau-principal.js =====
// Panneau principal : nom, capacité, emplacements, arcanes, fragments.

// Bulle du nombre de Forma : polarités posées, regroupées par type (slots = résultat de formaSlots, n = nombre affiché)
function formaTip(it, b, slots, n) {
  const count = {};
  for (const s of slotsOf(it)) if (slots.has(s.k)) count[polOf(b, s) || ''] = (count[polOf(b, s) || ''] || 0) + 1;
  const row = (label, v, cls = '') => `<div class="tip-row ${cls}"><span>${label}</span><b>×${v}</b></div>`;
  const rows = Object.keys(POL)
    .filter((p) => count[p])
    .map((p) => row(`${polSvg(p)} ${POL[p]}`, count[p], 'tip-pol'));
  if (count['']) rows.push(row('Polarité retirée', count['']));
  if (n > slots.size) rows.push(row(`Au choix (obligatoires pour le rang ${it.cap})`, n - slots.size, 'note'));
  return `<div class="tip-ab-name">${n ? `${n} Forma` : 'Aucune Forma'}</div>
    ${rows.length ? `<div class="tip-sec">Polarités ajoutées</div>${rows.join('')}` : ''}
    <p class="tip-ab-desc muted tip-forma-note">Déplacer une polarité d'origine ne coûte rien, sauf celle de l'Exilus, qui reste à sa place (il faut un adaptateur pour y toucher).${formaMin(it) ? ` Au moins ${formaMin(it)} Forma pour monter cette arme au rang ${it.cap}.` : ''}</p>`;
}

function renderMain() {
  const it = current();
  const box = $('#bd-main');
  if (!it) {
    box.innerHTML = `<div class="bd-empty"><p>Choisis un équipement dans la liste à gauche.</p>
        <p class="muted small">Recherche en français ou en anglais.</p></div>`;
    return;
  }
  const b = getBuild(it);
  const cap = capacity(it, b);
  const ctx = { forma: formaSlots(it, b), cnt: setCounts(b), bad: modIssues(it, b) };
  const forma = formaCount(it, b);
  const slots = slotsOf(it);
  // Deuxième Aura (Jade) : affichée devant les autres, comme dans les données du jeu (Universelle, Vazarin)
  const special = slots.filter((s) => s.kind !== 'normal').sort((x, y) => (y.k === 'aura2') - (x.k === 'aura2'));
  const normal = slots.filter((s) => s.kind === 'normal');

  const nArc = arcaneSlots(it);
  const arcs = Array.from({ length: nArc }, (_, i) => {
    const a = ARC.get(b.arc[i]);
    const fx = a && trigFx(a, it);
    const need = fx && ARC_NEED[a.n] ? ARC_NEED[a.n](it, b) : true; // pouvoir déclencheur (Helminth compris)
    const on = !!(fx && need && b.arcOn?.[i]);
    const needTxt = typeof need === 'string' ? `\nPouvoir déclencheur : ${need}` : '';
    // ⚡ : seulement pour les arcanes déclenchées dont l'effet touche les stats de cet équipement
    const trig = !fx
      ? ''
      : !need
        ? `<button class="bd-arc-trig off" data-arc-trig="${i}" data-arc-off title="Aucun pouvoir de cette configuration ne crée d'objet : l'arcane ne peut pas se déclencher (un pouvoir Helminth qui en crée un la rend activable)\n${esc(trigFmt(fx))}">⚡</button>`
        : `<button class="bd-arc-trig ${on ? 'on' : ''}" data-arc-trig="${i}"
        title="${on ? 'Déclenchée (max des cumuls) : comptée dans les stats' : "Non déclenchée : cliquer pour compter l'effet au maximum"}${esc(needTxt)}\n${esc(trigFmt(fx))}">⚡</button>`;
    return `<div class="bd-arc-box"><button class="bd-arc ${a ? 'full' : ''} ${on ? 'trig' : ''}" data-arc="${i}" ${a ? `data-tip-html="${esc(arcTip(a))}"` : `title="${rulesOf(it).arcaneLabels ? `${arcaneLabel(it, i)} — cliquer pour choisir` : "Emplacement d'arcane — cliquer pour choisir"}"`}>
        ${a ? img(P.arc(a.img), 'bd-arc-img') : '<span class="bd-arc-plus">+</span>'}
        <span class="bd-arc-name">${a ? esc(a.f) : arcaneLabel(it, i)}</span></button>${trig}</div>`;
  }).join('');

  const shards = rulesOf(it).shards
    ? `<div class="bd-shards">
        <div class="bd-shards-head"><span class="bd-shards-title">Fragments</span>${
          SHARD_IDX.some((i) => shardAt(b, i))
            ? '<button class="bd-shards-clear" data-shards-clear title="Retirer tous les fragments">Tout retirer</button>'
            : ''
        }</div>
        ${SHARD_IDX.map((i) => {
          const x = shardAt(b, i);
          const sh = x && SHARD.get(x.c);
          const bo = sh && shardBonus(x.c, x.b);
          const val = bo ? fval(bo.v * (sh.tau ? 1.5 : 1), bo.u) : '';
          return `<button class="bd-shard ${sh ? 'full' : ''} ${sh?.tau ? 'tau' : ''}" data-shard="${i}" style="${sh ? `--sc:${sh.color}` : ''}"
            title="${sh ? `Fragment d'Archonte ${esc(sh.name)}\n${bo ? esc(shardText(bo, sh.tau ? 1.5 : 1)) : 'Bonus à choisir'}` : 'Emplacement de fragment — cliquer pour choisir'}">
            <span class="bd-hex">${sh ? img(P.shard(sh.img), 'bd-shard-img') : '+'}</span>
            ${sh ? `<span class="bd-shard-val ${bo ? '' : 'todo'}">${bo ? val : 'bonus ?'}</span>` : ''}</button>`;
        }).join('')}</div>`
    : '';

  // Même équipement redessiné (mod ajouté, rang, évolution…) : la colonne des stats garde sa position de défilement
  const prevStats = box.querySelector('.bd-statcol');
  const keepScroll = prevStats && mainItem === it.u ? prevStats.scrollTop : 0;
  mainItem = it.u;
  box.innerHTML = `
      <header class="bd-head">
        <div class="bd-head-left">
          <div class="bd-cap-col">
            <div class="bd-cap ${cap.left < 0 ? 'over' : ''}" title="Capacité restante / capacité totale${b.potato === false ? '' : ' (réacteur ou catalyseur installé)'}">
              <strong>${cap.left}</strong><span>/${cap.total}</span><small>Capacité</small></div>
            <button class="bd-auto" data-autoformat title="Formatage automatique : trouve les polarités qui font tenir cette configuration avec le moins de Forma possible (sans Omni)">${FORMA}Forma auto</button>
            <label class="bd-switch" title="Double la capacité">
              <input type="checkbox" id="bd-potato" ${b.potato === false ? '' : 'checked'}><span class="bd-switch-track"></span>
              <span>${isFrame(it) ? 'Réacteur' : 'Catalyseur'}</span></label>
          </div>
          ${nArc ? `<div class="bd-arcs">${arcs}</div>` : ''}
        </div>
        <div class="bd-title">
          <button class="bd-fav ${isFav(it.u) ? 'on' : ''}" data-fav="${esc(it.u)}" title="${isFav(it.u) ? 'Retirer des favoris' : 'Ajouter aux favoris'}">${starSvg('wf-star', isFav(it.u))}</button>
          ${img(P.item(it.img), 'bd-title-img')}
          <div><h2>${esc(it.f)}</h2>${it.f !== it.n ? `<span class="muted small">${esc(it.n)}</span>` : ''}${linksHtml(it)}</div>
          <div class="bd-forma ${forma ? '' : 'none'}" data-tip-html="${esc(formaTip(it, b, ctx.forma, forma))}">${FORMA}<strong>${forma}</strong></div>
          ${buildsHtml(it)}
        </div>
        <div></div>
      </header>
      <div class="bd-board">
        <aside class="bd-statcol">${statsHtml(it, b)}</aside>
        <div class="bd-center">
          <div class="bd-slots-box">
            <div class="bd-slots">
              ${(() => {
                const ab = rulesOf(it).abilities ? abilitiesHtml(it, b) : '';
                if (!special.length && !ab) return '';
                return `<div class="bd-special ${!ab ? '' : special.length ? 'with-ab' : 'only-ab'}">${ab}${special.map((s) => slotHtml(it, b, s, ctx)).join('')}</div>`;
              })()}
              <div class="bd-grid">${normal.map((s) => slotHtml(it, b, s, ctx)).join('')}</div>
            </div>
          </div>
        </div>
        ${shards}
      </div>`;
  const sc = box.querySelector('.bd-statcol');
  if (sc) sc.scrollTop = keepScroll; // autre équipement : en haut (keep-scroll.js aurait gardé l'ancienne)
}
let mainItem = null;

// ===== src/configurateur/27-liste-des-mods.js =====
// Liste des mods : filtres, tri, affichage ; redessin général.

// Barre au-dessus de la liste, comme en jeu : recherche, polarités (#bd-filters), puis objectif, ensemble et tri (#bd-mod-tools). Demande de l'utilisateur, 22/12/2026
const MOD_HELP =
  'Clic sur un mod : il va dans le premier emplacement libre (ou celui choisi).\nGlisser-déposer pour placer ou échanger.\nClic droit sur un mod placé : retirer.';
function renderFilters() {
  const it = current(),
    goal = it && goalOf(it);
  // Ensembles qui ont au moins un mod pour cet équipement : choix = liste des mods de l'ensemble
  const sets = !it
    ? []
    : [...new Set(B.mods.filter((m) => m.set && SETS[m.set] && anyFit(it, m)).map((m) => m.set))].sort((a, b) =>
        SETS[a].f.localeCompare(SETS[b].f, 'fr'),
      );
  const opt = (v, l, on) => `<option value="${esc(v)}" ${on ? 'selected' : ''}>${esc(l)}</option>`;
  $('#bd-mod-tools').innerHTML = `
      ${
        goalsOf(it).length
          ? `<label><span title="${esc('Ce que mesurent les pourcentages des mods et des arcanes.' + (GOAL_NOTE[goal] ? '\n' + GOAL_NOTE[goal] : ''))}">Objectif <span class="bd-info">i</span></span>
        <select id="bd-goal" class="rep-input">${goalsOf(it)
          .map((g) => opt(g, GOALS[g].s || GOALS[g].l, goal === g))
          .join('')}</select></label>
      ${
        goal === 'armor'
          ? `<label><span title="Cumuls de Corrosif possibles : 10, 12 avec 1 fragment Émeraude, 13 avec 1 Émeraude Tauforgée, 14 avec 2 Émeraudes">Corrosif max</span>
        <select id="bd-cor" class="rep-input">${COR_MAX.map(([n]) => opt(String(n), String(n), corMax() === n)).join('')}</select></label>`
          : ''
      }`
          : ''
      }
      ${sets.length ? `<label>Ensemble <select id="bd-setf" class="rep-input">${opt('', 'Tous', !ui.setf)}${sets.map((x) => opt(x, SETS[x].f, ui.setf === x)).join('')}</select></label>` : ''}
      <label>Tri <select id="bd-sort" class="rep-input">${[['name', 'Nom'], ['drain', 'Coût'], ['rarity', 'Rareté'], ...(dpsSortOk(it) ? [['dps', 'Gain']] : [])].map(([v, l]) => opt(v, l, ui.sort === v)).join('')}</select></label>`;
  $('#bd-filters').innerHTML = `
      <div class="bd-polf">
        <button class="${!ui.polf && !ui.kindf ? 'active' : ''}" data-polf="" title="Tous les mods"><svg viewBox="0 0 24 12" class="bd-inf" aria-hidden="true"><path d="M12 6C9.8 2.6 8 1.5 6 1.5a4.5 4.5 0 0 0 0 9c2 0 3.8-1.1 6-4.5s4-4.5 6-4.5a4.5 4.5 0 0 1 0 9c-2 0-3.8-1.1-6-4.5z"/></svg></button>
        ${Object.keys(POL)
          .filter((p) => p !== 'universal')
          .map(
            (p) =>
              `<button class="${ui.polf === p ? 'active' : ''}" data-polf="${p}" title="${POL[p]}${ui.kindf ? '' : ' (sans les auras)'}">${polSvg(p)}</button>`,
          )
          .join('')}
        <button class="${ui.kindf === 'exilus' ? 'active' : ''}" data-kindf="exilus" title="Mods Exilus (combinable avec une polarité)">${maskIcon('exilus')}</button>
        <button class="${ui.kindf === 'aura' ? 'active' : ''}" data-kindf="aura" title="Auras (combinable avec une polarité)">${maskIcon('auraicon')}</button>
      </div>
      <span class="bd-info" title="${esc(MOD_HELP)}">?</span>`;
}

const RAR = { L: 0, R: 1, U: 2, C: 3 };
// Tri « Gain de DPS » : armes seulement (les % de dpsGains). Warframe / Archwing : tri par nom, le choix reste gardé.
const dpsSortOk = (it) => !!it && !isFrame(it);
// Contenu d'une carte entière (zoom au survol, et liste des mods étirée) : image, nom, effets, ensemble, équipement, rang
const listDrain = (m) => ({ v: m.d < 0 ? -(Math.abs(m.d) + m.m) : m.d + m.m });
function zoomHtml(m, rank, drain, nSet) {
  const st = m.set && SETS[m.set];
  const setHtml = st
    ? `<div class="bd-zoom-set">${setBar(m, nSet)}
        <div class="bd-zoom-settxt">${esc(st.s[Math.min(nSet, st.n) - 1] || st.s[0] || '')}</div></div>`
    : '';
  return `
      <span class="bd-drain ${drain.match ? 'match' : drain.miss ? 'miss' : ''}">${drain.v < 0 ? '+' + -drain.v : drain.v}${polSvg(m.p)}</span>
      ${m.riv ? '<div class="bd-zoom-img bd-riv-art"></div>' : img(m.glo ? P.glo(m.img, 'jpg') : P.mod(m.img), 'bd-zoom-img')}${FRAME}${modMark(m)}
      <div class="bd-zoom-body">
        <div class="bd-zoom-name">${esc(m.f)}</div>
        <div class="bd-zoom-txt">${modText(m, rank, setMult(m, nSet))}</div>
        ${setHtml}
        <div class="bd-zoom-type">${st ? `Ensemble : ${esc(st.f)}` : m.riv ? 'Riven' : esc(compatLabel(m))}</div>
        ${pips(rank, m.m)}
        ${m.f !== m.n && !m.riv ? `<div class="bd-zoom-en">${esc(m.n)}</div>` : ''}
      </div>`;
}
let modFull = false; // liste étirée : cartes entières (voir « Poignée de la liste des mods »)
// Mods qui dépassent la capacité : Forma à ajouter, calculées par petits morceaux après l'affichage (annulées au redessin suivant)
let fitRun = 0;
function fitJobs(it, gains) {
  const run = ++fitRun,
    els = new Map([...$('#bd-mod-list').querySelectorAll('[data-fit]')].map((e) => [e.dataset.fit, e]));
  const todo = [...gains.values()]
    .filter((g) => g.left < 0 && g.b)
    .map((g) => [
      els.get(
        Object.values(g.b.mods)
          .map((e) => e.id)
          .join('|'),
      ),
      g,
    ])
    .filter(([el]) => el);
  const step = () => {
    const t = performance.now();
    while (run === fitRun && todo.length && performance.now() - t < 10) {
      const [el, g] = todo.shift(),
        r = formaMore(it, g.b),
        over = `Dépasse la capacité de ${-g.left}`;
      // Rang 40 : les Forma obligatoires pas encore placées ne s'ajoutent pas
      const spare = Math.max(0, formaMin(it) - formaSlots(it, g.b).size),
        n = r ? Math.max(0, r.f - spare) : 0;
      el.textContent = !r?.ok ? 'trop lourd' : n ? `+${n} Forma` : 'à ranger';
      el.title = !r?.ok
        ? `${over}, même en changeant les polarités`
        : r.f && !n
          ? `${over} : tient en plaçant autrement les ${formaMin(it)} Forma obligatoires du rang ${it.cap}`
          : n
            ? `${over} : il faudrait ${n} Forma de plus${r.umbra ? ' (dont Umbra)' : ''}`
            : `${over} : tient sans Forma en déplaçant les polarités ou les mods`;
    }
    if (run === fitRun && todo.length) setTimeout(step, 0);
  };
  if (todo.length) setTimeout(step, 0);
}
// Recherche d'un dégât combiné, comme en jeu : « viral » (ou « vira ») sort aussi les mods Glace et Poison. Demande de l'utilisateur, 30/12/2026
const COMBO_NAMES = Object.keys(COMPOSE).map((k) => [k, [k, ELEM_FR[k], ...(k === 'blast' ? ['Explosif'] : [])].map(norm)]);
const comboSearch = (it, q) =>
  isFrame(it) ? null : COMBO_NAMES.find(([, l]) => l.some((n) => n === q || (q.length > 3 && n.startsWith(q))))?.[0] || null;
const givesDmg = (m, types) => [...(m.fx || []), ...(COND[m.n] || [])].some(([k, v]) => v > 0 && types.includes(k));
function renderMods() {
  const it = current();
  const box = $('#bd-mod-list');
  if (!it) {
    box.innerHTML = '';
    $('#bd-mod-count').textContent = '';
    return;
  }
  const b = getBuild(it);
  const used = new Set(Object.values(b.mods).map((e) => e.id));
  const cnt = setCounts(b);
  box.classList.toggle('full', modFull);
  const tslot = target && slotsOf(it).find((s) => s.k === target);
  const q = norm(modQ).trim(),
    combo = comboSearch(it, q),
    parts = combo && COMPOSE[combo];
  if (augPick && augPick.item !== it.u) augPick = null;
  // Ensemble choisi, seulement s'il a des mods pour cet équipement (sinon le choix est ignoré, pas effacé)
  const setf = ui.setf && SETS[ui.setf] && B.mods.some((m) => m.set === ui.setf && anyFit(it, m)) ? ui.setf : '';
  let list = B.mods.filter(
    (m) =>
      (tslot ? fits(it, m, tslot) : anyFit(it, m)) &&
      // Type (Exilus / Aura) et polarité combinables ; une polarité seule exclut les auras
      (!ui.kindf || (ui.kindf === 'exilus' ? m.x : isAura(m))) &&
      (!ui.polf || m.p === ui.polf) &&
      !(ui.polf && !ui.kindf && isAura(m)) &&
      (!q || m.q.includes(q) || (parts && givesDmg(m, parts))) &&
      (!setf || m.set === setf) &&
      (!augPick || augPick.u.has(m.u)),
  );
  if (ui.sort === 'drain') list.sort((a, b2) => b2.d + b2.m - (a.d + a.m));
  else if (ui.sort === 'rarity') list.sort((a, b2) => RAR[a.r] - RAR[b2.r] || a.f.localeCompare(b2.f, 'fr'));
  $('#bd-mod-count').innerHTML = augPick
    ? `${list.length} augment${list.length > 1 ? 's' : ''} de ${esc(augPick.label)} <button class="bd-aug-clear" data-aug-clear title="Afficher tous les mods">×</button>`
    : `${list.length} mod${list.length > 1 ? 's' : ''}${combo ? ` · ${ELEM_FR[combo]} = ${parts.map((k) => ELEM_FR[k]).join(' + ')}` : ''}${setf ? ` de l'ensemble ${esc(SETS[setf].f)} <button class="bd-aug-clear" data-set-clear title="Afficher tous les mods">×</button>` : ''}${tslot ? ` pour l'emplacement ${esc(tslot.label || 'choisi')}` : ''}` +
      // Pièces de l'ensemble qui se posent sur un autre équipement (compagnon, arme…)
      (() => {
        const o = setf ? B.mods.filter((m) => m.set === setf && !anyFit(it, m)) : [];
        return o.length ? `<span class="bd-set-other"> · sur un autre équipement : ${o.map((m) => esc(m.f)).join(', ')}</span>` : '';
      })();
  const gains = dpsGains(it, b, [
    ...list,
    ...rivLib(it)
      .map((rv) => MOD.get(rivId(it, rv.id)))
      .filter(Boolean),
  ]);
  // Gain de DPS : du plus fort au plus faible ; sans % (déjà posé, sans effet sur le DPS) à la fin, par nom
  if (ui.sort === 'dps' && dpsSortOk(it)) {
    const g = (m) => {
      const x = gains.get(m.u);
      return x && Math.abs(x.p) >= 0.05 ? x.p : null;
    };
    list.sort((a, b2) => {
      const x = g(a),
        y = g(b2);
      return (x == null) - (y == null) || (y ?? 0) - (x ?? 0) || a.f.localeCompare(b2.f, 'fr');
    });
  }
  // Carte Riven en tête (armes qui acceptent un Riven) : saisie à la main, puis posée comme un mod
  // Riven de la bibliothèque de l'arme, puis case d'ajout
  const showRiv = rivType(it) && !(tslot && tslot.kind !== 'normal');
  const rivPlaced = Object.values(b.mods).some((e) => MOD.get(e.id)?.riv);
  const riv = !showRiv
    ? ''
    : `<div class="bd-mod rar-riv fr-riv riv new" data-riv-edit="" title="Saisir les stats d'un nouveau mod Riven">
        <span class="bd-face"></span><i class="bd-fr"></i><div class="bd-mod-name">+ Mod Riven</div><small class="bd-riv-sub">saisir ses valeurs</small></div>` +
      rivLib(it)
        .map((rv) => {
          const rm = MOD.get(rivId(it, rv.id));
          if (!rm) return '';
          const cls = used.has(rm.u) ? 'used' : rivPlaced ? 'conflict' : '';
          return `<div class="bd-mod rar-riv fr-riv riv ${cls}" data-riv="${esc(rv.id)}" draggable="${used.has(rm.u) ? 'false' : 'true'}">
          ${modFull ? zoomHtml(rm, rm.rr, { v: rm.d + rm.rr }, 0) : `<span class="bd-drain">${rm.d + rm.rr}${polSvg(rm.p)}</span>${modCard(rm, rm.rr)}`}${dpsBadge(gains.get(rm.u))}
          <button class="bd-riv-edit" data-riv-edit="${esc(rv.id)}" title="Modifier ce Riven">✎</button>
          <button class="bd-riv-del" data-riv-del="${esc(rv.id)}" title="Supprimer ce Riven">×</button></div>`;
        })
        .join('');
  box.innerHTML =
    riv +
      list
        .map(
          (m) => `
      <div class="bd-mod ${frameCls(m)} ${used.has(m.u) ? 'used' : conflictSlot(it, b, m) ? 'conflict' : ''}" data-mod="${m.i}" draggable="${used.has(m.u) ? 'false' : 'true'}">
        ${
          modFull
            ? zoomHtml(m, m.m, listDrain(m), (cnt[m.set] || 0) + (used.has(m.u) ? 0 : 1))
            : `<span class="bd-drain">${m.d < 0 ? '+' + (Math.abs(m.d) + m.m) : m.d + m.m}${polSvg(m.p)}</span>
        ${modCard(m, m.m)}`
        }${dpsBadge(gains.get(m.u))}</div>`,
        )
        .join('') || '<p class="muted small">Aucun mod ne correspond.</p>';
  fitJobs(it, gains);
  // Cartes entières : texte trop long → image réduite, puis texte plus petit (lectures groupées, puis écritures)
  if (modFull)
    for (const cls of ['tight', 'tighter']) {
      const cut = [...box.children].filter((c) => {
        const x = c.querySelector('.bd-zoom-txt'),
          y = c.querySelector('.bd-zoom-body');
        return x && (x.scrollHeight > x.clientHeight + 1 || y.scrollHeight > y.clientHeight + 1);
      });
      cut.forEach((c) => c.classList.add(cls));
    }
}

function render() {
  renderCats();
  renderItems();
  renderMain();
  renderFilters();
  renderMods();
}
const refresh = () => {
  renderMain();
  renderMods();
  renderFilters();
};

// ===== src/configurateur/28-actions.js =====
// Poser, déplacer, retirer un mod.

// ---------- Actions ----------
function commit(it) {
  S.save();
  refresh();
  if (!document.querySelector(`.bd-item[data-item="${CSS.escape(it.u)}"]`)?.classList.contains('has-build')) renderItems();
}

// Emplacement d'un mod déjà installé qui empêche la pose de m (le même mod ou une variante incompatible).
// Noctua accepte plusieurs Cantiques à la fois (son passif, wiki « Khra Canticle »).
const isCanticle = (m) => / Canticle$/.test(m.n);
function conflictSlot(it, b, m, exceptKey) {
  const set = CONFLICT.get(m.n);
  for (const [k, e] of Object.entries(b.mods)) {
    if (k === exceptKey) continue;
    const o = MOD.get(e.id);
    if (o && (o.u === m.u || (set?.has(o.n) && !(it.n === 'Noctua' && isCanticle(m) && isCanticle(o))) || (m.riv && o.riv))) return k; // un seul Riven par arme
    // Un seul augment par pouvoir (wiki « Warframe Augment Mods » : « Only one augment of an ability can be equipped »)
    const ta = augTarget(m);
    if (o && ta && o.u !== m.u && augTarget(o) === ta && o.c.trim() === m.c.trim()) return k;
  }
  return null;
}
// Fait clignoter le mod en conflit pendant 2 secondes
function flash(k) {
  const el = tab.querySelector(`.bd-slot[data-slot="${k}"]`);
  if (!el) return;
  el.classList.remove('flash');
  void el.offsetWidth; // relance l'animation si on clique plusieurs fois
  el.classList.add('flash');
  clearTimeout(el._flash);
  el._flash = setTimeout(() => el.classList.remove('flash'), 2000);
}

function place(m, slotKey) {
  const it = current();
  if (!it) return;
  const slots = slotsOf(it);
  const b0 = getBuild(it);
  const clash = conflictSlot(it, b0, m, slotKey);
  if (clash) return flash(clash);
  let s = slotKey && slots.find((x) => x.k === slotKey);
  if (s && !fits(it, m, s)) return;
  if (!s) {
    // Premier emplacement libre compatible : normal, puis exilus ; aura et posture pour leurs mods
    // (un mod Exilus va d'abord dans l'emplacement Exilus)
    const free = (x) => !b0.mods[x.k] && fits(it, m, x);
    s = (m.x && slots.find((x) => x.kind === 'exilus' && free(x))) || slots.find((x) => x.kind !== 'exilus' && free(x)) || slots.find(free);
    // Deux Auras (Jade) : l'emplacement libre où elle donne le plus de capacité
    if (s?.kind === 'aura') {
      const gain = (x) => -drainOf(m, m.m, polOf(b0, x), 'aura').v;
      s = slots.filter((x) => x.kind === 'aura' && free(x)).sort((x, y) => gain(y) - gain(x))[0];
    }
  }
  if (!s) return;
  const b = editBuild(it);
  b.mods[s.k] = { id: m.u, r: m.rr ?? m.m };
  if (target === s.k) target = null;
  commit(it);
}

// Après l'échange de deux mods : les polarités suivent les mods (demande de l'utilisateur, 22/12/2026 : ranger comme en jeu), sauf si les
// laisser en place coûte moins de capacité (deux mods mal placés que l'échange remet sur leur polarité).
// Une polarité ne va jamais sur un emplacement qui n'en a pas (sa demande) : dans ce cas elles restent en place.
// Le nombre de Forma ne change pas. Rien pour l'Exilus (polFixed : sa polarité reste à sa place) ni si le jeu refuse la polarité à l'arrivée (Umbra).
function swapPol(it, b, s1, s2) {
  if (polFixed(s1) || polFixed(s2)) return;
  const p1 = polOf(b, s1),
    p2 = polOf(b, s2);
  if (!p1 || !p2 || p1 === p2 || polBad(it, s1, p2) || polBad(it, s2, p1)) return;
  const cost = (s, p) => drainOf(MOD.get(b.mods[s.k].id), b.mods[s.k].r, p, s.kind).v;
  if (cost(s1, p1) + cost(s2, p2) < cost(s1, p2) + cost(s2, p1)) return;
  setPol(b, s1, p2);
  setPol(b, s2, p1);
}
function moveSlot(from, to) {
  const it = current();
  if (!it || from === to) return;
  const slots = slotsOf(it);
  const sf = slots.find((x) => x.k === from),
    st = slots.find((x) => x.k === to);
  const b = editBuild(it);
  const a = b.mods[from],
    c = b.mods[to];
  if (!a || !sf || !st) return;
  if (!fits(it, MOD.get(a.id), st) || (c && !fits(it, MOD.get(c.id), sf))) return;
  b.mods[to] = a;
  if (c) {
    b.mods[from] = c;
    swapPol(it, b, sf, st);
  } else delete b.mods[from];
  commit(it);
}

// ===== src/configurateur/29-menus.js =====
// Petits menus : arcane, Helminth, fragment, polarité.

// ---------- Menus contextuels (polarité, arcane, fragment) ----------
const pop = document.createElement('div');
pop.className = 'bd-pop';
pop.hidden = true;
document.body.appendChild(pop);
let popCtx = null;
function openPop(anchor, html, ctx) {
  popCtx = ctx;
  pop.innerHTML = html;
  pop.hidden = false;
  const r = anchor.getBoundingClientRect();
  const w = pop.offsetWidth,
    h = pop.offsetHeight;
  let x = Math.min(window.innerWidth - w - 8, Math.max(8, r.left));
  let y = r.bottom + 6;
  if (y + h > window.innerHeight - 8) y = Math.max(8, r.top - h - 6);
  pop.style.left = x + 'px';
  pop.style.top = y + 'px';
  pop.querySelector('input')?.focus();
}
const closePop = () => {
  pop.hidden = true;
  popCtx = null;
};

function arcList(q, idx = popCtx?.idx ?? 0) {
  const it = current();
  const used = new Set(getBuild(it).arc);
  const nq = norm(q).trim();
  const list = B.arcanes.filter((a) => arcOk(it, a, idx) && (!nq || a.q.includes(nq)));
  const gains = arcGains(it, getBuild(it), list, idx),
    g = (a) => gains.get(a.u);
  if (gains.size) list.sort((a, c) => (g(a) == null) - (g(c) == null) || (g(c) ?? 0) - (g(a) ?? 0) || a.f.localeCompare(c.f, 'fr'));
  const why = (a) =>
    g(a) == null
      ? a.n === 'Primary Compression'
        ? `<div class="tip-arc-txt"><br>${esc(compWhy(it))}</div>`
        : ''
      : `<div class="tip-arc-txt"><br>${GOALS[goalOf(it)].l} : ${pctTxt(g(a))} par rapport au build sans arcane${trigFx(a, it) ? `, effet déclenché au maximum (${esc(trigFmt(trigFx(a, it)))})` : ''}</div>`;
  return (
    list
      .map(
        (a) => `<button class="bd-pop-arc ${used.has(a.u) ? 'used' : ''}" data-pick-arc="${a.i}" data-tip-html="${esc(arcTip(a) + why(a))}">
      ${img(P.arc(a.img), 'bd-arc-img')}<span>${esc(a.f)}</span>${g(a) == null ? '' : `<small class="bd-arc-gain ${g(a) > 0 ? 'up' : 'down'}">${pctTxt(g(a))}</small>`}</button>`,
      )
      .join('') || '<p class="muted small">Aucun résultat</p>'
  );
}

function openArc(anchor, idx) {
  openPop(
    anchor,
    `<div class="bd-pop-head"><input class="bd-search" id="bd-arc-search" type="search" placeholder="Rechercher une arcane (FR / EN, effet)">
        ${getBuild(current()).arc[idx] ? '<button class="btn ghost" data-pick-arc="-1">Retirer</button>' : ''}</div>
      ${goalsOf(current()).length ? `<p class="muted small bd-arc-note">% : ${GOALS[goalOf(current())].l}, par rapport au build sans arcane, effets déclenchés au maximum. Sans % : effet non calculé.${GOAL_NOTE[goalOf(current())] ? ` ${GOAL_NOTE[goalOf(current())]}` : ''}</p>` : ''}
      <div class="bd-pop-grid arcs" id="bd-arc-grid">${arcList('', idx)}</div>`,
    { type: 'arc', idx },
  );
}
// Pouvoirs Helminth : un seul pouvoir transmis par configuration (comme en jeu), jamais un pouvoir de la Warframe elle-même
function helList(q) {
  const it = current();
  const b = getBuild(it);
  const own = new Set(AB.frames[it.u]?.a || []);
  const pm = powerMods(it, b);
  const nq = norm(q).trim();
  const list = (AB.helminth || [])
    .filter((h) => !own.has(h.u))
    .map((h) => ({ ...h, a: AB.abilities[h.u] }))
    .filter((h) => !nq || norm(`${h.a.n} ${h.a.en || ''} ${h.f || 'Helminth'}`).includes(nq));
  const idx = popCtx?.idx ?? 0;
  const origEn = AB.abilities[AB.frames[it.u]?.a[idx]]?.en;
  return (
    list
      .map((h) => {
        const e = abEff(h.a, true);
        const only = helOnlySlot(it, h.u);
        const off = only && only !== origEn; // sur cette Warframe, ce pouvoir ne peut remplacer qu'un pouvoir précis
        const why = off
          ? `<p class="tip-ab-desc hel-off">Sur ${esc(it.f)}, ce pouvoir ne peut remplacer que ${esc(AB.abilities[AB.frames[it.u].a.find((u) => AB.abilities[u]?.en === only)]?.n || only)}.</p>`
          : '';
        const augs = h.f ? abilityAugs(it, h.a, h.f) : [];
        return `<button class="bd-pop-arc bd-pop-hel ${b.hel?.u === h.u ? 'used' : ''} ${off ? 'off' : ''}" ${off ? '' : `data-pick-hel="${esc(h.u)}"`} data-tip-html="${esc(why + abilityTip(e, pm, idx + 1, [], augs) + (e.helNote ? `<div class="tip-sec hel">Helminth</div><p class="tip-ab-desc">${esc(e.helNote)}</p>` : ''))}">
      ${augs.length ? `<span class="bd-ab-aug">${augs.length}</span>` : ''}${img(abIcon(h.a), 'bd-arc-img')}<span>${esc(h.a.n || h.a.en || '')}</span><small>${esc(h.f || 'Helminth')}</small></button>`;
      })
      .join('') || '<p class="muted small">Aucun résultat</p>'
  );
}
function openHel(anchor, idx) {
  const it = current();
  const b = getBuild(it);
  const orig = AB.abilities[AB.frames[it.u]?.a[idx]];
  // Déjà un pouvoir Helminth sur une autre touche : on bloque (il faut d'abord le retirer)
  if (b.hel && b.hel.k !== idx) {
    const cur = AB.abilities[b.hel.u];
    return openPop(
      anchor,
      `<div class="bd-pop-title">Pouvoir Helminth</div>
        <p class="bd-pop-msg">Cette configuration a déjà un pouvoir Helminth : <b>${esc(cur?.n || '')}</b> sur la touche ${b.hel.k + 1}.<br>
        Une seule transmission est possible par configuration : retire-le d'abord.</p>
        <div class="bd-pop-head"><button class="btn ghost" data-pick-hel="">Retirer ${esc(cur?.n || '')} (touche ${b.hel.k + 1})</button></div>`,
      { type: 'hel', idx },
    );
  }
  popCtx = { type: 'hel', idx }; // pour la touche affichée dans les bulles de la liste
  openPop(
    anchor,
    `<div class="bd-pop-title">Pouvoir Helminth — touche ${idx + 1}${orig ? ` (remplace ${esc(orig.n)})` : ''}</div>
      <div class="bd-pop-head"><input class="bd-search" id="bd-hel-search" type="search" placeholder="Rechercher un pouvoir ou une Warframe">
        ${b.hel ? `<button class="btn ghost" data-pick-hel="">Rétablir ${esc(orig?.n || '')}</button>` : ''}</div>
      <div class="bd-pop-grid arcs" id="bd-hel-grid">${helList('')}</div>`,
    { type: 'hel', idx },
  );
}
// Nombre de fragments possédés (onglet Compte : clés « crimson » / « tau-crimson »)
function ownedTag(s) {
  const n = Number(S.state.shards?.[(s.tau ? 'tau-' : '') + colorOf(s.k)]) || 0;
  return `<span class="bd-pop-own ${n ? '' : 'none'}" title="${n} possédé${n > 1 ? 's' : ''} (onglet Compte)">×${n}</span>`;
}
// Menu des fragments : choix du type (12) puis du bonus de sa couleur
function shardPopHtml(idx, kind) {
  const cur = shardAt(getBuild(current()), idx);
  const sh = SHARD.get(kind);
  const m = sh?.tau ? 1.5 : 1;
  return `<div class="bd-pop-title">1. Type de fragment</div>
      <div class="bd-pop-grid shards">${SHARDS.map(
        (s) => `
        <button class="bd-pop-shard ${s.tau ? 'tau' : ''} ${s.k === kind ? 'active' : ''}" data-pick-shard="${s.k}" style="--sc:${s.color}">
          <span class="bd-hex">${img(P.shard(s.img), 'bd-shard-img')}</span><span>${esc(s.name)}</span>${ownedTag(s)}</button>`,
      ).join('')}</div>
      ${
        sh
          ? `<div class="bd-pop-title">2. Bonus ${esc(sh.name)}${sh.tau ? ' (×1,5)' : ''}</div>
        <div class="bd-pop-bonus" style="--sc:${sh.color}">${SHARD_BONUS[colorOf(kind)]
          .map(
            (bo) => `
          <button class="${cur && cur.c === kind && cur.b === bo.k ? 'active' : ''}" data-pick-bonus="${bo.k}">
            <span>${shardText(bo, m, true)}</span></button>`,
          )
          .join('')}</div>`
          : '<p class="muted small">Choisis un fragment, puis son bonus.</p>'
      }
      ${cur ? '<button class="btn ghost bd-pop-remove" data-pick-shard="">Retirer le fragment</button>' : ''}`;
}
function openShard(anchor, idx) {
  const cur = shardAt(getBuild(current()), idx);
  openPop(anchor, shardPopHtml(idx, cur?.c || null), { type: 'shard', idx, kind: cur?.c || null, anchor });
}
function openPol(anchor, slotKey) {
  const it = current();
  const s = slotsOf(it).find((x) => x.k === slotKey);
  const cur = polOf(getBuild(it), s);
  const opts = [
    '',
    'madurai',
    'vazarin',
    'naramon',
    'zenurik',
    'unairu',
    'penjaga',
    ...(umbraOk(it) && s.kind === 'normal' ? ['umbra'] : []),
    'universal',
  ]; // universelle = Forma Omni (tous les emplacements)
  openPop(
    anchor,
    `<div class="bd-pop-title">Polarité de l'emplacement</div><div class="bd-pop-pols">${opts
      .map(
        (p) => `
        <button class="${p === cur ? 'active' : ''}" data-pick-pol="${p}" title="${POL[p] || 'Aucune'}">${polSvg(p) || '<span class="bd-nopol"></span>'}<span>${POL[p] || 'Aucune'}${p === s.pol ? ' ·&nbsp;origine' : ''}</span></button>`,
      )
      .join('')}</div>`,
    { type: 'pol', slot: slotKey },
  );
}

// ===== src/configurateur/30-riven-saisie.js =====
// Fenêtre de saisie d'un mod Riven.

// ---------- Saisie d'un mod Riven ----------
const rivUnit = (s) => (s.u === 'x' ? '×' : s.u === '%' ? '%' : s.u === 's' ? 's' : '');
const rivShow = (s, v) => (s.u === 'x' ? fnum2(1 + v / 100) : String(Number(v.toFixed(2))).replace('.', ','));
const rivParse = (s, txt) => {
  const n = parseFloat(String(txt).replace(/\s/g, '').replace(',', '.').replace(/^x/i, ''));
  if (!Number.isFinite(n)) return null;
  return s.u === 'x' ? Math.round((n - 1) * 10000) / 100 : n;
};
// Brouillon de saisie (fenêtre fermée par un clic à côté, aller-retour avec le jeu…) : repris à la réouverture.
// Clé : arme + Riven (ou « new ») ; effacé par Enregistrer, Annuler ou Supprimer. Gardé tant que l'appli est ouverte.
const rivDrafts = new Map();
const draftKey = (it, id) => `${it.u}|${id || 'new'}`;
function rivDraftSave(it, id) {
  rivDrafts.set(draftKey(it, id), {
    n: $('#bd-riv-n').value,
    c: $('#bd-riv-c').value,
    r: $('#bd-riv-r').value,
    p: pop.querySelector('[data-riv-pol].active')?.dataset.rivPol || 'madurai',
    rows: [0, 1, 2, 3].map((i) => ({
      k: pop.querySelector(`[data-riv-k="${i}"]`).value,
      t: pop.querySelector(`[data-riv-v="${i}"]`).value,
    })),
  });
}
function rivenPopHtml(it, id) {
  const saved = rivLib(it).find((x) => x.id === id);
  const dr = rivDrafts.get(draftKey(it, id));
  const rv0 = saved || { st: [], r: 8, c: 18, p: 'madurai' };
  const rv = dr ? { ...rv0, n: dr.n, c: dr.c, r: dr.r, p: dr.p } : rv0;
  const all = [...rivStats(it)].sort((a, c) => a.l.localeCompare(c.l, 'fr'));
  const opt = (s, k) => `<option value="${s.k}" ${s.k === k ? 'selected' : ''}>${esc(s.l)}</option>`;
  const opts = (k) => `<option value="">— Aucune —</option>
      <optgroup label="Comptées dans les statistiques">${all
        .filter((s) => RIV_FX[s.k])
        .map((s) => opt(s, k))
        .join('')}</optgroup>
      <optgroup label="Affichées seulement">${all
        .filter((s) => !RIV_FX[s.k])
        .map((s) => opt(s, k))
        .join('')}</optgroup>`;
  const rows = [0, 1, 2, 3]
    .map((i) => {
      const x = rv.st[i];
      const s = dr ? rivStat(it, dr.rows[i].k) : x && rivStat(it, x.k);
      const txt = dr ? dr.rows[i].t : s ? rivShow(s, x.v) : '';
      return `<div class="bd-riv-row">
        <select class="rep-input" data-riv-k="${i}">${opts(s?.k)}</select>
        <input class="rep-input" data-riv-v="${i}" inputmode="decimal" placeholder="${i === 3 ? 'ex. −45,3' : 'ex. 142,5'}" value="${esc(txt)}">
        <span class="bd-riv-u" data-riv-u="${i}">${s ? rivUnit(s) : ''}</span>
        <span class="bd-riv-hint" data-riv-h="${i}"></span></div>`;
    })
    .join('');
  return `<div class="bd-riv-pop">
      <div class="bd-pop-title">Mod Riven — ${esc(it.f)} <small class="muted">${esc(RIV.types[rivType(it)]?.f || '')}</small></div>
      <label class="bd-riv-name">Nom <input class="rep-input" id="bd-riv-n" maxlength="24" placeholder="Mod Riven (ex. Visi-critacan)" value="${esc(rv.n || '')}"></label>
      ${
        rivOcr()
          ? `<div class="bd-riv-paste" data-riv-paste tabindex="0" title="Capture de la carte Riven prise en jeu (touche Impr. écran, outil Capture…) : Ctrl+V ici, ou glisser le fichier image">
        <strong>Coller une capture de la carte</strong> <span class="muted">Ctrl+V ou glisser l'image ici</span>${WF.ocrWeb ? '<label class="bd-riv-file">ou choisir une image<input type="file" accept="image/*" data-riv-file hidden></label>' : ''}</div>
        <p class="muted small bd-riv-help">Écarte la souris du texte de la carte avant la capture : sinon la lecture peut être fausse.</p>
        <p class="muted small bd-riv-ocr" id="bd-riv-ocr"></p>`
          : ''
      }
      <p class="muted small bd-riv-help">Valeurs telles qu'affichées en jeu (signe − pour le malus ; Faction : multiplicateur, ex. 1,45).</p>
      ${famNames(it).length ? `<p class="muted small bd-riv-help">Riven partagé avec : ${esc(famNames(it).join(', '))}.</p>` : ''}
      <div class="bd-riv-rows">${rows}</div>
      <div class="bd-riv-opts">
        <span>Polarité</span><span class="bd-riv-pols">${RIV_POLS.map((p) => `<button class="${(rv.p || 'madurai') === p ? 'active' : ''}" data-riv-pol="${p}" title="${POL[p]}">${polSvg(p)}</button>`).join('')}</span>
        <label>Coût <input class="rep-input" id="bd-riv-c" type="number" min="0" max="40" value="${rv.c ?? 18}"></label>
        <label>Rang <input class="rep-input" id="bd-riv-r" type="number" min="0" max="8" value="${rv.r ?? 8}"></label>
      </div>
      <p class="bd-riv-msg" id="bd-riv-msg"></p>
      ${dr ? '<p class="muted small bd-riv-help">Saisie en cours reprise (non enregistrée).</p>' : ''}
      <div class="bd-riv-btns">${rv.id ? `<button class="task-btn danger" data-riv-del="${esc(rv.id)}">Supprimer ce Riven</button>` : ''}
        <span style="flex:1"></span><button class="task-btn" data-riv-cancel>Annuler</button><button class="btn" data-riv-save>Enregistrer</button></div>
    </div>`;
}
// Lecture du formulaire : stats valides seulement
function rivRead(it) {
  const st = [];
  for (let i = 0; i < 4; i++) {
    const s = rivStat(it, pop.querySelector(`[data-riv-k="${i}"]`)?.value);
    const v = s ? rivParse(s, pop.querySelector(`[data-riv-v="${i}"]`).value) : null;
    st.push(s && v ? { s, v } : { s, v: null });
  }
  const r = Math.max(0, Math.min(8, Math.round(Number($('#bd-riv-r').value) || 0)));
  return {
    n: $('#bd-riv-n').value.trim().slice(0, 24),
    p: pop.querySelector('[data-riv-pol].active')?.dataset.rivPol || 'madurai',
    c: Math.max(0, Math.round(Number($('#bd-riv-c').value) || 0)),
    r,
    st,
  };
}
// Contrôle en direct : bonus / malus, fourchette possible, position du roll dans la fourchette
function rivUpdate(it) {
  const f = rivRead(it);
  const ok = f.st.filter((x) => x.s && x.v);
  const nc = ok.filter((x) => isCurse(x.s, x.v)).length,
    nb = ok.length - nc;
  const msgs = [];
  if (ok.length && (nb < 2 || nb > 3)) msgs.push('Un Riven a 2 ou 3 bonus.');
  if (nc > 1) msgs.push('Un seul malus possible.');
  const seen = new Set();
  f.st.forEach((x, i) => {
    const h = pop.querySelector(`[data-riv-h="${i}"]`);
    pop.querySelector(`[data-riv-u="${i}"]`).textContent = x.s ? rivUnit(x.s) : '';
    h.className = 'bd-riv-hint';
    h.textContent = '';
    if (!x.s || !x.v) return;
    const curse = isCurse(x.s, x.v);
    if (seen.has(x.s.k)) {
      h.classList.add('bad');
      h.textContent = 'en double';
      return;
    }
    seen.add(x.s.k);
    if (curse && !x.s.c) {
      h.classList.add('bad');
      h.textContent = 'jamais en malus';
      return;
    }
    if (!curse && !x.s.b) {
      h.classList.add('bad');
      h.textContent = 'jamais en bonus';
      return;
    }
    const rg = rivRange(x.s, curse, nb, nc, f.r);
    if (!rg) {
      h.textContent = curse ? 'malus' : 'bonus';
      return;
    }
    const a = Math.abs(x.v);
    const fmt = (n) => (x.s.u === 'x' ? fnum2(1 + (curse ? -n : n) / 100) : `${curse ? '−' : ''}${fnum(n)}`);
    const inR = a >= rg[0] - 0.15 && a <= rg[1] + 0.15;
    const pos = Math.round(Math.max(0, Math.min(1, (a - rg[0]) / (rg[1] - rg[0]))) * 100);
    h.classList.add(inR ? 'good' : 'bad');
    h.textContent = `${fmt(rg[0])} à ${fmt(rg[1])}${inR ? ` · ${pos} %` : ' · hors plage'}`;
    h.title = inR
      ? `${curse ? 'Malus' : 'Bonus'} : position dans la fourchette possible (0 % = minimum, 100 % = maximum)`
      : 'Valeur impossible pour ce nombre de bonus/malus et ce rang : vérifier la saisie';
  });
  $('#bd-riv-msg').textContent = msgs.join(' ');
  pop.querySelector('[data-riv-save]').disabled = !ok.length;
}

// ===== src/configurateur/31-riven-capture.js =====
// Lecture d'une capture de carte Riven.

// ---------- Lecture d'une capture de carte Riven (collée ou glissée) ----------
// Image préparée ici (agrandie, texte clair → noir sur blanc), lue par l'OCR de Windows dans l'appli (electron/ocr.js),
// par Tesseract dans la page web (tools/web/lecture.js) : même réponse, { variants: [[{ t, w: mots avec position }]] },
// puis le texte est analysé : nom, stats (valeur + libellé rapproché des libellés FR des Riven). Polarité, coût et
// rang ne sont pas lus (à vérifier dans la fenêtre).
// Variantes envoyées à l'OCR (il saute parfois une valeur selon la taille du texte ; image ≤ 2 600 px) :
// carte recadrée = image entière ×1, ×1,5, ×2 ; capture d'écran entière = morceaux de 1 000 px ×2 et de 2 400 px ×1.
const rivOcr = () => window.wfLive?.ocrRiven || WF.ocrWeb || null; // lecteur de texte disponible, ou null
async function rivVariants(bmp) {
  const W = bmp.width,
    H = bmp.height,
    MAX = 2600;
  // Texte → noir : « max » = canal le plus clair > 160 (texte clair sur la carte sombre) ;
  // « min » = les trois canaux > 170, blanc seulement (carte posée sur le fond violet clair de l'écran Mods)
  const one = (x, y, w, h, sc, mode = 'max') => {
    const c = document.createElement('canvas');
    c.width = Math.round(w * sc);
    c.height = Math.round(h * sc);
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, x, y, w, h, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height),
      p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const mx = Math.max(p[i], p[i + 1], p[i + 2]),
        mn = Math.min(p[i], p[i + 1], p[i + 2]);
      const v =
        mode === 'gray'
          ? 255 - mn
          : mode === 'nosat'
            ? mx > 160 && mx - mn < 100
              ? 0
              : 255
            : (mode === 'min' ? mn > 170 : mx > 160)
              ? 0
              : 255; // gray : inversé, sans seuil
      p[i] = p[i + 1] = p[i + 2] = v;
      p[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
    return c.toDataURL('image/png');
  };
  const out = [];
  if (Math.max(W, H) <= 1400) {
    for (const sc of [1, 1.5, 2]) if (Math.max(W, H) * sc <= MAX) out.push(one(0, 0, W, H, sc));
    if (Math.max(W, H) * 1.5 <= MAX) out.push(one(0, 0, W, H, 1.5, 'min'));
    // « nosat » : icônes colorées effacées (la flamme de « Feu » cache la valeur à l'OCR)
    for (const sc of [1, 1.5, 1.75, 2, 2.5]) if (Math.max(W, H) * sc <= MAX) out.push(one(0, 0, W, H, sc, 'nosat'));
    return out;
  }
  const tiles = (T, sc, mode) => {
    const xs = [],
      ys = [];
    for (let x = 0; ; x += T / 2) {
      xs.push(Math.min(x, Math.max(0, W - T)));
      if (x + T >= W) break;
    }
    for (let y = 0; ; y += T / 2) {
      ys.push(Math.min(y, Math.max(0, H - T)));
      if (y + T >= H) break;
    }
    for (const y of ys) for (const x of xs) out.push(one(x, y, Math.min(T, W), Math.min(T, H), sc, mode));
  };
  tiles(1000, 2, 'gray');
  tiles(1000, 2, 'min');
  tiles(1000, 2, 'max');
  tiles(2400, 1, 'gray');
  return out.slice(0, 40);
}
// Seconde lecture (carte recadrée) : l'OCR saute souvent un nombre quand il lit toute la carte (« +52,9 % » devant « de Zoom »),
// mais le lit bien quand il est seul. 1re passe : carte ×2 en dégradé, qui donne la place des libellés ; 2e : la zone à gauche
// de chaque libellé, découpée et lue avec plusieurs réglages ; valeur retenue = la plus lue. Retour : lignes complétées.
const RIV_STRIP = [
  ['soft', 40],
  ['soft', 56],
  ['soft', 72],
  ['gray', 56],
  ['gray', 72],
  ['max', 40],
  ['max', 56],
  ['soft', 56, 3],
  ['soft', 72, 3],
  ['gray', 56, 3],
  ['gray', 72, 3],
  ['max', 56, 3],
];
// Ligne entière absente (icône de « Feu »…) : trou entre deux lignes, relu sur toute la largeur, icônes colorées effacées ou non
const RIV_HOLE = [
  ['nosat', 24],
  ['nosat', 32],
  ['nosat', 40],
  ['nosat', 56],
  ['nosat', 72],
  ['soft', 32],
  ['soft', 56],
  ['gray', 40],
];
function rivFilter(c, g, mode) {
  const d = g.getImageData(0, 0, c.width, c.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const mx = Math.max(p[i], p[i + 1], p[i + 2]),
      mn = Math.min(p[i], p[i + 1], p[i + 2]);
    p[i] =
      p[i + 1] =
      p[i + 2] =
        mode === 'gray'
          ? 255 - mn
          : mode === 'max'
            ? mx > 160
              ? 0
              : 255
            : mode === 'nosat'
              ? mx > 160 && mx - mn < 100
                ? 0
                : 255
              : 255 - Math.max(0, Math.min(255, ((mx - 70) * 255) / 130));
    p[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
}
function rivStripVal(lines) {
  // nombre lu dans une zone découpée : [signe + valeur, poids]
  const t = lines
    .join(' ; ')
    .replace(/o(?=[,.]\d)/gi, '0')
    .replace(/(\d)\s+(?=[\d,.])/g, '$1')
    .replace(/([,.])\s+(\d)/g, '$1$2');
  let m = t.match(/([x×])\s?(\d)[.,](\d{1,2})/i); // multiplicateur de faction : deux décimales (« x0,67 »)
  if (m) return [m[1] + m[2] + ',' + m[3], m[3].length + 1];
  m = t.match(/([+\-−–x×])\s?(\d{1,3})[.,](\d)/i);
  if (m) return [m[1] + m[2] + ',' + m[3], 2];
  m = t.match(/([+\-−–])\s?(\d{1,3})\s?(?:%|0\/0)/);
  return m ? [m[1] + m[2], 1] : null;
}
async function rivSecondPass(bmp) {
  const W = bmp.width,
    H = bmp.height;
  if (Math.max(W, H) > 1400) return null;
  const sc = Math.min(2, 2600 / Math.max(W, H));
  const cv = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    return [c, g];
  };
  const [c0, g0] = cv(W * sc, H * sc);
  g0.drawImage(bmp, 0, 0, c0.width, c0.height);
  rivFilter(c0, g0, 'soft');
  const first = await rivOcr()([c0.toDataURL('image/png')]);
  const rows = first.variants?.[0] || [];
  const zones = [],
    ims = [];
  const add = (zone, y, w, hh, strips) => {
    zones.push({ ...zone, at: ims.length, n: strips.length });
    for (const [mode, h, rep = 1] of strips) {
      const z = h / hh,
        [s, sg] = cv(w * z, hh * 1.5 * z);
      sg.drawImage(bmp, 0, y - hh * 0.25, w, hh * 1.5, 0, 0, s.width, s.height);
      rivFilter(s, sg, mode);
      const [c, g] = cv(s.width + 80, s.height * rep + 80);
      g.fillStyle = '#fff';
      g.fillRect(0, 0, c.width, c.height);
      for (let j = 0; j < rep; j++) g.drawImage(s, 40, 40 + j * s.height);
      ims.push(c.toDataURL('image/png'));
    }
  };
  const box = rows.map((l) => {
    const y = Math.min(...l.w.map((q) => q.y)) / sc;
    return { y, h: Math.max(...l.w.map((q) => q.y + q.h)) / sc - y };
  });
  const hs = box.map((b) => b.h).sort((p, q) => p - q),
    hmed = hs[Math.floor(hs.length / 2)] || 0; // hauteur courante d'une ligne
  rows.forEach((l, i) => {
    if (!l.w.length || /^(PM|MR|RM)\b/i.test(l.t) || zones.length >= 10) return;
    const k = l.w.findIndex((q) => /[a-zà-ÿ]{2}/i.test(q.t) && !/\d/.test(q.t));
    if (k < 0) return;
    const hh = Math.max(...l.w.map((q) => q.h)) / sc,
      w = l.w[k].x / sc - 2;
    if (w >= hh)
      add(
        {
          i,
          rest: l.w
            .slice(k)
            .map((q) => q.t)
            .join(' '),
        },
        box[i].y,
        w,
        hh,
        RIV_STRIP,
      );
    const d = i + 1 < rows.length ? box[i + 1].y - box[i].y : 0;
    if (d > hmed * 1.9 && d < hmed * 3) add({ i, hole: true }, box[i].y + d / 2, W, hmed, RIV_HOLE);
  });
  if (!zones.length) return null;
  const res = await rivOcr()(ims);
  if (!res.variants) return null;
  const best = (cnt) => Object.entries(cnt).sort((p, q) => q[1] - p[1])[0];
  const out = rows.map((l) => [l.t]);
  for (const z of zones) {
    const cnt = {},
      lab = {};
    for (let j = 0; j < z.n; j++) {
      const ls = (res.variants[z.at + j] || []).map((l) => l.t);
      const v = rivStripVal(ls);
      if (v) cnt[v[0]] = (cnt[v[0]] || 0) + v[1];
      const x = z.hole && ls.join(' ').match(/[a-zà-ÿ]{3}.*$/i);
      if (x) lab[x[0]] = (lab[x[0]] || 0) + 1;
    }
    const top = best(cnt);
    if (!top || top[1] < 2) continue;
    if (!z.hole) out[z.i][0] = `${top[0]}% ${z.rest}`;
    else if (best(lab)) out[z.i].push(`${top[0]}% ${best(lab)[0]}`);
  }
  return out.flat();
}
// Capture d'écran entière : carte repérée par ses valeurs (« +213,3% », « -97,7% »… empilées), puis découpée. null = pas trouvée.
async function rivFindCard(bmp) {
  const W = bmp.width,
    H = bmp.height,
    VAL = /^[+−–x-]\d{1,3}([.,]\d+)?%?$/;
  let best = [];
  for (let x = 0; x < W && (!x || W - x >= 400); x += 1280) {
    const c = document.createElement('canvas');
    c.width = Math.min(1600, W - x);
    c.height = H;
    const g = c.getContext('2d');
    g.drawImage(bmp, -x, 0);
    rivFilter(c, g, 'gray');
    const res = await rivOcr()([c.toDataURL('image/png')]);
    const vals = (res.variants?.[0] || [])
      .flatMap((l) => l.w)
      .filter((q) => VAL.test(q.t) && q.h > 8)
      .map((q) => ({ ...q, x: q.x + x }));
    for (const o of vals) {
      const near = vals.filter((p) => Math.abs(p.x - o.x) < o.h * 6 && Math.abs(p.y - o.y) < o.h * 12);
      if (near.length > best.length) best = near;
    }
  }
  if (best.length < 2) return null;
  const h = best.map((o) => o.h).sort((p, q) => p - q)[best.length >> 1], // hauteur d'une ligne : donne la taille de la carte
    top = Math.min(...best.map((o) => o.y)),
    bottom = Math.max(...best.map((o) => o.y)),
    x = Math.max(0, Math.min(...best.map((o) => o.x)) - h * 5),
    y = Math.max(0, top - h * 5),
    w = Math.min(W - x, h * 21),
    hh = Math.min(H - y, bottom - top + h * 13),
    z = Math.min(1, 1400 / Math.max(w, hh));
  const c = document.createElement('canvas');
  c.width = Math.round(w * z);
  c.height = Math.round(hh * z);
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(bmp, x, y, w, hh, 0, 0, c.width, c.height);
  return createImageBitmap(c);
}
// Rang déduit des valeurs : celui qui met le plus de stats dans leur fourchette (à égalité : le plus haut)
function rivGuessRank(st) {
  const nc = st.filter((x) => isCurse(x.s, x.v)).length,
    nb = st.length - nc;
  let best = -1,
    bn = 0;
  for (let r = 8; r >= 0; r--) {
    const n = st.filter((x) => {
      const rg = rivRange(x.s, isCurse(x.s, x.v), nb, nc, r);
      const a = Math.abs(x.v);
      return rg && a >= rg[0] - 0.15 && a <= rg[1] + 0.15;
    }).length;
    if (n > bn) {
      bn = n;
      best = r;
    }
  }
  return { r: best, n: bn };
}

// ===== src/configurateur/32-riven-texte.js =====
// Texte lu sur la capture → stats du Riven.

const ocrNorm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const OCR_STOP = new Set([
  'de',
  'des',
  'du',
  'la',
  'le',
  'les',
  'l',
  'd',
  'aux',
  'au',
  'a',
  'contre',
  'points',
  'point',
  'pour',
  'x',
  'en',
]);
const ocrWords = (s) =>
  ocrNorm(s)
    .split(' ')
    .filter((w) => w.length > 1 && !OCR_STOP.has(w) && !/^\d+$/.test(w));
const lev1 = (a, b) => {
  // mots égaux à une lettre près (erreurs d'OCR), pour les mots d'au moins 5 lettres
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + (a.length >= b.length ? 1 : 0)) === b.slice(i + (b.length >= a.length ? 1 : 0));
};
function rivMatchStat(it, label) {
  // « Dégâts Crit▮ues » (souris posée sur le mot) = Dégâts Critiques, pas Dégâts
  const w = ocrWords(label.replace(/(d[ée]g[âa]ts)\s+\W*crit.*$/i, '$1 Critiques'));
  let best = null,
    bs = 0;
  for (const s of rivStats(it)) {
    const lw = ocrWords(String(s.t || s.l).replace('|val|', ''));
    // Mot exact un peu mieux noté qu'un mot à une lettre près : « Critiques » seul = Dégâts Critiques, pas Chances de Critique
    const inter = lw.reduce((n, x) => n + (w.includes(x) ? 1 : w.some((y) => lev1(x, y)) ? 0.95 : 0), 0);
    if (!inter) continue;
    const sc = inter - 0.3 * (lw.length - inter) - 0.1 * (w.length - inter);
    if (sc > bs) {
      bs = sc;
      best = s;
    }
  }
  return best;
}
// Le libellé nomme une stat en entier (tous ses mots présents)
function rivFull(it, label) {
  const s = rivMatchStat(it, label);
  if (!s) return false;
  const w = ocrWords(label);
  return ocrWords(String(s.t || s.l).replace('|val|', '')).every((x) => w.some((y) => lev1(x, y)));
}
// Recollage des variantes : l'OCR lit la valeur d'une ligne dans une variante et son libellé dans une autre
// (« +92,1 % » / « Feu »). Variantes ayant le plus de lignes de stats : par ligne, libellé le plus reconnu et
// valeur la plus lue (avec décimale de préférence) ; la valeur fausse éventuelle est reprise ensuite par rivOcrFix.
function rivMerge(it, all) {
  const L = Math.max(0, ...all.map((o) => o.seq.length));
  const vs = all.filter((o) => o.seq.length === L);
  if (vs.length < 2) return null;
  const st = [];
  const vote = (vk, x) => {
    if (x.v == null) return;
    const key = (x.x ? 'x' : x.neg ? '-' : '+') + x.v;
    vk[key] = (vk[key] || 0) + 1 + (/\./.test(x.v) ? 10 : 0) + (x.x && /\.\d\d$/.test(x.v) ? 10 : 0);
  };
  for (let i = 0; i < L; i++) {
    const sk = {},
      vk = {};
    for (const o of vs) {
      const x = o.seq[i];
      if (x.s) sk[x.s.k] = (sk[x.s.k] || 0) + (rivFull(it, x.label) ? 10 : 1); // libellé lu en entier prioritaire
      vote(vk, x);
    }
    const k = Object.entries(sk).sort((a, b) => b[1] - a[1])[0]?.[0];
    // Valeur absente de toutes ces variantes : prise dans une variante plus courte (où une autre ligne manque), même stat
    if (k && !Object.keys(vk).length) for (const o of all) for (const x of o.seq) if (x.s?.k === k && rivFull(it, x.label)) vote(vk, x);
    const vv = Object.entries(vk).sort((a, b) => b[1] - a[1])[0]?.[0];
    const s = k && rivStats(it).find((y) => y.k === k);
    if (!s || !vv) continue;
    const txt = vv[0] === 'x' || s.u === 'x' ? vv.slice(1).replace('.', ',') : (vv[0] === '-' ? '-' : '') + vv.slice(1).replace('.', ',');
    const v = rivParse(s, txt);
    if (v) st.push({ k: s.k, t: txt, s, v });
  }
  return st;
}
// Nom d'un Riven = « Visi-gelicak » ou « Cronican », sans accent : signes parasites de la lecture retirés
function rivCleanName(s) {
  const t = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const m = t.match(/([A-Z][a-z]{2,})\s*-+\s*(?:[a-z]{1,2}\s+)?([a-z]{3,})/);
  return m ? `${m[1]}-${m[2]}` : t.match(/[A-Z][a-z]{3,}/)?.[0] || ''; // rien de plausible : nom laissé tel quel dans la fenêtre
}
function rivFromOcr(it, lines) {
  const clean = lines.map((l) =>
    l
      .replace(/0\s?\/\s?0|°\s?\/\s?o|o\/o/g, '%')
      .replace(/(\d)\s+(?=[\d,.])/g, '$1')
      .replace(/([,.])\s+(\d)/g, '$1$2'),
  );
  const VAL = /^(.{0,3}?)([+\-−–x×])\s?(\d+(?:[.,]\d+)?)/i;
  const stats = [];
  let name = '',
    firstStat = -1;
  for (let i = 0; i < clean.length; i++) {
    const l = clean[i];
    if (/^(PM|MR|RM)\s*\d/i.test(l) || (/^\W*\d{1,2}\W*$/.test(l) && stats.length)) break;
    const m = l.match(VAL);
    if (m && !/[a-z]{2}/i.test(m[1])) {
      if (firstStat < 0) firstStat = i;
      const sign = m[2].toLowerCase();
      // 1 décimale en jeu (« 130,50/0 » = 130,5 %), 2 pour les multiplicateurs de faction (« x0,67 »)
      const num = m[3].replace(',', '.').replace(/[x×]/.test(sign) ? /(\.\d\d)\d+$/ : /(\.\d)\d+$/, '$1');
      stats.push({ x: sign === 'x' || sign === '×', neg: /[\-−–]/.test(sign), v: num, label: l.slice(m[0].length).replace(/^\s*%/, '') });
    } else if (stats.length) {
      // Libellé seul (valeur sautée par l'OCR, ex. « Feu » derrière une icône) : nouvelle stat sans valeur si la
      // précédente est déjà complète et que cette ligne nomme une stat en entier ; sinon suite du libellé
      const last = stats[stats.length - 1];
      if (rivFull(it, last.label) && rivFull(it, l)) stats.push({ v: null, label: l });
      else last.label += ' ' + l;
    }
  }
  // Nom : ligne juste avant la 1re stat (le décor de la carte peut donner des lignes parasites plus haut) ;
  // nom coupé sur deux lignes (« Crita- » / « scium ») recollé
  // Ligne avec le nom de l'arme dans les 4 lignes avant la 1re stat : le nom va de là jusqu'à la 1re stat
  // (sauf lignes de libellé orphelines « de Dégâts » quand une valeur n'a pas été lue)
  const wbase = ocrWords(it.f);
  let from = -1;
  for (let i = firstStat - 1; i >= Math.max(0, firstStat - 4); i--)
    if (ocrWords(clean[i]).some((w) => wbase.some((b) => lev1(b, w)))) {
      from = i;
      break;
    }
  if (from >= 0)
    name = clean
      .slice(from, Math.min(from + 2, firstStat))
      .filter((l, j) => !j || !/^(de |d')/i.test(l))
      .join(' ')
      .replace(/- /g, '-');
  else if (firstStat > 0) name = clean[firstStat - 1];
  if (from < 0 && firstStat > 1 && /-$/.test(clean[firstStat - 2])) name = clean[firstStat - 2] + name;
  // Coût (en haut à droite de la carte) : nombre seul avant le nom
  let cost = null;
  for (let i = 0; i < firstStat - 1; i++) {
    const m = clean[i].match(/^\D{0,2}(\d{1,2})\D{0,3}$/);
    if (m && +m[1] >= 8 && +m[1] <= 40) cost = +m[1];
  }
  const base = ocrWords(it.f);
  const nw = name.split(/\s+/);
  const isBase = (w) => base.some((b) => lev1(b, ocrNorm(w)));
  let k = Math.max(0, nw.slice(0, -1).findIndex(isBase)); // signe parasite possible avant le nom de l'arme
  while (k < nw.length - 1 && isBase(nw[k])) k++;
  const out = { n: rivCleanName((k ? nw.slice(k) : nw).join(' ')).slice(0, 24), other: !!name && !k, st: [], miss: [], cost };
  // Séquence brute des lignes de stats (valeur et/ou libellé), pour recoller les variantes entre elles (rivMerge)
  out.seq = stats.slice(0, 4).map((x) => ({ ...x, s: x.label.trim() ? rivMatchStat(it, x.label) : null }));
  for (const x of stats.slice(0, 4)) {
    if (x.v == null) continue;
    const s = rivMatchStat(it, x.label);
    if (!s) {
      out.miss.push(x.label.trim());
      continue;
    }
    const txt = x.x || s.u === 'x' ? x.v.replace('.', ',') : (x.neg ? '-' : '') + x.v.replace('.', ',');
    const v = rivParse(s, txt);
    if (v) out.st.push({ k: s.k, t: txt, s, v });
  }
  out.rank = out.st.length ? rivGuessRank(out.st) : { r: -1, n: 0 };
  out.score = out.st.length * 10 + out.rank.n * 3 - out.miss.length + (out.other ? 0 : 1);
  return out;
}
// Valeur hors fourchette dans la meilleure lecture (chiffres ou virgule sautés : « +1 » ou « +1072 » pour « +107,2 ») :
// même stat lue dans une autre variante, telle quelle ou avec la virgule remise (÷10, ÷100), si elle tombe dans la fourchette
function rivOcrFix(all, r) {
  if (r.rank.r < 0) return;
  const nc = r.st.filter((x) => isCurse(x.s, x.v)).length,
    nb = r.st.length - nc;
  const inR = (x) => {
    const rg = rivRange(x.s, isCurse(x.s, x.v), nb, nc, r.rank.r);
    const a = Math.abs(x.v);
    return rg && a >= rg[0] - 0.15 && a <= rg[1] + 0.15;
  };
  r.st = r.st.map((x) => {
    if (inR(x)) return x;
    for (const o of all)
      for (const y of o.st) {
        if (y.k !== x.k || isCurse(y.s, y.v) !== isCurse(x.s, x.v)) continue;
        const divs = y.s.u === 'x' || /[,.]/.test(y.t) ? [1] : [1, 10, 100];
        for (const d of divs) {
          const z = {
            ...y,
            v: y.v / d,
            t: d === 1 ? y.t : (y.v < 0 ? '-' : '') + String(Number((Math.abs(y.v) / d).toFixed(1))).replace('.', ','),
          };
          if (inR(z)) return z;
        }
      }
    return x;
  });
  r.rank = rivGuessRank(r.st);
}
// Meilleure lecture d'une image de carte (null = aucune stat reconnue)
async function rivReadCard(it, bmp) {
  const [res, second] = await Promise.all([rivVariants(bmp).then((v) => rivOcr()(v)), rivSecondPass(bmp).catch(() => null)]);
  if (res.error) throw new Error(res.error);
  // Meilleure lecture parmi les variantes (le plus de stats reconnues et dans leur fourchette)
  const all = [...(second ? [second] : []), ...(res.variants || []).map((ls) => ls.map((l) => l.t))]
    .map((ls) => rivFromOcr(it, ls))
    .sort((a, b) => b.score - a.score);
  const r = all[0];
  if (!r?.st.length) return null;
  // Nom : le plus souvent lu parmi les variantes (une lettre mal lue dans l'une d'elles)
  const cnt = {};
  for (const x of all) if (x.n && x.st.length) cnt[x.n] = (cnt[x.n] || 0) + 1;
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] > (cnt[r.n] || 0)) r.n = top[0];
  const mg = rivMerge(it, all); // une stat dont valeur et libellé ne sont lus que dans des variantes différentes
  const mr = mg && rivGuessRank(mg);
  if (mg && (mg.length > r.st.length || (mg.length === r.st.length && mr.n > r.rank.n))) {
    r.st = mg;
    r.rank = mr;
    r.miss = [];
  }
  rivOcrFix(all, r);
  return r;
}
// Écran entier : la carte seule si on la repère, sinon toute l'image par morceaux (plus lent, moins sûr)
async function rivReadImage(it, bmp) {
  const card = Math.max(bmp.width, bmp.height) > 1400 ? await rivFindCard(bmp) : null;
  return (card && (await rivReadCard(it, card))) || rivReadCard(it, bmp);
}
async function rivReadCapture(blob) {
  const it = current();
  const msg = $('#bd-riv-ocr');
  if (!it || !msg || popCtx?.type !== 'riv') return;
  const id = popCtx.id;
  msg.className = 'muted small bd-riv-ocr';
  msg.textContent = WF.ocrWeb && !WF.ocrWeb.ready ? 'Préparation de la lecture (la première fois seulement)…' : 'Lecture de la capture…';
  try {
    const r = await rivReadImage(it, await createImageBitmap(blob));
    if (popCtx?.type !== 'riv' || popCtx.id !== id) return;
    if (!r)
      throw new Error('Aucune stat reconnue : la capture doit montrer la carte Riven en entier, bien lisible, sans la souris dessus.');
    if (r.n) $('#bd-riv-n').value = r.n;
    const r0 = Number($('#bd-riv-r').value) || 0;
    if (r.rank.r >= 0) $('#bd-riv-r').value = r.rank.r;
    if (r.cost) $('#bd-riv-c').value = r.cost;
    else if (r.rank.r >= 0) $('#bd-riv-c').value = Math.max(0, (Number($('#bd-riv-c').value) || 0) - r0 + r.rank.r); // même coût de base
    for (let i = 0; i < 4; i++) {
      const x = r.st[i];
      pop.querySelector(`[data-riv-k="${i}"]`).value = x ? x.k : '';
      pop.querySelector(`[data-riv-v="${i}"]`).value = x ? x.t : '';
    }
    rivUpdate(it);
    rivDraftSave(it, id);
    msg.className = 'small bd-riv-ocr ok';
    msg.textContent =
      `Capture lue : ${r.st.length} stat${r.st.length > 1 ? 's' : ''}.` +
      (r.miss.length ? ` Non reconnu : « ${r.miss.join(' », « ')} ».` : '') +
      (r.other ? " Le nom ne correspond pas à cette arme : vérifie que c'est la bonne carte." : '') +
      (r.rank.r >= 0 ? ` Rang déduit des valeurs : ${r.rank.r}.` : '') +
      ` Vérifie la polarité${r.cost ? '' : ', le coût'} et le rang, puis Enregistrer.`;
  } catch (e) {
    msg.className = 'small bd-riv-ocr bad';
    msg.textContent = e.message || String(e);
  }
}
document.addEventListener('paste', (e) => {
  if (pop.hidden || popCtx?.type !== 'riv' || !rivOcr()) return;
  const f = [...(e.clipboardData?.items || [])].find((x) => x.type.startsWith('image/'))?.getAsFile();
  if (!f) return;
  e.preventDefault();
  rivReadCapture(f);
});
pop.addEventListener('dragover', (e) => {
  if (e.target.closest?.('[data-riv-paste]')) {
    e.preventDefault();
    e.target.closest('[data-riv-paste]').classList.add('over');
  }
});
pop.addEventListener('dragleave', (e) => e.target.closest?.('[data-riv-paste]')?.classList.remove('over'));
pop.addEventListener('drop', (e) => {
  const z = e.target.closest?.('[data-riv-paste]');
  if (!z) return;
  e.preventDefault();
  z.classList.remove('over');
  const f = [...(e.dataTransfer?.files || [])].find((x) => x.type.startsWith('image/'));
  if (f) rivReadCapture(f);
});
pop.addEventListener('change', (e) => {
  if (!e.target.matches?.('[data-riv-file]') || !e.target.files[0]) return;
  rivReadCapture(e.target.files[0]);
  e.target.value = '';
});

// ===== src/configurateur/33-riven-fenetre.js =====
// Ouverture, enregistrement et suppression d'un Riven ; fermeture des menus.

// id : Riven existant à modifier ; vide = nouveau Riven
function openRiven(anchor, id = '') {
  const it = current();
  if (!it || !rivType(it)) return;
  hideZoom();
  openPop(anchor, rivenPopHtml(it, id), { type: 'riv', id });
  rivUpdate(it);
}
// Enregistré dans la bibliothèque de l'arme (il reste dans la liste des mods ; à poser comme un mod)
function saveRiven(it, id) {
  const f = rivRead(it);
  const lib = editLib(it);
  let rv = id && lib.find((x) => x.id === id);
  if (!rv) {
    rv = { id: Date.now().toString(36) };
    lib.push(rv);
  }
  const r0 = rv.r;
  Object.assign(rv, { n: f.n, p: f.p, c: f.c, r: f.r, st: f.st.filter((x) => x.s && x.v).map((x) => ({ k: x.s.k, v: x.v })) });
  // Déjà posé dans ce build : son rang suit la saisie
  const b = builds()[it.u];
  if (b) for (const x of Object.values(b.mods)) if (x.id === rivId(it, rv.id)) x.r = f.r;
  // Autres builds et armes de la famille : pareil, sauf rang baissé exprès (différent de l'ancien rang du Riven)
  for (const o of [...Object.values(builds()), ...Object.values(S.state.buildSlots || {}).flatMap((s) => s.saved || [])])
    for (const x of Object.values(o?.mods || {})) if (x.id === rivId(it, rv.id) && x.r === r0) x.r = f.r;
  closePop();
  commit(it);
}
// Supprimé de la bibliothèque et retiré de tous les builds de l'arme (affiché et rangés)
function deleteRiven(it, id) {
  const rv = rivLib(it).find((x) => x.id === id);
  if (!rv) return;
  rivDrafts.delete(draftKey(it, id));
  closePop();
  hideZoom();
  const fam = famNames(it);
  WF.dialog
    .confirm(
      `Supprimer le Riven « ${rv.n || 'Mod Riven'} » de ${it.f}${fam.length ? ` (et ${fam.join(', ')})` : ''} ?\nIl sera aussi retiré des builds qui l'utilisent.`,
      { title: 'Supprimer le Riven', ok: 'Supprimer', danger: true },
    )
    .then((ok) => {
      if (!ok) return;
      const lib = editLib(it);
      lib.splice(lib.indexOf(rv), 1);
      // Retiré des builds de toutes les armes de la famille (affichés et rangés)
      const mid = rivId(it, id);
      const all = [...Object.values(builds()), ...Object.values(S.state.buildSlots || {}).flatMap((s) => s.saved || [])];
      for (const b of all) {
        if (b?.mods) for (const [k, x] of Object.entries(b.mods)) if (x.id === mid) delete b.mods[k];
      }
      commit(it);
    });
}

pop.addEventListener('input', (e) => {
  if (e.target.closest('.bd-riv-pop')) {
    const it = current();
    if (it) {
      rivUpdate(it);
      rivDraftSave(it, popCtx?.id);
    }
    return;
  }
  if (e.target.id === 'bd-arc-search') $('#bd-arc-grid').innerHTML = arcList(e.target.value);
  if (e.target.id === 'bd-hel-search') $('#bd-hel-grid').innerHTML = helList(e.target.value);
});
pop.addEventListener('click', (e) => {
  const it = current();
  if (!it || !popCtx) return;
  if (popCtx.type === 'riv') {
    const rp = e.target.closest('[data-riv-pol]');
    if (rp) {
      pop.querySelectorAll('[data-riv-pol]').forEach((x) => x.classList.toggle('active', x === rp));
      rivDraftSave(it, popCtx.id);
      return;
    }
    if (e.target.closest('[data-riv-cancel]')) {
      rivDrafts.delete(draftKey(it, popCtx.id));
      return closePop();
    }
    if (e.target.closest('[data-riv-save]')) {
      rivDrafts.delete(draftKey(it, popCtx.id));
      return saveRiven(it, popCtx.id);
    }
    const rd = e.target.closest('[data-riv-del]');
    if (rd) {
      rivDrafts.delete(draftKey(it, popCtx.id));
      deleteRiven(it, rd.dataset.rivDel);
    }
    return;
  }
  const pa = e.target.closest('[data-pick-arc]');
  const ps = e.target.closest('[data-pick-shard]');
  const pb = e.target.closest('[data-pick-bonus]');
  const pp = e.target.closest('[data-pick-pol]');
  const pc = e.target.closest('[data-copy-to]');
  const ph = e.target.closest('[data-pick-hel]');
  if (ph) {
    const b = editBuild(it);
    if (ph.dataset.pickHel) b.hel = { k: popCtx.idx, u: ph.dataset.pickHel };
    else delete b.hel;
    // Comme en jeu : augment posé qui ne correspond plus à un pouvoir de la configuration = retiré
    for (const [k, e] of Object.entries(b.mods)) {
      const m = MOD.get(e.id);
      if (m && augTarget(m) && !baseCompat(it, m)) delete b.mods[k];
    }
    closePop();
    return commit(it);
  }
  if (pc) {
    closePop();
    copyBuild(it, pc.dataset.copyTo === 'new' ? 'new' : Number(pc.dataset.copyTo)).then((ok) => {
      if (ok) {
        target = null;
        renderItems();
        refresh();
      }
    });
    return;
  }
  if (ps && ps.dataset.pickShard) {
    // Étape 1 : type choisi, on affiche ses bonus (rien n'est enregistré avant le choix du bonus)
    popCtx.kind = ps.dataset.pickShard;
    openPop(popCtx.anchor, shardPopHtml(popCtx.idx, popCtx.kind), popCtx); // repositionné : le menu s'agrandit
    return;
  }
  const b = pa || ps || pb || pp ? editBuild(it) : null;
  if (pa) {
    const a = B.arcanes[Number(pa.dataset.pickArc)];
    b.arc[popCtx.idx] = a ? a.u : null;
    if (b.arcOn) b.arcOn[popCtx.idx] = false; // nouvelle arcane : non déclenchée
  } else if (ps) {
    b.sh[popCtx.idx] = null;
  } else if (pb) {
    b.sh[popCtx.idx] = { c: popCtx.kind, b: pb.dataset.pickBonus };
  } else if (pp) {
    const s = slotsOf(it).find((x) => x.k === popCtx.slot);
    const v = pp.dataset.pickPol;
    setPol(b, s, v);
  } else return;
  closePop();
  commit(it);
});
document.addEventListener('mousedown', (e) => {
  if (
    !pop.hidden &&
    !pop.contains(e.target) &&
    !e.target.closest('[data-arc],[data-shard],[data-polslot],[data-bcopy],[data-ab],[data-riv-edit]')
  )
    closePop();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePop();
});
window.addEventListener('resize', closePop);
document.querySelector('.scroller')?.addEventListener('scroll', closePop);

// Redessin demandé par un champ quitté : si un clic est en cours, on attend sa fin (sinon le bouton visé disparaît sous lui)
let mouseDown = false;
const mouseUp = [];
document.addEventListener(
  'pointerdown',
  () => {
    mouseDown = true;
  },
  true,
);
for (const t of ['pointerup', 'pointercancel', 'dragend'])
  document.addEventListener(
    t,
    () => {
      mouseDown = false;
      mouseUp.splice(0).forEach((f) => setTimeout(f, 0));
    },
    true,
  );
const afterClick = (f) => {
  if (mouseDown) mouseUp.push(f);
  else f();
};

// ===== src/configurateur/34-evenements.js =====
// Clics, clavier et glisser-déposer.

// ---------- Événements ----------
const tab = $('#tab-builds');
// Image manquante sur le CDN : on la masque
for (const el of [tab, pop])
  el.addEventListener(
    'error',
    (e) => {
      if (e.target.tagName === 'IMG') e.target.classList.add('broken');
    },
    true,
  );

tab.addEventListener('click', (e) => {
  const t = e.target;
  const cat = t.closest('[data-cat]');
  if (cat) {
    ui.cat = cat.dataset.cat;
    target = null;
    itemQ = '';
    $('#bd-item-search').value = '';
    saveUi();
    closePop();
    return render();
  }
  const go = t.closest('[data-goto]');
  if (go) {
    const x = ITEM.get(go.dataset.goto);
    if (x) {
      ui.cat = x.cat;
      ui.sel[x.cat] = x.u;
      target = null;
      itemQ = '';
      $('#bd-item-search').value = '';
      saveUi();
      closePop();
      return render();
    }
  }
  const fv = t.closest('[data-fav]');
  if (fv) {
    const u = fv.dataset.fav;
    if (favs()[u]) delete favs()[u];
    else favs()[u] = true;
    S.save();
    renderItems();
    return refresh();
  }
  const item = t.closest('[data-item]');
  if (item) {
    ui.sel[ui.cat] = item.dataset.item;
    target = null;
    saveUi();
    closePop();
    renderItems();
    return refresh();
  }
  if (t.closest('[data-bcmp]')) return openCompare();
  if (t.closest('[data-bauto]')) return openAuto();
  const bc = t.closest('[data-bcopy]');
  if (bc) {
    e.stopPropagation();
    return popCtx?.type === 'copy' ? closePop() : openCopy(bc);
  }
  if (t.closest('[data-badd]')) {
    const it = current();
    const j = it ? addBuild(it) : null;
    if (j == null) return;
    switchBuild(it, j);
    target = null;
    closePop();
    renderItems();
    return refresh();
  }
  if (t.closest('[data-bdel]')) {
    const it = current();
    if (!it) return;
    const st = slotState(it),
      j = st.cur;
    const go = () => {
      removeBuild(it, j);
      target = null;
      closePop();
      renderItems();
      refresh();
    };
    if (!builds()[it.u]) return go();
    WF.dialog
      .confirm(
        `Supprimer « ${buildLabel(st, j)} » de ${it.f} ?\nSes mods, polarités, arcanes et fragments seront perdus. Les autres builds sont gardés.`,
        { title: 'Supprimer le build', ok: 'Supprimer', danger: true },
      )
      .then((ok) => {
        if (ok && current() === it && slotState(it).cur === j) go();
      });
    return;
  }
  const bs = t.closest('[data-bslot]');
  if (bs) {
    const it = current();
    const j = Number(bs.dataset.bslot);
    if (!it) return;
    if (j !== slotState(it).cur) {
      switchBuild(it, j);
      target = null;
      closePop();
      renderItems();
      return refresh();
    }
    // Build actif : renommer sur place (Entrée ou clic ailleurs = valider, Échap = annuler)
    const inp = document.createElement('input');
    inp.className = 'bd-bslot-input';
    inp.maxLength = 24;
    inp.placeholder = 'Build ' + (j + 1);
    inp.value = slotState(it).names[j] || '';
    bs.replaceWith(inp);
    inp.focus();
    inp.select();
    let done = false;
    const end = (ok) => {
      if (done) return;
      done = true;
      if (ok) renameBuild(it, j, inp.value);
      afterClick(() => {
        if (inp.isConnected) renderMain();
      });
    };
    inp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') end(true);
      else if (ev.key === 'Escape') {
        ev.stopPropagation();
        end(false);
      }
    });
    inp.addEventListener('blur', () => end(true));
    return;
  }
  const pf = t.closest('[data-polf]');
  if (pf) {
    const p = pf.dataset.polf;
    if (!p) {
      ui.polf = '';
      ui.kindf = '';
    } else ui.polf = ui.polf === p ? '' : p; // re-clic = retirer
    saveUi();
    renderFilters();
    return renderMods();
  }
  const kf = t.closest('[data-kindf]');
  if (kf) {
    ui.kindf = ui.kindf === kf.dataset.kindf ? '' : kf.dataset.kindf;
    saveUi();
    renderFilters();
    return renderMods();
  }
  if (t.closest('#bd-reset')) {
    const it = current();
    if (!it) return;
    const { cur, names } = slotState(it),
      name = names[cur];
    WF.dialog
      .confirm(
        `Vider la configuration de ${it.f}${name ? ` (« ${name} »)` : ''} ?\nLes mods, polarités, arcanes et fragments de ce build seront retirés.${name ? `\nSon nom redeviendra « ${cur + 1} ».` : ''}`,
        { title: 'Vider la configuration', ok: 'Vider', danger: true },
      )
      .then((ok) => {
        if (!ok || current() !== it) return;
        delete builds()[it.u];
        if (name) renameBuild(it, cur, ''); // nom d'origine = numéro (demande de l'utilisateur, 22/12/2026)
        S.save();
        target = null;
        renderItems();
        refresh();
      });
    return;
  }
  if (t.closest('[data-autoformat]')) {
    const it = current();
    if (it) {
      closePop();
      autoFormat(it);
    }
    return;
  }
  const polb = t.closest('[data-polslot]');
  if (polb) {
    e.stopPropagation();
    return popCtx?.slot === polb.dataset.polslot ? closePop() : openPol(polb, polb.dataset.polslot);
  }
  // Interrupteur ⚡ : arcane déclenchée (max des cumuls) comptée ou non dans les stats
  const trg = t.closest('[data-arc-trig]');
  if (trg) {
    if (trg.hasAttribute('data-arc-off')) return;
    const it = current();
    const b = editBuild(it);
    const i = Number(trg.dataset.arcTrig);
    b.arcOn = b.arcOn || [];
    b.arcOn[i] = !b.arcOn[i];
    return commit(it);
  }
  // Interrupteur ⚡ d'un mod conditionnel
  const mtrg = t.closest('[data-mod-trig]');
  if (mtrg) {
    e.stopPropagation();
    const it = current();
    const eq = editBuild(it).mods[mtrg.dataset.modTrig];
    if (eq) {
      if (eq.on) delete eq.on;
      else eq.on = true;
    }
    return commit(it);
  }
  // Évolution Incarnon : un choix par palier (re-clic = retirer)
  const inc = t.closest('[data-inc]');
  if (inc) {
    const it = current();
    const b = editBuild(it);
    const [tier, i] = inc.dataset.inc.split(':').map(Number);
    b.inc = b.inc || {};
    if (b.inc[tier] === i) delete b.inc[tier];
    else b.inc[tier] = i;
    if (b.incOn) delete b.incOn[tier]; // autre évolution : coche « condition remplie » remise à zéro
    return commit(it);
  }
  const incOn = t.closest('[data-inc-on]');
  if (incOn) {
    const it = current();
    const b = editBuild(it);
    const tier = Number(incOn.dataset.incOn);
    b.incOn = b.incOn || {};
    if (b.incOn[tier]) delete b.incOn[tier];
    else b.incOn[tier] = true;
    return commit(it);
  }
  const so = t.closest('[data-sol]');
  if (so) {
    ui.sol = so.dataset.sol === '1';
    setSol(ui.sol);
    saveUi();
    renderMain();
    return renderMods();
  }
  const cos = t.closest('[data-co-step]');
  if (cos) {
    const it = current();
    const b = editBuild(it);
    b.coN = Math.min(CO_MAX, Math.max(0, (b.coN || 0) + Number(cos.dataset.coStep)));
    return commit(it);
  }
  // Pastille d'augments d'un pouvoir : la liste des mods ne montre que ses augments (« × » pour tout réafficher)
  const aa = t.closest('[data-ab-augs]');
  if (aa) {
    const it = current();
    const b = getBuild(it);
    const i = Number(aa.dataset.abAugs);
    const hel = b.hel?.k === i && AB.abilities[b.hel.u] ? b.hel : null;
    const a0 = AB.abilities[hel ? hel.u : AB.frames[it.u]?.a[i]];
    if (!a0) return;
    augPick = {
      item: it.u,
      u: new Set(abilityAugs(it, a0, hel ? helOf(hel.u)?.f || null : null).map((m) => m.u)),
      label: a0.n || a0.en || '',
    };
    closePop();
    return renderMods();
  }
  if (t.closest('[data-aug-clear]')) {
    augPick = null;
    return renderMods();
  }
  if (t.closest('[data-set-clear]')) {
    ui.setf = '';
    saveUi();
    renderFilters();
    return renderMods();
  }
  const ab = t.closest('[data-ab]');
  if (ab) return popCtx?.type === 'hel' && popCtx.idx === +ab.dataset.ab ? closePop() : openHel(ab, Number(ab.dataset.ab));
  const arc = t.closest('[data-arc]');
  if (arc) return popCtx?.type === 'arc' && popCtx.idx === +arc.dataset.arc ? closePop() : openArc(arc, Number(arc.dataset.arc));
  if (t.closest('[data-shards-clear]')) {
    const it = current();
    if (!it) return;
    closePop();
    WF.dialog
      .confirm(`Retirer tous les fragments de ${it.f} ?`, { title: 'Retirer les fragments', ok: 'Retirer', danger: true })
      .then((ok) => {
        if (!ok || current() !== it) return;
        editBuild(it).sh = [];
        commit(it);
      });
    return;
  }
  const sh = t.closest('[data-shard]');
  if (sh) return popCtx?.type === 'shard' && popCtx.idx === +sh.dataset.shard ? closePop() : openShard(sh, Number(sh.dataset.shard));

  const rdel = t.closest('[data-riv-del]');
  if (rdel) {
    e.stopPropagation();
    return deleteRiven(current(), rdel.dataset.rivDel);
  }
  const re = t.closest('[data-riv-edit]');
  if (re) {
    e.stopPropagation();
    const id = re.dataset.rivEdit || '';
    return popCtx?.type === 'riv' && popCtx.id === id ? closePop() : openRiven(re, id);
  }
  const rc = t.closest('[data-riv]');
  if (rc) {
    const it = current();
    const m = it && MOD.get(rivId(it, rc.dataset.riv));
    if (m && !rc.classList.contains('used')) place(m, target);
    return;
  }
  const slot = t.closest('[data-slot]');
  if (slot) {
    const it = current();
    const k = slot.dataset.slot;
    const rk = t.closest('[data-rank]');
    // Clic sur un Riven posé (hors boutons de rang) : modifier ses valeurs
    const pr = MOD.get(getBuild(it).mods[k]?.id);
    if (!rk && !t.closest('[data-remove],[data-polslot]') && pr?.riv) return openRiven(slot, pr.rid);
    if (rk || t.closest('[data-remove]')) {
      const b = editBuild(it);
      const eq = b.mods[k];
      if (!eq) return;
      if (rk) eq.r = Math.max(0, Math.min(MOD.get(eq.id).m, eq.r + Number(rk.dataset.rank)));
      else delete b.mods[k];
      return commit(it);
    }
    if (slot.classList.contains('empty')) {
      target = target === k ? null : k;
      renderMain();
      return renderMods();
    }
    return;
  }
  const mod = t.closest('[data-mod]');
  if (mod) place(B.mods[Number(mod.dataset.mod)], target);
});

tab.addEventListener('contextmenu', (e) => {
  const slot = e.target.closest('.bd-slot.full');
  if (!slot) return;
  e.preventDefault();
  const it = current();
  delete editBuild(it).mods[slot.dataset.slot];
  commit(it);
});

tab.addEventListener('input', (e) => {
  if (e.target.id === 'bd-item-search') {
    itemQ = e.target.value;
    renderItems();
  } else if (e.target.id === 'bd-mod-search') {
    modQ = e.target.value;
    augPick = null;
    renderMods();
  }
});
tab.addEventListener('change', (e) => {
  if (e.target.id === 'bd-sort') {
    ui.sort = e.target.value;
    saveUi();
    renderMods();
  }
  if (e.target.id === 'bd-goal') {
    ui.goal = e.target.value;
    saveUi();
    renderFilters();
    $('#bd-goal')?.focus();
    renderMods();
  }
  if (e.target.id === 'bd-combo') {
    ui.combo = +e.target.value;
    saveUi();
    renderMain();
    $('#bd-combo')?.focus();
    renderMods();
  }
  if (e.target.id === 'bd-cor') {
    ui.corMax = +e.target.value;
    saveUi();
    renderMain();
    renderMods();
  }
  // Ensemble choisi : toute la liste de l'ensemble (filtres de polarité / type remis à « Toutes »)
  if (e.target.id === 'bd-setf') {
    ui.setf = e.target.value;
    if (ui.setf) {
      ui.polf = '';
      ui.kindf = '';
    }
    augPick = null;
    saveUi();
    renderFilters();
    renderMods();
  } else if (e.target.id === 'bd-potato') {
    const it = current();
    editBuild(it).potato = e.target.checked;
    commit(it);
  } else if (e.target.id === 'bd-pg-el' || e.target.id === 'bd-pg-v') {
    const it = current();
    const b = editBuild(it);
    const k = $('#bd-pg-el').value,
      v = Math.min(PG_MAX, Math.max(PG_MIN, Math.round((Number(String($('#bd-pg-v').value).replace(',', '.')) || PG_MAX) * 10) / 10));
    if (k) b.pg = { k, v };
    else delete b.pg;
    S.save();
    afterClick(() => commit(it));
  }
});

// Glisser-déposer : depuis la liste (mod) ou depuis un emplacement (déplacement / échange)
let drag = null;
tab.addEventListener('dragstart', (e) => {
  const mod = e.target.closest?.('[data-mod]');
  const slot = e.target.closest?.('.bd-slot.full');
  const rc = e.target.closest?.('[data-riv]');
  const bsl = e.target.closest?.('[data-bslot]');
  if (bsl) {
    drag = { bslot: Number(bsl.dataset.bslot) };
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', 'wf');
    bsl.classList.add('bs-dragging');
    return;
  }
  if (rc) {
    const m = MOD.get(rivId(current(), rc.dataset.riv));
    if (!m) return;
    drag = { mod: m };
  } else if (mod) drag = { mod: B.mods[Number(mod.dataset.mod)] };
  else if (slot) drag = { from: slot.dataset.slot };
  else return;
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', 'wf');
  tab.classList.add('dragging');
  // Emplacements compatibles en surbrillance
  const it = current();
  const m = drag.mod || MOD.get(getBuild(it).mods[drag.from]?.id);
  for (const s of slotsOf(it)) {
    const el = tab.querySelector(`[data-slot="${s.k}"]`);
    if (el && m && fits(it, m, s)) el.classList.add('can-drop');
  }
});
tab.addEventListener('dragend', () => {
  drag = null;
  tab.classList.remove('dragging');
  tab.querySelectorAll('.can-drop,.drop-over,.bs-dragging').forEach((x) => x.classList.remove('can-drop', 'drop-over', 'bs-dragging'));
});
tab.addEventListener('dragover', (e) => {
  if (drag?.bslot != null) {
    const bo = e.target.closest('[data-bslot]');
    tab.querySelectorAll('.bd-bslot.drop-over').forEach((x) => x !== bo && x.classList.remove('drop-over'));
    if (!bo || Number(bo.dataset.bslot) === drag.bslot) return;
    e.preventDefault();
    bo.classList.add('drop-over');
    return;
  }
  const slot = e.target.closest('.bd-slot.can-drop');
  if (!drag || !slot) return;
  e.preventDefault();
  tab.querySelectorAll('.drop-over').forEach((x) => x !== slot && x.classList.remove('drop-over'));
  slot.classList.add('drop-over');
});
tab.addEventListener('drop', (e) => {
  if (drag?.bslot != null) {
    const bo = e.target.closest('[data-bslot]');
    const from = drag.bslot;
    const it = current();
    drag = null;
    if (!bo || !it) return;
    e.preventDefault();
    swapBuilds(it, from, Number(bo.dataset.bslot));
    closePop();
    renderItems();
    return refresh();
  }
  const slot = e.target.closest('.bd-slot');
  if (!drag || !slot) return;
  e.preventDefault();
  const d = drag;
  drag = null;
  // Depuis la liste : remplace le mod en place (sauf conflit avec un autre mod installé)
  if (d.mod) place(d.mod, slot.dataset.slot);
  else moveSlot(d.from, slot.dataset.slot);
});

// ===== src/configurateur/35-zoom.js =====
// Carte agrandie au survol.

// ---------- Zoom au survol (comme en jeu) : carte agrandie aux proportions d'un mod, avec ses effets ----------
const zoom = document.createElement('div');
zoom.className = 'bd-zoom';
zoom.hidden = true;
document.body.appendChild(zoom);
// Mod d'ensemble : panneau à côté du zoom avec les autres mods de l'ensemble (nom, équipement, effet au rang max)
const zoomSet = document.createElement('div');
zoomSet.className = 'bd-zoom-mates';
zoomSet.hidden = true;
document.body.appendChild(zoomSet);
function setMatesHtml(m) {
  const st = SETS[m.set];
  const mates = B.mods.filter((x) => x.set === m.set && x.u !== m.u);
  const miss = Math.max(0, st.n - 1 - mates.length);
  return (
    `<div class="bd-mates-title">Ensemble ${esc(st.f)} <small>${st.n} mods</small></div>` +
    mates
      .map(
        (x) => `<div class="bd-mate">${img(P.mod(x.img), 'bd-mate-img')}<div>
        <div class="bd-mate-name">${esc(x.f)} <small>${esc(compatLabel(x))}</small></div>
        <div class="bd-mate-txt">${modText(x, x.m, 1)}</div></div></div>`,
      )
      .join('') +
    (miss
      ? `<p class="bd-mate-miss">${miss} autre${miss > 1 ? 's' : ''} mod${miss > 1 ? 's' : ''} de l'ensemble absent${miss > 1 ? 's' : ''} des données de l'appli (mods de compagnon…).</p>`
      : '')
  );
}
let zoomEl = null;
function showZoom(el) {
  const it = current();
  let m,
    rank,
    drain,
    nSet = 0;
  const cnt = it ? setCounts(getBuild(it)) : {};
  if (el.dataset.riv != null) {
    m = it && MOD.get(rivId(it, el.dataset.riv));
    if (!m) return hideZoom();
    rank = m.rr;
    drain = { v: m.d + rank };
  } else if (el.classList.contains('riv')) {
    return hideZoom();
  } else if (el.dataset.mod != null) {
    m = B.mods[Number(el.dataset.mod)];
    rank = m.m;
    drain = listDrain(m);
    // Mod de la liste : ensemble tel qu'il serait une fois ce mod équipé
    const placed = it && Object.values(getBuild(it).mods).some((e) => e.id === m.u);
    nSet = (cnt[m.set] || 0) + (placed ? 0 : 1);
  } else {
    const s = it && slotsOf(it).find((x) => x.k === el.dataset.slot);
    const eq = s && getBuild(it).mods[s.k];
    m = eq && MOD.get(eq.id);
    if (!m) return;
    rank = eq.r;
    drain = drainOf(m, rank, polOf(getBuild(it), s), s.kind);
    nSet = cnt[m.set] || 0;
  }
  const st = m.set && SETS[m.set];
  zoomEl = el;
  // Liste étirée : la carte est déjà entière, seul le panneau de l'ensemble s'affiche à côté
  if (modFull && el.classList.contains('bd-mod')) {
    zoom.hidden = true;
    if (!st) {
      zoomSet.hidden = true;
      return;
    }
    zoomSet.innerHTML = setMatesHtml(m);
    zoomSet.hidden = false;
    const c = el.getBoundingClientRect(),
      mw = zoomSet.offsetWidth,
      mh = zoomSet.offsetHeight;
    zoomSet.style.left = (c.right + 10 + mw > window.innerWidth - 8 ? Math.max(8, c.left - mw - 10) : c.right + 10) + 'px';
    zoomSet.style.top = Math.min(window.innerHeight - mh - 8, Math.max(8, c.top)) + 'px';
    return;
  }
  zoom.className = `bd-zoom ${frameCls(m)}`;
  zoom.innerHTML = zoomHtml(m, rank, drain, nSet);
  zoom.hidden = false;
  // Texte trop long : image réduite, puis texte plus petit (comme les cartes entières)
  const zt = zoom.querySelector('.bd-zoom-txt'),
    zb = zoom.querySelector('.bd-zoom-body');
  for (const c of ['tight', 'tighter']) {
    if (zt.scrollHeight <= zt.clientHeight + 1 && zb.scrollHeight <= zb.clientHeight + 1) break;
    zoom.classList.add(c);
  }
  // À droite de la carte, sinon à gauche ; centré verticalement dans la fenêtre
  const r = el.getBoundingClientRect();
  const w = zoom.offsetWidth,
    h = zoom.offsetHeight;
  let x = r.right + 10;
  if (x + w > window.innerWidth - 8) x = r.left - w - 10;
  const y = Math.min(window.innerHeight - h - 8, Math.max(8, r.top + r.height / 2 - h / 2));
  zoom.style.left = Math.max(8, x) + 'px';
  zoom.style.top = y + 'px';
  // Autres mods de l'ensemble : du côté libre du zoom (à l'extérieur), sinon de l'autre côté de la carte
  if (!st) {
    zoomSet.hidden = true;
    return;
  }
  zoomSet.innerHTML = setMatesHtml(m);
  zoomSet.hidden = false;
  const pw = zoomSet.offsetWidth,
    ph = zoomSet.offsetHeight;
  const zx = Math.max(8, x),
    right = zx > r.left;
  let px = right ? zx + w + 8 : zx - pw - 8;
  if (px < 8 || px + pw > window.innerWidth - 8) px = right ? r.left - pw - 10 : r.right + 10;
  zoomSet.style.left = Math.max(8, px) + 'px';
  zoomSet.style.top = Math.min(window.innerHeight - ph - 8, Math.max(8, y)) + 'px';
}
const hideZoom = () => {
  zoom.hidden = true;
  zoomSet.hidden = true;
  zoomEl = null;
};
tab.addEventListener('mouseover', (e) => {
  const el = e.target.closest('.bd-mod, .bd-slot.full');
  if (el && el !== zoomEl && !drag) showZoom(el);
  else if (!el && zoomEl) hideZoom();
});
tab.addEventListener('mouseleave', hideZoom);
tab.addEventListener('dragstart', hideZoom);
tab.addEventListener('scroll', hideZoom, true);
// Après un changement de rang, la carte est redessinée : le zoom suit la nouvelle carte
tab.addEventListener('click', () => {
  if (!zoomEl || document.contains(zoomEl)) return;
  const k = zoomEl.dataset.slot;
  const fresh = k && tab.querySelector(`.bd-slot.full[data-slot="${k}"]`);
  if (fresh) showZoom(fresh);
  else hideZoom();
});

// ===== src/configurateur/36-hauteur-liste.js =====
// Poignée de la liste des mods et taille des cartes.

// ---------- Poignée de la liste des mods : étirer vers le haut ; assez haute = cartes entières ----------
// ui.modH = part de la hauteur du configurateur (suit la taille de la fenêtre) ; absente = hauteur d'origine, petites cartes
const bdEl = tab.querySelector('.bd'),
  modList = $('#bd-mod-list');
const grip = document.createElement('div');
grip.className = 'bd-grip';
grip.title =
  "Glisser vers le haut : agrandir la liste, les mods s'affichent en entier\nDouble-clic : agrandir / revenir à la taille normale";
tab.querySelector('.bd-mods').appendChild(grip);
const applyModH = () => {
  if (ui.modH) bdEl.style.setProperty('--modh', (ui.modH * 100).toFixed(2) + '%');
  else bdEl.style.removeProperty('--modh');
};
const cardH = () => Math.min(380, Math.max(260, window.innerWidth * 0.15)) / 0.82; // même taille que .bd-zoom
const modKey = (c) =>
  c.dataset.mod != null ? `[data-mod="${c.dataset.mod}"]` : c.dataset.riv != null ? `[data-riv="${CSS.escape(c.dataset.riv)}"]` : null;
const modsEl = tab.querySelector('.bd-mods');
const headH = () => modsEl.offsetHeight - modList.clientHeight; // recherche + marges au-dessus de la liste
// Bouton miniatures / cartes entières : ui.modMini = miniatures voulues même si la liste est étirée (en voir beaucoup)
const viewBtn = document.createElement('button');
viewBtn.className = 'bd-view';
tab.querySelector('.bd-mods-head').appendChild(viewBtn);
const ICO_MINI =
  '<svg viewBox="0 0 16 16"><path d="M1 2h4v3H1zM6 2h4v3H6zM11 2h4v3h-4zM1 6.5h4v3H1zM6 6.5h4v3H6zM11 6.5h4v3h-4zM1 11h4v3H1zM6 11h4v3H6zM11 11h4v3h-4z"/></svg>';
const ICO_FULL = '<svg viewBox="0 0 16 16"><path d="M1 2h6v12H1zM9 2h6v12H9z"/></svg>';
function paintView() {
  viewBtn.innerHTML = modFull ? ICO_MINI + 'Miniatures' : ICO_FULL + 'Cartes entières';
  const tip = modFull
    ? 'Réduire les mods pour en voir plus (la liste garde sa hauteur)'
    : "Afficher les mods en entier (la liste s'agrandit si besoin)";
  viewBtn.removeAttribute('data-tip');
  viewBtn.title = tip;
}
viewBtn.addEventListener('click', () => {
  if (modFull) ui.modMini = true;
  else {
    delete ui.modMini;
    setModH(Math.max(modsEl.offsetHeight, cardH() + headH() + 6));
  }
  saveUi();
  checkModFull();
});
function checkModFull() {
  if (!modList.clientHeight) return; // onglet caché
  // Fenêtre trop basse pour une carte entière : la hauteur maximale de la liste suffit
  const full = !!ui.modH && !ui.modMini && modList.clientHeight >= Math.min(cardH(), bdEl.clientHeight - 160 - headH() - 4);
  if (full === modFull) return;
  // Le premier mod visible le reste après le changement de taille des cartes
  const top = modList.getBoundingClientRect().top;
  const first = modList.scrollTop > 0 && [...modList.children].find((c) => c.getBoundingClientRect().bottom > top + 10);
  const key = first && modKey(first);
  modFull = full;
  hideZoom();
  renderMods();
  paintView();
  const el = key && modList.querySelector(key);
  modList.scrollTop = el ? el.offsetTop - modList.firstElementChild.offsetTop : 0;
}
// Le haut garde au moins 150 px (pouvoir encore déposer un mod sur un emplacement), la liste au moins 200 px
const setModH = (px) => {
  const H = bdEl.clientHeight;
  ui.modH = Math.min(H - 160, Math.max(200, px)) / H;
  applyModH();
};
grip.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  e.preventDefault();
  hideZoom();
  closePop();
  const y0 = e.clientY,
    h0 = modsEl.offsetHeight;
  let moved = false;
  grip.setPointerCapture(e.pointerId);
  grip.classList.add('on');
  const move = (ev) => {
    if (!moved && Math.abs(ev.clientY - y0) < 4) return;
    moved = true;
    setModH(h0 + y0 - ev.clientY);
  };
  const up = () => {
    grip.classList.remove('on');
    grip.removeEventListener('pointermove', move);
    if (moved) saveUi();
  };
  grip.addEventListener('pointermove', move);
  grip.addEventListener('lostpointercapture', up, { once: true });
});
// Pas de sélection de texte ni de glisser-déposer natif pendant l'étirement (ils interrompaient le geste)
grip.addEventListener('mousedown', (e) => e.preventDefault());
grip.addEventListener('dblclick', () => {
  // Déjà étirée (cartes entières ou miniatures) : taille normale ; sinon cartes entières
  if (modFull || (ui.modMini && ui.modH)) {
    delete ui.modH;
    applyModH();
  } else setModH(cardH() + headH() + 6);
  delete ui.modMini;
  saveUi();
});
applyModH();
paintView();
new ResizeObserver(checkModFull).observe(modList);

// ===== src/configurateur/37-demarrage.js =====
// Contrôle des données enregistrées, premier affichage et accès pour les autres fichiers (WF.builderApi).

// Remise en forme de l'état enregistré (fichier importé abîmé ou piégé) : seuls les champs d'un mauvais type sont retirés,
// un état normal n'est pas modifié. Sans cela, un seul build abîmé empêchait le configurateur de démarrer.
function fixState() {
  const st = S.state,
    isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  const map = (k, f) => {
    if (st[k] == null) return;
    if (!isObj(st[k])) {
      st[k] = {};
      return;
    }
    for (const [u, v] of Object.entries(st[k])) if (!f(v)) delete st[k][u];
  };
  const fixB = (b) => {
    if (!isObj(b)) return false;
    for (const k of ['mods', 'pol']) if (!isObj(b[k])) b[k] = {};
    for (const k of ['arc', 'sh']) if (!Array.isArray(b[k])) b[k] = [];
    for (const k of ['inc', 'incOn', 'hel', 'pg']) if (k in b && !isObj(b[k])) delete b[k];
    if ('arcOn' in b && !Array.isArray(b.arcOn)) delete b.arcOn;
    for (const [k, e] of Object.entries(b.mods)) {
      if (!isObj(e) || typeof e.id !== 'string') {
        delete b.mods[k];
        continue;
      }
      const mx = MOD.get(e.id)?.m ?? 10;
      if (!Number.isInteger(e.r) || e.r < 0 || e.r > mx) e.r = Number.isFinite(e.r) ? Math.min(mx, Math.max(0, Math.round(e.r))) : mx;
    }
    for (const [k, v] of Object.entries(b.pol)) if (v !== '' && !Object.hasOwn(POL, v)) delete b.pol[k];
    b.sh.forEach((x, i) => {
      if (x && !SHARD.has(isObj(x) ? x.c : x)) b.sh[i] = null;
    });
    if (b.hel && (!AB.abilities[b.hel.u] || ![0, 1, 2, 3].includes(b.hel.k))) delete b.hel;
    if (b.pg && (!PG_EL.includes(b.pg.k) || !Number.isFinite(b.pg.v))) delete b.pg;
    if ('coN' in b && !Number.isFinite(b.coN)) delete b.coN;
    return true;
  };
  const fixR = (rv) => {
    if (!isObj(rv)) return false;
    for (const [k, d] of [
      ['c', 18],
      ['r', 8],
    ])
      if (k in rv && !Number.isFinite(rv[k])) rv[k] = d;
    rv.st = (Array.isArray(rv.st) ? rv.st : []).filter((x) => isObj(x) && typeof x.k === 'string' && Number.isFinite(x.v));
    for (const k of ['n', 'p']) if (k in rv && typeof rv[k] !== 'string') rv[k] = '';
    return true;
  };
  map('builds', fixB);
  map('buildSlots', (s) => {
    if (!isObj(s)) return false;
    if (!Number.isInteger(s.cur) || s.cur < 0 || s.cur >= MAX_BUILDS) s.cur = 0;
    s.names = (Array.isArray(s.names) ? s.names : []).map((n) => (typeof n === 'string' ? n : ''));
    s.saved = (Array.isArray(s.saved) ? s.saved : []).map((b) => (fixB(b) ? b : null));
    if ('n' in s && !Number.isInteger(s.n)) delete s.n;
    return true;
  });
  map('rivens', (l) => {
    if (!Array.isArray(l)) return false;
    for (let i = l.length - 1; i >= 0; i--) if (!fixR(l[i]) || typeof l[i].id !== 'string') l.splice(i, 1);
    return true;
  });
  map('builderFavs', (v) => v === true);
  map('presets', (p) => {
    if (!isObj(p) || typeof p.id !== 'string' || !isObj(p.parts)) return false;
    for (const k of ['name', 'note']) if (typeof p[k] !== 'string') p[k] = '';
    const okP = (x) => isObj(x) && typeof x.u === 'string' && fixB(x.b);
    for (const [k, x] of Object.entries(p.parts))
      if (k === 'exalted') p.parts.exalted = Array.isArray(x) ? x.filter(okP) : [];
      else if (!okP(x)) delete p.parts[k];
    if (!isObj(p.riv)) p.riv = {};
    for (const [k, x] of Object.entries(p.riv)) if (!isObj(x) || !fixR(x.rv)) delete p.riv[k];
    return true;
  });
}
fixState();
render();
// Builds changés ailleurs (import, autre onglet de la page web, compte claude.ai) → redessin complet
WF.builderRefresh = () => {
  fixState();
  closePop();
  hideZoom();
  render();
  WF.presets?.refresh();
};
// Accès pour l'onglet Preset (presets.js)
WF.builderApi = {
  rivReadImage,
  ui,
  zoomHtml,
  frameCls,
  compatLabel,
  S,
  B,
  AB,
  INC,
  ITEM,
  MOD,
  ARC,
  CATS,
  POL,
  PG_EL,
  COND,
  SHARD,
  SETS,
  P,
  img,
  polSvg,
  pips,
  FORMA,
  nbOf,
  addBuild,
  MAX_BUILDS,
  fnum,
  shardText,
  shardBonus,
  shardAt,
  colorOf,
  radialsOf,
  radialShared,
  slotsOf,
  fits,
  conflictSlot,
  umbraOk,
  modIssues,
  polBad,
  legalize,
  autoBuild,
  AUTO_EL,
  autoElOk,
  arcaneSlots,
  arcOk,
  arcTip,
  modText,
  setMult,
  setCounts,
  condAimOnly,
  capacity,
  formaSlots,
  formaCount,
  formaMin,
  bestFormat,
  drainOf,
  polOf,
  computeStats,
  builds,
  slotState,
  editSlots,
  buildLabel,
  rivFam,
  rivId,
  rivLib,
  editLib,
  rivStat,
  rivType,
  rivenMod,
  syncRiven,
  abIcon,
  openPop,
  closePop,
  pop,
  tab,
  current,
  refreshAll: () => {
    target = null;
    render();
  },
  show: (it, j) => {
    closePop();
    if (ui.cat !== it.cat) {
      ui.cat = it.cat;
      itemQ = '';
      modQ = '';
    }
    ui.sel[it.cat] = it.u;
    target = null;
    augPick = null;
    switchBuild(it, j);
    saveUi();
    S.save();
    render();
  },
};

})();
