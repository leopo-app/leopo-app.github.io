// L'échiquier à l'écran : cases tactiles, glisser-déposer et clavier. Les pièces sont dessinées ici.
import * as e from "./echecs.js";
import { T } from "./outils.js";

const SOCLE = '<path d="M11 41v-3.500c0-1.500 1-2.500 2.500-2.500h18c1.500 0 2.500 1 2.500 2.500V41z"/>';
const DESSINS = {
  1: `<path d="M16.500 35c0-6 3-8 3.500-12h5c.5 4 3.500 6 3.500 12z"/><circle cx="22.500" cy="16.500" r="6.500"/>${SOCLE}`,
  2: `<path d="M14 35c0-8 8-10 8-15-3 0-5 3.500-9 4-2 0-3.500-2.500-2.500-4.500L16 11l.5-5.500 5 3.500C29 9.500 33 16 33 24c0 5-1 8-1.500 11z"/><circle class="oeil" cx="19" cy="14.500" r="1.400"/>${SOCLE}`,
  3: `<path d="M15.500 35c1.500-3 2-5 2-7.500C13.500 23 15 15 22.500 9.500 30 15 31.500 23 27.500 27.500c0 2.500.5 4.500 2 7.500z"/><circle cx="22.500" cy="7" r="2.800"/><path class="trait" d="M22.500 15.500v8M19 19.500h7"/>${SOCLE}`,
  4: `<path d="M12.500 7h5v3.500h3V7h4v3.500h3V7h5v9l-3.500 3 1.500 16h-16L16 19l-3.500-3z"/>${SOCLE}`,
  5: `<path d="M14 35L8 15l7.500 7L17 10l5.500 11L28 10l1.500 12 7.500-7-6 20z"/><circle cx="8" cy="13" r="2.600"/><circle cx="17" cy="8.500" r="2.600"/><circle cx="28" cy="8.500" r="2.600"/><circle cx="37" cy="13" r="2.600"/>${SOCLE}`,
  6: `<path d="M20.500 3h4v3.500H28v4h-3.500V15h-4v-4.500H17v-4h3.500z"/><path d="M14.500 35C9 30 8.500 24 11.500 20.500c3-3.500 8-3 11 1.500 3-4.500 8-5 11-1.500 3 3.500 2.500 9.500-3 14.500z"/>${SOCLE}`,
};
const NOMS = [null, T("pion"), T("cavalier"), T("fou"), T("tour"), T("dame"), T("roi")];
/** Les lettres des pièces dans les livres, de cavalier à roi. */
const LETTRES = { fr: "CFTDR", es: "CATDR", en: "NBRQK", de: "SLTDK", it: "CATDR", pt: "CBTDR" };

