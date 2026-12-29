import * as c from "./core.js";
import { MATIERES, leconsDe as leconsMatiere, tirerLecon, retrouver } from "./matieres.js";
import { creerMatieres } from "./ui-matieres.js";
import { expliquer as pourquoi } from "./explications.js";
import { creerJeux } from "./ui-jeux.js";
import { fichierRappel, lienGoogle } from "./rappel.js";
import { suivreRetour } from "./navigation.js";
import { ecouterInstallation, installer, moyen } from "./installation.js";

const VERSION = "1.21.1"; // la même que dans package.json
const CLE = "leopo";
const ANCIENNE_CLE = "parlotte"; // le nom de l'app jusqu'à la version 1.16.0 : sa progression est reprise
const COULEURS = ["violet", "jaune", "rose", "indigo", "orange", "prune"];
const DECALAGES = [0, 1, 1.5, 1, 0, -1, -1.5, -1]; // le chemin serpente, en demi-pas
const app = document.querySelector("#app");
let textes, cours, index, histoires, grammaire, etat;
let dico = new Map(); // textes de l'app dans la langue de départ
let onglet = "menu";
let problemes = []; // positions d'échecs, lues au démarrage
let sectionVue = null; // section affichée ; null : celle de la prochaine leçon

/* ---------- Petits outils ---------- */

/** En français, « ? » ou « ! » ne doit jamais se retrouver seul au début d'une ligne. */
const coller = (e) => (typeof e === "string" ? e.replace(/ (?=[?!:;»%])/g, "\u00a0").replace(/« /g, "«\u00a0") : e);

/** Crée un élément. Les textes passent toujours par des nœuds texte, jamais par du HTML. */
function h(nom, props = {}, ...enfants) {
  const el = document.createElement(nom);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false || v === null) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k.startsWith("--")) el.style.setProperty(k, v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...enfants.flat().filter((e) => e !== null && e !== undefined && e !== false).map(coller));
  return el;
}

/** Dessins fixes écrits ici même, sans donnée extérieure. */
function svg(contenu, classe, boite = "0 0 24 24") {
  const s = h("span", { class: classe, "aria-hidden": "true" });
  s.innerHTML = `<svg viewBox="${boite}">${contenu}</svg>`;
  return s;
}

const ICONES = {
  etoile: '<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17.1l-5.9 3.2 1.3-6.5L2.5 9.3l6.6-.8z"/>',
  coche: '<path d="M4.5 12.5l5 5 10-11" fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>',
  livre: '<path d="M3 5c3-1.4 6-1.2 8 .5v14c-2-1.6-5-1.8-8-.5zM21 5c-3-1.4-6-1.2-8 .5v14c2-1.6 5-1.8 8-.5z"/>',
  bulle: '<path d="M6 3h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-7l-5 4.5V17a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z"/>',
  crayon: '<path d="M3 21l1.200-5.500L15.500 4.200a2.400 2.400 0 0 1 3.400 0l.900.900a2.400 2.400 0 0 1 0 3.400L8.500 19.800z"/>',
  coupe: '<path d="M7 3h10v2h4v3a5 5 0 0 1-4.6 5A5.500 5.500 0 0 1 13 15.400V18h4v3H7v-3h4v-2.600A5.500 5.500 0 0 1 7.600 13 5 5 0 0 1 3 8V5h4zM5 7v1a3 3 0 0 0 2 2.800V7zm12 3.800A3 3 0 0 0 19 8V7h-2z"/>',
  coffre: '<path d="M6 4h12a4 4 0 0 1 4 4v3h-7V9.500H9V11H2V8a4 4 0 0 1 4-4zM2 13h7v2.500h6V13h7v7H2z"/>',
  son: '<path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.500a5 5 0 0 1 0 7M18.500 5.500a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
  chemin: '<path d="M7 21h9a4 4 0 0 0 0-8H8a4 4 0 0 1 0-8h9" fill="none" stroke="currentColor" stroke-width="3.400" stroke-linecap="round"/><circle cx="18" cy="5" r="3"/><circle cx="6" cy="21" r="2.500"/>',
  haltere: '<path d="M2 9h3v6H2zM5.500 6h4v12h-4zM9.500 10.500h5v3h-5zM14.500 6h4v12h-4zM19 9h3v6h-3z"/>',
  cible: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="12" cy="12" r="4"/>',
  profil: '<circle cx="12" cy="7.500" r="4.500"/><path d="M3 21a9 8 0 0 1 18 0z"/>',
  flamme: '<path d="M12.500 1.500c.800 4-5.500 6.500-5.500 12a6 6 0 0 0 12 .500c0-3-1.500-5-2.500-6-.300 1.500-1 2.300-2 2.700.500-3.500 0-7-2-9.200z"/>',
  menu: '<rect x="3" y="3" width="8" height="8" rx="2.500"/><rect x="13" y="3" width="8" height="8" rx="2.500"/><rect x="3" y="13" width="8" height="8" rx="2.500"/><rect x="13" y="13" width="8" height="8" rx="2.500"/>',
  grille: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.500 5.500l-2.700 6.300-6.300 2.700 2.700-6.300z"/>',
  echecs: '<path d="M7 19c0-5 4.500-5.500 4.500-8.500-1.800 0-3 2-5.200 2.200C5 12.800 4.200 11.300 4.800 10L8.500 5.500 8.800 2l3 2c4.500 0 6.700 4 6.700 9 0 2.500-.5 4.500-1 6zM5.500 20h13v2.500h-13z"/>',
  maths: '<path d="M5 3h5v2.500H5zM14 3h5v2.500h-5zM6.200 11.500L4.500 13.200 6.300 15l-1.800 1.800 1.700 1.700L8 16.700l1.800 1.800 1.700-1.700L9.700 15l1.800-1.800-1.700-1.700L8 13.300zM14 13h6v2h-6zM14 16.500h6v2h-6z"/>',
  musique: '<path d="M9 4l11-2.500v14a3.500 3 0 1 1-2.500-2.900V7.200L11.500 8.600v9.400A3.500 3 0 1 1 9 15.100z"/>',
  chrono: '<path d="M9 1h6v2.500H9zM12 5a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zm1.300 9.500h-2.600V8.500h2.600z"/>',
  cartes: '<path d="M8 3h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-1V8a2 2 0 0 0-2-2H6V5a2 2 0 0 1 2-2z"/><rect x="3" y="8" width="13" height="13" rx="2"/>',
  croix: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  bas: '<path d="M6 9.500l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  avant: '<path d="M14.500 5.500L8 12l6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  suite: '<path d="M9.500 5.500L16 12l-6.500 6.500" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  reglages: '<path d="M3 7h9M19 7h2M3 17h2M12 17h9" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><circle cx="15.500" cy="7" r="3.400"/><circle cx="8.500" cy="17" r="3.400"/>',
  ampoule: '<path d="M12 2a7 7 0 0 0-4.2 12.6c.7.5 1.2 1.3 1.2 2.1V17h6v-.3c0-.8.5-1.6 1.2-2.1A7 7 0 0 0 12 2ZM9 19h6v1.2A1.8 1.8 0 0 1 13.2 22h-2.4A1.8 1.8 0 0 1 9 20.200z"/>',
  drapeau: '<path d="M5 2.500a1.200 1.200 0 0 1 1.200 1.200V4h11.600a1 1 0 0 1 .8 1.600L16 9l2.600 3.400a1 1 0 0 1-.8 1.600H6.200v6.800a1.200 1.200 0 0 1-2.400 0V3.700A1.200 1.200 0 0 1 5 2.500z"/>',
  retour: '<path d="M12 4a8 8 0 1 1-7.700 10.200l2.700-.8A5.200 5.200 0 1 0 12 6.800V10L6 5.500 12 1z"/>',
  coffret: '<path d="M4 3h16v13H4zM9 18h6l1.500 3h-9z"/>',
  eclair: '<path d="M14 1L4 14h6l-1.500 9L20 9.500h-6.500z"/>',
};
const icone = (nom) => svg(ICONES[nom], `icone i-${nom}`);

/** Le léopard de Leopo. Chaque humeur est une image du dossier mascotte/. */
const HUMEURS = ["bonjour", "rire", "cool", "amour", "fache", "pense", "surpris", "pleure", "dort", "hourra"];
const mascotte = (humeur = "bonjour") => h("img", { class: `mascotte ${humeur}`, src: `mascotte/${humeur}.webp`, alt: "" });

/** Trois humeurs ont aussi une animation, jouée une fois. Sans elle (pas encore chargée, mouvements réduits), on garde l'image fixe. */
const ANIMEES = ["hourra", "pleure", "fache"];
const animations = new Map();
function mascotteAnimee(humeur) {
  const img = mascotte(humeur);
  const film = animations.get(humeur);
  if (!film || matchMedia("(prefers-reduced-motion: reduce)").matches) return img;
  img.classList.add("animee");
  img.src = URL.createObjectURL(film); // une adresse neuve à chaque fois : sinon l'animation déjà jouée reste sur sa dernière image
  img.addEventListener("load", () => URL.revokeObjectURL(img.src), { once: true });
  return img;
}

/** Un texte de l'app dans la langue de départ. La clé est le texte français ; « {n} » est remplacé par sa valeur. */
const t = (cle, valeurs = {}) => (dico.get(cle) ?? cle).replace(/\{(\w+)\}/g, (_, nom) => valeurs[nom]);
/** Zéro se met au singulier en français et en portugais, au pluriel dans les autres langues. */
const compter = (n, un, plusieurs) => t((["fr", "pt"].includes(etat.depart) ? n < 2 : n === 1) ? un : plusieurs, { n });
/** « Guide : Saluer » : seul le français met une espace avant les deux-points. */
const avecTitre = (nom, titre) => `${t(nom)}${etat.depart === "fr" ? "\u00a0" : ""}: ${titre}`;
const langueApprise = () => t(infos().court);
const infos = () => c.LANGUES[etat.langue];
const mien = () => c.progres(etat, c.coursOuvert(etat));
/** L'état est remplacé, jamais modifié sur place, par les jeux et les leçons. */
const changer = (nouveau) => { etat = nouveau; sauver(); };

/** Le parcours ouvert, une langue ou une matière, sous la même forme. */
function parcours() {
  const { matiere } = etat;
  if (matiere) return { unites: MATIERES[matiere].UNITES, lecons: leconsMatiere, nom: t(MATIERES[matiere].nom), couleur: MATIERES[matiere].couleur };
  return { unites: cours.unites, lecons: c.leconsDe, nom: t(infos().nom), couleur: "violet" };
}
/** Où en est un cours : leçons faites, total et prochaine leçon. */
function avancement(cle) {
  const { lecons } = c.progres(etat, cle);
  const m = MATIERES[cle];
  const toutes = m ? m.UNITES.flatMap((u) => leconsMatiere(u).map((l) => ({ ...l, unite: u }))) : cle === etat.langue ? cours.unites.flatMap((u) => c.leconsDe(u).map((l) => ({ ...l, unite: u }))) : [];
  return { faites: toutes.filter((l) => lecons[l.id]).length, total: toutes.length, prochaine: toutes.find((l) => !lecons[l.id]) };
}

/* ---------- Sauvegarde sur l'appareil ---------- */

