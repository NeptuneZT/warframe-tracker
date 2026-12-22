// Onglet « Preset » : un équipement complet (Warframe + armes exaltées, principale, secondaire, mêlée), chaque
// partie étant facultative et prise dans les builds du configurateur, à partager par un code texte (export / import).
// - S.state.presets = { id: { id, name, note, at, parts: { warframe, exalted: [], primary, secondary, melee }, riv } } ;
//   une partie = { u: équipement, l: nom du build, b: copie du build } (le preset ne change pas quand on modifie le build).
// - riv = { clé: { f: famille, rv: Riven } } : les Riven voyagent avec le preset (mods virtuels « priv:… » dans MOD).
// - Code = « WFP1- » + suite de bits (voir « Code de partage »). Tout code reçu est reconstruit champ par champ (cleanPreset), jamais utilisé tel quel.
(function () {
  const A = WF.builderApi;
  const esc = WF.activities.esc;
  const { S, MOD, ARC, ITEM } = A;
  const { CATEGORIES, rulesOf } = WF.categories;
  const PARTS = Object.entries(CATEGORIES)
    .filter(([, c]) => c.inPreset)
    .map(([k, c]) => [k, c.label]);
  const PREFIX = 'WFP1-';
  const MAXCODE = 20000;
  const all = () => (S.state.presets ||= {});
  const list = () => Object.values(all()).sort((a, b) => (b.at || 0) - (a.at || 0));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let cur = null;

  // Onglet à côté de « Configurations » (index.html de l'appli et de la page web)
  const panel = document.querySelector('#tab-presets');
  const root = document.createElement('div');
  root.className = 'pr';
  panel.appendChild(root);
  root.addEventListener(
    'error',
    (e) => {
      if (e.target.tagName === 'IMG') e.target.classList.add('broken');
    },
    true,
  );

  // ---------- Riven embarqués ----------
  const rivBody = (rv) => ({
    n: rv.n || '',
    p: rv.p || '',
    c: rv.c || 0,
    r: rv.r ?? 8,
    st: (rv.st || []).map((x) => ({ k: x.k, v: x.v })),
  });
  function rivKey(f, rv) {
    let h = 5381;
    for (const c of f + JSON.stringify(rivBody(rv))) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
    return 'priv:' + h.toString(36);
  }
  // Recrée les mods virtuels des Riven d'un preset
  function regRiv(p) {
    for (const part of partsOf(p)) {
      const it = ITEM.get(part.u);
      for (const e of Object.values(part.b.mods)) {
        const x = p.riv?.[e.id];
        if (x && it) MOD.set(e.id, { ...A.rivenMod(it, x.rv), u: e.id });
      }
    }
  }
  const partsOf = (p) =>
    [p.parts.warframe, ...(p.parts.exalted || []), p.parts.primary, p.parts.secondary, p.parts.melee, ...(p.other || [])].filter(Boolean); // other : partage d'un seul build (Archwing, Arch-gun, Arch-mêlée), jamais enregistré
  const buildAt = (it, j) => {
    const st = A.slotState(it);
    return j === st.cur ? A.builds()[it.u] : st.saved[j];
  };
  const hasContent = (b) =>
    !!b &&
    (Object.keys(b.mods || {}).length || (b.arc || []).some(Boolean) || (b.sh || []).some(Boolean) || Object.keys(b.pol || {}).length);

  // Copie d'un build du configurateur dans un preset (Riven compris)
  function snap(p, it, j) {
    const b = clone(buildAt(it, j));
    A.syncRiven(it);
    for (const [k, e] of Object.entries(b.mods)) {
      const rid = MOD.get(e.id)?.riv && MOD.get(e.id).rid;
      if (rid == null || rid === false) {
        if (!MOD.has(e.id)) delete b.mods[k];
        continue;
      }
      const rv = A.rivLib(it).find((x) => x.id === rid),
        f = A.rivFam(it);
      const key = rivKey(f, rv);
      (p.riv ||= {})[key] = { f, rv: rivBody(rv) };
      e.id = key;
    }
    return { u: it.u, l: A.slotState(it).names[j] || '', b };
  }
  // Riven qui ne servent plus à aucune partie
  function tidy(p) {
    const used = new Set(partsOf(p).flatMap((x) => Object.values(x.b.mods).map((e) => e.id)));
    for (const k of Object.keys(p.riv || {})) if (!used.has(k)) delete p.riv[k];
  }
  function save(p) {
    if (p) {
      tidy(p);
      p.at = Date.now();
    }
    S.save();
    render();
  }

  // ---------- Code de partage ----------
  // Suite de bits très serrée, écrite 6 par 6 avec des caractères que Discord ne transforme pas (ni _ ni *). Mods, équipements… =
  // numéros du registre (preset-ids.js) ; inconnu du registre = 0 puis nom en toutes lettres. Chaque partie indique son nombre
  // d'emplacements : un équipement inconnu (code d'une version plus récente) est sauté sans perdre la suite. Contrôle à la fin.
  // Nouveau type d'équipement (archwing, compagnon…) : rien à changer ici. Autre champ : augmenter VER et garder la lecture d'avant.
  const VER = 1;
  const SYM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-';
  // Taille des numéros courts. 0 = nom en entier ; le plus grand = numéro long (14 bits) à la suite ; mods : avant-dernier = Riven
  const BITS = { it: 10, arc: 8, hel: 7, rs: 6 },
    MODB = 9;
  const bitsOf = (k) => BITS[k] || MODB;
  const modFam = (it) => rulesOf(it).modFamily;
  const IDS = Object.fromEntries(Object.entries(WF.PRESET_IDS).map(([k, l]) => [k, new Map(l.map((u, i) => [u, i + 1]))]));
  // Listes à ne jamais réordonner (ajouter à la fin) : leur position est dans les codes
  const C_POL = ['', 'madurai', 'vazarin', 'naramon', 'zenurik', 'unairu', 'penjaga', 'umbra', 'universal'];
  const C_PG = ['impact', 'heat', 'cold', 'electricity', 'toxin', 'magnetic', 'radiation'];
  const C_SH = ['crimson', 'amber', 'azure', 'violet', 'emerald', 'topaz'];
  const C_BO = {
    crimson: ['mcd', 'psc', 'scc', 'str', 'dur'],
    amber: ['ien', 'hor', 'eor', 'cast', 'park'],
    azure: ['hp', 'sh', 'en', 'ar', 'reg'],
    emerald: ['tox', 'toxhp', 'corab', 'corst'],
    topaz: ['blhp', 'blsh', 'heatcc', 'radab'],
    violet: ['elab', 'pelec', 'vmcd', 'pick'],
  };
  const C_T5 = " abcdefghijklmnopqrstuvwxyz-'"; // texte simple : 5 bits ; 29 = majuscule, 30 = caractère de C_TXT
  const C_TXT = " abcdefghijklmnopqrstuvwxyz0123456789éèàêçôùîâ'-,.:!?()+/%\n"; // 6 bits ; 62 = majuscule, 63 = autre caractère

  function writer() {
    const bits = [];
    const w = {
      u(v, n) {
        for (let i = n - 1; i >= 0; i--) bits.push(Math.floor(v / 2 ** i) % 2);
      },
      b(v) {
        bits.push(v ? 1 : 0);
        return v;
      },
      v(x) {
        do {
          const r = Math.floor(x / 16);
          w.b(r > 0);
          w.u(x % 16, 4);
          x = r;
        } while (x > 0);
      }, // entier de taille libre
      // Texte : longueur, puis écriture la plus courte des deux (5 ou 6 bits par caractère)
      t(s) {
        const c = [...String(s || '')];
        w.v(c.length);
        if (!c.length) return;
        const up = (x, T) => {
          const l = x.toLowerCase(),
            j = T.indexOf(l);
          return j >= 0 && l.toUpperCase() === x ? j : -1;
        };
        const six = (x) => {
          const i = C_TXT.indexOf(x),
            j = up(x, C_TXT);
          return i >= 0
            ? [[i, 6]]
            : j >= 0
              ? [
                  [62, 6],
                  [j, 6],
                ]
              : [
                  [63, 6],
                  [x.codePointAt(0), 21],
                ];
        };
        const five = (x) => {
          const i = C_T5.indexOf(x),
            j = up(x, C_T5);
          return i >= 0
            ? [[i, 5]]
            : j >= 0
              ? [
                  [29, 5],
                  [j, 5],
                ]
              : [[30, 5], ...six(x)];
        };
        const a = c.flatMap(five),
          b = c.flatMap(six),
          len = (l) => l.reduce((n, y) => n + y[1], 0);
        for (const [v, n] of w.b(len(a) <= len(b)) ? a : b) w.u(v, n);
      },
      id(k, u) {
        const n = IDS[k]?.get(u) || 0,
          z = bitsOf(k),
          top = 2 ** z - 1;
        if (n < top - 1) w.u(n, z);
        else {
          w.u(top, z);
          w.u(n, 14);
        }
        if (!n) w.t(u);
      },
      end() {
        w.u(check(bits), 12);
        while (bits.length % 6) bits.push(0);
        let s = '';
        for (let i = 0; i < bits.length; i += 6) s += SYM[bits.slice(i, i + 6).reduce((p, x) => p * 2 + x, 0)];
        return s;
      },
    };
    return w;
  }
  const check = (bits) => {
    let h = 0x5a5;
    for (const x of bits) {
      h = h * 2 + x;
      if (h > 4095) h = (h ^ 0x180f) & 4095;
    }
    return h;
  }; // CRC sur 12 bits
  function reader(s) {
    const bits = [];
    for (const c of s) {
      const v = SYM.indexOf(c);
      for (let i = 5; i >= 0; i--) bits.push((v >> i) & 1);
    }
    let p = 0;
    const r = {
      u(n) {
        if (p + n > bits.length) throw new Error('incomplet');
        let v = 0;
        while (n--) v = v * 2 + bits[p++];
        return v;
      },
      b: () => r.u(1) === 1,
      v() {
        let x = 0,
          m = 1,
          go;
        do {
          go = r.b();
          x += r.u(4) * m;
          m *= 16;
        } while (go && m < 1e9);
        return x;
      },
      t() {
        const n = r.v();
        if (n > 1000) throw new Error('texte');
        if (!n) return '';
        const f = r.b();
        let s2 = '';
        const six = () => {
          const c = r.u(6);
          if (c === 63) {
            const q = r.u(21);
            return q <= 0x10ffff ? String.fromCodePoint(q) : '';
          }
          return c === 62 ? (C_TXT[r.u(6)] || '').toUpperCase() : C_TXT[c] || '';
        };
        for (let i = 0; i < n; i++) {
          const c = f ? r.u(5) : 30;
          s2 += c === 30 ? six() : c === 29 ? (C_T5[r.u(5)] || '').toUpperCase() : C_T5[c] || '';
        }
        return s2;
      },
      id(k) {
        const z = bitsOf(k),
          top = 2 ** z - 1;
        let n = r.u(z);
        if (n === top - 1 && !BITS[k]) return null; // mod Riven
        if (n === top) n = r.u(14);
        return n ? WF.PRESET_IDS[k]?.[n - 1] || '?' : r.t();
      },
      end() {
        const h = check(bits.slice(0, p));
        if (r.u(12) !== h) throw new Error('contrôle');
      }, // texte collé après le code : ignoré
    };
    return r;
  }

  // Nom du Riven : celui de l'arme n'est pas répété (« Kohm Cari-acritox » → « Cari-acritox »)
  function wRiven(w, it, rv) {
    const own = [it.f + ' ', A.rivFam(it) + ' '].findIndex((x) => rv.n.startsWith(x));
    w.u(own + 1, 2);
    w.t(own < 0 ? rv.n : rv.n.slice((own ? A.rivFam(it) : it.f).length + 1));
    w.u(Math.min(3, Math.max(0, C_POL.indexOf(rv.p))), 2);
    w.u(Math.min(31, Math.max(0, rv.c || 0)), 5);
    if (!w.b((rv.r ?? 8) === 8)) w.u(rv.r, 3);
    w.u(rv.st.length, 3);
    for (const { k, v } of rv.st) {
      const c = Math.round(Math.abs(v) * 100),
        dec = c % 10 !== 0; // 1 décimale, 2 seulement si besoin
      w.id('rs', k);
      w.b(v < 0);
      w.b(dec);
      w.v(dec ? c : c / 10);
    }
  }
  function rRiven(r, it) {
    const own = r.u(2),
      n0 = r.t();
    const rv = {
      n: (own && it ? (own === 1 ? it.f : A.rivFam(it)) + ' ' : '') + n0,
      p: C_POL[r.u(2)] || '',
      c: r.u(5),
      r: r.b() ? 8 : r.u(3),
      st: [],
    };
    for (let n = r.u(3); n > 0; n--) {
      const k = r.id('rs'),
        neg = r.b(),
        dec = r.b(),
        v = r.v();
      rv.st.push({ k, v: (neg ? -1 : 1) * (dec ? v / 100 : v / 10) });
    }
    return rv;
  }
  function wPart(w, p, part) {
    const it = ITEM.get(part.u),
      b = part.b,
      slots = A.slotsOf(it);
    w.id('it', it.u);
    w.t(part.l);
    w.b(b.potato !== false);
    w.u(slots.length, 4);
    const at = slots.map((s) => {
      const e = b.mods[s.k],
        m = e && MOD.get(e.id),
        q = s.k in b.pol && C_POL.includes(b.pol[s.k]) ? b.pol[s.k] : null;
      return { e: m ? e : null, m, q, pk: q == null ? 0 : m && m.p && q === m.p ? 1 : 2 };
    });
    // Cas général annoncé une fois pour toutes : rangs au maximum, aucun ⚡, aucune polarité changée
    const low = w.b(at.some((x) => x.e && x.e.r !== x.m.m)),
      on = w.b(at.some((x) => x.e?.on)),
      pol = w.b(at.some((x) => x.pk));
    for (const x of at) {
      if (w.b(x.e)) {
        const rv = p.riv?.[x.e.id];
        if (rv) {
          w.u(2 ** MODB - 2, MODB);
          wRiven(w, it, rv.rv);
        } else w.id(modFam(it), x.e.id);
        if (low && w.b(x.e.r !== x.m.m)) w.u(x.e.r, 4);
        if (on) w.b(x.e.on);
      }
      // Polarité : 1 = celle du mod posé ; 01 = inchangée ; 00 = autre, écrite
      if (pol && !w.b(x.pk === 1) && !w.b(x.pk === 0)) w.u(C_POL.indexOf(x.q), 4);
    }
    const nA = A.arcaneSlots(it);
    w.u(nA, 2);
    for (let i = 0; i < nA; i++)
      if (w.b(ARC.has(b.arc?.[i]))) {
        w.id('arc', b.arc[i]);
        w.b(b.arcOn?.[i]);
      }
    const sh = [0, 1, 2, 3, 4].map((i) => A.shardAt({ sh: b.sh || [] }, i)).map((x) => (x && C_SH.includes(A.colorOf(x.c)) ? x : null));
    if (w.b(sh.some(Boolean)))
      for (const x of sh)
        if (w.b(x)) {
          const c = A.colorOf(x.c),
            j = C_BO[c].indexOf(x.b);
          w.u(C_SH.indexOf(c), 3);
          w.b(x.c !== c);
          w.u(j < 0 ? 7 : j, 3);
        }
    if (w.b(b.hel)) {
      w.u(b.hel.k, 2);
      w.id('hel', b.hel.u);
    }
    if (w.b(b.pg && C_PG.includes(b.pg.k))) {
      w.u(C_PG.indexOf(b.pg.k), 4);
      w.u(Math.round(b.pg.v * 10), 10);
    }
    if (w.b(b.coN)) w.u(b.coN, 5);
    const T = [2, 3, 4, 5];
    if (w.b(T.some((t) => b.inc?.[t] != null)))
      for (const t of T) {
        w.u(b.inc?.[t] ?? 7, 3);
        w.b(b.incOn?.[t]);
      }
  }
  function rPart(r, riv) {
    const u = r.id('it'),
      it = ITEM.get(u),
      l = r.t(),
      b = { mods: {}, pol: {}, arc: [], arcOn: [], sh: [], potato: r.b() };
    const slots = it ? A.slotsOf(it) : [];
    const nS = r.u(4),
      low = r.b(),
      on = r.b(),
      pol = r.b();
    for (let i = 0; i < nS; i++) {
      const k = slots[i]?.k || 'x' + i;
      let mp = null;
      if (r.b()) {
        let id = r.id(modFam(it));
        if (id === null) {
          id = 'priv:' + Object.keys(riv).length;
          const rv = rRiven(r, it);
          riv[id] = { rv };
          mp = rv.p;
        } else mp = MOD.get(id)?.p;
        const rank = low && r.b() ? r.u(4) : 99;
        b.mods[k] = { id, r: rank, on: on && r.b() };
      }
      if (!pol) continue;
      if (r.b()) {
        if (mp) b.pol[k] = mp;
      } else if (!r.b()) b.pol[k] = C_POL[r.u(4)] ?? '';
    }
    for (let i = 0, n = r.u(2); i < n; i++)
      if (r.b()) {
        b.arc[i] = r.id('arc');
        b.arcOn[i] = r.b();
      }
    if (r.b())
      for (let i = 0; i < 5; i++)
        if (r.b()) {
          const c = C_SH[r.u(3)],
            tau = r.b(),
            j = r.u(3);
          b.sh[i] = c ? { c: (tau ? 't' : '') + c, b: C_BO[c][j] || null } : null;
        }
    if (r.b()) b.hel = { k: r.u(2), u: r.id('hel') };
    if (r.b()) b.pg = { k: C_PG[r.u(4)], v: r.u(10) / 10 };
    if (r.b()) b.coN = r.u(5);
    if (r.b()) {
      b.inc = {};
      b.incOn = {};
      for (const t of [2, 3, 4, 5]) {
        const v = r.u(3),
          on = r.b();
        if (v < 7) {
          b.inc[t] = v;
          if (on) b.incOn[t] = true;
        }
      }
    }
    return { u, l, b };
  }
  async function encode(p) {
    regRiv(p);
    const w = writer(),
      parts = partsOf(p).filter((x) => ITEM.has(x.u));
    w.u(VER, 4);
    w.t(p.name);
    w.t(p.note);
    w.u(parts.length, 4);
    for (const x of parts) wPart(w, p, x);
    return PREFIX + w.end();
  }
  // any : tout type d'équipement accepté (champ « code » du configurateur) ; sinon seulement ceux d'un preset
  async function decode(code, any = false) {
    const m = /WFP1-([A-Za-z0-9+-]+)/.exec(String(code).replace(/\s+/g, ''));
    if (!m) throw new Error('code');
    const r = reader(m[1].slice(0, MAXCODE));
    if (r.u(4) !== VER) throw new Error('version');
    const o = { name: r.t(), note: r.t(), parts: { exalted: [] }, riv: {} };
    let lost = 0;
    for (let n = r.u(4); n > 0; n--) {
      const x = rPart(r, o.riv),
        cat = ITEM.get(x.u)?.cat;
      if (cat === 'exalted') o.parts.exalted.push(x);
      else if (PARTS.some((y) => y[0] === cat) && !o.parts[cat]) o.parts[cat] = x;
      else if (any && cat) (o.other ||= []).push(x);
      else lost++;
    }
    r.end();
    if (any && !o.parts.warframe) {
      o.other = [...o.parts.exalted, ...(o.other || [])];
      o.parts.exalted = [];
    } // arme exaltée partagée seule
    const c = cleanPreset(o);
    c.skipped += lost;
    return c;
  }

  // ---------- Contrôle d'un preset reçu ----------
  const txt = (s, n) => (typeof s === 'string' ? s.slice(0, n) : '');
  const int = (v, a, b, d) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d);
  function cleanPreset(o) {
    let skipped = 0,
      illegal = 0;
    const p = { id: uid(), name: txt(o?.name, 60), note: txt(o?.note, 600), at: Date.now(), parts: { exalted: [] }, riv: {} };
    const src = o?.parts || {};
    const cleanPart = (x, cat) => {
      const it = x && typeof x.u === 'string' && ITEM.get(x.u);
      if (!x) return null;
      if (!it || it.cat !== cat || typeof x.b !== 'object' || !x.b) {
        skipped++;
        return null;
      }
      const b = { mods: {}, pol: {}, arc: [], sh: [], potato: x.b.potato !== false };
      const slots = A.slotsOf(it),
        keys = new Map(slots.map((s) => [s.k, s]));
      for (const [k, e] of Object.entries(x.b.mods || {})) {
        if (!keys.has(k) || !e) {
          skipped++;
          continue;
        }
        let m = null,
          id = null;
        const r0 = typeof e.id === 'string' && e.id.startsWith('priv:') && Object.hasOwn(o.riv || {}, e.id) ? o.riv[e.id] : null;
        if (r0) {
          // Riven : stats connues pour ce type d'arme, valeurs numériques, famille de l'arme
          const rv = r0.rv || {};
          const body = {
            n: txt(rv.n, 60),
            p: ['madurai', 'vazarin', 'naramon'].includes(rv.p) ? rv.p : '',
            c: int(rv.c, 0, 30, 18),
            r: int(rv.r, 0, 8, 8),
            st: (Array.isArray(rv.st) ? rv.st : [])
              .slice(0, 4)
              .filter((s) => s && A.rivStat(it, s.k) && Number.isFinite(s.v))
              .map((s) => ({ k: s.k, v: s.v })),
          };
          if (A.rivType(it) && body.st.length && keys.get(k).kind === 'normal') {
            const f = A.rivFam(it);
            id = rivKey(f, body);
            p.riv[id] = { f, rv: body };
            m = { m: 8 };
          }
        } else if (typeof e.id === 'string' && MOD.has(e.id) && !/^p?riv(en)?:/.test(e.id)) {
          m = MOD.get(e.id);
          id = e.id;
        }
        if (!m) {
          skipped++;
          continue;
        }
        b.mods[k] = { id, r: int(e.r, 0, m.m, m.m), ...(e.on === true ? { on: true } : {}) };
      }
      for (const [k, v] of Object.entries(x.b.pol || {})) if (keys.has(k) && (v === '' || Object.hasOwn(A.POL, v))) b.pol[k] = v;
      for (let i = 0; i < A.arcaneSlots(it); i++) {
        const id = x.b.arc?.[i];
        b.arc[i] = typeof id === 'string' && ARC.has(id) && A.arcOk(it, ARC.get(id), i) ? id : null;
        if (id && !b.arc[i]) skipped++;
      }
      if (Array.isArray(x.b.arcOn)) b.arcOn = b.arc.map((_, i) => x.b.arcOn[i] === true);
      if (rulesOf(it).shards && Array.isArray(x.b.sh)) {
        for (let i = 0; i < 5; i++) {
          const s = x.b.sh[i],
            c = typeof s === 'string' ? s : s?.c;
          b.sh[i] = typeof c === 'string' && A.SHARD.has(c) ? { c, b: A.shardBonus(c, s?.b) ? s.b : null } : null;
        }
      }
      const hel = x.b.hel;
      if (rulesOf(it).helminth && hel && (A.AB.helminth || []).some((h) => h.u === hel.u)) b.hel = { k: int(hel.k, 0, 3, 0), u: hel.u };
      if (x.b.pg && A.PG_EL.includes(x.b.pg.k) && Number.isFinite(x.b.pg.v))
        b.pg = { k: x.b.pg.k, v: Math.min(60, Math.max(25, x.b.pg.v)) };
      if (Number.isFinite(x.b.coN)) b.coN = int(x.b.coN, 0, 16, 0);
      for (const f of ['inc', 'incOn']) {
        if (!x.b[f] || typeof x.b[f] !== 'object') continue;
        b[f] = {};
        for (const t of [2, 3, 4, 5]) {
          const v = x.b[f][t];
          if (f === 'inc' ? Number.isInteger(v) && v >= 0 && v < 5 : v === true) b[f][t] = v;
        }
      }
      illegal += A.legalize(it, b); // règles du jeu, comme une pose à la main (Canonnade, mods incompatibles, Forma Umbra…)
      return { u: it.u, l: txt(x.l, 24), b };
    };
    for (const [k] of PARTS) {
      const x = cleanPart(src[k], k);
      if (x) p.parts[k] = x;
    }
    const ex = p.parts.warframe ? ITEM.get(p.parts.warframe.u).ex || [] : [];
    for (const x of (Array.isArray(src.exalted) ? src.exalted : []).slice(0, 6)) {
      if (!ex.includes(x?.u) || p.parts.exalted.some((y) => y.u === x.u)) {
        skipped++;
        continue;
      }
      const y = cleanPart(x, 'exalted');
      if (y) p.parts.exalted.push(y);
    }
    for (const x of o?.other || []) {
      const y = cleanPart(x, ITEM.get(x.u)?.cat);
      if (y) (p.other ||= []).push(y);
    }
    if (!partsOf(p).length) throw new Error('vide');
    // Code d'un seul build (sans nom de preset) : nom du build, sinon de l'équipement
    if (!p.name) {
      const l = partsOf(p);
      p.name = l.length === 1 ? l[0].l || ITEM.get(l[0].u).f : 'Preset importé';
    }
    return { p, skipped, illegal };
  }

  // ---------- Copie vers le configurateur ----------
  function buildFor(p, part) {
    const it = ITEM.get(part.u),
      b = clone(part.b);
    for (const e of Object.values(b.mods)) {
      const x = p.riv?.[e.id];
      if (!x) continue;
      const lib = A.editLib(it),
        key = JSON.stringify(rivBody(x.rv));
      let rv = lib.find((y) => JSON.stringify(rivBody(y)) === key);
      if (!rv) {
        rv = { ...clone(x.rv), id: uid() };
        lib.push(rv);
      }
      e.id = A.rivId(it, rv.id);
    }
    return b;
  }
  function install(p, part, j) {
    const it = ITEM.get(part.u),
      st = A.editSlots(it),
      b = buildFor(p, part);
    if (j === st.cur) A.builds()[it.u] = b;
    else st.saved[j] = b;
    st.names[j] = (part.l || p.name).slice(0, 24);
  }
  // Libre = rien du tout : ni nom, ni bonus élémentaire Kuva / Tenet / Coda saisi
  const freeSlot = (it) =>
    Array.from({ length: A.nbOf(it) }, (_, j) => j).find((j) => {
      const b = buildAt(it, j);
      return !hasContent(b) && !b?.pg && !b?.hel && !A.slotState(it).names[j];
    });
  async function installAll(p) {
    const full = [],
      ok = [];
    for (const part of partsOf(p)) {
      const it = ITEM.get(part.u),
        j = freeSlot(it) ?? A.addBuild(it); // tous pris : emplacement ajouté
      if (j == null) full.push(it.f);
      else {
        install(p, part, j);
        ok.push(`${it.f} → build ${j + 1}`);
      }
    }
    S.save();
    A.refreshAll();
    render();
    WF.dialog.alert(
      (ok.length ? `Copié, sans toucher à tes builds existants :\n${ok.join('\n')}` : "Rien n'a été copié.") +
        (full.length
          ? `\n\nDéjà ${A.MAX_BUILDS} builds enregistrés (maximum), non copié : ${full.join(', ')}. Utilise « Copier » sur la carte pour choisir lequel remplacer.`
          : ''),
      { title: 'Copier dans le configurateur' },
    );
  }

  // ---------- Fenêtre avec zone de texte (code à copier ou à coller) ----------
  function textBox({ title, msg, value = '', readonly, ok }) {
    return new Promise((resolve) => {
      const back = document.createElement('div');
      back.className = 'dlg-back';
      back.innerHTML = `<div class="dlg pr-dlg" role="dialog" aria-modal="true"><div class="dlg-title">${esc(title)}</div><p class="dlg-msg">${esc(msg)}</p>
        <textarea class="pr-code" ${readonly ? 'readonly' : 'placeholder="WFP1-…"'} spellcheck="false"></textarea>
        <div class="dlg-btns"><button class="btn ghost" data-x="0">Fermer</button><button class="btn" data-x="1">${esc(ok)}</button></div></div>`;
      const ta = back.querySelector('textarea');
      ta.value = value;
      const close = (v) => {
        document.removeEventListener('keydown', key, true);
        back.remove();
        resolve(v);
      };
      const key = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close(null);
        }
      };
      document.addEventListener('keydown', key, true);
      back.addEventListener('mousedown', (e) => {
        if (e.target === back) close(null);
      });
      back.addEventListener('click', async (e) => {
        const x = e.target.closest('[data-x]');
        if (!x) return;
        if (x.dataset.x === '0') return close(null);
        if (!readonly) return close(ta.value);
        ta.focus();
        ta.select();
        try {
          await navigator.clipboard.writeText(value);
          x.textContent = 'Copié ✓';
        } catch (err) {
          x.textContent = document.execCommand('copy') ? 'Copié ✓' : 'Ctrl+C pour copier';
        }
      });
      document.body.appendChild(back);
      ta.focus();
      if (readonly) ta.select();
    });
  }
  async function exportPreset(p) {
    const code = await encode(p);
    textBox({
      title: `Partager « ${p.name} »`,
      readonly: true,
      value: code,
      ok: 'Copier le code',
      msg: `Envoie ce code à un ami : il le colle dans Preset → Importer, dans l'appli ou sur la page web.\nIl contient les builds du preset${Object.keys(p.riv || {}).length ? ' et leurs mods Riven' : ''} (${code.length.toLocaleString('fr-FR')} caractères).`,
    });
  }
  async function importPreset() {
    const code = await textBox({
      title: 'Importer un preset',
      msg: "Colle le code reçu. Il s'ajoute à tes presets, tes builds ne sont pas modifiés.",
      ok: 'Importer',
    });
    if (!code || !code.trim()) return;
    let r;
    try {
      r = await decode(code);
    } catch (e) {
      const one = await decode(code, true).catch(() => null); // code d'un seul build qu'un preset ne peut pas contenir
      if (one)
        return WF.dialog.alert(
          `Ce code contient un seul build (${ITEM.get(partsOf(one.p)[0].u).f}) : colle-le dans Configurations, champ « Code d'un build ».`,
          { title: 'Importer un preset' },
        );
      return WF.dialog.alert("Ce code n'est pas un preset lisible. Vérifie qu'il a été copié en entier (il commence par WFP1-).", {
        title: 'Importer un preset',
        error: true,
      });
    }
    all()[r.p.id] = r.p;
    cur = r.p.id;
    save();
    const msg = lossMsg(r);
    if (msg.length) WF.dialog.alert('Preset importé, mais :\n' + msg.join('\n'), { title: 'Importer un preset' });
  }
  function lossMsg(r) {
    const s = (n) => (n > 1 ? 's' : '');
    return [
      r.skipped &&
        `${r.skipped} élément${s(r.skipped)} inconnu${s(r.skipped)} de cette version ${r.skipped > 1 ? 'ont été ignorés' : 'a été ignoré'} (version différente ?).`,
      r.illegal &&
        `${r.illegal} mod${s(r.illegal)} ou polarité${s(r.illegal)} impossible${s(r.illegal)} en jeu (emplacement, mods incompatibles, Forma Umbra), non repris.`,
    ].filter(Boolean);
  }

  // ---------- Partage d'un seul build, depuis le configurateur ----------
  // Même code qu'un preset, avec une seule partie et sans nom : lisible aussi par Preset → Importer (sauf Archwing et ses armes).
  async function shareBuild(it, btn) {
    const p = { name: '', note: '', parts: { exalted: [] }, riv: {} };
    p.other = [snap(p, it, A.slotState(it).cur)];
    const code = await encode(p);
    try {
      await navigator.clipboard.writeText(code);
      const l = btn.querySelector('span');
      l.textContent = 'Code copié ✓';
      btn.classList.add('done');
      setTimeout(() => {
        l.textContent = 'Partager';
        btn.classList.remove('done');
      }, 2000);
    } catch (e) {
      // presse-papiers refusé (page web intégrée) : code à copier à la main
      textBox({
        title: `Partager « ${it.f} »`,
        readonly: true,
        value: code,
        ok: 'Copier le code',
        msg: "Envoie ce code : il se colle dans le champ « Code d'un build » du configurateur, dans l'appli ou sur la page web.",
      });
    }
  }
  // Ajout dans un emplacement vide (sinon un de plus), jamais d'écrasement ; puis affichage. Code d'un preset : tous ses builds.
  async function addFromCode(code) {
    const title = 'Ajouter un build';
    let r;
    try {
      r = await decode(code, true);
    } catch (e) {
      WF.dialog.alert("Ce code n'est pas lisible. Vérifie qu'il a été copié en entier (il commence par WFP1-).", { title, error: true });
      return false;
    }
    const parts = partsOf(r.p),
      full = [],
      ok = [];
    let first = null;
    for (const part of parts) {
      const it = ITEM.get(part.u),
        j = freeSlot(it) ?? A.addBuild(it);
      if (j == null) {
        full.push(it.f);
        continue;
      }
      install(r.p, part, j);
      if (!part.l && parts.length === 1) A.editSlots(it).names[j] = '';
      ok.push(`${it.f} → ${A.buildLabel(A.slotState(it), j)}`);
      first ||= [it, j];
    }
    S.save();
    if (first) A.show(...first);
    const msg = [
      ...(parts.length > 1 && ok.length ? ['Builds ajoutés :', ...ok] : []),
      ...lossMsg(r),
      ...(full.length ? [`Déjà ${A.MAX_BUILDS} builds enregistrés (maximum), non ajouté : ${full.join(', ')}.`] : []),
    ];
    if (msg.length) WF.dialog.alert(msg.join('\n'), { title });
    return !!first;
  }
  // Champ à droite de la barre des catégories (redessinée par renderCats, qui le remet en place)
  const box = document.createElement('form');
  box.className = 'bd-code';
  box.innerHTML =
    '<input class="rep-input" placeholder="Code d\'un build (WFP1-…)" spellcheck="false" autocomplete="off" aria-label="Code d\'un build" title="Colle un code reçu : le build s\'ajoute dans un emplacement libre, rien n\'est remplacé"><button class="bd-bslot">Ajouter</button>';
  box.addEventListener('submit', async (e) => {
    e.preventDefault();
    const i = box.querySelector('input');
    if (!i.value.trim()) return i.focus();
    if (await addFromCode(i.value)) i.value = '';
  });
  A.codeBox = box;
  document.querySelector('#bd-cats').append(box);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bshare]');
    if (b && A.current()) shareBuild(A.current(), b);
  });

  // Presets d'un fichier (import.js) : ajoutés ; identique = ignoré, même identifiant mais contenu différent = nouveau preset
  function importAll(src) {
    const out = { added: 0, same: 0, bad: 0, illegal: 0 };
    const clean = (p, count) => {
      try {
        const c = cleanPreset(p);
        if (count) out.illegal += c.illegal;
        return c.p;
      } catch (e) {
        return { name: txt(p?.name, 60) || 'Preset importé', note: txt(p?.note, 600), parts: { exalted: [] }, riv: {} };
      }
    };
    const key = (p) => JSON.stringify([p.name, p.note, p.parts, p.riv]);
    const have = new Set(list().map((p) => key(clean(p))));
    for (const [id, p0] of Object.entries(src)) {
      if (!p0 || typeof p0 !== 'object' || Array.isArray(p0)) {
        out.bad++;
        continue;
      }
      const p = clean(p0, true);
      if (have.has(key(p))) {
        out.same++;
        continue;
      }
      p.id = /^[\w-]{1,40}$/.test(id) && !Object.hasOwn(all(), id) ? id : uid();
      p.at = Number.isFinite(p0.at) ? p0.at : Date.now();
      all()[p.id] = p;
      have.add(key(p));
      out.added++;
    }
    return out;
  }

  // ---------- Affichage ----------
  const n0 = (v) => Math.round(v).toLocaleString('fr-FR');
  function statRows(it, b) {
    const secs = A.computeStats(it, b) || [];
    const pick = (sec, names) =>
      (sec?.rows || [])
        .filter((r) => names.includes(r[0]))
        .map((r) => [r[0], r[3] === '%' ? `${A.fnum(r[2])} %` : r[3] === 'x' ? `${A.fnum(r[2])}x` : r[3] === 0 ? n0(r[2]) : A.fnum(r[2])]);
    if (rulesOf(it).kind === 'frame')
      return pick(secs[0], ['Santé', 'Boucliers', 'Armure', 'Énergie', 'Durée', 'Efficacité', 'Portée', 'Puissance']);
    const main = secs.find((s) => s.title === 'Dégâts');
    return [
      ...pick(secs[0], ['Dégâts par seconde', 'DPS avec rechargement']),
      ...(secs.dps?.inc ? [['DPS Forme Incarnon', n0(secs.dps.inc)]] : []),
      ...pick(main, ['Chances de critique', 'Dégâts critiques', 'Statut']),
    ];
  }
  function modMini(it, b, s, cnt) {
    const e = b.mods[s.k],
      m = e && MOD.get(e.id),
      p = A.polOf(b, s);
    const pol = p ? `<span class="pr-pol">${A.polSvg(p)}</span>` : '';
    if (!m) return `<div class="pr-mod empty">${pol}<span>${esc(s.label || 'Vide')}</span></div>`;
    const cond = A.COND[m.n] && !A.condAimOnly(m);
    const tip = `<div class="tip-ab-name">${esc(m.f)}</div><div class="tip-ab-cost">Rang ${e.r}/${m.m}${m.n !== m.f && !m.riv ? ` · ${esc(m.n)}` : ''}</div><p class="tip-ab-desc tip-arc-txt">${A.modText(m, e.r, A.setMult(m, cnt[m.set] || 0))}</p>${cond ? `<p class="tip-ab-desc muted">Effet conditionnel ${e.on ? 'compté' : 'non compté'} dans les stats.</p>` : ''}`;
    return `<div class="pr-mod rar-${m.r} ${s.label ? 'sp' : ''}" data-tip-html="${esc(tip)}">${m.riv ? '' : A.img(A.P.mod(m.img), 'pr-mod-img')}${pol}<span>${esc(m.f)}</span><i>${e.r}/${m.m}</i></div>`;
  }
  function card(p, key, label, part, idx = '') {
    const at = `data-pr-part="${key}" data-pr-idx="${idx}"`;
    if (!part)
      return `<button class="pr-card empty pr-${key}" data-pr-pick ${at}><span class="pr-plus">+</span><strong>${label}</strong><small>Facultatif : choisir un de tes builds</small></button>`;
    const it = ITEM.get(part.u),
      b = part.b;
    if (!it)
      return `<div class="pr-card pr-${key}"><strong>${label}</strong><p class="muted">Équipement absent de cette version.</p><button class="task-btn danger" data-pr-drop ${at}>Retirer</button></div>`;
    const cap = A.capacity(it, b),
      forma = A.formaCount(it, b),
      cnt = A.setCounts(b),
      slots = A.slotsOf(it);
    const arcs = (b.arc || []).map((id) => ARC.get(id)).filter(Boolean);
    const shards = (b.sh || []).map((_, i) => A.shardAt(b, i)).filter((x) => x && A.SHARD.get(x.c));
    const hel = b.hel && A.AB.abilities[b.hel.u];
    const pg = A.INC.pages[A.INC.items[it.n]];
    const inc = pg && b.inc ? pg.tiers.filter((t) => t.t > 1 && t.p[b.inc[t.t]]).map((t) => t.p[b.inc[t.t]].n) : [];
    const extra = [
      arcs.length
        ? `<div class="pr-line"><span>Arcanes</span><div>${arcs.map((a) => `<span class="pr-chip" data-tip-html="${esc(A.arcTip(a))}">${A.img(A.P.arc(a.img))}${esc(a.f)}</span>`).join('')}</div></div>`
        : '',
      shards.length
        ? `<div class="pr-line"><span>Fragments</span><div>${shards
            .map((x) => {
              const sh = A.SHARD.get(x.c),
                bo = A.shardBonus(x.c, x.b);
              const t = bo ? A.shardText(bo, sh.tau ? 1.5 : 1) : 'Bonus non choisi';
              return `<span class="pr-chip" title="${esc(`${sh.name}\n${t}`)}" style="--sc:${sh.color}"><b class="pr-dot"></b>${esc(bo ? bo.l : sh.name)}</span>`;
            })
            .join('')}</div></div>`
        : '',
      hel
        ? `<div class="pr-line"><span>Helminth</span><div><span class="pr-chip">${A.img(A.abIcon(hel))}${esc(hel.n || hel.en)} (pouvoir ${b.hel.k + 1})</span></div></div>`
        : '',
      inc.length
        ? `<div class="pr-line"><span>Incarnon</span><div>${inc.map((n) => `<span class="pr-chip">${esc(n)}</span>`).join('')}</div></div>`
        : '',
    ].join('');
    return `<article class="pr-card pr-${key}">
      <header>${A.img(A.P.item(it.img), 'pr-img')}<div class="pr-name"><small>${label}</small><strong>${esc(it.f)}</strong>${part.l ? `<span class="muted small">${esc(part.l)}</span>` : ''}</div>
        <div class="pr-cap" title="Capacité restante / totale"><b class="${cap.left < 0 ? 'ko' : ''}">${cap.left}</b>/${cap.total}</div><div class="bd-forma ${forma ? '' : 'none'}" title="Forma utilisés">${A.FORMA}<strong>${forma}</strong></div></header>
      <div class="pr-body"><div class="pr-stats">${statRows(it, b)
        .map(([l, v]) => `<div><span>${l}</span><strong>${v}</strong></div>`)
        .join('')}</div>
        <div class="pr-right"><div class="pr-mods">${slots.map((s) => modMini(it, b, s, cnt)).join('')}</div>${extra}</div></div>
      <footer><button class="task-btn" data-pr-copy ${at} title="Copier ce build dans un de tes emplacements, ou dans un nouveau">Copier dans le configurateur</button>
        <button class="task-btn" data-pr-pick ${at}>Remplacer</button><button class="task-btn danger" data-pr-drop ${at}>Retirer</button></footer></article>`;
  }
  function render() {
    if (!WF.presets.open) return;
    const ps = list();
    if (!all()[cur]) cur = ps[0]?.id || null;
    const p = cur && all()[cur];
    if (p) regRiv(p);
    const side = `<aside class="pr-side"><button class="btn" data-pr-new>+ Nouveau preset</button><button class="btn ghost" data-pr-import>Importer un code</button>
      <div class="pr-list">${
        ps
          .map(
            (x) => `<button class="pr-item ${x.id === cur ? 'active' : ''}" data-pr-open="${esc(x.id)}"><strong>${esc(x.name)}</strong>
        <span>${
          partsOf(x)
            .map((y) => ITEM.get(y.u))
            .filter(Boolean)
            .map((it) => A.img(A.P.item(it.img)))
            .join('') || '<small class="muted">vide</small>'
        }</span></button>`,
          )
          .join('') || '<p class="muted small">Aucun preset pour l\'instant.</p>'
      }</div></aside>`;
    let main;
    if (!p) {
      main = `<div class="pr-empty"><h3>Partage ton équipement complet</h3><p>Un preset réunit une Warframe, ses armes exaltées, une arme principale, une secondaire et une mêlée, à partir des builds déjà faits dans le configurateur.
        Tout est facultatif.</p><p>Le bouton « Partager » donne un code à envoyer ; « Importer un code » ajoute celui d'un ami.</p></div>`;
    } else {
      const wf = p.parts.warframe && ITEM.get(p.parts.warframe.u);
      const ex = (wf?.ex || []).filter((u) => ITEM.has(u));
      const c = (k) => card(p, k, PARTS.find((x) => x[0] === k)[1], p.parts[k]);
      main = `<header class="pr-head"><div class="pr-title"><input class="pr-in" data-pr-name maxlength="60" value="${esc(p.name)}" title="Nom du preset">
          <textarea class="pr-note" data-pr-note maxlength="600" rows="1" placeholder="Note (facultatif) : mission, façon de jouer…">${esc(p.note || '')}</textarea></div>
        <div class="pr-acts"><button class="btn" data-pr-export ${partsOf(p).length ? '' : 'disabled'}>Partager</button><button class="btn ghost" data-pr-all ${partsOf(p).length ? '' : 'disabled'} title="Copier chaque build dans un emplacement libre (ajouté si tous sont pris)">Tout copier dans le configurateur</button>
          <button class="btn ghost" data-pr-del>Supprimer</button></div></header>
        <div class="pr-grid">${c('warframe')}${ex
          .map((u) =>
            card(
              p,
              'exalted',
              'Arme exaltée',
              (p.parts.exalted || []).find((x) => x.u === u),
              u,
            ),
          )
          .join('')}${PARTS.filter(([k]) => k !== 'warframe')
          .map(([k]) => c(k))
          .join('')}</div>`;
    }
    root.innerHTML = side + `<section class="pr-main">${main}</section>`;
  }

  // ---------- Choix d'un build ----------
  let pick = null;
  function openPick(anchor, key, idx) {
    pick = { key, idx, mode: 'pick' };
    const items = key === 'exalted' ? [ITEM.get(idx)] : A.B.items.filter((i) => i.cat === key);
    const rows = [];
    for (const it of items) for (let j = 0; j < A.nbOf(it); j++) if (hasContent(buildAt(it, j))) rows.push([it, j]);
    rows.sort((a, b) => a[0].f.localeCompare(b[0].f, 'fr') || a[1] - b[1]);
    A.openPop(
      anchor,
      `<div class="bd-pop-title">Choisir un de tes builds</div><div class="pr-pick">${
        rows
          .map(
            ([it, j]) =>
              `<button data-pr-take="${j}" data-u="${esc(it.u)}">${A.img(A.P.item(it.img))}<span>${esc(it.f)}</span><small>${esc(A.buildLabel(A.slotState(it), j))}</small></button>`,
          )
          .join('') || '<p class="bd-pop-msg">Aucun build enregistré ici : fais-en un d\'abord dans le configurateur, puis reviens.</p>'
      }</div>`,
      { type: 'pr' },
    );
  }
  function openCopy(anchor, key, idx) {
    const p = all()[cur],
      part = partAt(p, key, idx),
      it = ITEM.get(part.u),
      st = A.slotState(it);
    pick = { key, idx, mode: 'copy' };
    A.openPop(
      anchor,
      `<div class="bd-pop-title">Copier vers ${esc(it.f)}</div><div class="bd-pop-copy">${Array.from({ length: A.nbOf(it) }, (_, j) => {
        const f = hasContent(buildAt(it, j));
        return `<button class="bd-bslot ${f ? 'filled' : ''}" data-pr-to="${j}">${esc(A.buildLabel(st, j))}${f ? '' : ' (vide)'}</button>`;
      }).join('')}${A.nbOf(it) < A.MAX_BUILDS ? '<button class="bd-bslot" data-pr-to="new">+ Nouveau build</button>' : ''}</div>`,
      { type: 'pr' },
    );
  }
  const partAt = (p, key, idx) => (key === 'exalted' ? (p.parts.exalted || []).find((x) => x.u === idx) : p.parts[key]);
  A.pop.addEventListener('click', async (e) => {
    const tk = e.target.closest('[data-pr-take]'),
      to = e.target.closest('[data-pr-to]'),
      p = all()[cur];
    if (!pick || !p || (!tk && !to)) return;
    const { key, idx } = pick;
    A.closePop();
    if (tk) {
      const it = ITEM.get(tk.dataset.u),
        part = snap(p, it, Number(tk.dataset.prTake));
      const ex = (p.parts.exalted ||= []);
      if (key === 'exalted') {
        const i = ex.findIndex((x) => x.u === it.u);
        if (i >= 0) ex[i] = part;
        else ex.push(part);
      } else {
        const before = p.parts[key]?.u;
        p.parts[key] = part;
        // Nouvelle Warframe : ses armes exaltées déjà configurées suivent (build affiché)
        if (key === 'warframe' && before !== it.u)
          p.parts.exalted = (it.ex || [])
            .map((u) => ITEM.get(u))
            .filter((x) => x && hasContent(A.builds()[x.u]))
            .map((x) => snap(p, x, A.slotState(x).cur));
      }
      return save(p);
    }
    const part = partAt(p, key, idx),
      it = ITEM.get(part.u),
      j = to.dataset.prTo === 'new' ? A.addBuild(it) : Number(to.dataset.prTo);
    if (j == null) return;
    if (
      hasContent(buildAt(it, j)) &&
      !(await WF.dialog.confirm(`Remplacer « ${A.buildLabel(A.slotState(it), j)} » de ${it.f} par le build du preset ?`, {
        title: 'Copier dans le configurateur',
        ok: 'Remplacer',
        danger: true,
      }))
    )
      return;
    install(p, part, j);
    S.save();
    A.refreshAll();
    render();
  });

  root.addEventListener('click', async (e) => {
    const q = (s) => e.target.closest(s);
    const p = all()[cur];
    let x;
    if (q('[data-pr-new]')) {
      const n = { id: uid(), name: `Preset ${list().length + 1}`, note: '', at: Date.now(), parts: { exalted: [] }, riv: {} };
      all()[n.id] = n;
      cur = n.id;
      return save(n);
    }
    if (q('[data-pr-import]')) return importPreset();
    if ((x = q('[data-pr-open]'))) {
      cur = x.dataset.prOpen;
      return render();
    }
    if (!p) return;
    if (q('[data-pr-export]')) return exportPreset(p);
    if (q('[data-pr-all]')) return installAll(p);
    if (q('[data-pr-del]')) {
      if (
        await WF.dialog.confirm(`Supprimer le preset « ${p.name} » ?\nTes builds du configurateur ne sont pas touchés.`, {
          title: 'Supprimer le preset',
          ok: 'Supprimer',
          danger: true,
        })
      ) {
        delete all()[p.id];
        cur = null;
        save();
      }
      return;
    }
    if ((x = q('[data-pr-pick]'))) return openPick(x, x.dataset.prPart, x.dataset.prIdx);
    if ((x = q('[data-pr-copy]'))) return openCopy(x, x.dataset.prPart, x.dataset.prIdx);
    if ((x = q('[data-pr-drop]'))) {
      const { prPart: k, prIdx: i } = x.dataset;
      if (k === 'exalted') p.parts.exalted = p.parts.exalted.filter((y) => y.u !== i);
      else {
        delete p.parts[k];
        if (k === 'warframe') p.parts.exalted = [];
      }
      save(p);
    }
  });
  root.addEventListener('change', (e) => {
    const p = all()[cur];
    if (!p) return;
    if (e.target.matches('[data-pr-name]')) {
      // Pas de redessin ici : il ferait perdre le clic en cours (bouton remplacé entre l'appui et le relâchement)
      p.name = e.target.value = e.target.value.trim().slice(0, 60) || 'Preset';
      S.save();
      const el = root.querySelector('.pr-item.active strong');
      if (el) el.textContent = p.name;
    }
    if (e.target.matches('[data-pr-note]')) {
      p.note = e.target.value.slice(0, 600);
      S.save();
    }
  });

  WF.presets = {
    get open() {
      return panel.classList.contains('active');
    },
    refresh: render,
    encode,
    decode,
    importAll,
  };
  document.querySelector('.tab[data-tab="presets"]').addEventListener('click', () => setTimeout(render, 0)); // après l'affichage du panneau
  render();
})();
