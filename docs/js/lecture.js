// Lecture de texte dans le navigateur (page web) : Tesseract, à la place de l'OCR de Windows de l'appli.
// WF.ocrWeb(images) → { variants: [[{ t: ligne, w: [{ x, y, w, h, t }] }]] } ou { error }, comme wfLive.ocrRiven (electron/ocr.js).
// Tout est sur la page (js/lecture/, environ 5 Mo), chargé au premier scan seulement ; l'image reste dans le navigateur.
(function () {
  window.WF = window.WF || {};
  const DIR = new URL('js/lecture/', document.baseURI).href;
  const REPOS = 120000; // lecteurs arrêtés après 2 min sans scan (mémoire)
  let equipe = null, // promesse : lecteurs prêts
    minuteur = 0,
    enCours = 0;

  const script = (nom) =>
    new Promise((ok, ko) => {
      const s = document.createElement('script');
      s.src = DIR + nom;
      s.onload = ok;
      s.onerror = () => { s.remove(); ko(new Error('fichier absent : ' + nom)); };
      document.head.appendChild(s);
    });

  async function demarrer() {
    if (!window.Tesseract) await script('tesseract.min.js');
    if (!WF.LECTURE_FRA) await script('fra.js');
    const data = Uint8Array.from(atob(WF.LECTURE_FRA), (c) => c.charCodeAt(0));
    const n = Math.max(1, Math.min(4, Math.floor((navigator.hardwareConcurrency || 2) / 2)));
    const un = async () => {
      const w = await Tesseract.createWorker([{ code: 'fra', data }], 1, {
        workerPath: DIR + 'worker.min.js',
        corePath: DIR + 'tesseract-core-simd-lstm.wasm.js',
        cacheMethod: 'none', // le navigateur garde déjà les fichiers
        errorHandler: () => {}, // l'erreur arrive aussi par la promesse
      });
      await w.setParameters({ tessedit_pageseg_mode: '3', user_defined_dpi: '150' });
      return w;
    };
    const lecteurs = await Promise.all(Array.from({ length: n }, un));
    WF.ocrWeb.ready = true;
    return lecteurs;
  }
  function arreter() {
    const e = equipe;
    equipe = null;
    e?.then((l) => l.forEach((w) => w.terminate())).catch(() => {});
  }
  const lignes = (data) =>
    (data.blocks || [])
      .flatMap((b) => b.paragraphs.flatMap((p) => p.lines))
      .map((l) => ({
        t: l.text.trim(),
        w: l.words.map(({ text, bbox: b }) => ({ x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0, t: text })),
      }))
      .filter((l) => l.t);

  WF.ocrWeb = async (images) => {
    enCours++;
    clearTimeout(minuteur);
    try {
      equipe = equipe || demarrer();
      const lecteurs = await equipe,
        file = [].concat(images),
        variants = [];
      let i = 0;
      await Promise.all(
        lecteurs.map(async (w) => {
          while (i < file.length) {
            const k = i++;
            variants[k] = lignes((await w.recognize(file[k], {}, { blocks: true, text: false })).data);
          }
        }),
      );
      return { variants };
    } catch (e) {
      console.warn('Lecture de capture :', e);
      arreter();
      return { error: "La lecture de capture n'a pas pu démarrer dans ce navigateur. Saisis les valeurs à la main." };
    } finally {
      if (!--enCours) minuteur = setTimeout(arreter, REPOS);
    }
  };
  WF.ocrWeb.ready = false;
})();