function charger() {
  const texte = localStorage.getItem(CLE) ?? localStorage.getItem(ANCIENNE_CLE);
  if (!texte) {
    const preferees = (navigator.languages ?? []).map((l) => l.slice(0, 2));
    return { ...c.etatInitial(), depart: preferees.find((l) => c.DEPARTS.includes(l)) ?? "fr" };
  }
  try {
    return c.lireSauvegarde(texte);
  } catch {
    localStorage.setItem(CLE + "-abimee", texte); // on garde une copie plutôt que de l'écraser
    return c.etatInitial();
  }
}

/** Demande au navigateur de ne pas effacer la progression pour faire de la place. Il répond oui ou non. */
let protection = null;
function protegerProgression() {
  protection ??= (async () => await navigator.storage?.persisted?.() || Boolean(await navigator.storage?.persist?.()))().catch(() => false);
  return protection;
}

function sauver() {
  try {
    localStorage.setItem(CLE, JSON.stringify(etat));
    if (etat.xp) protegerProgression(); // seulement après une première leçon : certains navigateurs posent la question
  } catch {
    dialogue(t("Progression non enregistrée"), t("Ton navigateur refuse d'enregistrer. Vérifie l'espace libre ou quitte la navigation privée."));
  }
}

function choisirLangue(code) {
  const { depart } = etat;
  etat.langue = code;
  const { courte } = c.LANGUES[code];
  cours = c.lireCours(textes.cours, code, { depart, ajout: textes[code] });
  // Les explications et leurs exercices n'existent que dans certaines langues de départ.
  const explications = { fr: ["grammaire", "exercices"], en: ["grammaire-en", "exercices-en"] }[depart];
  grammaire = explications ? c.lireGrammaire(textes[explications[0]], code) : new Map();
  if (explications) c.ajouterExercices(cours, textes[explications[1]]);
  histoires = c.lireHistoires(textes.histoires, code, depart, courte ? textes["histoires-courtes"] : undefined);
  index = new Map([...c.indexer(cours), ...c.motsDesHistoires(histoires)]);
  sectionVue = null;
  sauver();
}

/** Change la langue de départ. La progression ne bouge pas : elle est rangée par langue apprise. */
function choisirDepart(code) {
  etat.depart = code;
  dico = c.lireTraductions(textes.traductions, code);
  document.documentElement.lang = code;
  if (etat.langue === code) etat.langue = null;
  if (etat.langue) choisirLangue(etat.langue);
}

/* ---------- Voix et sons ---------- */

// macOS propose aussi des voix de fantaisie : on préfère les voix naturelles, on évite les autres.
const NATURELLES = /premium|enhanced|améliorée|siri|samantha|ava|allison|paulina|m[oó]nica|anna|alice|federica|luciana|am[eé]lie|thomas|aur[eé]lie|xander|ellen|klara|alva|zosia|ioana|montse/i;
const FANTAISIE = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;

/** Voix locales seulement : certaines voix envoient le texte à un service en ligne. */
function voix() {
  if (etat.matiere || !etat.langue) return undefined;
  const note = (v) => {
    const rang = infos().voix.indexOf(v.lang.replace("_", "-"));
    return (NATURELLES.test(v.name) ? 20 : FANTAISIE.test(v.name) ? 0 : 10) + (rang < 0 ? 0 : 5 - rang);
  };
  return (window.speechSynthesis?.getVoices() ?? [])
    .filter((v) => v.localService && v.lang.toLowerCase().startsWith(etat.langue))
    .sort((x, y) => note(y) - note(x))[0];
}

function dire(texte, vitesse = 0.9, hauteur = 1) {
  const v = voix();
  if (!v || !etat.son) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  Object.assign(u, { voice: v, lang: v.lang, rate: vitesse, pitch: hauteur });
  speechSynthesis.speak(u);
}

let audio;
/** Petites notes fabriquées par le navigateur : aucun fichier son. */
function notes(frequences, duree = 0.11) {
  if (!etat.son) return;
  try {
    audio ??= new AudioContext();
    frequences.forEach((f, i) => {
      const t = audio.currentTime + i * duree;
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + duree * 2);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + duree * 2);
    });
  } catch { /* pas de son sur cet appareil */ }
}

/** Des notes jouées ensemble, même quand les sons de l'app sont coupés : la musique s'écoute. */
function sonner(frequences, duree = 0.8) {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
    for (const f of frequences) {
      const debut = audio.currentTime, g = audio.createGain();
      g.gain.setValueAtTime(0.0001, debut);
      g.gain.exponentialRampToValueAtTime(0.22 / Math.sqrt(frequences.length), debut + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, debut + duree);
      g.connect(audio.destination);
      for (const [rang, force] of [[1, 1], [2, 0.35], [3, 0.12]]) { // quelques harmoniques : le son rappelle un piano
        const o = audio.createOscillator(), dose = audio.createGain();
        dose.gain.value = force;
        o.frequency.value = f * rang;
        o.connect(dose).connect(g);
        o.start(debut);
        o.stop(debut + duree);
      }
    }
  } catch { /* pas de son sur cet appareil */ }
}

/* ---------- L'ordinateur qui joue aux échecs ---------- */

let ouvrier;
const attentes = new Map();
/** Pose une question au joueur automatique, dans un fil séparé. */
function robot(demande) {
  if (!ouvrier) {
    ouvrier = new Worker("src/robot.js", { type: "module" });
    ouvrier.onmessage = ({ data: { id, resultat } }) => { attentes.get(id)?.(resultat); attentes.delete(id); };
  }
  return new Promise((r) => { const id = Math.random(); attentes.set(id, r); ouvrier.postMessage({ id, ...demande }); });
}

/* ---------- Cadre : onglets, compteurs, panneau ---------- */

const ONGLETS = [
  ["menu", "Menu", "menu", () => pageMenu()],
  ["parcours", "Parcours", "chemin", () => pageParcours()],
  ["reviser", "S'exercer", "haltere", () => pageReviser()],
  ["histoires", "Histoires", "livre", () => pageHistoires()], // sur téléphone, on y va par le menu
  ["defis", "Défis", "cible", () => pageDefis()],
  ["profil", "Profil", "profil", () => pageProfil()],
  ["reglages", "Réglages", "reglages", () => pageReglages()], // sur téléphone, on y va par le profil
];

const PARENTS = { histoires: "menu", reglages: "profil" }; // l'onglet éclairé sur téléphone, où ces pages n'ont pas le leur
let noterPage = () => {};

function aller(nom) {
  const change = nom !== onglet;
  onglet = nom;
  accueil();
  noterPage(onglet);
  if (change) app.querySelector(".page, .parcours")?.classList.add("arrive");
}

function accueil() {
  if (!c.coursOuvert(etat)) return bienvenue();
  if (onglet === "histoires" && etat.matiere) onglet = "menu";
  const { matiere } = etat;
  const [, , , page] = ONGLETS.find(([id]) => id === onglet);
  document.body.className = "";
  app.replaceChildren(h("div", { class: "cadre" },
    h("nav", { class: "onglets", "aria-label": t("Navigation") },
      h("div", { class: "marque" }, mascotte(), h("span", {}, "Leopo")),
      ONGLETS.filter(([id]) => id !== "histoires" || !matiere).map(([id, texte, ic]) =>
        h("button", { class: `vers-${id} ${PARENTS[onglet] === id ? "parent" : ""}`, "aria-current": id === onglet ? "page" : undefined, onclick: () => aller(id) }, icone(ic), h("span", {}, t(texte))))),
    h("div", { class: `corps corps-${onglet}` }, h("div", { class: "centre" },
      h("header", { class: "compteurs" },
        h("button", { class: "cours-ouvert", onclick: menuCours, "aria-label": t("Cours : {nom}. Changer", { nom: parcours().nom }) },
          matiere ? h("span", { class: `pastille ${MATIERES[matiere].couleur}` }, icone(MATIERES[matiere].icone)) : h("span", { class: "drapeau" }, infos().drapeau), h("b", {}, parcours().nom), icone("bas")),
        h("span", { class: "serie", title: t("jours de suite") }, icone("flamme"), h("b", {}, String(c.serie(etat.jours, c.jourLocal()))), h("span", { class: "masque" }, ` ${t("jours de suite")}`)),
        h("span", { class: "xp", title: t("points") }, icone("eclair"), h("b", {}, String(etat.xp)), h("span", { class: "masque" }, ` ${t("points")}`))),
      page()),
    ["defis", "profil", "reglages"].includes(onglet) ? null : h("aside", { class: "cote" }, h("div", {}, carteObjectif(), carteDefis())))));
  document.title = onglet === "menu" ? "Leopo" : `${t(ONGLETS.find(([id]) => id === onglet)[1])} – Leopo`;
  scrollTo(0, 0);
  if (onglet === "parcours") document.querySelector(".pas.actuel")?.scrollIntoView({ block: "center" });
}

function listeLangues(action) {
  return h("div", { class: "langues" }, Object.entries(c.LANGUES).filter(([code]) => code !== etat.depart).map(([code, l]) => {
    const faites = Object.keys(c.progres(etat, code).lecons).length;
    return h("button", { class: "langue", "data-code": code, "aria-pressed": String(code === etat.langue), onclick: () => action(code) },
      h("span", { class: "drapeau", "aria-hidden": "true" }, l.drapeau), h("b", {}, t(l.nom)),
      faites ? h("small", {}, compter(faites, "{n} leçon", "{n} leçons")) : null);
  }));
}

/** « Je parle … » : la langue de l'app, des traductions et des consignes. */
function choixDepart(apres) {
  const liste = h("select", { onchange: () => { choisirDepart(liste.value); sauver(); apres(); } },
    c.DEPARTS.map((code) => h("option", { value: code, lang: code, selected: code === etat.depart }, `${c.LANGUES[code].drapeau} ${c.LANGUES[code].propre}`)));
  return h("label", { class: "depart" }, h("span", {}, t("Je parle")), liste);
}

const etudier = (code) => { etat.matiere = null; choisirLangue(code); aller("parcours"); };
const ouvrirMatiere = (cle) => { sectionVue = null; changer({ ...etat, matiere: cle }); aller("parcours"); };

const listeMatieres = (action) => h("div", { class: "matieres" }, Object.entries(MATIERES).map(([cle, m]) => {
  const { faites, total } = avancement(cle);
  return h("button", { class: "matiere", "data-matiere": cle, "aria-pressed": String(etat.matiere === cle), onclick: () => action(cle) },
    h("span", { class: `pastille ${m.couleur}` }, icone(m.icone)), h("span", { class: "resume" }, h("b", {}, t(m.nom)), h("small", {}, t(m.texte)),
      faites ? h("progress", { max: total, value: faites, "aria-label": t("Avancement") }) : null));
}));

function bienvenue() {
  document.body.className = "";
  app.replaceChildren(h("div", { class: "bienvenue" }, mascotte("bonjour"),
    h("h1", {}, t("Que veux\u2011tu apprendre ?")), choixDepart(accueil), h("h2", {}, t("Une langue")), listeLangues(etudier), h("h2", {}, t("Une matière")), listeMatieres(ouvrirMatiere)));
}

function menuCours() {
  const d = dialogue(t("Changer de cours"), h("div", { class: "pile" },
    listeMatieres((cle) => { d.close(); ouvrirMatiere(cle); }), h("h3", {}, t("Langues")),
    choixDepart(() => { d.close(); accueil(); if (c.coursOuvert(etat)) menuCours(); }),
    listeLangues((code) => { d.close(); etudier(code); })));
}

