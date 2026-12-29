// Les exercices de maths, de musique et d'échecs à l'écran. app.js fournit les outils communs.
import * as e from "./echecs.js";
import { distances, coupDe } from "./cours-echecs.js";
import { nomNote, frequence, noire } from "./musique.js";
import { creerPlateau } from "./ui-plateau.js";
import { creerFigures } from "./ui-figures.js";
import { expliquer } from "./explications.js";

export function creerMatieres(outils) {
  const { h, svg, t, etat, notes, sonner, groupe, dialogue, robot } = outils;
  const langue = () => etat().depart;
  const chiffre = (n) => String(n).replace("-", "−").replace(".", langue() === "en" ? "." : ",");
  /** Un signe de ponctuation ne passe jamais seul à la ligne. */
  const insecable = (x) => x.replace(/ ([:;!?%])/g, "\u00a0$1").replace(/(\d) \$/g, "$1\u00a0$$").replace(/US\$ /g, "US$$\u00a0").replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»").replace(/([A-G])–(?=[A-G])/g, "$1\u2060–\u2060").replace(/-(?=(?:ils?|elles?|on|t|toi|tu|ce)(?![\wà-ÿ]))/g, "-\u2060");
  /** Un morceau de question ou de réponse : nombre, texte à traduire, fraction, puissance, note ou coup. */
  function texte(x) {
    if (x === null || x === undefined) return "";
    if (typeof x === "number") return chiffre(x);
    if (typeof x === "string") return langue() === "en" ? x : x.replace(/(\d)\.(\d)/g, "$1,$2");
    if (Array.isArray(x)) return x.map(texte).join(" ").replace(/ ,/g, ",");
    if (x.cle) return insecable(t(x.cle, Object.fromEntries(Object.entries(x.valeurs ?? {}).map(([k, v]) => [k, texte(v)]))));
    if (x.f) return x.f.map(texte).join("/");
    if (x.p) return `${texte(x.p[0])}${["", "", "²", "³"][x.p[1]]}`;
    if (x.note) return nomNote(x.note, langue(), x.bemols);
    if (x.coup) return ech.noter(e.lireFen(x.fen), x.coup);
    return "";
  }
  const rendu = (x) => (x?.f ? h("span", { class: "fraction", role: "img", "aria-label": texte(x) }, h("span", {}, texte(x.f[0])), h("span", {}, texte(x.f[1]))) : texte(x));
  const ech = creerPlateau({ h, svg, texte, t, dialogue, etat });

  /* ---------- Dessins ---------- */

  const cadran = (heures, minutes) => {
    const main = (deg, l, w) => `<path d="M50 50L${50 + l * Math.sin((deg * Math.PI) / 180)} ${50 - l * Math.cos((deg * Math.PI) / 180)}" stroke-width="${w}" stroke-linecap="round"/>`;
    const chiffres = Array.from({ length: 12 }, (_, i) => `<text x="${50 + 35 * Math.sin(((i + 1) * Math.PI) / 6)}" y="${53.400 - 35 * Math.cos(((i + 1) * Math.PI) / 6)}">${i + 1}</text>`).join("");
    const traits = Array.from({ length: 60 }, (_, i) => { const a = (i * Math.PI) / 30, r = i % 5 ? 43.500 : 42; return `<path class="graduation" d="M${50 + 45 * Math.sin(a)} ${50 - 45 * Math.cos(a)}L${50 + r * Math.sin(a)} ${50 - r * Math.cos(a)}"/>`; }).join("");
    return svg(`<circle class="fond" cx="50" cy="50" r="47"/>${traits}${chiffres}<g class="petite">${main((heures % 12) * 30 + minutes / 2, 20, 5)}</g><g class="grande">${main(minutes * 6, 30, 3)}</g><circle cx="50" cy="50" r="3.500"/>`, "horloge", "0 0 100 100");
  };
  const CLE_DE_SOL = '<path class="cle" d="M15 47c-4 0-5-6 0-7 6-1 9 7 4 11-6 5-15 0-14-9 1-10 14-14 14-24 0-5-2-8-4-8-3 0-4 7-3 12l5 33c1 6-7 7-8 2"/>';
  const CLE_DE_FA = '<circle class="pleine" cx="8" cy="20" r="2.600"/><path class="cle" d="M7 18c2-6 15-7 15 4 0 9-7 15-15 19"/><circle cx="27" cy="16" r="1.700"/><circle cx="27" cy="24" r="1.700"/>';
  /** Une portée : la note du bas (do du milieu) est sur une petite ligne sous les cinq autres. Avec « accord », les notes sont l'une sur l'autre. */
  function portee(liste, faites = 0, { temps = [], bemols = false, accord = false, cle } = {}) {
    const decale = cle === "fa" ? 12 : 0; // en clé de fa, le do du milieu est au-dessus de la portée
    const pas = 26, large = 44 + (accord ? 1.5 : liste.length) * pas, noms = bemols ? [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6] : [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6], degre = (n) => noms[n % 12] + 7 * (Math.floor(n / 12) - 5) + decale;
    const lignes = [12, 20, 28, 36, 44].map((y) => `<path class="ligne-portee" d="M2 ${y}H${large - 2}"/>`).join("");
    const dessinees = liste.map((n, i) => {
      const x = accord ? 60 : 48 + i * pas, y = 52 - degre(n) * 4, haut = accord || degre(n) < 6, duree = temps[i] ?? 1, bout = haut ? y - 22 : y + 22;
      return `<g class="${i < faites ? "faite" : i === faites ? "suivante" : ""}">${[0, 12].includes(degre(n)) ? `<path class="ligne-portee" d="M${x - 9} ${y}h18"/>` : ""}<ellipse${duree >= 2 ? ' class="creuse"' : ""} cx="${x}" cy="${y}" rx="${duree >= 2 ? 4.6 : 5.2}" ry="${duree >= 2 ? 3.2 : 3.8}" transform="rotate(-18 ${x} ${y})"/>${duree < 4 ? `<path class="queue" d="M${haut ? x + 4.6 : x - 4.6} ${y}V${bout}${duree < 1 ? (haut ? "c1 5 7 5 5 12" : "c1 -5 7 -5 5 -12") : ""}"/>` : ""}${duree % 1.5 ? "" : `<circle cx="${x + 9}" cy="${y - 2}" r="1.500"/>`}${noire(n) ? `<text class="diese" x="${x - 12}" y="${y + 4}">${bemols ? "♭" : "♯"}</text>` : ""}</g>`;
    }).join("");
    return svg(lignes + (decale ? CLE_DE_FA : CLE_DE_SOL) + dessinees, "portee", `0 0 ${large} 62`);
  }
  const FIGURES = {
    ronde: '<ellipse class="creuse" cx="15" cy="40" rx="7" ry="4.800"/>',
    blanche: '<ellipse class="creuse" cx="13" cy="40" rx="6" ry="4.300" transform="rotate(-18 13 40)"/><path class="queue" d="M18.700 38V12"/>',
    noire: '<ellipse cx="13" cy="40" rx="6.500" ry="4.700" transform="rotate(-18 13 40)"/><path class="queue" d="M19 38V12"/>',
    croche: '<ellipse cx="11" cy="40" rx="6.500" ry="4.700" transform="rotate(-18 11 40)"/><path class="queue" d="M17 38V12c1 6 9 7 7 16"/>',
  };
  FIGURES["double-croche"] = '<ellipse cx="11" cy="40" rx="6.500" ry="4.700" transform="rotate(-18 11 40)"/><path class="queue" d="M17 38V8c1 6 9 7 7 15M17 17c1 6 9 7 7 15"/>';
  FIGURES["blanche-pointee"] = `${FIGURES.blanche}<circle cx="25" cy="39" r="2.200"/>`;
  FIGURES["noire-pointee"] = `${FIGURES.noire}<circle cx="25" cy="39" r="2.200"/>`;
  Object.assign(FIGURES, { // les silences ; la ligne aide à distinguer la pause de la demi-pause
    pause: '<path class="queue" d="M3 24h26"/><rect x="9" y="24" width="14" height="7"/>',
    "demi-pause": '<path class="queue" d="M3 31h26"/><rect x="9" y="24" width="14" height="7"/>',
    soupir: '<path class="soupir" d="M12 12l7 9c-5 3-5 6 0 11-7-2-9 3-3 8"/>',
    "demi-soupir": '<circle cx="11" cy="20" r="3"/><path class="queue" d="M11 22c4 1 7 0 9-3l-6 19"/>',
  });
  const rythme = (figures) => svg(figures.map((f, i) => `<g transform="translate(${i * 32} 0)">${FIGURES[f]}</g>`).join(""), "rythme", `0 0 ${figures.length * 32} 52`);

  const figures = creerFigures({ h, svg, texte });

  function visuel(v) {
    if (figures.dessins[v.type]) return figures.dessins[v.type](v);
    const parts = (n, faire) => Array.from({ length: n }, (_, i) => faire(i));
    switch (v.type) {
      case "echiquier": return ech.plateau(e.lireFen(v.fen), { bas: e.lireFen(v.fen).trait, reperes: v.reperes ?? true, marques: v.marques, fleche: v.fleche }).el;
      case "pieces": return h("div", { class: "sacs" }, v.listes.map((l) => h("div", { class: "sac" }, l.map(ech.dessin))));
      case "fraction": return h("div", { class: "parts", role: "img", "aria-label": t("{n} parts sur {d} sont coloriées", v) }, parts(v.d, (i) => h("span", { class: i < v.n ? "pleine" : "" })));
      case "grille": return h("div", { class: "grille-cent", role: "img", "aria-label": t("Une grille de 100 carrés") }, parts(100, (i) => h("span", { class: i < v.n ? "pleine" : "" })));
      case "horloge": return cadran(v.heures, v.minutes);
      case "regle": return svg(`<path class="crayon" d="M5 6h${v.longueur * 10 - 7}l7 5-7 5H5z"/><rect class="fond" x="1" y="20" width="108" height="20" rx="2"/>${parts(101, (i) => `<path class="graduation" d="M${5 + i} 20v${i % 10 ? (i % 5 ? 3 : 5) : 8}"/>`).join("")}${parts(11, (i) => `<text x="${5 + i * 10}" y="37">${i}</text>`).join("")}`, "regle", "0 0 110 42");
      case "rectangle": {
        const k = 100 / Math.max(v.l, v.h * 1.4), [l, r] = [v.l * k, v.h * k];
        const traits = v.carreaux ? [...parts(v.l - 1, (i) => `<path class="graduation" d="M${14 + (i + 1) * k} 4v${r}"/>`), ...parts(v.h - 1, (i) => `<path class="graduation" d="M14 ${4 + (i + 1) * k}h${l}"/>`)].join("") : "";
        const unite = v.carreaux ? "" : " cm";
        return svg(`<rect class="fond" x="14" y="4" width="${l}" height="${r}" rx="1"/>${traits}<text x="${14 + l / 2}" y="${r + 14}">${v.l}${unite}</text><text class="cote-gauche" x="11" y="${6 + r / 2}">${v.h}${unite}</text>`, "rectangle", `-12 0 ${l + 32} ${r + 18}`);
      }
      case "angle": {
        const a = (v.degres * Math.PI) / 180, x = 60 + 50 * Math.cos(a), y = 62 - 50 * Math.sin(a);
        return svg(`<path class="arc" d="M78 62A18 18 0 0 0 ${60 + 18 * Math.cos(a)} ${62 - 18 * Math.sin(a)}"/><path class="cotes" d="M${x} ${y}L60 62H112"/>`, "angle", "0 0 120 70");
      }
      case "billes": return h("div", { class: "billes", role: "img", "aria-label": t("{a} billes violettes et {b} billes jaunes", { a: v.violettes, b: v.jaunes }) }, parts(v.violettes + v.jaunes, (i) => h("span", { class: i < v.violettes ? "violette" : "jaune-b" })));
      case "clavier": return piano({ marques: v.marques }).el;
      case "portee": return portee(v.notes, -1, v);
      case "suite": return h("div", { class: "suite-notes" }, v.notes.map((n) => h("span", { class: n ? "" : "suivante" }, n ? texte(n) : "?")));
      case "rythme": return rythme(v.figures);
    }
  }

  /** Un clavier de dix touches blanches, du do du milieu au mi suivant, ou plus grave si une note l'exige. Sans surNote, c'est un dessin. */
  function piano({ marques = [], noms = false, notes = marques, bemols = false, surNote } = {}) {
    const bas = ((n) => (n < 53 ? 48 : n < 60 ? 53 : 60))(Math.min(...notes));
    const touche = (n) => h(surNote ? "button" : "span", { class: `touche ${noire(n) ? "noire" : "blanche"} ${marques.includes(n) ? "marquee" : ""}`, "data-n": n, "aria-label": surNote ? nomNote(n, langue(), bemols) : undefined, onpointerdown: surNote && ((ev) => { ev.preventDefault(); surNote(n); }), onclick: surNote && ((ev) => { if (!ev.detail) surNote(n); }) },
      (noms && !noire(n)) || (surNote && bas < 60 && n % 12 === 0) ? h("small", { "aria-hidden": "true" }, nomNote(n, langue())) : null);
    const toutes = Array.from({ length: 17 }, (_, i) => bas + i).map((n) => [n, touche(n)]);
    const el = h("div", { class: `piano ${surNote ? "" : "dessin-piano"}` }, toutes.map(([, b]) => b));
    return { el, touche: (n) => toutes.find(([k]) => k === n)[1] };
  }

  /* ---------- Exercices ---------- */

  /** Un calcul seul, sans dessin : le léopard réfléchit avec toi. */
  const calcul = (ex) => Array.isArray(ex.question) && !ex.visuel;
  const tete = (ex) => [h("h1", {}, texte(ex.consigne)),
    (ex.question || ex.visuel) && h("div", { class: `planche ${calcul(ex) ? "calcul" : ""}` }, [ex.question && h("p", { class: `question-calcul ${Array.isArray(ex.question) ? "" : "enonce"}` }, (Array.isArray(ex.question) ? ex.question : [ex.question]).map((x) => h("span", {}, rendu(x)))),
    ex.visuel && h("div", { class: "visuel" }, visuel(ex.visuel)), calcul(ex) && outils.mascotte("pense")].filter(Boolean))].filter(Boolean);
  let enCours = [];
  const taire = () => { enCours.forEach(clearTimeout); enCours = []; };
  /** Joue des notes ou des accords à la suite. « temps » donne le rythme ; la musique s'arrête si l'exercice « el » disparaît. */
  function jouerSuite(l, { duree = 0.45, temps, el } = {}) {
    taire();
    let depart = 0;
    l.forEach((n, i) => {
      const long = temps ? temps[i] * 0.4 : duree;
      enCours.push(setTimeout(() => { if (!el || el.isConnected) sonner(Array.isArray(n) ? n.map(frequence) : [frequence(n)], Math.max(0.5, long * 1.6)); }, depart * 1000));
      depart += long;
    });
  }

  function qcm(ex, zone, verifier, conclure) {
    let choisi;
    const bouton = verifier(() => {
      g.boutons.forEach((b, i) => { b.disabled = true; if (i === ex.bonne) b.classList.add("trouve"); else if (i === choisi) b.classList.add("rate"); });
      conclure(choisi === ex.bonne ? "juste" : "faux", { erreur: { choisi: ex.options[choisi] } });
    });
    const g = groupe(ex.options.map(texte), { classe: ex.options.every((x) => texte(x).length < 8) ? "courtes" : "", rendus: ex.options.map(rendu) }, (i) => { choisi = i; bouton.disabled = false; });
    zone.append(...tete(ex));
    if (ex.ecoute) {
      const ecouter = () => jouerSuite(ex.ecoute, { duree: 0.7, temps: ex.temps, el: zone });
      zone.append(h("div", { class: "scene ecouteurs planche" }, h("button", { class: "haut-parleur", "aria-label": t("Réécouter"), onclick: ecouter }, outils.icone("son"))));
      ecouter();
    }
    zone.append(g.el);
  }

  function nombre(ex, zone, verifier, conclure) {
    const lire = () => (/^[−-]?\d+([.,]\d+)?$/.test(champ.value.trim()) ? Number(champ.value.trim().replace("−", "-").replace(",", ".")) : NaN);
    const maj = () => { bouton.disabled = Number.isNaN(lire()); };
    const valider = () => { if (bouton.disabled) return; champ.readOnly = true; clavier.inert = true; conclure(Math.abs(lire() - ex.reponse) < 1e-9 ? "juste" : "faux"); };
    const champ = h("input", { class: "saisie chiffres", inputmode: "none", autocomplete: "off", "aria-label": t("Ta réponse"), oninput: maj, onkeydown: (ev) => { if (ev.key === "Enter") { ev.preventDefault(); valider(); } } });
    const bouton = verifier(valider);
    const virgule = langue() === "en" ? "." : ",";
    const taper = (x) => { if (champ.readOnly) return; champ.value = x === "⌫" ? champ.value.slice(0, -1) : champ.value + x; maj(); };
    const clavier = h("div", { class: "pave", role: "group", "aria-label": t("Chiffres") }, [1, 2, 3, 4, 5, 6, 7, 8, 9, ex.reponse < 0 || ex.negatif ? "−" : virgule, 0, "⌫"].map((x) =>
      h("button", { class: "option", "aria-label": x === "⌫" ? t("Effacer un chiffre") : undefined, onclick: () => taper(String(x)) }, String(x))));
    zone.append(...tete(ex), champ, clavier);
    champ.focus({ preventScroll: true });
  }

  /** Placer un point sur un plan : au doigt, à la souris ou avec les flèches du clavier. */
  function point(ex, zone, verifier, conclure) {
    let choisi = null, fini = false;
    const dit = h("p", { class: "note point-choisi", "aria-live": "polite" });
    const cadre = h("div", { class: "plan-actif", tabindex: "0", role: "group", "aria-label": t("Un plan. Utilise les flèches pour déplacer le point.") });
    const montrer = (plus = {}) => { cadre.replaceChildren(figures.dessins.plan({ ...ex, choisi, ...plus })); dit.textContent = choisi ? figures.lieu(...choisi) : ""; };
    const bouton = verifier(() => {
      const bon = choisi[0] === ex.x && choisi[1] === ex.y;
      fini = true;
      montrer({ correction: [ex.x, ex.y], rate: !bon });
      conclure(bon ? "juste" : "faux");
    });
    const borner = (n) => Math.max(ex.min, Math.min(ex.max, n));
    const choisir = (x, y) => { choisi = [borner(x), borner(y)]; bouton.disabled = false; montrer(); };
    cadre.addEventListener("click", (ev) => { if (!fini) choisir(...figures.caseDuPlan(ex, cadre.firstChild.getBoundingClientRect(), ev)); });
    cadre.addEventListener("keydown", (ev) => {
      const pas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
      if (!pas || fini) return;
      ev.preventDefault();
      const [x, y] = choisi ?? [0, 0];
      choisir(x + pas[0], y + pas[1]);
    });
    montrer();
    zone.append(...tete(ex), cadre, dit);
  }

  function association(ex, zone, verifier, conclure) {
    let actif = null, reste = ex.paires.length;
    const cote = (k) => outils.melanger(ex.paires.map((p, i) => h("button", { class: "option", "aria-pressed": "false", onclick: (ev) => {
      const b = ev.currentTarget;
      if (!actif || actif.k === k) { actif?.b.setAttribute("aria-pressed", "false"); actif = { b, k, i }; b.setAttribute("aria-pressed", "true"); return; }
      const autre = actif, bon = autre.i === i;
      actif = null;
      autre.b.setAttribute("aria-pressed", "false");
      for (const x of [b, autre.b]) { x.disabled = bon; x.classList.add(bon ? "trouve" : "rate"); if (!bon) setTimeout(() => x.classList.remove("rate"), 600); }
      const question = k ? autre.i : i; // le calcul touché, expliqué s'il est mal associé
      aide.replaceChildren(...(bon ? [] : expliquer(ex, ex.paires[question][0]).map((l) => h("p", {}, texte(l)))));
      if (bon && --reste === 0) conclure("juste");
    } }, h("span", { class: "morceaux" }, p[k].map(rendu)))));
    const aide = h("div", { class: "pourquoi", "aria-live": "polite" });
    zone.append(...tete(ex), h("div", { class: "colonnes" }, h("div", {}, cote(0)), h("div", {}, cote(1))), aide);
    verifier(() => {}).remove();
  }

  function ranger(ex, zone, verifier, conclure) {
    const ordre = [], ligne = h("div", { class: "ligne rangement", role: "group", "aria-label": t("Ta réponse") });
    const bouton = verifier(() => { for (const b of zone.querySelectorAll(".mot")) b.disabled = true; conclure(ordre.every((x, i) => x === ex.valeurs[i]) ? "juste" : "faux", { attendu: ex.valeurs.map(texte).join("  <  ") }); });
    const maj = () => { bouton.disabled = ordre.length < ex.valeurs.length; };
    const reserve = h("div", { class: "reserve" }, outils.melanger(ex.valeurs).map((v) => h("button", { class: "mot", onclick: (ev) => {
      const source = ev.currentTarget;
      source.disabled = true;
      source.classList.add("prise");
      ordre.push(v);
      ligne.append(h("button", { class: "mot", "aria-label": t("Retirer {mot}", { mot: texte(v) }), onclick: (e2) => { e2.currentTarget.remove(); ordre.splice(ordre.indexOf(v), 1); source.disabled = false; source.classList.remove("prise"); maj(); } }, rendu(v)));
      maj();
    } }, rendu(v))));
    zone.append(...tete(ex), ligne, reserve);
  }

  function colorier(ex, zone, verifier, conclure) {
    const parts = Array.from({ length: ex.d }, (_, i) => h("button", { "aria-pressed": "false", "aria-label": t("Part {n}", { n: i + 1 }), onclick: (ev) => { const b = ev.currentTarget, plein = b.classList.toggle("pleine"); b.setAttribute("aria-pressed", String(plein)); bouton.disabled = !zone.querySelector(".pleine"); } }));
    const bouton = verifier(() => { for (const b of parts) b.disabled = true; conclure(parts.filter((b) => b.classList.contains("pleine")).length === ex.n ? "juste" : "faux", { attendu: t("{n} parts sur {d}", ex) }); });
    zone.append(...tete(ex), h("div", { class: "visuel" }, h("div", { class: "parts" }, parts)));
  }

  function regler(ex, zone, verifier, conclure) {
    let heures = 12, minutes = 0;
    const cadre = h("div", { class: "visuel" });
    const bouton = verifier(() => { for (const b of zone.querySelectorAll("button")) b.disabled = true; conclure(heures === ex.heures && minutes === ex.minutes ? "juste" : "faux"); });
    const maj = () => cadre.replaceChildren(cadran(heures, minutes));
    const reglage = (nom, moins, plus) => h("div", { class: "reglage" }, h("button", { class: "option", "aria-label": `${nom} −`, onclick: () => { moins(); maj(); bouton.disabled = false; } }, "−"), h("b", {}, nom), h("button", { class: "option", "aria-label": `${nom} +`, onclick: () => { plus(); maj(); bouton.disabled = false; } }, "+"));
    maj();
    zone.append(...tete(ex), cadre, h("div", { class: "reglages-heure" },
      reglage(t("Heures"), () => { heures = ((heures + 10) % 12) + 1; }, () => { heures = (heures % 12) + 1; }),
      reglage(t("Minutes"), () => { minutes = (minutes + 60 - ex.pas) % 60; }, () => { minutes = (minutes + ex.pas) % 60; })));
  }

  function placer(ex, zone, verifier, conclure) {
    const total = Math.round((ex.max - ex.min) / ex.pas), place = (v) => `${((v - ex.min) / (ex.max - ex.min)) * 100}%`;
    const curseur = h("input", { type: "range", min: 0, max: total, step: 1, value: Math.round(total / 2), "aria-label": texte(ex.consigne), oninput: () => { bouton.disabled = false; } });
    const reperes = Array.from({ length: total + 1 }, (_, i) => Math.round((ex.min + i * ex.pas) * 100) / 100);
    const bouton = verifier(() => {
      curseur.disabled = true;
      const juste = Number(curseur.value) === Math.round((ex.reponse - ex.min) / ex.pas);
      ligne.append(h("span", { class: "solution", "--g": place(ex.reponse) }, texte(ex.reponse)));
      conclure(juste ? "juste" : "faux");
    });
    const ligne = h("div", { class: "droite" }, curseur, h("div", { class: "reperes", "aria-hidden": "true" }, reperes.map((v, i) => h("span", { class: i % 5 ? "" : "grand", "--g": place(v) }, i % 5 ? "" : texte(v)))));
    zone.append(...tete(ex), ligne);
  }

  function clavier(ex, zone, verifier, conclure) {
    const PAGE = 8, nom = (n) => nomNote(n, langue(), ex.bemols); // la portée montre huit notes à la fois
    const ecouter = () => jouerSuite(ex.notes, { temps: ex.temps, el: zone });
    const lire = () => { const de = Math.min(Math.floor(rang / PAGE), Math.ceil(ex.notes.length / PAGE) - 1) * PAGE; return portee(ex.notes.slice(de, de + PAGE), rang - de, { temps: ex.temps?.slice(de, de + PAGE), bemols: ex.bemols, cle: ex.cle }); };
    const cachees = ["son", "cache"].includes(ex.afficher);
    let rang = 0, fini = false;
    const guide = h("div", { class: "a-jouer", "aria-live": "polite" });
    const maj = () => guide.replaceChildren(ex.afficher === "portee" ? lire() : h("div", { class: "suite-notes" }, ex.notes.map((n, i) => h("span", { class: i < rang ? "faite" : i === rang ? "suivante" : "" }, cachees && i >= rang ? "?" : nom(n)))));
    const p = piano({ noms: ex.reperes, notes: ex.notes, bemols: ex.bemols, surNote: (n) => {
      taire();
      sonner([frequence(n)], 0.7);
      if (fini) return;
      const bonne = n === ex.notes[rang], b = p.touche(bonne ? n : ex.notes[rang]);
      b.classList.add(bonne ? "jouee" : "attendue");
      if (!bonne) p.touche(n).classList.add("ratee");
      setTimeout(() => b.classList.remove("jouee"), 250);
      if (bonne) rang++;
      maj();
      if (bonne && ex.ensemble && rang % ex.ensemble === 0) setTimeout(() => sonner(ex.notes.slice(rang - ex.ensemble, rang).map(frequence), 1), 250);
      if (bonne && rang < ex.notes.length) return;
      fini = true;
      setTimeout(() => conclure(bonne ? "juste" : "faux", { erreur: { joue: n, voulu: ex.notes[rang], rang }, attendu: ex.notes.map(nom).join(" "), muet: true }), bonne ? 450 : 100);
    } });
    maj();
    zone.append(...tete(ex), ex.titre ? h("p", { class: "traduction" }, texte(ex.titre)) : "", guide,
      ex.afficher !== "cache" && (ex.afficher !== "noms" || ex.titre) ? h("button", { class: "lien ecouter-suite", onclick: ecouter }, outils.icone("son"), t("Écouter")) : "", p.el);
    zone.classList.add("large");
    verifier(() => {}).remove();
    if (ex.afficher === "son") ecouter();
  }

  /* ---------- Échecs ---------- */

  function echCases(ex, zone, verifier, conclure) {
    const p = e.lireFen(ex.fen), choisies = new Set(), seule = ex.cases.length === 1;
    const bouton = verifier(() => {
      const juste = choisies.size === ex.cases.length && ex.cases.every((n) => choisies.has(n));
      b.montrer(p, { bonnes: ex.cases, fausses: [...choisies].filter((n) => !ex.cases.includes(n)) }).figer();
      conclure(juste ? "juste" : "faux", { erreur: { oublis: ex.cases.filter((n) => !choisies.has(n)), enTrop: [...choisies].filter((n) => !ex.cases.includes(n)) }, attendu: ex.cases.map(e.nomCase).sort().join(", ") });
    });
    const b = ech.plateau(p, { reperes: ex.reperes, surCase: (n) => {
      if (seule && !choisies.has(n)) choisies.clear();
      if (!choisies.delete(n)) choisies.add(n);
      b.montrer(p, { marques: [...choisies] });
      bouton.disabled = !choisies.size;
    } });
    zone.append(...tete(ex), b.el);
  }

  const convient = (ex, p, reste) => {
    const mats = ex.but === "mat" ? e.matsEn(p, reste) : [];
    return (c) => {
      const q = e.jouer(p, c);
      switch (ex.but) {
        case "prise": return Boolean(c.prise);
        case "echec": return e.enEchec(q);
        case "roque": return c.roque === ex.cote;
        case "promotion": return c.promotion === e.DAME;
        case "enPassant": return Boolean(c.enPassant);
        case "mat": return mats.some((m) => m.de === c.de && m.vers === c.vers && m.promotion === c.promotion);
        default: return ex.coups.some(([de, vers]) => de === c.de && vers === c.vers) || e.situation(q) === "mat";
      }
    };
  };

  function echCoup(ex, zone, verifier, conclure) {
    let p = e.lireFen(ex.fen), reste = ex.n ?? 1;
    const bas = p.trait;
    const solution = () => e.coupsLegaux(p).find(convient(ex, p, reste));
    const b = ech.plateau(p, { bas, fleche: ex.fleche, surCoup: (c) => {
      const avant = p, bon = convient(ex, p, reste)(c), mieux = solution();
      p = e.jouer(p, c);
      if (!bon) {
        b.montrer(avant, { fausses: [c.vers], fleche: [mieux.de, mieux.vers] }).figer();
        return conclure("faux", { erreur: { p: avant, coup: c, mieux, reste }, attendu: ech.noter(avant, mieux) });
      }
      b.montrer(p, { dernier: [c.de, c.vers] });
      if (ex.but !== "mat" || e.situation(p) === "mat") { b.figer(); return conclure("juste"); }
      reste--;
      b.figer();
      notes([440], 0.08);
      setTimeout(() => {
        const r = e.chercher(p, { profondeur: 2 })[0].coup;
        p = e.jouer(p, r);
        b.montrer(p, { dernier: [r.de, r.vers] });
        b.reveiller();
      }, 500);
    } });
    zone.append(...tete(ex), h("p", { class: "note trait" }, t(bas > 0 ? "Les blancs jouent" : "Les noirs jouent")), b.el);
    const aide = verifier(() => { b.choisir(solution().de); aide.disabled = true; });
    aide.disabled = false;
    aide.classList.add("discret");
    aide.textContent = t("Indice");
  }

  function echEtoile(ex, zone, verifier, conclure) {
    let p = e.lireFen(ex.fen), de = ex.depart, reste = ex.coups;
    const chemin = (q, n, d) => { // un chemin le plus court, pour la correction
      if (!d) return [];
      for (const c of e.coupsLegaux(q)) if (c.de === n) {
        const s = { ...e.jouer(q, c), trait: 1 };
        if (c.vers === ex.etoile) return [c.vers];
        if (d > 1 && (distances(s, c.vers).get(ex.etoile) ?? 99) <= d - 1) return [c.vers, ...chemin(s, c.vers, d - 1)];
      }
      return [];
    };
    const depart = p;
    const b = ech.plateau(p, { etoile: ex.etoile, surCoup: (c) => {
      if (c.de !== de) return b.montrer(p, { etoile: ex.etoile });
      p = { ...e.jouer(p, c), trait: 1 };
      de = c.vers;
      reste--;
      const gagne = de === ex.etoile;
      b.montrer(p, { etoile: gagne ? -1 : ex.etoile, dernier: [c.de, c.vers] });
      if (!gagne && reste) return notes([440], 0.08);
      b.figer();
      conclure(gagne ? "juste" : "faux", { erreur: { p, de }, attendu: chemin(depart, ex.depart, ex.coups).map(e.nomCase).join(" → ") });
    } });
    zone.append(...tete(ex), b.el);
    verifier(() => {}).remove();
  }

  /** Une suite connue : l'élève joue son camp, l'app répond. Les premiers coups peuvent être montrés par une flèche. */
  function echLigne(ex, zone, verifier, conclure) {
    let p = e.lireFen(ex.fen), n = 0, aide = ex.aide;
    const premier = p.trait, texteCoups = [];
    const coup = (uci) => coupDe(p, uci);
    const liste = h("p", { class: "note suite-coups", "aria-live": "polite" });
    const avancer = (c) => {
      const numero = Math.floor((n + (premier < 0 ? 1 : 0)) / 2) + 1;
      texteCoups.push(`${p.trait > 0 ? `${numero}. ` : n ? "" : `${numero}… `}${ech.noter(p, c)}`);
      p = e.jouer(p, c);
      n++;
      liste.textContent = texteCoups.join(" ");
      return [c.de, c.vers];
    };
    let dernier;
    while (n < ex.debut) dernier = avancer(coup(ex.coups[n]));
    const attendre = () => {
      if (n >= ex.coups.length) { b.montrer(p, { dernier }).figer(); return conclure("juste"); }
      if (p.trait === ex.camp) {
        const c = coup(ex.coups[n]);
        b.montrer(p, { dernier, fleche: aide-- > 0 ? [c.de, c.vers] : undefined });
        indice.disabled = false;
        return b.reveiller();
      }
      b.montrer(p, { dernier }).figer();
      setTimeout(() => { if (!b.el.isConnected) return; dernier = avancer(coup(ex.coups[n])); attendre(); }, 450);
    };
    const b = ech.plateau(p, { bas: ex.camp, surCoup: (c) => {
      const bon = coup(ex.coups[n]);
      indice.disabled = true;
      if (c.de !== bon.de || c.vers !== bon.vers) {
        b.montrer(p, { fausses: [c.vers], fleche: [bon.de, bon.vers] }).figer();
        return conclure("faux", { erreur: { p, coup: c, mieux: bon }, attendu: ech.noter(p, bon) });
      }
      dernier = avancer(c);
      notes([440], 0.06);
      attendre();
    } });
    const indice = verifier(() => { const c = coup(ex.coups[n]); b.montrer(p, { dernier, fleche: [c.de, c.vers] }); indice.disabled = true; });
    indice.classList.add("discret");
    indice.textContent = t("Indice");
    zone.append(...tete(ex), h("p", { class: "note trait" }, t(ex.camp > 0 ? "Tu joues les blancs" : "Tu joues les noirs")), b.el, liste);
    attendre();
  }

  function echFinale(ex, zone, verifier, conclure) {
    let p = e.lireFen(ex.fen), coups = 0, partie = 0;
    const compte = h("p", { class: "note trait", role: "status" });
    const dire = () => { compte.textContent = t("Coup {n} sur {total}", { n: Math.min(coups + 1, 40), total: 40 }); };
    const arreter = (gagne, raison, fin) => { b.figer(); conclure(gagne ? "juste" : "faux", { erreur: { p, fin }, attendu: raison, titre: gagne ? undefined : t("Pas cette fois"), passer: true }); };
    const b = ech.plateau(p, { surCoup: async (c) => {
      p = e.jouer(p, c);
      coups++;
      b.montrer(p, { dernier: [c.de, c.vers] });
      b.figer();
      const s = e.situation(p);
      if (s === "mat") return arreter(true);
      if (s === "pat") return arreter(false, t("C'est pat : le roi noir ne peut plus bouger."), "pat");
      if (s === "nulle" || coups >= 40) return arreter(false, t("La partie est nulle."), s === "nulle" ? "nulle" : "coups");
      const n = partie, r = await robot({ fen: e.ecrireFen(p), niveau: 3 });
      if (n !== partie || !b.el.isConnected) return;
      p = e.jouer(p, r);
      b.montrer(p, { dernier: [r.de, r.vers] });
      if (e.situation(p) === "nulle") return arreter(false, t("La partie est nulle."), "nulle");
      dire();
      b.reveiller();
    } });
    dire();
    const recommencer = verifier(() => { partie++; p = e.lireFen(ex.fen); coups = 0; dire(); b.reveiller(); b.montrer(p); });
    recommencer.disabled = false;
    recommencer.classList.add("discret");
    recommencer.textContent = t("Recommencer");
    zone.append(...tete(ex), compte, b.el);
  }

  const GENRES = { qcm, nombre, point, association, ranger, colorier, regler, placer, clavier, "ech-cases": echCases, "ech-coup": echCoup, "ech-etoile": echEtoile, "ech-finale": echFinale, "ech-ligne": echLigne };
  return { GENRES, texte, insecable, ech, piano, jouerSuite, visuel };
}
