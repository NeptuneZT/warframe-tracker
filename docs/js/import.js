// Import de builds venant d'un fichier (export de la page web ou de l'appli), commun à l'appli et à la page web.
// Règle (16/12/2026) : importer AJOUTE et n'écrase rien. Build identique déjà présent = ignoré ; sinon emplacement libre, sinon
// emplacement ajouté (20 au plus). Riven et presets : pareil, ajoutés à côté des tiens. Tout est contrôlé champ par champ.
(function () {
  const A = WF.builderApi;
  const { S, ITEM, MOD, ARC, B } = A;
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
  const obj = (o) => (isObj(o) ? o : {});
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const okId = (s) => typeof s === 'string' && /^[\w-]{1,40}$/.test(s);
  const txt = (s, n) => (typeof s === 'string' ? s.trim().slice(0, n) : '');
  const int = (v, a, b, d) => (Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : d);
  const RSTAT = new Set(Object.values(WF.RIVEN.types).flatMap((t) => t.st.map((s) => s.k)));
  const SLOTS = ['aura', 'stance', 'exilus', 's0', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 'aura2'];

  // Copie propre d'un build, champs toujours dans le même ordre (sert aussi à comparer deux builds). ren : Riven renommés.
  // Tout nouveau champ de build est à ajouter ici (et dans cleanPreset de presets.js).
  function cleanBuild(x, ren = {}) {
    if (!isObj(x)) return null;
    const b = { mods: {}, pol: {}, arc: [], sh: [], potato: x.potato !== false },
      mods = obj(x.mods),
      pol = obj(x.pol);
    for (const k of SLOTS) {
      const e = mods[k];
      if (isObj(e) && typeof e.id === 'string') {
        const riv = e.id.startsWith('riven:'),
          id = riv && Object.hasOwn(ren, e.id) ? ren[e.id] : e.id,
          m = MOD.get(id);
        if (m || riv) b.mods[k] = { id, r: int(e.r, 0, m ? m.m : 8, m ? m.m : 8), ...(e.on === true ? { on: true } : {}) };
      }
      if (typeof pol[k] === 'string' && (pol[k] === '' || Object.hasOwn(A.POL, pol[k]))) b.pol[k] = pol[k];
    }
    const arc = Array.isArray(x.arc) ? x.arc : [],
      on = Array.isArray(x.arcOn) ? x.arcOn : [],
      sh = Array.isArray(x.sh) ? x.sh : [];
    for (let i = 0; i < 2; i++)
      if (ARC.has(arc[i])) {
        b.arc[i] = arc[i];
        if (on[i] === true) (b.arcOn ||= [false, false])[i] = true;
      } else b.arc[i] = null;
    for (let i = 0; i < 5; i++) {
      const s = sh[i],
        c = isObj(s) ? s.c : s;
      b.sh[i] = A.SHARD.has(c) ? { c, b: A.shardBonus(c, s?.b) ? s.b : null } : null;
    }
    if (isObj(x.hel) && A.AB.abilities[x.hel.u]) b.hel = { k: int(x.hel.k, 0, 3, 0), u: x.hel.u };
    if (isObj(x.pg) && A.PG_EL.includes(x.pg.k)) b.pg = { k: x.pg.k, v: Math.min(60, Math.max(25, Number(x.pg.v) || 60)) };
    if (int(x.coN, 0, 16, 0)) b.coN = int(x.coN, 0, 16, 0);
    for (const t of [2, 3, 4, 5]) {
      const v = obj(x.inc)[t];
      if (Number.isInteger(v) && v >= 0 && v < 5) {
        (b.inc ||= {})[t] = v;
        if (obj(x.incOn)[t] === true) (b.incOn ||= {})[t] = true;
      }
    }
    return b;
  }
  const hasContent = (b) =>
    !!b && !!(Object.keys(b.mods).length || Object.keys(b.pol).length || b.arc.some(Boolean) || b.sh.some(Boolean) || b.hel || b.inc);
  const rivBody = (rv) => ({
    n: txt(rv.n, 60),
    p: ['madurai', 'vazarin', 'naramon'].includes(rv.p) ? rv.p : '',
    c: int(rv.c, 0, 40, 18),
    r: int(rv.r, 0, 8, 8),
    st: (Array.isArray(rv.st) ? rv.st : [])
      .filter((s) => isObj(s) && RSTAT.has(s.k) && Number.isFinite(s.v))
      .slice(0, 4)
      .map((s) => ({ k: s.k, v: s.v })),
  });

  // Riven du fichier : même contenu déjà présent = le même ; sinon ajouté à la famille. Renvoie les anciens noms → nouveaux.
  function addRivens(src, out) {
    const ren = {},
      fams = new Set(B.items.map(A.rivFam)),
      st = S.state;
    for (const [key, list] of Object.entries(obj(src))) {
      const fam = key.startsWith('/') ? ITEM.has(key) && A.rivFam(ITEM.get(key)) : fams.has(key) && key; // « / » : ancien rangement par arme
      if (!fam || !Array.isArray(list)) {
        if (list?.length) out.unknown++;
        continue;
      }
      for (const rv of list) {
        if (!isObj(rv) || typeof rv.id !== 'string') continue;
        const lib = ((st.rivens ||= {})[fam] ||= []),
          body = rivBody(rv),
          js = JSON.stringify(body);
        let x = lib.find((y) => JSON.stringify(rivBody(y)) === js);
        if (!x) {
          x = { id: okId(rv.id) && !lib.some((y) => y.id === rv.id) ? rv.id : uid(), ...body };
          lib.push(x);
          out.rivens++;
        }
        ren[`riven:${key}:${rv.id}`] = `riven:${fam}:${x.id}`;
      }
    }
    return ren;
  }
  function addBuilds(o, ren, out) {
    const st = S.state,
      fb = obj(o.builds),
      fs = obj(o.buildSlots);
    for (const u of new Set([...Object.keys(fb), ...Object.keys(fs)])) {
      const it = ITEM.get(u);
      if (!it) {
        out.unknown++;
        continue;
      }
      A.syncRiven(it);
      const s = obj(fs[u]),
        cur = int(s.cur, 0, 19, 0),
        names = Array.isArray(s.names) ? s.names : [];
      const list = (Array.isArray(s.saved) ? s.saved.slice(0, 20) : []).map((b, j) => [b, j]).filter(([, j]) => j !== cur);
      if (Object.hasOwn(fb, u)) list.push([fb[u], cur]);
      list.sort((a, b) => a[1] - b[1]);
      const at = (j) => {
        const t = A.slotState(it);
        return j === t.cur ? A.builds()[u] : t.saved[j];
      };
      const all = () => Array.from({ length: A.nbOf(it) }, (_, j) => cleanBuild(at(j)));
      const key = (b) => JSON.stringify(b);
      const fresh = !all().some(hasContent); // équipement sans build ici : mêmes positions que dans le fichier
      for (const [b0, j0] of list) {
        const b = cleanBuild(b0, ren);
        if (!b) continue;
        for (const [k, e] of Object.entries(b.mods)) if (!MOD.has(e.id)) delete b.mods[k]; // Riven absent du fichier et d'ici
        out.illegal += A.legalize(it, b); // règles du jeu, comme une pose à la main (Canonnade, conflits, Forma Umbra…)
        if (!hasContent(b)) continue;
        const now = all();
        if (now.some((x) => hasContent(x) && key(x) === key(b))) {
          out.same++;
          continue;
        }
        let j = -1;
        if (fresh) {
          while (A.nbOf(it) <= j0 && A.addBuild(it) != null);
          if (j0 < A.nbOf(it) && !hasContent(now[j0])) j = j0;
        }
        if (j < 0) j = now.findIndex((x) => !hasContent(x));
        if (j < 0) j = A.addBuild(it) ?? -1;
        if (j < 0) {
          out.full.push(it.f);
          continue;
        }
        const t = A.editSlots(it),
          n = txt(names[j0], 24);
        if (j === t.cur) st.builds[u] = b;
        else t.saved[j] = b;
        t.names[j] = n || (fresh ? '' : 'Importé');
        out.builds++;
      }
    }
  }

  const PARTS = ['builds', 'buildSlots', 'rivens', 'builderFavs', 'presets'];
  WF.importBuilds = {
    // Fichier contenant des builds, Riven, favoris ou presets
    has: (o) => isObj(o) && PARTS.some((p) => Object.keys(obj(o[p])).length),
    merge(o) {
      const out = { builds: 0, same: 0, rivens: 0, presets: 0, full: [], unknown: 0, illegal: 0 },
        st = S.state;
      st.builds ||= {};
      addBuilds(o, addRivens(o.rivens, out), out);
      for (const [u, v] of Object.entries(obj(o.builderFavs))) if (v === true && ITEM.has(u)) (st.builderFavs ||= {})[u] = true;
      const p = WF.presets.importAll(obj(o.presets));
      out.presets = p.added;
      out.same += p.same;
      out.unknown += p.bad;
      out.illegal += p.illegal || 0;
      S.save();
      WF.builderRefresh();
      return out;
    },
    // Question, ajout puis résumé
    async ask(o) {
      if (
        !(await WF.dialog.confirm("Les builds, mods Riven et presets du fichier sont ajoutés aux tiens.\nRien n'est remplacé ni effacé.", {
          title: 'Importer des builds',
          ok: 'Ajouter',
        }))
      )
        return;
      const r = this.merge(o),
        s = (n) => (n > 1 ? 's' : '');
      const l = [
        r.builds && `${r.builds} build${s(r.builds)}`,
        r.rivens && `${r.rivens} mod${s(r.rivens)} Riven`,
        r.presets && `${r.presets} preset${s(r.presets)}`,
      ].filter(Boolean);
      return WF.dialog.alert(
        [
          l.length ? `Ajouté : ${l.join(', ')}.` : 'Rien de nouveau à ajouter.',
          r.same && `Déjà présent${s(r.same)} : ${r.same}.`,
          r.full.length && `Non ajouté, déjà ${A.MAX_BUILDS} builds (maximum) : ${[...new Set(r.full)].join(', ')}.`,
          r.unknown &&
            `${r.unknown} élément${s(r.unknown)} illisible${s(r.unknown)} ou inconnu${s(r.unknown)} de cette version, ignoré${s(r.unknown)}.`,
          r.illegal &&
            `${r.illegal} mod${s(r.illegal)} ou polarité${s(r.illegal)} impossible${s(r.illegal)} en jeu (emplacement, mods incompatibles, Forma Umbra), non repris.`,
        ]
          .filter(Boolean)
          .join('\n'),
        { title: 'Import terminé' },
      );
    },
  };
})();