/* ---------- Menu ---------- */

/** Une carte du menu : un dessin, un titre et une courte description. */
const carte = (couleur, ic, titre, texte, action) => h("button", { class: "raccourci", onclick: action }, h("span", { class: `pastille ${couleur}` }, icone(ic)), h("span", { class: "resume" }, h("b", {}, titre), h("small", {}, texte)));
const raccourcis = (...liste) => h("div", { class: "raccourcis" }, liste);
/** Un jeu d'une matière ouvre d'abord cette matière : les points vont au bon cours. */
const dans = (cle, jouer) => () => { if (etat.matiere !== cle) changer({ ...etat, matiere: cle }); jouer(); };
const leconSuivante = (cle) => {
  const { prochaine } = avancement(cle);
  if (prochaine) lancerLecon(prochaine.unite, prochaine);
  else aller("parcours");
};

function pageMenu() {
  const cle = c.coursOuvert(etat), { faites, total, prochaine } = avancement(cle), p = parcours();
  const jour = c.jourLocal();
  return h("div", { class: "page menu" },
    h("section", { class: `reprise ${p.couleur}` }, h("div", {}, h("p", {}, p.nom), h("h1", {}, prochaine ? t(prochaine.unite.titre) : t("Cours terminé !")),
      h("p", {}, prochaine ? t("{faites} leçons sur {total}", { faites, total }) : t("Tu peux refaire toutes les leçons.")), h("progress", { max: total, value: faites, "aria-label": t("Avancement") })),
      mascotte(prochaine ? "bonjour" : "hourra"), h("button", { class: "bouton", onclick: () => leconSuivante(cle) }, t(prochaine ? (faites ? "Continuer" : "Commencer") : "Voir le parcours"))),
    h("div", { class: "apercu" }, carteObjectif(), carteDefis()), // sur grand écran, le panneau de côté les montre déjà
    h("h2", {}, t("Matières")),
    h("div", { class: "matieres" }, h("button", { class: "matiere", "data-matiere": "langues", "aria-pressed": String(!etat.matiere), onclick: () => (etat.langue ? etudier(etat.langue) : menuCours()) },
      etat.langue ? h("span", { class: "pastille drapeau" }, infos().drapeau) : h("span", { class: "pastille violet" }, icone("bulle")),
      h("span", { class: "resume" }, h("b", {}, t("Langues")), h("small", {}, etat.langue ? t(infos().nom) : t("Onze langues, avec grammaire et histoires")))),
    ...listeMatieres(ouvrirMatiere).children),
    h("h2", {}, t("Jeux")),
    raccourcis(
      carte("prune", "echecs", t("Partie d'échecs"), etat.partie ? t("Reprendre la partie en cours") : t("Contre l'ordinateur, en cinq niveaux"), dans("echecs", etat.partie ? jeux.reprendre : jeux.nouvellePartie)),
      carte("prune", "cible", t("Problème du jour"), t(etat.stats.problemes.includes(jour) ? "Résolu aujourd'hui" : "Une position d'échecs à trouver"), dans("echecs", jeux.jouerProbleme)),
      carte("rose", "chrono", t("Calcul éclair"), t("60 secondes contre la montre"), dans("maths", jeux.chrono)),
      carte("indigo", "musique", t("Clavier libre"), t("Joue les notes que tu veux"), dans("musique", jeux.clavierLibre)),
      etat.langue && !etat.matiere ? carte("orange", "livre", t("Histoires"), t("Des dialogues à écouter et à comprendre"), () => aller("histoires")) : ""),
    h("h2", {}, t("Mon suivi")),
    raccourcis(carte("jaune", "cible", t("Défis"), t("Ceux du jour et celui du mois"), () => aller("defis")), carte("vert", "coupe", t("Succès"), t("{n} paliers atteints", { n: c.succes(etat, jour).reduce((n, s) => n + s.atteints, 0) }), () => { aller("defis"); document.querySelector("#succes")?.scrollIntoView(); }),
      carte("violet", "profil", t("Profil et réglages"), t("Statistiques, objectif, apparence"), () => aller("profil"))));
}

/* ---------- Parcours ---------- */

function pageParcours() {
  const { lecons, coffres } = mien();
  const { unites, lecons: leconsDe } = parcours();
  const toutes = unites.flatMap((u) => leconsDe(u).map((l) => ({ id: l.id, section: u.section })));
  const prochaine = toutes.find((l) => !lecons[l.id]);
  const sections = [...new Set(unites.map((u) => u.section))];
  const vue = sectionVue ?? prochaine?.section ?? sections[0];
  let rang = 0;

  // Une matière peut avoir des dizaines de sections : on n'en montre qu'une, et la liste s'ouvre à la demande.
  const place = sections.indexOf(vue), voir = (s) => { sectionVue = s; accueil(); };
  const voisine = (sens, nom, ic) => h("button", { class: "rond-discret", "aria-label": nom, title: nom, disabled: !sections[place + sens], onclick: () => voir(sections[place + sens]) }, icone(ic));
  const listeSections = () => {
    const d = dialogue(t("Toutes les sections"), h("div", { class: "liste-sections" }, sections.map((s, k) => {
      const siennes = toutes.filter((l) => l.section === s), faites = siennes.filter((l) => lecons[l.id]).length;
      return h("button", { "aria-current": s === vue ? "true" : undefined, onclick: () => { d.close(); voir(s); } },
        h("span", { class: "numero" }, faites === siennes.length ? icone("coche") : String(k + 1)), h("b", {}, t(s)), h("small", {}, `${faites}/${siennes.length}`));
    })));
    d.querySelector("[aria-current]")?.scrollIntoView({ block: "center" });
  };
  const choixSection = sections.length > 1 && h("div", { class: "sections", role: "group", "aria-label": t("Sections") },
    voisine(-1, t("Section précédente"), "avant"),
    h("button", { class: "section-vue", "aria-haspopup": "dialog", onclick: listeSections }, h("small", {}, t("Section {n} sur {total}", { n: place + 1, total: sections.length })), h("b", {}, t(vue), icone("bas"))),
    voisine(1, t("Section suivante"), "suite"));

  return h("div", { class: "parcours" }, choixSection, unites.map((u, i) => {
    if (u.section !== vue) return null;
    const liste = leconsDe(u);
    const faites = liste.filter((l) => lecons[l.id]).length;
    const pas = liste.map((lecon, n) => {
      const { id, nom, genre } = lecon;
      const faite = Boolean(lecons[id]);
      const actuel = id === prochaine?.id;
      const ferme = !faite && !actuel;
      const ic = genre === "bilan" ? "coupe" : faite ? "coche" : { mots: "etoile", conjugaison: "crayon", grammaire: "livre", phrases: "bulle", decouverte: "etoile", entrainement: "haltere", approfondir: "cible" }[genre];
      return h("li", { class: `pas ${faite ? "fait" : ""} ${actuel ? "actuel" : ""} ${ferme ? "ferme" : ""}`},
        actuel ? h("span", { class: "invite", "aria-hidden": "true" }, t(Object.keys(lecons).length ? "Continuer" : "Commencer")) : null,
        h("button", {
          class: "rond", "aria-label": `${t("{unite}, leçon {n} : {nom}", { unite: t(u.titre), n: n + 1, nom: t(nom) })}${faite ? `, ${t("terminée")}` : actuel ? `, ${t("prochaine leçon")}` : ""}`,
          onclick: () => ouvrirPas(u, lecon, { rang: n + 1, total: liste.length, faite, ferme, couleur: COULEURS[i % COULEURS.length] }),
        }, icone(ic)));
    });
    const pret = faites >= 3;
    const ouvert = Boolean(coffres[u.id]);
    pas.splice(3, 0, h("li", { class: `pas coffre ${ouvert ? "ouvert" : pret ? "pret" : "ferme"}` },
      h("button", {
        class: "rond", "aria-label": t(ouvert ? "Coffre déjà ouvert" : pret ? "Coffre à ouvrir" : "Coffre fermé"),
        onclick: () => {
          if (ouvert) return;
          if (!pret) return void dialogue(t("Coffre fermé"), t("Termine trois leçons de cette unité pour l'ouvrir."));
          etat = c.ouvrirCoffre(etat, u.id);
          sauver();
          notes([523, 659, 784, 1047]);
          accueil();
          dialogue(t("Coffre ouvert !"), h("div", { class: "cadeau" }, mascotte("amour"), h("p", {}, t("Tu gagnes {n} points.", { n: c.COFFRE }))), [[t("Merci !")]]);
        },
      }, icone("coffre"))));
    const milieu = DECALAGES[(rang + 2) % 8] + DECALAGES[(rang + 3) % 8];
    for (const el of pas) el.style.setProperty("--x", DECALAGES[rang++ % 8]);
    return h("section", { class: `unite ${COULEURS[i % COULEURS.length]}` },
      h("div", { class: "banniere" },
        h("div", {}, h("p", {}, t("Unité {n}", { n: i + 1 })), h("h2", {}, t(u.titre))),
        h("button", { onclick: () => guide(u) }, icone("livre"), t("Guide"))),
      h("div", { class: "chemin" },
        h("ol", {}, pas),
        h("div", { class: `compagnon ${milieu > 0 ? "gauche" : "droite"}` }, mascotte(faites === liste.length ? "cool" : ["bonjour", "hourra", "rire"][i % 3]))));
  }));
}

function ouvrirPas(u, lecon, { rang, total, faite, ferme, couleur }) {
  const lancer = () => lancerLecon(u, lecon);
  const precision = lecon.genre === "conjugaison" ? `${t(lecon.nom)}, ${t(u.conjugaison)}` : lecon.genre === "grammaire" && !etat.matiere ? `${t(lecon.nom)}, ${grammaire.get(u.id).titre || t(u.conjugaison)}` : t(lecon.nom);
  const d = dialogue(t(u.titre), h("p", {}, t("Leçon {n} sur {total} : {nom}.", { n: rang, total, nom: precision }), ferme ? ` ${t("Tu n'as pas encore fait les leçons d'avant.")}` : ""), [
    [t(faite ? "Refaire la leçon" : ferme ? "Y aller quand même" : "Commencer"), lancer], [t("Fermer")],
  ]);
  d.classList.add(couleur, "carte");
}

/** Une phrase dans la langue apprise, à écouter, avec sa traduction. */
const ligne = (x) => h("li", {},
    h("button", { class: "ecoute", "aria-label": t("Écouter : {texte}", { texte: x.cible }), onclick: () => dire(x.cible) }, icone("son")),
    h("div", {}, h("b", { lang: etat.langue }, x.cible), h("span", {}, x.source)));

/** L'explication de l'unité, puis les six formes de son verbe si elle en a un. */
function grammaireDe(u) {
  const note = grammaire.get(u.id);
  return [
    note ? [h("p", { class: "explication" }, note.morceaux.map((m) => (m.etranger ? h("b", { lang: etat.langue }, m.texte) : m.texte))),
      h("ul", { class: "exemples" }, note.exemples.map(ligne))] : [],
    // Une forme trop longue pour une demi-largeur de téléphone passe sur une seule colonne.
    u.formes.length ? h("ul", { class: `verbe ${u.formes.some((f) => c.mots(f.cible).some((m) => m.length > 10)) ? "long" : ""}` }, u.formes.map(ligne)) : [],
  ].flat();
}