export function creerPlateau({ h, svg, texte, t, dialogue, etat }) {
  const lettres = () => LETTRES[etat().depart];
  const dessin = (piece) => svg(DESSINS[Math.abs(piece)], `piece ${piece > 0 ? "blanche" : "noire"}`, "3 1 39 42");
  const nommer = (piece) => (piece ? `${texte(NOMS[Math.abs(piece)])} ${t(piece > 0 ? "(blancs)" : "(noirs)")}` : t("vide"));

  /**
   * surCoup reçoit un coup légal ; surCase reçoit le numéro de la case touchée. Sans l'un ni l'autre, l'échiquier est une image.
   * montrer(position, { dernier, marques, bonnes, fausses, fleche, etoile }) redessine.
   */
  function plateau(p, { bas = 1, reperes = true, surCoup, surCase, petit = false, ...premier } = {}) {
    let choisie = -1, actif = Boolean(surCoup || surCase), legaux = [], glisse = -1;
    const grille = h("div", { class: "cases", role: "group", "aria-label": t("Échiquier") });
    const boutons = Array.from({ length: 64 }, (_, k) => {
      const n = bas > 0 ? k : 63 - k;
      return h(actif ? "button" : "div", { class: `case ${((n >> 3) + (n % 8)) % 2 ? "foncee" : "claire"}`, "data-n": n, tabindex: actif ? (k ? "-1" : "0") : undefined });
    });
    grille.append(...boutons);
    const dessus = h("div", { class: "dessus" });
    const el = h("div", { class: `echiquier ${petit ? "petit" : ""}` }, grille, dessus);

    const choisir = (n) => {
      choisie = n;
      const cibles = new Set(legaux.filter((c) => c.de === n).map((c) => c.vers));
      for (const b of boutons) {
        const k = Number(b.dataset.n);
        b.classList.toggle("choisie", k === n);
        b.classList.toggle("cible", cibles.has(k));
      }
    };
    const tenter = (vers) => {
      const coups = legaux.filter((c) => c.de === choisie && c.vers === vers);
      if (!coups.length) return false;
      const trait = p.trait;
      choisir(-1);
      if (coups.length === 1) surCoup(coups[0]);
      else {
        const d = dialogue(t("Change ton pion en"), h("div", { class: "promotions" }, coups.map((c) =>
          h("button", { class: "option", "aria-label": texte(NOMS[c.promotion]), onclick: () => { d.close(); surCoup(c); } }, dessin(trait * c.promotion)))), []);
      }
      return true;
    };
    const toucher = (n) => {
      if (!actif) return;
      if (surCase) return surCase(n);
      if (choisie >= 0 && tenter(n)) return;
      choisir(n !== choisie && p.cases[n] * p.trait > 0 ? n : -1);
    };
    if (actif) {
      grille.addEventListener("click", (ev) => {
        const b = ev.target.closest(".case");
        if (glisse === -2) { glisse = -1; return; } // le clic qui suit un glisser-déposer
        if (b) toucher(Number(b.dataset.n));
      });
      grille.addEventListener("pointerdown", (ev) => { glisse = surCoup && actif ? Number(ev.target.closest(".case")?.dataset.n ?? -1) : -1; });
      grille.addEventListener("pointermove", (ev) => {
        if (glisse >= 0 && ev.buttons && choisie !== glisse && p.cases[glisse] * p.trait > 0 && ev.target.closest(".case")?.dataset.n !== String(glisse)) choisir(glisse);
      });
      grille.addEventListener("pointerup", (ev) => {
        const vers = Number(document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.(".case")?.dataset.n ?? -1);
        if (glisse < 0 || vers < 0 || vers === glisse) { glisse = -1; return; }
        if (p.cases[glisse] * p.trait > 0) { choisir(glisse); tenter(vers); choisir(-1); }
        glisse = -2;
        setTimeout(() => { if (glisse === -2) glisse = -1; });
      });
      grille.addEventListener("keydown", (ev) => {
        const pas = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[ev.key], k = boutons.indexOf(ev.target);
        if (!pas || k < 0) return;
        ev.preventDefault();
        if (Math.abs(pas) === 1 && (k >> 3) !== ((k + pas) >> 3)) return;
        const b = boutons[k + pas];
        if (!b) return;
        ev.target.tabIndex = -1;
        b.tabIndex = 0;
        b.focus();
      });
    }

    const fleche = ([de, vers]) => {
      const point = (n) => { const k = bas > 0 ? n : 63 - n; return [(k % 8) * 10 + 5, (k >> 3) * 10 + 5]; };
      const [x, y] = point(de), [x2, y2] = point(vers), l = Math.hypot(x2 - x, y2 - y), [u, v] = [(x2 - x) / l, (y2 - y) / l];
      const [a, b] = [x2 - u * 4, y2 - v * 4];
      return svg(`<path d="M${x} ${y}L${a} ${b}" stroke-width="1.800" stroke-linecap="round"/><path d="M${x2} ${y2}L${a - v * 2.6} ${b + u * 2.6}L${a + v * 2.6} ${b - u * 2.6}z" stroke="none"/>`, "fleche", "0 0 80 80");
    };
    const vue = {
      el,
      montrer(position, { dernier, marques = [], bonnes = [], fausses = [], fleche: f, etoile = -1 } = {}) {
        p = position;
        legaux = surCoup && actif ? e.coupsLegaux(p) : [];
        choisie = -1;
        const roi = e.enEchec(p) ? e.caseRoi(p) : -1;
        boutons.forEach((b, k) => {
          const n = Number(b.dataset.n), x = p.cases[n];
          b.className = `case ${((n >> 3) + (n % 8)) % 2 ? "foncee" : "claire"}${dernier?.includes(n) ? " dernier" : ""}${n === roi ? " attaque" : ""}${marques.includes(n) ? " marquee" : ""}${bonnes.includes(n) ? " bonne" : ""}${fausses.includes(n) ? " fausse" : ""}`;
          if (surCoup || surCase) b.setAttribute("aria-label", `${e.nomCase(n)}, ${nommer(x)}`);
          b.replaceChildren(...[
            reperes && k % 8 === 0 && h("small", { class: "rang", "aria-hidden": "true" }, String(8 - (n >> 3))),
            reperes && k > 55 && h("small", { class: "colonne", "aria-hidden": "true" }, "abcdefgh"[n % 8]),
            n === etoile && svg('<path d="M12 1.500l3.200 6.600 7.300 1-5.300 5 1.300 7.200L12 17.900l-6.500 3.400 1.300-7.200-5.300-5 7.300-1z"/>', "astre"),
            x && dessin(x),
          ].filter(Boolean));
        });
        dessus.replaceChildren(...(f ? [fleche(f)] : []));
        return vue;
      },
      figer() { actif = false; legaux = []; choisir(-1); el.classList.add("fige"); return vue; },
      reveiller() { actif = true; legaux = surCoup ? e.coupsLegaux(p) : []; el.classList.remove("fige"); },
      choisir,
    };
    if (!actif) el.setAttribute("role", "img"), el.setAttribute("aria-label", [...p.cases.keys()].filter((n) => p.cases[n]).map((n) => `${e.nomCase(n)} ${nommer(p.cases[n])}`).join(", ") || t("Échiquier"));
    return vue.montrer(p, premier);
  }
  return { plateau, dessin, lettres, noter: (p, c) => e.noter(p, c, lettres()) };
}