/** Avant la première leçon d'une matière : l'idée à retenir, puis les exercices. */
function presenter(u, commencer) {
  const bouton = h("button", { class: "bouton", onclick: commencer }, t("Commencer les exercices"));
  document.body.className = "en-lecon";
  app.replaceChildren(h("div", { class: "lecon" }, h("div", { class: "barre" }, h("button", { class: "fermer", "aria-label": t("Quitter"), onclick: accueil }, icone("croix"))),
    h("div", { class: "exercice" }, h("h1", {}, t(u.titre)), h("div", { class: "scene planche intro" }, mascotte("bonjour"), h("p", { class: "bulle explication" }, matieres.insecable(t(u.explication))))),
    h("div", { class: "pied" }, h("div", { class: "interieur" }, bouton))));
  scrollTo(0, 0);
  bouton.focus({ preventScroll: true });
}

/** Avant la conjugaison ou la grammaire : on lit d'abord, on s'exerce ensuite. */
function expliquer(u, commencer) {
  const titre = u.conjugaison ? t(u.conjugaison) : grammaire.get(u.id).titre;
  const bouton = h("button", { class: "bouton", onclick: commencer }, t("Commencer les exercices"));
  document.body.className = "en-lecon";
  app.replaceChildren(h("div", { class: "lecon" },
    h("div", { class: "barre" }, h("button", { class: "fermer", "aria-label": t("Quitter"), onclick: accueil }, icone("croix"))),
    h("div", { class: "exercice guide" }, h("h1", {}, titre[0].toUpperCase() + titre.slice(1)), grammaireDe(u)),
    h("div", { class: "pied" }, h("div", { class: "interieur" }, bouton))));
  scrollTo(0, 0);
  bouton.focus({ preventScroll: true });
}

function guide(u) {
  if (etat.matiere) return void dialogue(avecTitre("Guide", t(u.titre)), h("p", { class: "explication" }, matieres.insecable(t(u.explication))));
  const titre = u.conjugaison ? avecTitre("Conjugaison", t(u.conjugaison)) : grammaire.has(u.id) ? avecTitre("Grammaire", grammaire.get(u.id).titre) : "";
  const d = dialogue(avecTitre("Guide", t(u.titre)), h("div", { class: "guide" },
    titre ? [h("h3", {}, titre), ...grammaireDe(u)] : null,
    h("h3", {}, t("Phrases")), h("ul", {}, u.phrases.map(ligne)),
    h("h3", {}, t("Mots")), h("ul", {}, u.mots.map(ligne))));
  d.classList.add("large");
}

/* ---------- Histoires ---------- */

const couleurHistoire = (x) => COULEURS[histoires.indexOf(x) % COULEURS.length];
function pageHistoires() {
  const lues = mien().histoires;
  const suivante = histoires.find((x) => !lues[x.id]);
  const sections = [...new Set(histoires.map((x) => x.section))];
  return h("div", { class: "page" }, h("h1", {}, t("Histoires")),
    h("p", { class: "note" }, t("De petits dialogues à écouter et à comprendre. {n} sur {total} terminées.", { n: histoires.filter((x) => lues[x.id]).length, total: histoires.length })),
    suivante ? h("section", { class: `a-lire ${couleurHistoire(suivante)}` }, h("span", { class: "dessin", "aria-hidden": "true" }, suivante.dessin),
      h("div", {}, h("p", {}, t(suivante.section)), h("h2", {}, t(suivante.titre)), h("button", { class: "bouton blanc", onclick: () => raconter(suivante) }, t("Commencer")))) : null,
    sections.flatMap((s) => {
      const liste = histoires.filter((x) => x.section === s);
      return [h("div", { class: "rayon" }, h("h2", {}, t(s)), h("span", { class: "note" }, `${liste.filter((x) => lues[x.id]).length}/${liste.length}`)),
        h("div", { class: "histoires" }, liste.map((x) => h("button", { class: `histoire ${couleurHistoire(x)}`, onclick: () => raconter(x) },
          h("span", { class: "dessin", "aria-hidden": "true" }, x.dessin), h("b", {}, t(x.titre)),
          lues[x.id] ? h("span", { class: "lue" }, icone("coche"), h("span", { class: "masque" }, t("Terminée"))) : null)))];
    }));
}

/** Déroule un dialogue : les répliques s'ajoutent une à une, avec des mots à retrouver et des questions. */
function raconter(histoire) {
  const etapes = c.preparerHistoire(histoire, { langue: etat.langue });
  const total = etapes.filter((e) => e.genre !== "replique").length;
  // Une petite tache par réplique, une grande par question.
  const taches = pelage(etapes.length);
  etapes.forEach((e, i) => { if (e.genre === "replique") taches.el.children[i].style.flexGrow = ".45"; });
  const fil = h("div", { class: "exercice fil" }, h("div", { class: `couverture ${couleurHistoire(histoire)}` }, h("span", { class: "dessin", "aria-hidden": "true" }, histoire.dessin), h("h1", {}, t(histoire.titre))));
  const voix = [...new Set(etapes.filter((e) => e.qui).map((e) => e.qui.nom))]; // le premier à parler est à gauche, le deuxième à droite
  let dernier; // celui qui vient de parler : on ne répète ni son visage ni son nom
  const verdict = h("div", { class: "verdict", hidden: true }, h("span", { class: "sceau" }, icone("coche")), h("strong", { "aria-hidden": "true" }, t("Bonne réponse")));
  const bouton = h("button", { class: "bouton" }, t("Continuer"));
  const resultats = {}; // mots ratés, et mots déjà en révision retrouvés du premier coup
  let erreurs = 0;
  let suite = 0; // réponses trouvées du premier coup, d'affilée
  let n = 0;

  const replique = (e, contenu) => {
    const parler = (vitesse) => dire(e.cible, vitesse, e.qui.hauteur);
    const traduction = h("p", { class: "traduction", hidden: true }, e.source);
    const traduire = h("button", { class: "lien", "aria-expanded": "false", onclick: () => {
      traduction.hidden = !traduction.hidden;
      traduire.setAttribute("aria-expanded", String(!traduction.hidden));
    } }, t("Traduire"));
    return { traduire, traduction, parler, el: h("div", { class: `replique ${voix.indexOf(e.qui.nom) % 2 ? "droite-fil" : ""} ${dernier === e.qui.nom ? "suite-fil" : ""}` },
      h("span", { class: "visage", "aria-hidden": "true" }, e.qui.dessin),
      h("div", {}, h("small", {}, t(e.qui.nom)),
        h("div", { class: "bulle" }, h("button", { class: "ecoute", "aria-label": t("Écouter cette réplique"), onclick: () => parler() }, icone("son")),
          h("p", { lang: etat.langue }, contenu)),
        traduire, traduction)) };
  };

  /** On peut se tromper et réessayer : seule la première erreur de chaque question compte. */
  const reponses = (titre, e, langue, surJuste) => {
    let rate = false;
    let leopard = mascotte("pense");
    const reagir = (humeur) => {
      const suivant = mascotteAnimee(humeur);
      leopard.replaceWith(suivant);
      leopard = suivant;
    };
    const annonce = h("p", { class: "masque", role: "status" });
    const g = groupe(e.genre === "question" ? e.options.map((o) => t(o)) : e.options, { langue }, (i, b) => {
      if (e.reponses.includes(e.options[i])) {
        for (const x of g.boutons) x.disabled = true;
        b.classList.add("trouve");
        taches.marquer(n - 1, rate ? "repris" : "juste");
        pied.classList.add("juste");
        verdict.hidden = false;
        b.scrollIntoView({ block: "nearest" }); // le bandeau vert ne doit pas cacher la réponse
        annonce.textContent = t("Bonne réponse");
        for (const cle of e.cles ?? []) if (rate || cle in mien().memoire) resultats[cle] = !rate;
        notes([660, 880], 0.1);
        suite = rate ? 0 : suite + 1;
        reagir(suite && suite % 5 === 0 ? "hourra" : suite >= 3 ? "cool" : "rire");
        surJuste(b);
        attendre(false);
        return;
      }
      if (!rate) erreurs++;
      rate = true;
      b.disabled = true;
      b.classList.add("rate");
      taches.marquer(n - 1, "rate");
      annonce.textContent = t("Ce n'est pas ça, essaie encore");
      notes([220, 175], 0.16);
      reagir("pleure");
    });
    return [h("div", { class: "scene planche" }, leopard, h("h2", {}, titre)), g.el, annonce];
  };

  const attendre = (oui) => {
    bouton.disabled = oui;
    if (!oui) bouton.focus({ preventScroll: true });
  };

  const avancer = () => {
    if (n === etapes.length) return fin(null, resultats, erreurs, total, histoire, null, { taches: taches.etats.filter((_, i) => etapes[i].genre !== "replique") });
    fil.querySelector(".question:not(.passee)")?.classList.add("passee"); // une question réglée se replie : le dialogue reste lisible
    pied.classList.remove("juste");
    verdict.hidden = true;
    const e = etapes[n++];
    if (e.genre === "replique") taches.marquer(n - 1, "juste");
    taches.ici(n - 1);
    let bloc;
    if (e.genre === "question") {
      bloc = h("div", { class: "question" }, reponses(t(e.question), e, etat.depart, () => {}));
    } else if (e.genre === "trou") {
      const audible = options().voix;
      const trou = h("span", { class: "trou" }, "\u00a0");
      const r = replique(e, [`${e.avant} ${e.ponctuation[0]}`, trou, `${e.ponctuation[1]} ${e.apres}`]);
      r.traduire.hidden = !audible;
      r.traduire.style.visibility = "hidden"; // sa place est gardée : rien ne bouge quand il apparaît
      r.traduction.hidden = audible; // sans voix, la traduction sert d'indice
      bloc = h("div", { class: "question a-completer" }, r.el,
        reponses(t(audible ? "Quel mot entends-tu ?" : "Quel mot manque-t-il ?"), e, etat.langue, () => {
          trou.textContent = e.reponses[0];
          r.traduire.style.visibility = "";
        }));
      r.parler();
    } else {
      const r = replique(e, [e.cible]);
      bloc = r.el;
      r.parler();
    }
    if (e.qui) dernier = e.qui.nom;
    fil.append(bloc);
    attendre(e.genre !== "replique");
    if (e.genre === "replique") bloc.scrollIntoView({ block: "center" });
    else scrollTo(0, document.documentElement.scrollHeight); // toutes les réponses au-dessus du bouton
  };

  bouton.addEventListener("click", avancer);
  const pied = h("div", { class: "pied" }, h("div", { class: "interieur" }, verdict, bouton));
  document.body.className = "en-lecon";
  app.replaceChildren(h("div", { class: "lecon" },
    h("div", { class: "barre fixe" }, h("button", { class: "fermer", "aria-label": t("Quitter"), onclick: () => quitter("Quitter l'histoire ?") }, icone("croix")), taches.el),
    fil, pied));
  scrollTo(0, 0);
  avancer();
}

/* ---------- Autres onglets ---------- */

/** Les dix plus anciens exercices ratés de la matière ouverte. Réussi du premier coup, un exercice quitte la liste. */
function reprendreErreurs() {
  const trouves = c.ratesDe(etat, etat.matiere).map((ref) => [ref, retrouver(ref, { problemes })]);
  const perdus = trouves.filter(([, ex]) => !ex).map(([ref]) => ref); // une unité retirée depuis
  if (perdus.length) changer(c.noterRates(etat, Object.fromEntries(perdus.map((ref) => [ref, true]))));
  const exercices = trouves.flatMap(([, ex]) => ex ?? []).slice(0, 10);
  if (exercices.length) session(exercices, null, { reprise: true });
  else accueil();
}

/** Les séances d'une matière : chaque unité déjà commencée revient, mélangée aux autres. */
function pageExercerMatiere() {
  const { matiere } = etat, m = MATIERES[matiere], { lecons } = mien();
  const vues = m.UNITES.filter((u) => leconsMatiere(u).some((l) => lecons[l.id]));
  const melange = () => session(c.melanger(vues.filter((u) => u.id !== "finales").flatMap((u) => c.melanger(tirerLecon(matiere, u, Math.min(2, leconsMatiere(u).filter((l) => lecons[l.id]).length - 1), { problemes })).slice(0, 3))).slice(0, 10));
  const rates = c.ratesDe(etat, matiere);
  const chrono = carte("orange", "chrono", t("Contre la montre"), t("Ton record : {n}", { n: etat.stats.records[`chrono-${matiere}`] ?? 0 }), jeux.chrono);
  return h("div", { class: "page" }, h("h1", {}, t("S'exercer")),
    h("div", { class: "bloc" }, mascotte(vues.length ? "pense" : "dort"), h("p", {}, vues.length ? t("Une séance qui mélange tout ce que tu as déjà vu.") : t("Termine une première leçon pour débloquer la séance mélangée.")),
      vues.length ? h("button", { class: "bouton", onclick: melange }, t("Séance mélangée")) : h("button", { class: "bouton", onclick: () => aller("parcours") }, t("Voir le parcours"))),
    rates.length ? raccourcis(carte("rose", "retour", t("Mes erreurs"), compter(rates.length, "{n} exercice à reprendre", "{n} exercices à reprendre"), reprendreErreurs)) : "",
    h("h2", {}, t("Jeux")),
    matiere === "echecs" ? raccourcis(carte("prune", "echecs", t("Partie d'échecs"), etat.partie ? t("Reprendre la partie en cours") : t("Contre l'ordinateur, en cinq niveaux"), etat.partie ? jeux.reprendre : jeux.nouvellePartie),
      carte("prune", "cible", t("Problème du jour"), t(etat.stats.problemes.includes(c.jourLocal()) ? "Résolu aujourd'hui" : "Une position d'échecs à trouver"), jeux.jouerProbleme),
      carte("rose", "coupe", t("Problèmes de tactique"), t("Huit positions tirées au hasard"), jeux.entrainementTactique), chrono)
      : raccourcis(chrono, matiere === "musique" ? carte("indigo", "musique", t("Clavier libre"), t("Joue les notes que tu veux"), jeux.clavierLibre) : ""));
}

function pageReviser() {
  if (etat.matiere) return pageExercerMatiere();
  const { memoire } = mien();
  const connus = Object.keys(memoire).filter((k) => index.has(k));
  const dus = c.aReviser(memoire, c.jourLocal()).filter((k) => index.has(k));
  const rates = connus.filter((k) => memoire[k].niveau === 0);
  const fragiles = [...connus].sort((a, b) => memoire[a].niveau - memoire[b].niveau);
  if (!connus.length)
    return h("div", { class: "page vide" }, mascotte("dort"), h("h1", {}, t("Rien à réviser pour l'instant")),
      h("p", {}, t("Termine une première leçon : ses mots reviendront ici au bon moment.")),
      h("button", { class: "bouton", onclick: () => aller("parcours") }, t("Voir le parcours")));
  return h("div", { class: "page" }, h("h1", {}, t("S'exercer")),
    h("div", { class: "bloc" }, mascotte(dus.length ? "pense" : "cool"),
      h("p", {}, dus.length ? compter(dus.length, "{n} élément à revoir aujourd'hui.", "{n} éléments à revoir aujourd'hui.") : t("Tu es à jour. Tu peux quand même retravailler ce que tu connais le moins.")),
      h("button", { class: "bouton", onclick: () => session(composerRevision(dus.length ? dus : fragiles)) }, t(dus.length ? "Réviser maintenant" : "S'entraîner"))),
    raccourcis(
      rates.length ? carte("rose", "retour", t("Mes erreurs"), compter(rates.length, "{n} élément à reprendre", "{n} éléments à reprendre"), () => session(composerRevision(rates))) : "",
      carte("indigo", "cartes", t("Cartes mémoire"), t("Retourne la carte et juge toi-même"), () => jeux.cartes(dus.length >= 4 ? dus : fragiles)),
      voix() && etat.son && connus.length >= 4 ? carte("orange", "son", t("Écoute"), t("Seulement des exercices à l'oreille"), () => ecouteSeule(connus)) : "",
      carte("jaune", "chrono", t("Contre la montre"), t("Ton record : {n}", { n: etat.stats.records[`chrono-${etat.langue}`] ?? 0 }), jeux.chrono),
      carte("violet", "livre", t("Histoires"), t("Des dialogues à écouter et à comprendre"), () => aller("histoires"))),
    h("h2", {}, `${t("Ton vocabulaire")} (${connus.length})`),
    h("ul", { class: "vocabulaire" }, connus.map((k) => {
      const { cible, source, mot } = index.get(k);
      return h("li", {},
        h("button", { class: "ecoute", "aria-label": t("Écouter : {texte}", { texte: cible }), onclick: () => dire(cible) }, icone("son")),
        // Un mot d'histoire est montré avec la réplique où il a été raté.
        h("div", {}, h("b", { lang: etat.langue }, mot ?? cible), mot ? h("span", { lang: etat.langue }, cible) : null, h("span", {}, source)),
        h("meter", { min: 0, max: 5, value: memoire[k].niveau, "aria-label": t("Solidité") }));
    })));
}

function carteDefis() {
  return h("section", { class: "bloc defis" }, h("h2", {}, t("Défis du jour")),
    h("ul", {}, c.defis(etat, c.jourLocal()).map((d) => h("li", { class: d.fait >= d.but ? "fini" : "" },
      icone(d.fait >= d.but ? "coche" : "eclair"),
      h("div", {}, h("b", {}, t(d.titre)), h("progress", { max: d.but, value: d.fait, "aria-label": t(d.titre) })),
      h("span", {}, `${d.fait}/${d.but}`)))));
}

/** Les points du jour face à l'objectif choisi dans le profil. */
function carteObjectif() {
  const fait = etat.points[c.jourLocal()] ?? 0, part = Math.min(1, fait / etat.objectif);
  return h("section", { class: "bloc objectif" }, h("div", { class: "anneau", "--part": `${part * 360}deg` }, icone(part >= 1 ? "coche" : "eclair")),
    h("div", {}, h("h2", {}, t("Objectif du jour")), h("p", { class: "note" }, t("{fait} points sur {but}", { fait, but: etat.objectif }))));
}

/** Le nom d'un mois « AAAA-MM » dans la langue de l'app. */
const nomMois = (mois, forme = { month: "long", year: "numeric" }) => new Intl.DateTimeFormat(etat.depart, forme).format(new Date(`${mois}-15T12:00:00`));

function pageDefis() {
  const jour = c.jourLocal(), mois = c.pointsParMois(etat), ici = jour.slice(0, 7), fait = mois[ici] ?? 0;
  const gagnes = Object.keys(mois).filter((m) => mois[m] >= c.DEFI_DU_MOIS).sort();
  return h("div", { class: "page" }, h("h1", {}, t("Défis")), h("div", { class: "deux" }, h("div", { class: "pile" }, carteObjectif(), carteDefis()),
    h("section", { class: "bloc mois" }, h("h2", {}, t("Défi de {mois}", { mois: nomMois(ici, { month: "long" }) })), h("p", {}, t("Gagne {n} points avant la fin du mois.", { n: c.DEFI_DU_MOIS })),
      h("progress", { max: c.DEFI_DU_MOIS, value: Math.min(fait, c.DEFI_DU_MOIS), "aria-label": t("Avancement") }), h("p", { class: "note" }, t("{fait} points sur {but}", { fait, but: c.DEFI_DU_MOIS })),
      gagnes.length ? h("div", { class: "badges" }, gagnes.map((m) => h("span", { class: "badge" }, icone("coupe"), nomMois(m, { month: "short", year: "numeric" })))) : null)),
    h("p", { class: "note" }, t("De nouveaux défis arrivent chaque jour. Un jour manqué par semaine ne casse pas ta série.")),
    h("h2", { id: "succes" }, t("Succès")),
    h("ul", { class: "succes" }, c.succes(etat, jour).map((s) => h("li", { class: s.atteints ? "obtenu" : "" }, h("span", { class: "medaille" }, icone(s.icone), s.atteints ? h("b", {}, String(s.atteints)) : null),
      h("div", {}, h("b", {}, t(s.titre)), h("small", {}, t(s.texte)), h("progress", { max: s.but, value: Math.min(s.fait, s.but), "aria-label": t(s.titre) })), h("span", { class: "note" }, `${s.fait}/${s.but}`)))));
}

/** Les cinq dernières semaines, un carré par jour, du lundi au dimanche. */
function calendrier() {
  const jour = c.jourLocal(), faits = new Set(etat.jours), rang = (new Date(`${jour}T12:00:00`).getDay() + 6) % 7;
  const debut = c.decaler(jour, -rang - 28), nomJour = new Intl.DateTimeFormat(etat.depart, { weekday: "narrow" }), long = new Intl.DateTimeFormat(etat.depart, { day: "numeric", month: "long" });
  return h("div", { class: "calendrier" }, Array.from({ length: 7 }, (_, i) => h("small", { "aria-hidden": "true" }, nomJour.format(new Date(`${c.decaler(debut, i)}T12:00:00`)))),
    Array.from({ length: 35 }, (_, i) => { const d = c.decaler(debut, i); return h("span", { class: `${faits.has(d) ? "fait" : ""} ${d === jour ? "aujourdhui" : ""} ${d > jour ? "futur" : ""}`, title: `${long.format(new Date(`${d}T12:00:00`))} : ${t("{n} points", { n: etat.points[d] ?? 0 })}` }, String(Number(d.slice(8)))); }));
}
function semaine() {
  const jour = c.jourLocal(), jours = Array.from({ length: 7 }, (_, i) => c.decaler(jour, i - 6)), haut = Math.max(etat.objectif, ...jours.map((d) => etat.points[d] ?? 0));
  const nom = new Intl.DateTimeFormat(etat.depart, { weekday: "short" });
  return h("div", { class: "semaine", "--but": `${(etat.objectif / haut) * 100}%` }, jours.map((d) => { const n = etat.points[d] ?? 0; return h("div", {}, h("small", {}, n ? String(n) : ""), h("span", { class: n >= etat.objectif ? "atteint" : "", "--h": `${(n / haut) * 100}%` }), h("small", {}, nom.format(new Date(`${d}T12:00:00`)))); }));
}

const nuit = matchMedia("(prefers-color-scheme: dark)");
function appliquerTheme() {
  const sombre = etat.theme === "sombre" || (etat.theme === "auto" && nuit.matches);
  document.documentElement.dataset.theme = sombre ? "sombre" : "clair";
  document.querySelector("meta[name=theme-color]").content = sombre ? "#1a1322" : "#f8f5fc";
}
nuit.addEventListener("change", appliquerTheme);

/** Un rappel que l'appareil gère lui-même, grâce au calendrier de la personne. */
function blocRappel() {
  const heure = h("input", { type: "time", value: "19:00", required: true });
  const jours = h("select", {}, h("option", { value: "tous" }, t("Tous les jours")), h("option", { value: "semaine" }, t("Du lundi au vendredi")));
  const creer = (action) => () => {
    if (!heure.reportValidity()) return;
    action({ heure: heure.value, jours: jours.value, titre: t("Pratiquer avec Leopo"), texte: t("Une petite leçon aujourd'hui ?") });
  };
  return groupeReglages(t("Rappel"),
    h("div", { class: "rangee haute" }, h("p", { class: "note" }, t("Ton calendrier te prévient à l'heure choisie, même si Leopo est fermé."))),
    rangee(t("Heure"), heure), rangee(t("Jours"), jours),
    h("div", { class: "rangee haute" },
    h("button", { class: "bouton", onclick: creer((r) => {
      telecharger(fichierRappel(r), "text/calendar", "leopo-rappel.ics");
      dialogue(t("Rappel prêt"), t("Ouvre le fichier leopo-rappel.ics, puis confirme l'ajout dans ton calendrier."));
    }) }, t("Ajouter à mon calendrier")),
    h("button", { class: "lien", onclick: creer((r) => window.open(lienGoogle(r), "_blank", "noopener")) }, t("Utiliser Google Agenda")),
    h("p", { class: "note" }, t("Pour arrêter les rappels, supprime l'événement de ton calendrier."))));
}

/** Une rangée de réglage : un nom à gauche, sa commande à droite. */
const rangee = (nom, commande) => h("label", { class: "rangee" }, h("span", {}, nom), commande);
const groupeReglages = (titre, ...lignes) => h("section", { class: "groupe" }, h("h2", {}, titre), h("div", { class: "rangees" }, lignes));
/** Refait la page sans la remonter en haut. */
const rafraichir = () => { const y = scrollY; accueil(); scrollTo(0, y); };

function pageProfil() {
  const { memoire } = etat.langue ? c.progres(etat, etat.langue) : { memoire: {} };
  const faites = Object.values(etat.cours).reduce((n, p) => n + Object.keys(p.lecons).length, 0);
  const tuile = (ic, valeur, texte) => h("div", { class: "tuile" }, icone(ic), h("b", {}, String(valeur)), h("span", {}, texte));
  return h("div", { class: "page" },
    h("div", { class: "titre-page" }, h("h1", {}, t("Profil")), h("button", { class: "rond-discret", "aria-label": t("Réglages"), title: t("Réglages"), onclick: () => aller("reglages") }, icone("reglages"))),
    h("div", { class: "tuiles" },
      tuile("flamme", c.serie(etat.jours, c.jourLocal()), t("jours de suite")), tuile("eclair", etat.xp, t("points")),
      tuile("coche", faites, t("leçons terminées")), tuile("livre", Object.keys(memoire).length, t("mots et phrases vus"))),
    h("div", { class: "deux" },
      h("section", { class: "bloc" }, h("h2", {}, t("Les 7 derniers jours")), semaine()),
      h("section", { class: "bloc" }, h("h2", {}, t("Calendrier")), calendrier())),
    h("h2", {}, t("Tes cours")), listeMatieres(ouvrirMatiere), listeLangues(etudier));
}

/** L'installation, quand cet appareil la permet et qu'elle n'est pas déjà faite. */
function blocInstaller() {
  const m = moyen();
  if (!m) return null;
  return groupeReglages(t("Installer Leopo"), h("div", { class: "rangee haute" },
    h("p", {}, t("Leopo s'ouvre alors comme une vraie app, dans sa propre fenêtre, même sans connexion.")),
    m === "bouton" ? h("button", { class: "bouton", onclick: async () => { await installer(); rafraichir(); } }, t("Installer"))
      : h("p", { class: "note" }, m === "ios" ? t("Dans Safari, touche Partager : sur iPhone, il peut être dans le menu à côté de l'adresse. Affiche toutes les options, puis choisis « Sur l'écran d'accueil ».") : t("Dans Safari, ouvre le menu Fichier, puis choisis « Ajouter au Dock ».")),
    m === "bouton" ? null : h("p", { class: "note" }, t("L'app installée repart de zéro : si tu as déjà commencé, exporte ta progression ici, puis importe-la dans l'app installée."))));
}

function pageReglages() {
  const son = h("input", { type: "checkbox", role: "switch", onchange: () => { etat.son = son.checked; sauver(); } });
  son.checked = etat.son;
  const fichier = h("input", { type: "file", accept: "application/json", class: "masque", tabindex: "-1", "aria-hidden": "true", onchange: importer });
  const garde = h("p", { class: "note" });
  Promise.resolve(navigator.storage?.persisted?.()).catch(() => false).then((oui) => {
    garde.textContent = oui ? t("Ton navigateur protège ta progression, même si tu ne reviens pas pendant longtemps.")
      : t("Ton navigateur pourrait effacer ta progression après une longue absence. Exporte-la de temps en temps.");
  });
  const choix = (nom, valeurs, actuelle, surChoix) => {
    const liste = h("select", { onchange: () => surChoix(liste.value) }, valeurs.map(([v, texte]) => h("option", { value: v, selected: v === actuelle }, texte)));
    return rangee(nom, liste);
  };
  const action = (nom, surClic, classe = "") => h("button", { class: `rangee ${classe}`, onclick: surClic }, h("span", {}, nom), icone("suite"));
  return h("div", { class: "page reglages" },
    h("div", { class: "titre-page" }, h("button", { class: "rond-discret vers-profil", "aria-label": t("Retour au profil"), onclick: () => aller("profil") }, icone("avant")), h("h1", {}, t("Réglages"))),
    groupeReglages(t("Apprentissage"),
      choix(t("Je parle"), c.DEPARTS.map((code) => [code, `${c.LANGUES[code].drapeau} ${c.LANGUES[code].propre}`]), etat.depart, (v) => { choisirDepart(v); sauver(); rafraichir(); }),
      choix(t("Objectif du jour"), c.OBJECTIFS.map((n) => [n, t("{n} points", { n })]), etat.objectif, (v) => { changer({ ...etat, objectif: Number(v) }); rafraichir(); })),
    groupeReglages(t("Apparence et sons"),
      choix(t("Apparence"), [["auto", t("Comme l'appareil")], ["clair", t("Claire")], ["sombre", t("Sombre")]], etat.theme, (v) => { changer({ ...etat, theme: v }); appliquerTheme(); }),
      rangee(t("Voix et sons"), son),
      voix() || etat.matiere || !etat.langue ? null : h("div", { class: "rangee haute" }, h("p", { class: "note" }, t("Aucune voix ({langue}) n'est installée sur cet appareil : les exercices d'écoute sont remplacés.", { langue: langueApprise() })))),
    blocRappel(),
    blocInstaller(),
    groupeReglages(t("Tes données"),
      h("div", { class: "rangee haute" }, h("p", { class: "note" }, t("Ta progression reste sur cet appareil. Rien n'est envoyé.")), garde),
      action(t("Exporter ma progression"), exporter), action(t("Importer une progression"), () => fichier.click()), fichier,
      action(t("Effacer ma progression"), effacer, "danger")),
    groupeReglages(t("À propos"),
      h("div", { class: "rangee haute" }, h("p", { class: "note" }, t("Leopo est un projet libre et indépendant : sans pub, sans compte et sans suivi.")), h("p", { class: "note" }, t("Version {v}", { v: VERSION }))),
      h("a", { class: "rangee", href: "https://github.com/leopo-app/leopo-app.github.io", target: "_blank", rel: "noopener" }, h("span", {}, t("Voir le code source")), icone("suite"))));
}

function telecharger(contenu, type, nom) {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  h("a", { href: url, download: nom }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const exporter = () => telecharger(JSON.stringify(etat, null, 2), "application/json", `leopo-${c.jourLocal()}.json`);

async function importer(e) {
  try {
    const lue = c.lireSauvegarde(await e.target.files[0].text());
    dialogue(t("Remplacer ta progression ?"), t("La sauvegarde contient {n} points. Ta progression actuelle sera remplacée.", { n: lue.xp }), [
      [t("Garder l'actuelle")], [t("Remplacer"), () => { etat = lue; choisirDepart(etat.depart); appliquerTheme(); sauver(); accueil(); }],
    ]);
  } catch {
    dialogue(t("Fichier non reconnu"), t("Choisis un fichier exporté depuis Leopo. Ta progression n'a pas changé."));
  }
}

function effacer() {
  dialogue(t("Effacer ta progression ?"), t("Tes points, ta série et tes leçons de tous les cours seront supprimés de cet appareil. C'est définitif."), [
    [t("Garder ma progression")], [t("Tout effacer"), () => { etat = { ...c.etatInitial(), depart: etat.depart, theme: etat.theme }; sauver(); onglet = "menu"; accueil(); }],
  ]);
}

/* ---------- Déroulement d'une séance ---------- */

const options = () => ({ langue: etat.langue, voix: Boolean(voix() && etat.son) });
const composerRevision = (cles) => c.composerRevision(cles, index, options());
/** Seulement des exercices d'écoute, tirés de ce qui est déjà connu. */
function ecouteSeule(connus) {
  const gardes = [];
  for (let k = 0; k < 40 && gardes.length < 8; k++)
    for (const x of composerRevision(c.melanger(connus).slice(0, 12))) if ((x.genre === "ecouter" || x.sens === "ecouter") && gardes.length < 8 && !gardes.some((g) => g.question === x.question)) gardes.push(x);
  session(gardes.length ? gardes : composerRevision(connus));
}
const lancerLecon = (u, lecon) => {
  sectionVue = null; // au retour, on revient à la prochaine leçon
  if (etat.matiere) {
    const jouer = () => session(tirerLecon(etat.matiere, u, lecon.niveau, { problemes }), lecon);
    return void (lecon.genre === "decouverte" ? presenter(u, jouer) : jouer());
  }
  const commencer = () => session(c.composerLecon(u, lecon, options()), lecon);
  if (["conjugaison", "grammaire"].includes(lecon.genre)) expliquer(u, commencer);
  else commencer();
};

/** « titre » et « apres » servent aux séances hors parcours, comme le problème du jour. */
/** La progression, dessinée comme le pelage du léopard : une tache par exercice. */
function pelage(total) {
  const points = Array.from({ length: total }, () => h("i"));
  const el = h("div", { class: `pelage ${total > 16 ? "serre" : ""}`, role: "progressbar", "aria-label": t("Avancement"), "aria-valuemin": 0, "aria-valuemax": total, "aria-valuenow": 0 }, points);
  const etats = Array(total).fill("");
  /** « juste », « rate » (à refaire), « repris » (raté puis réussi) ou « ici ». */
  const marquer = (i, x) => {
    etats[i] = x;
    points.forEach((b, k) => { b.className = `${etats[k]} ${k === i ? "neuve" : ""}`; }); // seule la nouvelle tache s'anime
    el.setAttribute("aria-valuenow", etats.filter((y) => y === "juste" || y === "repris").length);
  };
  return { el, etats, marquer, ici: (i) => points.forEach((b, k) => { b.classList.remove("neuve"); b.classList.toggle("ici", k === i); }) };
}

function session(exercices, lecon = null, { titre, apres, reprise } = {}) {
  const file = exercices.map((ex, tache) => ({ ...ex, tache }));
  const total = file.length;
  const resultats = {}; // clé -> réussi du premier coup
  const refs = {}; // la même chose pour les exercices des autres matières
  const taches = pelage(total);
  let faits = 0;
  let erreurs = 0;
  let suite = 0;

  const suivant = () => {
    if (!file.length) { apres?.(); return fin(lecon, resultats, erreurs, total, null, titre, { refs, reprise, taches: taches.etats }); }
    const ex = file.shift();
    const zone = h("div", { class: "exercice" });
    const pied = h("div", { class: "pied" });
    let fini = false;

    const conclure = (verdict, { annulable = false, attendu: solution, titre: annonce, passer = false, erreur } = {}) => {
      if (fini) return;
      fini = true;
      const reussi = verdict !== "faux";
      const enregistrer = (ok, abandonne = false) => {
        for (const cle of ex.cles ?? []) resultats[cle] = (resultats[cle] ?? true) && ok;
        if (ex.ref) refs[ex.ref] = (refs[ex.ref] ?? true) && ok;
        if (ok) { faits++; if (!reussi) taches.marquer(ex.tache, ex.repris ? "repris" : "juste"); }
        else {
          erreurs++;
          if (!abandonne) file.push({ ...ex, repris: true });
        }
        suivant();
      };
      suite = reussi ? suite + 1 : 0;
      taches.marquer(ex.tache, reussi ? (ex.repris ? "repris" : "juste") : "rate");
      notes(reussi ? [660, 880] : [220, 175], reussi ? 0.1 : 0.16);
      const attendu = solution ?? (ex.attendu !== undefined ? matieres.texte(ex.attendu) : ex.phrase ?? ex.reponses?.[0]);
      const bravo = suite >= 3 ? t("{n} de suite !", { n: suite }) : [t("Bien joué !"), t("C'est ça !"), t("Bravo !")][faits % 3];
      pied.className = `pied ${reussi ? "juste" : "faux"}`;
      // La mascotte réagit : dans la scène s'il y en a une, sinon à côté du verdict.
      const reaction = mascotteAnimee({ juste: suite % 5 === 0 ? "hourra" : suite >= 3 ? "cool" : "rire", accent: "surpris", faux: "pleure" }[verdict]);
      const enScene = zone.querySelector(".mascotte");
      enScene?.replaceWith(reaction);
      const continuer = h("button", { class: `bouton ${reussi ? "" : "rouge"}`, onclick: () => enregistrer(reussi) }, t("Continuer"));
      const lignes = reussi ? [] : pourquoi(ex, erreur);
      if (lignes.length) continuer.setAttribute("aria-describedby", "pourquoi");
      pied.replaceChildren(h("div", { class: "interieur" },
        h("div", { class: "verdict", role: "status" }, enScene ? h("span", { class: "sceau" }, icone(reussi ? "coche" : "croix")) : reaction,
          h("strong", {}, { juste: bravo, accent: t("Juste ! Attention aux accents"), faux: annonce ?? (attendu ? t("Bonne réponse :") : t("Ce n'est pas ça")) }[verdict]),
          verdict !== "juste" && attendu ? h("span", {}, attendu) : null),
        lignes.length ? h("div", { class: "pourquoi", id: "pourquoi" }, h("b", {}, t("Pourquoi ?")), lignes.map((l) => { const x = matieres.texte(l); return h("p", {}, l.cle ? x[0].toUpperCase() + x.slice(1) : x); })) : null,
        annulable && !reussi ? h("button", { class: "lien", onclick: () => enregistrer(true) }, t("Ma réponse était bonne")) : null,
        passer && !reussi ? h("button", { class: "lien", onclick: () => enregistrer(false, true) }, t("Passer cet exercice")) : null,
        continuer));
      continuer.focus({ preventScroll: true });
      // L'explication parle de l'échiquier : on le remonte pour qu'il reste visible au-dessus.
      const plateau = lignes.length && zone.querySelector(".echiquier")?.getBoundingClientRect();
      if (plateau) scrollBy(0, Math.max(0, Math.min(plateau.top - 6, plateau.bottom + 6 - innerHeight + pied.offsetHeight)));
      // On entend toujours la bonne formulation après avoir répondu.
      if (ex.cles && ex.genre !== "paires" && ex.sens !== "ecouter") setTimeout(() => dire(ex.sens === "traduire" ? attendu : ex.question), 260);
    };

    document.body.className = "en-lecon";
    app.replaceChildren(h("div", { class: "lecon" },
      h("div", { class: "barre" }, h("button", { class: "fermer", "aria-label": t("Quitter"), onclick: () => quitter("Quitter la leçon ?") }, icone("croix")), taches.el),
      zone, pied));
    taches.ici(ex.tache);
    const verifier = (action) => {
      const b = h("button", { class: "bouton", disabled: true, onclick: action }, t("Vérifier"));
      pied.replaceChildren(h("div", { class: "interieur" }, b));
      return b;
    };
    ({ choix, paires, assembler, ecrire, ecouter: ecrire, completer, ...matieres.GENRES })[ex.genre](ex, zone, verifier, conclure);
    // Un exercice raté qui revient : la mascotte est décidée à le réussir.
    if (ex.repris) zone.querySelector(".mascotte")?.replaceWith(mascotteAnimee("fache"));
    scrollTo(0, 0);
  };
  suivant();
}

function quitter(question) {
  dialogue(t(question), t("Ce que tu viens de faire ne sera pas enregistré."), [[t("Continuer")], [t("Quitter"), () => { window.speechSynthesis?.cancel(); accueil(); }]]);
}

/** La fin d'un jeu : mêmes points et même écran qu'une leçon, avec son propre score. */
function terminee({ titre, texte, resultats = {}, gain, tuile, refs }) {
  fin(null, resultats, 1, 1, null, titre, { texte, gain, tuile, refs });
}

function fin(lecon, resultats, erreurs, total, histoire = null, titre = null, { texte, gain, tuile: autre, refs = {}, reprise = false, taches = [] } = {}) {
  const aujourdhui = c.jourLocal();
  const avant = c.serie(etat.jours, aujourdhui);
  const r = c.terminer(etat, { lecon: lecon?.id, histoire: histoire?.id, resultats, erreurs, aujourdhui, gain });
  etat = c.noterRates(r.etat, refs);
  sauver();
  notes([523, 659, 784, 1047], 0.13);
  const serie = c.serie(etat.jours, aujourdhui);
  const rates = Object.values(resultats).filter((ok) => !ok).length;
  const aReprendre = Object.values(refs).filter((ok) => !ok).length, reste = reprise ? c.ratesDe(etat, etat.matiere).length : 0;
  const releve = (ic, titre, valeur) => h("div", {}, icone(ic), h("b", {}, valeur), h("span", {}, titre));
  const rappel = taches.length > 1 ? pelage(taches.length) : null;
  taches.forEach((x, i) => rappel?.marquer(i, x));
  const bouton = h("button", { class: "bouton", onclick: accueil }, t("Continuer"));
  document.body.className = "en-lecon";
  app.replaceChildren(h("div", { class: "fin" },
    h("div", { class: "confettis", "aria-hidden": "true" }, Array.from({ length: 28 }, (_, i) =>
      h("i", { "--g": `${(i * 37) % 100}%`, "--d": `${(i % 7) * 0.12}s`, "--c": `var(--${COULEURS[i % 6]})` }))),
    mascotteAnimee("hourra"),
    h("h1", {}, titre ?? t(histoire ? "Histoire terminée !" : lecon ? "Leçon terminée !" : "Révision terminée !")),
    texte ? h("p", {}, texte) : null,
    h("p", {}, serie > avant ? compter(serie, "{n} jour de suite. À demain ?", "{n} jours de suite. À demain ?") : texte ? "" : t(erreurs ? (histoire ? "Tu as fini par trouver toutes les réponses." : "Toutes tes erreurs ont été reprises.") : "Aucune erreur, chapeau !")),
    histoire && rates ? h("p", {}, compter(rates, "Le mot raté t'attend dans S'exercer.", "Les {n} mots ratés t'attendent dans S'exercer.")) : null,
    reprise ? h("p", {}, reste ? compter(reste, "Il te reste {n} exercice à reprendre.", "Il te reste {n} exercices à reprendre.") : t("Ta liste d'erreurs est vide."))
      : aReprendre ? h("p", {}, compter(aReprendre, "L'exercice raté t'attend dans S'exercer.", "Les {n} exercices ratés t'attendent dans S'exercer.")) : null,
    rappel?.el,
    h("div", { class: "releve" },
      releve("eclair", t("Points gagnés"), `+${r.gain}`),
      autre ? releve("coche", ...autre) : texte ? null : releve("cible", t("Précision"), `${Math.round((100 * total) / (total + erreurs))} %`),
      releve("flamme", t("jours de suite"), String(serie))),
    carteObjectif(),
    bouton));
  bouton.focus();
}

/* ---------- Les exercices ---------- */

function enonce(titre, ex, langue) {
  const parle = langue === etat.langue;
  return [h("h1", {}, titre), h("div", { class: "scene planche" }, mascotte("pense"),
    h("div", { class: "bulle", lang: langue },
      parle ? h("button", { class: "ecoute", "aria-label": t("Écouter"), onclick: () => dire(ex.question) }, icone("son")) : null,
      h("span", {}, ex.question)))];
}

const scenEcoute = (ex) => [h("h1", {}, t("Qu'entends-tu ?")), h("div", { class: "scene ecouteurs planche" },
  h("button", { class: "haut-parleur", "aria-label": t("Réécouter"), onclick: () => dire(ex.question) }, icone("son")),
  h("button", { class: "haut-parleur petit", "aria-label": t("Réécouter plus lentement"), onclick: () => dire(ex.question, 0.5) }, t("Lent")))];

/** Groupe de réponses à choix unique, utilisable au clavier avec les chiffres. */
function groupe(textes, { langue, images, classe, rendus }, surChoix) {
  const boutons = textes.map((texte, i) => h("button", {
    class: "option", "aria-pressed": "false", lang: langue, "data-touche": i + 1,
    onclick: (e) => {
      for (const b of boutons) b.setAttribute("aria-pressed", String(b === e.currentTarget));
      surChoix(i, e.currentTarget);
    },
  }, images ? h("span", { class: "image", "aria-hidden": "true" }, images[i]) : null, h("span", {}, rendus ? rendus[i] : texte),
  h("kbd", { "aria-hidden": "true" }, String(i + 1))));
  return { boutons, el: h("div", { class: `options ${classe ?? ""}` }, boutons) };
}

function corrigerGroupe(boutons, textes, ex, i) {
  const juste = ex.reponses.includes(textes[i]);
  boutons.forEach((b, k) => {
    b.disabled = true;
    if (ex.reponses.includes(textes[k])) b.classList.add("trouve");
  });
  if (!juste) boutons[i].classList.add("rate");
  return juste ? "juste" : "faux";
}

function choix(ex, zone, verifier, conclure) {
  let n;
  const versCible = ex.sens === "traduire";
  const bouton = verifier(() => conclure(corrigerGroupe(g.boutons, ex.options, ex, n)));
  const g = groupe(ex.options, { langue: versCible ? etat.langue : etat.depart, images: ex.images, classe: ex.images ? "images" : "" }, (i) => {
    n = i;
    bouton.disabled = false;
    if (versCible) dire(ex.options[i]);
  });
  zone.append(...(ex.images
    ? [h("h1", {}, t("Choisis « {mot} »", { mot: ex.question }))]
    : enonce(t(versCible ? "Comment dit-on ?" : "Que veut dire ?"), ex, versCible ? etat.depart : etat.langue)), g.el);
  if (!versCible) dire(ex.question);
}

function completer(ex, zone, verifier, conclure) {
  let n;
  const trou = h("span", { class: "trou" }, "\u00a0");
  const bouton = verifier(() => conclure(corrigerGroupe(g.boutons, ex.options, ex, n)));
  const g = groupe(ex.options, { langue: etat.langue }, (i) => {
    n = i;
    trou.textContent = ex.options[i];
    bouton.disabled = false;
    dire(ex.options[i]);
  });
  zone.append(h("h1", {}, t("Complète la phrase")), h("div", { class: "planche phrase" }, h("p", { class: "traduction" }, ex.question),
    h("p", { class: "a-trou", lang: etat.langue }, `${ex.avant} ${ex.ponctuation[0]}`, trou, `${ex.ponctuation[1]} ${ex.apres}`)), g.el);
}

function paires(ex, zone, verifier, conclure) {
  let actif = null;
  let restantes = ex.gauche.length;
  const annonce = h("p", { class: "masque", role: "status" });
  const carte = (texte, cote, i) => h("button", {
    class: "option", "aria-pressed": "false", lang: cote === "gauche" ? etat.langue : etat.depart, "data-touche": cote === "gauche" ? i + 1 : (i + ex.gauche.length + 1) % 10,
    onclick: (e) => {
      const b = e.currentTarget;
      if (cote === "gauche") dire(texte);
      if (!actif || actif.cote === cote) {
        actif?.b.setAttribute("aria-pressed", "false");
        actif = { b, cote, texte };
        b.setAttribute("aria-pressed", "true");
        return;
      }
      const [cible, source] = cote === "gauche" ? [texte, actif.texte] : [actif.texte, texte];
      const autre = actif.b;
      actif = null;
      autre.setAttribute("aria-pressed", "false");
      const bon = ex.solution[cible] === source;
      for (const x of [b, autre]) {
        if (bon) x.disabled = true;
        x.classList.add(bon ? "trouve" : "rate");
        if (!bon) setTimeout(() => x.classList.remove("rate"), 600);
      }
      annonce.textContent = t(bon ? "Paire trouvée" : "Ces deux-là ne vont pas ensemble");
      if (bon && --restantes === 0) conclure("juste");
    },
  }, h("span", {}, texte));
  zone.append(h("h1", {}, t("Associe les paires")), annonce, h("div", { class: "colonnes" },
    h("div", {}, ex.gauche.map((t, i) => carte(t, "gauche", i))), h("div", {}, ex.droite.map((t, i) => carte(t, "droite", i)))));
  verifier(() => {}).remove(); // rien à vérifier : la dernière paire termine l'exercice
}

function assembler(ex, zone, verifier, conclure) {
  const langue = ex.sens === "comprendre" ? etat.depart : etat.langue;
  const ligne = h("div", { class: "ligne", lang: langue, "aria-label": t("Ta phrase"), role: "group" });
  const bouton = verifier(() => {
    for (const b of zone.querySelectorAll(".mot")) b.disabled = true;
    conclure(c.corriger([...ligne.children].map((b) => b.textContent).join(" "), ex.reponses, langue), { annulable: ex.annulable });
  });
  const maj = () => { bouton.disabled = !ligne.children.length; };
  const reserve = h("div", { class: "reserve", lang: langue }, ex.etiquettes.map((mot) => h("button", {
    class: "mot",
    onclick: (e) => {
      const source = e.currentTarget;
      source.classList.add("prise");
      source.disabled = true;
      if (langue === etat.langue) dire(mot);
      ligne.append(h("button", {
        class: "mot", "aria-label": t("Retirer {mot}", { mot }),
        onclick: (ev) => { ev.currentTarget.remove(); source.classList.remove("prise"); source.disabled = false; source.focus(); maj(); },
      }, mot));
      maj();
    },
  }, mot)));
  zone.append(...(ex.sens === "ecouter" ? scenEcoute(ex)
    : enonce(ex.sens === "traduire" ? t("Traduis en {langue}", { langue: langueApprise() }) : t("Traduis cette phrase"), ex, ex.sens === "traduire" ? etat.depart : etat.langue)), ligne, reserve);
  if (ex.sens !== "traduire") dire(ex.question);
}

function ecrire(ex, zone, verifier, conclure) {
  const ecoute = ex.genre === "ecouter";
  const valider = () => {
    if (!champ.value.trim()) return;
    champ.readOnly = true;
    conclure(c.corriger(champ.value, ex.reponses, etat.langue), { annulable: !ecoute });
  };
  const champ = h("textarea", {
    class: "saisie", rows: 2, lang: etat.langue, autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", enterkeyhint: "done",
    "aria-label": t("Ta réponse"), placeholder: t("Écris en {langue}", { langue: langueApprise() }),
    oninput: () => { bouton.disabled = !champ.value.trim(); },
    onkeydown: (e) => {
      if (e.key !== "Enter" || e.isComposing) return;
      e.preventDefault(); // sinon Entrée activerait aussitôt « Continuer »
      valider();
    },
  });
  const bouton = verifier(valider);
  zone.append(...(ecoute ? scenEcoute(ex) : enonce(t("Écris-le en {langue}", { langue: langueApprise() }), ex, etat.depart)), champ,
    h("div", { class: "lettres", "aria-label": t("Lettres spéciales"), role: "group" }, [...infos().lettres].map((l) => h("button", {
      onclick: () => {
        if (champ.readOnly) return;
        champ.setRangeText(l, champ.selectionStart, champ.selectionEnd, "end");
        champ.focus();
        bouton.disabled = false;
      },
    }, l))));
  champ.focus();
  if (ecoute) dire(ex.question);
}

// Le cadre de sélection ne sert qu'à qui navigue au clavier.
const auClavier = (oui) => document.documentElement.classList.toggle("au-clavier", oui);
addEventListener("keydown", (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.target.matches?.("input, textarea")) auClavier(true); else if (e.key === "Tab") auClavier(true); }, true);
addEventListener("pointerdown", () => auClavier(false), true);

// Téléphone : quand le clavier s'ouvre, la leçon se resserre pour garder « Vérifier » visible au-dessus.
const vue = window.visualViewport;
function suivreClavier() {
  const racine = document.documentElement, ouvert = innerHeight - vue.height * vue.scale > 120 && Boolean(document.activeElement?.matches("textarea"));
  racine.classList.toggle("clavier-ouvert", ouvert);
  racine.classList.toggle("peu-de-place", ouvert && vue.height < 360); // tablette ou téléphone couché
  racine.classList.toggle("presque-rien", ouvert && vue.height < 220);
  if (!ouvert) return;
  racine.style.setProperty("--vue", `${vue.height}px`);
  racine.style.setProperty("--vue-haut", `${vue.offsetTop}px`); // Safari fait glisser la page sous le clavier
}
vue?.addEventListener("resize", suivreClavier);
vue?.addEventListener("scroll", suivreClavier);

/* Clavier : chiffres pour choisir, Entrée pour vérifier. */
document.addEventListener("keydown", (e) => {
  if (!document.body.classList.contains("en-lecon") || document.querySelector("dialog") || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.target.matches("textarea, input")) return;
  if (/^\d$/.test(e.key)) document.querySelector(`.option[data-touche="${e.key}"]:not(:disabled)`)?.click();
  else if (e.key === "Enter" && !e.target.matches(".mot, .lien, .fermer, .ecoute, .haut-parleur, .pied .bouton, .fin .bouton, .colonnes .option")) {
    e.preventDefault();
    document.querySelector(".pied .bouton:not(:disabled)")?.click();
  }
});

/* ---------- Dialogues ---------- */

function dialogue(titre, contenu, actions = [[t("Fermer")]]) {
  const d = h("dialog", { "aria-label": titre, onclose: () => d.remove(), onclick: (e) => { if (e.target === d) d.close(); } },
    h("div", { class: "pile" }, h("h2", {}, titre), typeof contenu === "string" ? h("p", {}, contenu) : contenu,
      actions.map(([texte, action], i) =>
        h("button", { class: i ? "lien" : "bouton", onclick: () => { d.close(); action?.(); } }, texte))));
  document.body.append(d);
  d.showModal();
  return d;
}

/* ---------- Matières et jeux ---------- */

const communs = { h, svg, t, icone, mascotte, mascotteAnimee, app, etat: () => etat, changer, notes, sonner, groupe, dialogue, robot, accueil, session, terminee, compter, dire, index: () => index, melanger: (l) => c.melanger(l), donnees: () => ({ problemes }) };
const matieres = creerMatieres(communs);
const jeux = creerJeux({ ...communs, matieres });

/* ---------- Démarrage ---------- */

for (const humeur of HUMEURS) new Image().src = `mascotte/${humeur}.webp`; // prêtes avant d'en avoir besoin
for (const humeur of ANIMEES) fetch(`mascotte/${humeur}-anime.webp`).then(async (r) => { if (r.ok) animations.set(humeur, await r.blob()); }).catch(() => {});

try {
  const courts = Object.keys(c.LANGUES).filter((code) => c.LANGUES[code].courte);
  const noms = ["cours", "histoires", "histoires-courtes", "grammaire", "exercices", "grammaire-en", "exercices-en", "traductions", "problemes-echecs", ...courts];
  textes = Object.fromEntries(await Promise.all(noms.map(async (nom) => {
    const r = await fetch(`cours/${nom}.txt`);
    if (!r.ok) throw new Error(`${nom}.txt introuvable (${r.status})`);
    return [nom, await r.text()];
  })));
  problemes = MATIERES.echecs.lireProblemes(textes["problemes-echecs"]);
  etat = charger();
  appliquerTheme();
  choisirDepart(etat.depart);
  window.speechSynthesis?.getVoices(); // certains navigateurs chargent les voix en différé
  const connus = ONGLETS.map(([id]) => id);
  if (connus.includes(location.hash.slice(1))) onglet = location.hash.slice(1);
  accueil();
  noterPage = suivreRetour({
    app, connus, onglet: () => onglet, ouvrir: (nom) => { onglet = nom; accueil(); },
    chezSoi: () => Boolean(app.querySelector(":scope > .cadre, :scope > .bienvenue")),
    reculer: () => {
      const ouvert = [...document.querySelectorAll("dialog[open]")].at(-1);
      if (ouvert) ouvert.close();
      else (app.querySelector(".fermer") ?? [...app.querySelectorAll(".fin .bouton")].at(-1))?.click();
    },
  });
  ecouterInstallation(() => { if (onglet === "reglages" && app.querySelector(".reglages")) rafraichir(); });
  navigator.serviceWorker?.register("sw.js").catch(() => {});
} catch (e) {
  console.error(e);
  app.replaceChildren(h("div", { class: "bienvenue" }, mascotte("pleure"), h("h1", {}, "Le cours ne s'est pas chargé"),
    h("p", {}, "Vérifie ta connexion, puis recharge la page."),
    h("button", { class: "bouton", onclick: () => location.reload() }, "Recharger")));
}
