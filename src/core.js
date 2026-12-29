// Logique pure : aucune dépendance au navigateur, donc testable avec Node.

export const INTERVALLES = [0, 1, 3, 7, 14, 30]; // jours avant la prochaine révision

/** « courte » : le cours, court à l'origine, vient de son propre fichier et ses exercices partent seulement du français. */
export const LANGUES = {
  es: { nom: "Espagnol", court: "espagnol", propre: "Español", drapeau: "🇪🇸", voix: ["es-MX", "es-US", "es-ES"], sujet: "yo", lettres: "áéíóúñ¿¡" },
  en: { nom: "Anglais", court: "anglais", propre: "English", drapeau: "🇺🇸", voix: ["en-US", "en-CA", "en-GB"], lettres: "'" },
  fr: { nom: "Français", court: "français", propre: "Français", drapeau: "🇫🇷", voix: ["fr-CA", "fr-FR"], lettres: "àâçéèêëîïôœùû'" },
  de: { nom: "Allemand", court: "allemand", propre: "Deutsch", drapeau: "🇩🇪", voix: ["de-DE"], lettres: "äöüß" },
  it: { nom: "Italien", court: "italien", propre: "Italiano", drapeau: "🇮🇹", voix: ["it-IT"], sujet: "io", lettres: "àèéìòù" },
  pt: { nom: "Portugais du Brésil", court: "portugais", propre: "Português", drapeau: "🇧🇷", voix: ["pt-BR"], sujet: "eu", lettres: "áâãàçéêíóôõú" },
  nl: { nom: "Néerlandais", court: "néerlandais", drapeau: "🇳🇱", voix: ["nl-NL", "nl-BE"], lettres: "ëïéö'", courte: true },
  sv: { nom: "Suédois", court: "suédois", drapeau: "🇸🇪", voix: ["sv-SE"], lettres: "åäö", courte: true },
  pl: { nom: "Polonais", court: "polonais", drapeau: "🇵🇱", voix: ["pl-PL"], sujet: "ja", lettres: "ąćęłńóśźż", courte: true },
  ro: { nom: "Roumain", court: "roumain", drapeau: "🇷🇴", voix: ["ro-RO"], sujet: "eu", lettres: "ăâîșț", courte: true },
  ca: { nom: "Catalan", court: "catalan", drapeau: "🇦🇩", voix: ["ca-ES"], sujet: "jo", lettres: "àçèéíïòóúü·'", courte: true },
};

/** Langues qu'on peut parler au départ : l'app et tout le cours y sont traduits. */
export const DEPARTS = Object.keys(LANGUES).filter((code) => LANGUES[code].propre);

/** Pronoms des six personnes et, pour chacune, la forme à prendre dans une liste de n formes. */
const CONJUGAISON = {
  es: { pronoms: ["yo", "tú", "él", "nosotros", "ustedes", "ellos"], 5: [0, 1, 2, 3, 4, 4], facultatifs: [0, 1, 2, 3, 4, 5] },
  en: { pronoms: ["I", "you", "he", "we", "you", "they"], precisions: { 4: "plural" }, 1: [0, 0, 0, 0, 0, 0], 2: [0, 0, 1, 0, 0, 0], 3: [0, 1, 2, 1, 1, 1] },
  de: { pronoms: ["ich", "du", "er", "wir", "ihr", "sie"], 5: [0, 1, 2, 3, 4, 3] },
  it: { pronoms: ["io", "tu", "lui", "noi", "voi", "loro"], facultatifs: [0, 1, 2, 3, 4, 5] },
  pt: { pronoms: ["eu", "você", "ele", "nós", "vocês", "eles"], 4: [0, 1, 1, 2, 3, 3], facultatifs: [0, 3] },
  nl: { pronoms: ["ik", "jij / je", "hij", "wij / we", "jullie", "zij / ze"], 2: [0, 0, 0, 1, 1, 1], 3: [0, 1, 1, 2, 2, 2], 4: [0, 1, 2, 3, 3, 3] },
  sv: { pronoms: ["jag", "du", "han", "vi", "ni", "de"], 1: [0, 0, 0, 0, 0, 0] },
  pl: { pronoms: ["ja", "ty", "on", "my", "wy", "oni"], facultatifs: [0, 1, 2, 3, 4, 5] },
  ro: { pronoms: ["eu", "tu", "el", "noi", "voi", "ei"], 1: [0, 0, 0, 0, 0, 0], facultatifs: [0, 1, 2, 3, 4, 5] },
  ca: { pronoms: ["jo", "tu", "ell", "nosaltres", "vosaltres", "ells"], facultatifs: [0, 1, 2, 3, 4, 5] },
};

const LECONS = [
  { suffixe: "1", nom: "Premiers mots", genre: "mots", partie: 0 },
  { suffixe: "2", nom: "Nouveaux mots", genre: "mots", partie: 1 },
  { suffixe: "c", nom: "Conjugaison", genre: "conjugaison" },
  { suffixe: "g", nom: "Grammaire", genre: "grammaire" },
  { suffixe: "3", nom: "Premières phrases", genre: "phrases", partie: 0 },
  { suffixe: "4", nom: "Nouvelles phrases", genre: "phrases", partie: 1 },
  { suffixe: "5", nom: "Bilan de l'unité", genre: "bilan" },
];

/** Les leçons d'une unité : conjugaison si elle a un verbe, grammaire si elle a des exercices de grammaire. */
export const leconsDe = (unite) => LECONS
  .filter((l) => l.genre !== "conjugaison" || unite.formes.length)
  .filter((l) => l.genre !== "grammaire" || unite.exercices?.length)
  .map((l) => ({ ...l, id: `${unite.id}-${l.suffixe}` }));

/* ---------- Dates (toujours en heure locale, au format AAAA-MM-JJ) ---------- */

export function jourLocal(date = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function decaler(jour, n) {
  const [a, m, j] = jour.split("-").map(Number);
  return jourLocal(new Date(a, m - 1, j + n, 12));
}

/**
 * Nombre de jours pratiqués d'affilée. Aujourd'hui peut encore être vide.
 * Un jour manqué est pardonné s'il est isolé et à 7 jours au moins du précédent pardon.
 */
export function serie(jours, aujourdhui) {
  const faits = new Set(jours);
  let jour = faits.has(aujourdhui) ? aujourdhui : decaler(aujourdhui, -1);
  let total = 0;
  let depuisPause = Infinity;
  for (;;) {
    if (faits.has(jour)) {
      total++;
      depuisPause++;
    } else if (depuisPause >= 6 && faits.has(decaler(jour, -1))) {
      depuisPause = 0;
    } else {
      return total;
    }
    jour = decaler(jour, -1);
  }
}

/* ---------- Lecture du tableau des cours ---------- */

const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

/** Les textes de l'app dans une langue de départ, rangés par texte français. En français, il n'y a rien à traduire. */
export function lireTraductions(texte, depart) {
  const [entete, ...lignes] = texte.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#")).map((l) => l.split("|").map((x) => x.trim()));
  const col = entete.indexOf(depart);
  if (col < 0) throw new Error(`Langue absente des traductions : ${depart}`);
  for (const l of lignes) if (l.length !== entete.length || !l.every(Boolean)) throw new Error(`traductions.txt : ligne incomplète, « ${l[0]} »`);
  return new Map(col ? lignes.map((l) => [l[0], l[col]]) : []);
}

/** Un cours court : « français | traduction » par ligne, sous les mêmes titres que cours.txt. « = être au présent | … » conjugue. */
function lireAjout(texte) {
  const table = new Map();
  for (const ligne of texte.split(/\r?\n/)) {
    const l = ligne.trim();
    if (!l || l.startsWith("## ")) { if (l) table.set(l, l); continue; }
    const [cle, cible] = l.split("|").map((x) => x.trim());
    if (!cle || !cible || table.has(cle)) throw new Error(`cours court : ligne incomplète ou en double, « ${l} »`);
    table.set(cle, cible);
  }
  return table;
}

/**
 * Transforme cours.txt en cours d'une langue, expliquée depuis la langue de départ. Format d'une ligne :
 * français | es | en | de | it | pt | emoji facultatif. « > » marque une phrase, « / » une variante.
 * « # » commence une section, « ## » une unité, « = » donne la conjugaison d'un verbe.
 */
export function lireCours(texte, langue, { depart = "fr", ajout } = {}) {
  const lignes = texte.split(/\r?\n/);
  const colonnes = lignes[0].split("|").map((t) => t.trim());
  const col = colonnes.indexOf(langue);
  const colDepart = colonnes.indexOf(depart);
  const table = ajout && lireAjout(ajout);
  if ((col < 0 && !table) || colDepart < 0 || langue === depart) throw new Error(`Langue absente du cours : ${depart} vers ${langue}`);
  const unites = [];
  let ignorer = false;
  let section = "";
  lignes.slice(1).forEach((ligne, i) => {
    const l = ligne.trim();
    if (!l) return;
    if (l.startsWith("# ")) {
      section = l.slice(2);
      return;
    }
    if (l.startsWith("## ")) {
      ignorer = Boolean(table) && !table.has(l);
      if (!ignorer) unites.push({ id: slug(l.slice(3)), titre: l.slice(3), section, mots: [], phrases: [], formes: [] });
      return;
    }
    if (ignorer) return;
    const phrase = l.startsWith("> ");
    const verbe = l.startsWith("= ");
    const cases = (phrase || verbe ? l.slice(2) : l).split("|").map((t) => t.trim());
    if (cases.length < colonnes.length || cases.some((t) => !t) || !unites.length)
      throw new Error(`cours.txt, ligne ${i + 2} : il faut ${colonnes.length} colonnes remplies`);
    if (verbe) {
      const formes = table ? table.get(`= ${cases[0].split(" : ")[0]}`) : cases[col];
      if (!formes) throw new Error(`cours court (${langue}) : il manque la conjugaison « ${cases[0].split(" : ")[0]} »`);
      Object.assign(unites.at(-1), conjuguer(cases[0], cases[colDepart], formes, depart, langue, i + 2));
      return;
    }
    const cible = table ? table.get(cases[0]) : cases[col];
    if (!cible) throw new Error(`cours court (${langue}) : il manque « ${cases[0]} »`);
    const formes = variantes(cible);
    const sources = variantes(cases[colDepart]);
    unites.at(-1)[phrase ? "phrases" : "mots"].push({
      cle: cases[0], source: sources[0], sources, cible: formes[0], formes, phrase, emoji: cases[colonnes.length],
    });
  });
  if (depart !== "fr") reunirHomonymes(unites);
  return { langue, unites };
}

const variantes = (cellule) => cellule.split(" / ").map((x) => x.trim());

/** Hors du français, un même texte de départ peut avoir plusieurs sens (« window ») : toutes ses traductions sont justes. */
function reunirHomonymes(unites) {
  const parSource = new Map();
  for (const x of unites.flatMap((u) => [...u.mots, ...u.phrases])) {
    const texte = x.source.toLowerCase();
    parSource.set(texte, [...(parSource.get(texte) ?? []), x]);
  }
  for (const groupe of parSource.values()) {
    if (groupe.length < 2) continue;
    const toutes = groupe.flatMap((x) => x.formes);
    for (const x of groupe) x.formes = [...new Set([...x.formes, ...toutes])];
  }
}

/** Les six personnes d'un verbe, avec leur pronom. Le français donne déjà les siens : « parler au présent : je parle, … ». */
function personnes(cellule, langue, ligne) {
  if (langue === "fr") {
    const formes = (cellule.split(" : ")[1] ?? "").split(", ").map((f) => [f]);
    if (formes.length !== 6) throw new Error(`cours.txt, ligne ${ligne} : conjugaison incomplète (fr)`);
    return formes;
  }
  const donnees = cellule.split(", ");
  const { pronoms, facultatifs = [], [donnees.length]: plan = [0, 1, 2, 3, 4, 5] } = CONJUGAISON[langue];
  if (plan.some((k) => !donnees[k])) throw new Error(`cours.txt, ligne ${ligne} : conjugaison incomplète (${langue})`);
  return pronoms.map((pronom, k) => {
    const formes = donnees[plan[k]].split(" / ");
    const avec = pronom.split(" / ").flatMap((p) => formes.map((v) => `${p} ${v}`));
    // Un verbe qui ne change jamais (« trebuie ») a besoin du pronom pour qu'on sache de qui il s'agit.
    return facultatifs.includes(k) && donnees.length > 1 ? [...avec, ...formes] : avec;
  });
}

/** « parler au présent : je parle, … » et « hablo, hablas, … » deviennent six éléments à apprendre. */
function conjuguer(francais, source, cible, depart, langue, ligne) {
  const titre = francais.split(" : ")[0];
  const cles = personnes(francais, "fr", ligne);
  const sources = personnes(source, depart, ligne);
  const { precisions = {} } = CONJUGAISON[depart] ?? {};
  const formes = personnes(cible, langue, ligne).map((f, k) => {
    const texte = precisions[k] ? `${sources[k][0]} (${precisions[k]})` : sources[k][0];
    return { cle: cles[k][0], source: texte, sources: [texte], cible: f[0], formes: f, phrase: false, groupe: titre };
  });
  return { conjugaison: titre, formes };
}

/** Tous les éléments du cours, indexés par leur texte français, unique dans tout le tableau quelle que soit la langue de départ. */
export const indexer = (cours) =>
  new Map(cours.unites.flatMap((u) => [...u.mots, ...u.formes, ...(u.exercices ?? []), ...u.phrases]).map((x) => [x.cle, x]));

/**
 * Transforme grammaire.txt en explications pour une langue, rangées par identifiant d'unité.
 * « ## » reprend le titre d'une unité, suivi du nom du point de grammaire si l'unité ne conjugue pas de verbe. « es | explication | exemple = traduction | exemple = traduction ».
 * Dans l'explication, *un mot entre astérisques* est dans la langue apprise.
 */
export function lireGrammaire(texte, langue) {
  const notes = new Map();
  let unite = "";
  let titre = "";
  texte.split(/\r?\n/).forEach((ligne, i) => {
    const l = ligne.trim();
    if (l.startsWith("## ")) {
      const [nom, point = ""] = l.slice(3).split("|").map((t) => t.trim());
      [unite, titre] = [slug(nom), point];
    }
    if (!l || l.startsWith("## ")) return;
    const [code, explication, ...exemples] = l.split("|").map((t) => t.trim());
    const paires = exemples.map((e) => e.split(" = "));
    const morceaux = (explication ?? "").split("*");
    if (!unite || !explication || !exemples.length || morceaux.length % 2 === 0 || paires.some((p) => p.length !== 2 || !p[0] || !p[1]))
      throw new Error(`grammaire.txt, ligne ${i + 1} : il faut une langue, une explication et des exemples traduits`);
    if (code !== langue) return;
    notes.set(unite, {
      titre,
      morceaux: morceaux.map((t, k) => ({ texte: t, etranger: k % 2 === 1 })).filter((m) => m.texte),
      exemples: paires.map(([cible, source]) => ({ cible, source })),
    });
  });
  return notes;
}

/**
 * Ajoute au cours les phrases à compléter d'exercices.txt. « ## » reprend le titre d'une unité.
 * « es | début [bonne/fausse/fausse] fin = traduction | … » : la bonne réponse est toujours la première.
 */
export function ajouterExercices(cours, texte) {
  let unite;
  texte.split(/\r?\n/).forEach((ligne, i) => {
    const l = ligne.trim();
    if (!l) return;
    if (l.startsWith("## ")) {
      unite = cours.unites.find((u) => u.id === slug(l.slice(3)));
      if (!unite) throw new Error(`exercices.txt, ligne ${i + 1} : aucune unité ne porte ce titre`);
      return;
    }
    const [code, ...phrases] = l.split("|").map((t) => t.trim());
    const lues = phrases.map((p) => {
      const [, debut, choix = "", fin, source] = p.match(/^([^[\]]*)\[([^[\]]+)\]([^[\]]*?) = (.+)$/) ?? [];
      const [bon, ...faux] = choix.split("/");
      if (!unite || faux.length < 2 || !faux.every(Boolean))
        throw new Error(`exercices.txt, ligne ${i + 1} : il faut « début [bonne/fausse/fausse] fin = traduction »`);
      const cible = debut + bon + fin;
      return { cle: source, source, sources: [source], cible, formes: [cible], phrase: true, debut, bon, faux, fin };
    });
    if (code === cours.langue) unite.exercices = lues;
  });
  return cours;
}

/** Les répliques des cours courts : les mêmes titres et le même français que histoires.txt, avec une colonne par langue. */
function lireRepliques(texte, langue) {
  const [entete, ...lignes] = texte.split(/\r?\n/);
  const colonnes = entete.split("|").map((t) => t.trim());
  const col = colonnes.indexOf(langue);
  if (col < 0) throw new Error(`Langue absente de histoires-courtes.txt : ${langue}`);
  const histoires = new Map();
  let repliques;
  lignes.forEach((ligne, i) => {
    const l = ligne.trim();
    if (l.startsWith("## ")) return void histoires.set(l.slice(3), (repliques = []));
    if (!l) return;
    const cases = l.split("|").map((t) => t.trim());
    if (!repliques || cases.length !== colonnes.length || !cases.every(Boolean))
      throw new Error(`histoires-courtes.txt, ligne ${i + 2} : il faut un titre, puis ${colonnes.length} colonnes`);
    repliques.push({ francais: cases[0], cible: cases[col] });
  });
  return histoires;
}

/**
 * Transforme histoires.txt en dialogues pour une langue.
 * « @ » présente un personnage : nom, dessin, hauteur de voix. « ## » commence une histoire : titre, dessin.
 * « Nom : français | es | … » est une réplique. « ? » pose une question en français, bonne réponse en premier.
 */
export function lireHistoires(texte, langue, depart = "fr", ajout) {
  const courtes = ajout && lireRepliques(ajout, langue);
  const lignes = texte.split(/\r?\n/);
  const colonnes = lignes[0].split("|").map((t) => t.trim());
  const [col, colDepart] = [colonnes.indexOf(langue), colonnes.indexOf(depart)];
  if ((col < 0 && !courtes) || colDepart < 0) throw new Error(`Langue absente des histoires : ${depart} vers ${langue}`);
  const personnages = {};
  const histoires = [];
  let section = "";
  lignes.slice(1).forEach((ligne, i) => {
    const l = ligne.trim();
    if (!l) return;
    const exiger = (ok, attendu) => { if (!ok) throw new Error(`histoires.txt, ligne ${i + 2} : ${attendu}`); };
    const cases = l.replace(/^(@|##?|\?) /, "").split("|").map((t) => t.trim());
    exiger(cases.every(Boolean), "une colonne est vide");
    if (l.startsWith("@ ")) {
      exiger(cases.length === 3 && Number(cases[2]) > 0, "il faut un nom, un dessin et une hauteur de voix");
      personnages[cases[0]] = { nom: cases[0], dessin: cases[1], hauteur: Number(cases[2]) };
    } else if (l.startsWith("# ")) {
      section = cases[0];
    } else if (l.startsWith("## ")) {
      exiger(cases.length === 2, "il faut un titre et un dessin");
      histoires.push({ id: slug(cases[0]), titre: cases[0], dessin: cases[1], section, etapes: [] });
    } else {
      exiger(histoires.length, "il manque un titre d'histoire");
      const { etapes } = histoires.at(-1);
      if (l.startsWith("? ")) {
        exiger(cases.length === 4, "il faut une question et trois réponses");
        etapes.push({ genre: "question", question: cases[0], options: cases.slice(1), reponses: [cases[1]] });
      } else {
        exiger(cases.length === colonnes.length, `il faut ${colonnes.length} colonnes`);
        // Cours court : la réplique vient de l'autre fichier, au même rang et avec le même français.
        const autres = courtes?.get(histoires.at(-1).titre);
        const rang = etapes.filter((e) => e.genre === "replique").length;
        exiger(!autres || autres[rang]?.francais === cases[0], "la même réplique manque dans histoires-courtes.txt");
        const cible = courtes ? autres?.[rang].cible : cases[col];
        const [nom, ...reste] = cases[0].split(" : ");
        exiger(personnages[nom] && reste.length, "personnage inconnu");
        cases[0] = reste.join(" : ");
        etapes.push({ genre: "replique", qui: personnages[nom], cle: cases[0], source: cases[colDepart], cible });
      }
    }
  });
  return courtes ? histoires.filter((x) => courtes.has(x.titre)) : histoires;
}

/** Un mot d'une réplique, tel qu'il est gardé en mémoire : « Texte français [mot] ». */
const cleMot = (cle, mot) => `${cle} [${mot}]`;

/** Chaque mot qu'une histoire peut cacher, avec sa réplique, pour réviser ceux qui ont été ratés. */
export const motsDesHistoires = (histoires) =>
  new Map(histoires.flatMap((x) => x.etapes).filter((e) => e.genre === "replique").flatMap(({ cle, source, cible }) =>
    motsACacher({ source, cible }).map(({ mot }) => [cleMot(cle, mot), { cle, source, sources: [source], cible, formes: [cible], phrase: true, mot }])));

/** Mélange les réponses et cache un mot dans autant de répliques qu'il y a de questions, réparties dans l'histoire. */
export function preparerHistoire(histoire, { langue, hasard = Math.random }) {
  const etapes = histoire.etapes.map((e) => (e.genre === "question" ? { ...e, options: melanger(e.options, hasard) } : e));
  const items = etapes.map((e) => (e.genre === "replique" ? { cle: e.cle, source: e.source, cible: e.cible, formes: [e.cible] } : null));
  const reserve = items.filter(Boolean);
  const parts = etapes.length - reserve.length; // une part de l'histoire par question
  for (let p = 0; p < parts; p++) {
    const debut = Math.max(1, Math.ceil((p * etapes.length) / parts));
    const fin = Math.ceil(((p + 1) * etapes.length) / parts);
    for (const k of melanger(etapes.keys(), hasard).filter((n) => n >= debut && n < fin && items[n])) {
      const trou = completer(items[k], reserve, langue, hasard);
      if (trou.genre !== "completer") continue;
      etapes[k] = { ...etapes[k], ...trou, genre: "trou", cles: [cleMot(etapes[k].cle, trou.reponses[0])] };
      break;
    }
  }
  return etapes;
}

/* ---------- Correction ---------- */

function nettoyer(texte, langue) {
  let t = texte
    .toLowerCase()
    .normalize("NFC")
    .replace(/[’‘]/g, "'")
    .replace(/[¿?¡!.,;:«»"“”„…]/g, " ")
    .replace(/ß/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
  if (langue === "en")
    t = t
      .replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/\bwon't\b/g, "will not").replace(/n't\b/g, " not")
      .replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ll\b/g, " will").replace(/'ve\b/g, " have")
      .replace(/\b(it|he|she|that|what|where|there|who|how)'s\b/g, "$1 is");
  if (langue === "fr") t = t.replace(/-/g, " "); // « veux tu » vaut « veux-tu »
  // En espagnol, italien et portugais, « je » est facultatif : « yo quiero » vaut « quiero ».
  const sujet = LANGUES[langue]?.sujet;
  return sujet && t.startsWith(sujet + " ") ? t.slice(sujet.length + 1) : t;
}

// Le ñ est une lettre à part entière : año (année) n'est pas ano.
const sansAccents = (texte) => texte
  .replace(/ł/g, "l").replace(/ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "ñ");

/** Renvoie "juste", "accent" (juste, aux accents près) ou "faux". */
export function corriger(reponse, acceptees, langue) {
  const r = nettoyer(reponse, langue);
  if (!r) return "faux";
  const possibles = acceptees.map((a) => nettoyer(a, langue));
  if (possibles.includes(r)) return "juste";
  return possibles.map(sansAccents).includes(sansAccents(r)) ? "accent" : "faux";
}

/* ---------- Mémoire (répétition espacée) ---------- */

export function memoriser(memoire, cle, reussi, aujourdhui) {
  const avant = memoire[cle]?.niveau ?? 0;
  const niveau = reussi ? Math.min(avant + 1, INTERVALLES.length - 1) : 0;
  return { ...memoire, [cle]: { niveau, du: decaler(aujourdhui, INTERVALLES[niveau]) } };
}

export function aReviser(memoire, aujourdhui) {
  return Object.keys(memoire)
    .filter((cle) => memoire[cle].du <= aujourdhui)
    .sort((a, b) => memoire[a].du.localeCompare(memoire[b].du) || memoire[a].niveau - memoire[b].niveau);
}

/* ---------- Exercices ---------- */

export function melanger(liste, hasard = Math.random) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

export const mots = (phrase) => phrase.replace(/[¿?¡!.,;:«»"“”„…]/g, " ").split(/\s+/).filter(Boolean);

const minuscules = (x) => x.formes.map((f) => f.toLowerCase());
/** Deux éléments qui partagent une traduction ou un texte de départ ne doivent jamais être proposés l'un contre l'autre. */
const confondables = (a, b) => minuscules(a).some((f) => minuscules(b).includes(f)) || a.sources.some((s) => b.sources.includes(s));

function sansConfusion(liste) {
  const gardes = [];
  for (const x of liste) if (!gardes.some((g) => confondables(g, x))) gardes.push(x);
  return gardes;
}

function choix(item, sens, reserve, hasard) {
  const texte = (x) => (sens === "comprendre" ? x.source : x.cible);
  const autres = melanger(reserve.filter((x) => x !== item), hasard);
  const candidats = sansConfusion([item, ...autres]);
  // Avec quatre images disponibles, la carte illustrée sert à découvrir le mot.
  const illustres = sens === "traduire" && item.emoji
    ? candidats.filter((x, i, l) => x.emoji && l.findIndex((y) => y.emoji === x.emoji) === i) : [];
  const retenus = melanger((illustres.length >= 4 ? illustres : candidats).slice(0, 4), hasard);
  return {
    genre: "choix", sens, cles: [item.cle],
    question: sens === "comprendre" ? item.cible : item.source,
    options: retenus.map(texte), images: illustres.length >= 4 ? retenus.map((x) => x.emoji) : undefined,
    reponses: [texte(item)],
  };
}

function assembler(item, sens, reserve, hasard) {
  const versDepart = sens === "comprendre";
  const texte = (x) => (versDepart ? x.source : x.cible);
  const bons = mots(texte(item));
  const connus = new Set(bons.map((m) => m.toLowerCase()));
  const leurres = melanger(
    [...new Set(reserve.flatMap((x) => mots(texte(x))))].filter((m) => !connus.has(m.toLowerCase())), hasard,
  ).slice(0, 4);
  return {
    genre: "assembler", sens, cles: [item.cle],
    question: sens === "traduire" ? item.source : item.cible,
    etiquettes: melanger([...bons, ...leurres], hasard),
    // À l'écoute, seul ce qui a été dit est juste ; en traduction, toutes les variantes le sont.
    reponses: versDepart ? item.sources : sens === "ecouter" ? [item.cible] : item.formes,
  };
}

/** Les mots assez longs pour être cachés, sauf le premier et ceux que la traduction donne déjà (prénoms, mots identiques). */
function motsACacher({ source, cible }) {
  const connus = new Set(mots(source).map((m) => m.toLowerCase()));
  return cible.split(" ")
    .map((m, i) => ({ i, mot: mots(m)[0] }))
    .filter(({ i, mot }) => i > 0 && mot?.length > 2 && !connus.has(mot.toLowerCase()));
}

function completer(item, reserve, langue, hasard) {
  const morceaux = item.cible.split(" ");
  const possibles = motsACacher(item).filter(({ mot }) => !item.mot || mot === item.mot);
  for (const { i, mot } of melanger(possibles, hasard)) {
    const avec = (m) => morceaux.map((x, k) => (k === i ? x.replace(mot, () => m) : x)).join(" ");
    const leurres = melanger([...new Set(reserve.flatMap((x) => mots(x.cible).slice(1)))], hasard)
      .filter((m) => m.length > 2 && m.toLowerCase() !== mot.toLowerCase() && corriger(avec(m), item.formes, langue) === "faux")
      .slice(0, 3);
    if (leurres.length === 3)
      return {
        genre: "completer", sens: "traduire", cles: [item.cle], question: item.source,
        avant: morceaux.slice(0, i).join(" "), apres: morceaux.slice(i + 1).join(" "),
        ponctuation: morceaux[i].replace(mot, "\u0000").split("\u0000"),
        options: melanger([mot, ...leurres], hasard), reponses: [mot], phrase: item.cible,
      };
  }
  return assembler(item, "traduire", reserve, hasard);
}

/** Une phrase d'exercices.txt : le mot à trouver et ses leurres sont choisis dans le fichier. */
function trouer(item, hasard) {
  const [, avant, colleAvant] = item.debut.match(/^(.*?)(\S*)$/);
  const [, colleApres, apres] = item.fin.match(/^(\S*)(.*)$/);
  return {
    genre: "completer", sens: "traduire", cles: [item.cle], question: item.source,
    avant: avant.trim(), apres: apres.trim(), ponctuation: [colleAvant, colleApres],
    options: melanger([item.bon, ...item.faux], hasard), reponses: [item.bon], phrase: item.cible,
  };
}

const ecrire = (item) => ({
  genre: "ecrire", sens: "traduire", cles: [item.cle], question: item.source, reponses: item.formes,
});

const ecouter = (item) => ({
  genre: "ecouter", sens: "ecouter", cles: [item.cle], question: item.cible, reponses: [item.cible],
});

function paires(liste, hasard) {
  const l = sansConfusion(liste);
  return {
    genre: "paires", cles: l.map((m) => m.cle),
    gauche: melanger(l.map((m) => m.cible), hasard),
    droite: melanger(l.map((m) => m.source), hasard),
    solution: Object.fromEntries(l.map((m) => [m.cible, m.source])),
  };
}

/** Compose les exercices d'une leçon donnée par leconsDe. */
export function composerLecon(unite, { genre, partie }, { langue, voix = false, hasard = Math.random } = {}) {
  const { mots: M, phrases: P, formes: F } = unite;
  const mel = (l) => melanger(l, hasard);
  const ch = (x, sens) => choix(x, sens, M, hasard);
  const as = (x, sens) => assembler(x, sens, P, hasard);
  const entendre = (x) => (voix ? as(x, "ecouter") : as(x, "comprendre"));
  const trou = (x) => completer(x, x.groupe ? F : P, langue, hasard);
  const chF = (x, sens) => choix(x, sens, F, hasard);

  if (genre === "conjugaison") {
    const f = mel(F);
    return [
      paires(f, hasard), chF(f[0], "comprendre"), trou(f[1]), trou(f[2]), chF(f[3], "comprendre"), trou(f[4]),
      chF(f[5], "traduire"), voix ? ecouter(f[0]) : trou(f[0]), ecrire(f[3]), trou(f[5]), ecrire(f[1]), ecrire(f[4]),
    ];
  }
  if (genre === "grammaire") {
    const [a, b, c, d] = mel(unite.exercices);
    const t = (x) => trouer(x, hasard);
    // Les leurres viennent des mauvaises réponses : il faut encore appliquer la règle. L'ordre des mots peut varier.
    const r = (x) => ({ ...assembler(x, "traduire", x.faux.map((cible) => ({ cible })), hasard), annulable: true });
    return [t(a), t(b), r(a), t(c), t(d), r(b), voix ? as(c, "ecouter") : r(c), r(d), ecrire(a), t(b), ecrire(c), ecrire(d)];
  }
  if (genre === "mots") {
    const m = mel(M.slice(partie * 5, partie * 5 + 5));
    return [
      ...m.map((x, i) => ch(x, x.emoji || i % 2 ? "traduire" : "comprendre")),
      paires(m, hasard),
      ...m.slice(0, 3).map((x) => ch(x, "comprendre")),
      voix ? ecouter(m[3]) : ch(m[3], "comprendre"),
      ecrire(m[4]), ecrire(m[0]),
    ];
  }
  if (genre === "phrases") {
    const p = P.slice(partie * 3, partie * 3 + 3);
    const [a, b, c] = mel(p);
    const [m1, m2] = mel(M);
    return [
      ch(m1, "comprendre"), as(a, "comprendre"), as(b, "comprendre"), as(a, "traduire"), trou(b),
      ch(m2, "traduire"), as(c, "comprendre"), entendre(b), trou(c), as(c, "traduire"), entendre(a), ecrire(b),
    ];
  }
  const p = mel(P);
  const m = mel(M);
  const f = mel(F).slice(0, 2);
  return [
    ...f.map((x, i) => (i ? ecrire(x) : trou(x))),
    paires(sansConfusion(m).slice(0, 5), hasard), ch(m[5], "traduire"), trou(p[0]), as(p[1], "traduire"), ecrire(m[6]), entendre(p[2]),
    ch(m[7], "comprendre"), as(p[3], "comprendre"), ecrire(m[8]), trou(p[4]), voix ? ecouter(m[9]) : ecrire(m[9]), ecrire(p[5]),
  ];
}

export function composerRevision(cles, index, { langue, voix = false, hasard = Math.random, max = 12 } = {}) {
  const items = cles.filter((c) => index.has(c)).slice(0, max).map((c) => index.get(c));
  const tous = [...index.values()];
  const M = tous.filter((x) => !x.phrase && !x.groupe);
  const P = tous.filter((x) => x.phrase && !x.mot);
  const quelques = (l) => melanger(l, hasard).slice(0, 40); // assez pour trouver des leurres
  return melanger(items, hasard).map((x, i) => {
    const F = x.groupe && tous.filter((y) => y.groupe === x.groupe); // les six personnes du même verbe
    if (F && i % 2) return completer(x, F, langue, hasard);
    if (x.mot) return { ...completer(x, quelques(P), langue, hasard), cles: [cleMot(x.cle, x.mot)] };
    if (x.faux) return i % 2 ? ecrire(x) : trouer(x, hasard);
    if (x.phrase) return [() => completer(x, quelques(P), langue, hasard), () => assembler(x, "traduire", quelques(P), hasard), () => ecrire(x)][i % 3]();
    if (i % 4 === 3 && voix) return ecouter(x);
    return i % 2 ? ecrire(x) : choix(x, i % 4 ? "traduire" : "comprendre", F || quelques(M), hasard);
  });
}

/* ---------- Progression ---------- */

const jourVide = (date) => ({ date, xp: 0, lecons: 0, parfaites: 0 });

export function etatInitial() {
  return {
    version: 2, depart: "fr", langue: null, matiere: null, xp: 0, jours: [], son: true, theme: "auto", objectif: 30, jour: jourVide(""),
    points: {}, stats: { parfaites: 0, gagnees: 0, problemes: [], records: {} }, partie: null, rates: [], cours: {},
  };
}

/** Les matières autres que les langues. Leur progression est rangée au même endroit, sous ce nom. */
export const MATIERES = ["echecs", "maths", "musique"];
export const OBJECTIFS = [15, 30, 50, 100];
/** Le cours ouvert : une matière, sinon la langue apprise. */
export const coursOuvert = (etat) => etat.matiere ?? etat.langue;

export const progres = (etat, langue) => etat.cours[langue] ?? { lecons: {}, coffres: {}, memoire: {}, histoires: {} };

export const MAX_RATES = 50;
/** Les références des exercices ratés d'une matière, du plus ancien au plus récent. */
export const ratesDe = (etat, matiere) => etat.rates.filter((ref) => ref.startsWith(`${matiere}:`));

/** « refs » : référence → réussi du premier coup. Un exercice raté rejoint la fin de la liste, un exercice réussi la quitte. */
export function noterRates(etat, refs) {
  const rates = [...etat.rates.filter((ref) => !Object.hasOwn(refs, ref)), ...Object.keys(refs).filter((ref) => !refs[ref])];
  return { ...etat, rates: MATIERES.flatMap((m) => ratesDe({ rates }, m).slice(-MAX_RATES)) };
}

/** Enregistre une session terminée et renvoie le nouvel état avec les points gagnés. */
export function terminer(etat, { lecon, histoire, resultats, erreurs, aujourdhui, gain = Math.max(5, 15 - erreurs) }) {
  const ouvert = coursOuvert(etat);
  const p = progres(etat, ouvert);
  let memoire = p.memoire;
  for (const [cle, ok] of Object.entries(resultats)) memoire = memoriser(memoire, cle, ok, aujourdhui);
  const jour = etat.jour.date === aujourdhui ? etat.jour : jourVide(aujourdhui);
  const lecons = lecon ? { ...p.lecons, [lecon]: (p.lecons[lecon] ?? 0) + 1 } : p.lecons;
  const histoires = histoire ? { ...p.histoires, [histoire]: (p.histoires[histoire] ?? 0) + 1 } : p.histoires;
  return {
    gain,
    etat: {
      ...etat,
      xp: etat.xp + gain,
      jours: etat.jours.includes(aujourdhui) ? etat.jours : [...etat.jours, aujourdhui],
      jour: { date: aujourdhui, xp: jour.xp + gain, lecons: jour.lecons + 1, parfaites: jour.parfaites + (erreurs ? 0 : 1) },
      points: { ...etat.points, [aujourdhui]: (etat.points[aujourdhui] ?? 0) + gain },
      stats: { ...etat.stats, parfaites: etat.stats.parfaites + (erreurs ? 0 : 1) },
      cours: { ...etat.cours, [ouvert]: { ...p, lecons, histoires, memoire } },
    },
  };
}

export const COFFRE = 20;

export function ouvrirCoffre(etat, id) {
  const ouvert = coursOuvert(etat);
  const p = progres(etat, ouvert);
  if (p.coffres[id]) return etat;
  return {
    ...etat, xp: etat.xp + COFFRE,
    cours: { ...etat.cours, [ouvert]: { ...p, coffres: { ...p.coffres, [id]: 1 } } },
  };
}

/** Garde le meilleur résultat d'un jeu. */
export const noterRecord = (etat, jeu, score) => ({
  ...etat, stats: { ...etat.stats, records: { ...etat.stats.records, [jeu]: Math.max(score, etat.stats.records[jeu] ?? 0) } },
});

export const DEFI_DU_MOIS = 600;
/** Les points de chaque mois pratiqué, « AAAA-MM » → points. */
export function pointsParMois(etat) {
  const mois = {};
  for (const [jour, n] of Object.entries(etat.points)) mois[jour.slice(0, 7)] = (mois[jour.slice(0, 7)] ?? 0) + n;
  return mois;
}

/** Les succès et leurs paliers. « atteints » compte les paliers franchis, « but » est le prochain (ou le dernier). */
export function succes(etat, aujourdhui) {
  const cours = Object.entries(etat.cours);
  const somme = (champ) => cours.reduce((n, [, p]) => n + Object.keys(p[champ]).length, 0);
  return [
    { id: "serie", icone: "flamme", titre: "Régularité", texte: "Jours pratiqués de suite", fait: serie(etat.jours, aujourdhui), paliers: [3, 7, 30, 100, 365] },
    { id: "points", icone: "eclair", titre: "Collection", texte: "Points gagnés", fait: etat.xp, paliers: [100, 500, 2000, 10000] },
    { id: "lecons", icone: "etoile", titre: "Élan", texte: "Leçons différentes terminées", fait: somme("lecons"), paliers: [5, 25, 100, 500] },
    { id: "parfaites", icone: "coche", titre: "Précision", texte: "Séances sans erreur", fait: etat.stats.parfaites, paliers: [1, 10, 50, 200] },
    { id: "curiosite", icone: "grille", titre: "Curiosité", texte: "Cours commencés", fait: cours.filter(([, p]) => Object.keys(p.lecons).length).length, paliers: [2, 3, 5] },
    { id: "histoires", icone: "livre", titre: "Lecture", texte: "Histoires terminées", fait: somme("histoires"), paliers: [1, 10, 40] },
    { id: "echecs", icone: "echecs", titre: "Stratégie", texte: "Parties d'échecs gagnées", fait: etat.stats.gagnees, paliers: [1, 5, 20] },
    { id: "problemes", icone: "cible", titre: "Réflexion", texte: "Problèmes du jour résolus", fait: etat.stats.problemes.length, paliers: [1, 7, 30] },
    { id: "chrono", icone: "chrono", titre: "Rapidité", texte: "Meilleur score contre la montre", fait: Math.max(0, ...Object.values(etat.stats.records)), paliers: [10, 20, 30] },
  ].map((s) => { const atteints = s.paliers.filter((n) => s.fait >= n).length; return { ...s, atteints, but: s.paliers[Math.min(atteints, s.paliers.length - 1)] }; });
}

export function defis(etat, aujourdhui) {
  const j = etat.jour.date === aujourdhui ? etat.jour : jourVide(aujourdhui);
  return [
    { titre: "Gagne 30 points", fait: Math.min(j.xp, 30), but: 30 },
    { titre: "Termine 3 séances", fait: Math.min(j.lecons, 3), but: 3 },
    { titre: "Réussis une séance sans erreur", fait: Math.min(j.parfaites, 1), but: 1 },
  ];
}

/* ---------- Sauvegarde ---------- */

const REFERENCE = new RegExp(`^(?:(?:${MATIERES.join("|")}):(?:[a-z0-9-]{1,40}:[0-3]:\\d{1,10}:\\d{1,2}|eclair:\\d{1,10})|echecs:probleme:\\d{1,5})$`);
/** Vérifie une sauvegarde et ne garde que les champs connus. Lève une erreur si elle est invalide. */
export function lireSauvegarde(texte) {
  const d = JSON.parse(texte);
  const objet = (o) => o !== null && typeof o === "object" && !Array.isArray(o);
  const date = (j) => typeof j === "string" && /^\d{4}-\d{2}-\d{2}$/.test(j);
  const entier = (n) => Number.isInteger(n) && n >= 0;
  const compteurs = (o) => objet(o) && Object.values(o).every(entier);
  const exiger = (ok) => { if (!ok) throw new Error("Sauvegarde invalide"); };

  exiger(objet(d) && entier(d.xp) && Array.isArray(d.jours) && d.jours.every(date));
  const depart = d.depart ?? "fr"; // absent des sauvegardes d'avant les langues de départ
  exiger(DEPARTS.includes(depart) && depart !== d.langue);
  const base = { ...etatInitial(), depart, xp: d.xp, jours: d.jours, son: d.son !== false };
  // Ce qui suit est absent des sauvegardes d'avant les matières.
  const { points = {}, stats = {}, matiere = null, theme = "auto", objectif = 30, partie = null, rates = [] } = d;
  const { parfaites: sansErreur = 0, gagnees = 0, problemes = [], records = {} } = stats ?? {};
  exiger(compteurs(points) && Object.keys(points).every(date) && objet(stats) && entier(sansErreur) && entier(gagnees) && compteurs(records) && Array.isArray(problemes) && problemes.every(date));
  exiger((matiere === null || MATIERES.includes(matiere)) && ["auto", "clair", "sombre"].includes(theme) && OBJECTIFS.includes(objectif));
  exiger(partie === null || (objet(partie) && [1, -1].includes(partie.camp) && entier(partie.niveau) && partie.niveau < 5 && Array.isArray(partie.coups) && partie.coups.every((x) => /^([a-h][1-8]){2}[2-5]?$/.test(x))));
  exiger(Array.isArray(rates) && rates.length <= MAX_RATES * MATIERES.length && rates.every((x) => typeof x === "string" && REFERENCE.test(x)));
  Object.assign(base, { rates, points, matiere, theme, objectif, stats: { parfaites: sansErreur, gagnees, problemes, records }, partie: partie && { camp: partie.camp, niveau: partie.niveau, coups: partie.coups } });
  // La version 1 n'avait qu'un petit cours d'espagnol : on garde les points et la série.
  if (d.version === 1) return { ...base, langue: "es" };

  exiger(d.version === 2 && (d.langue === null || Object.hasOwn(LANGUES, d.langue)) && objet(d.cours));
  exiger(objet(d.jour) && (d.jour.date === "" || date(d.jour.date)) && [d.jour.xp, d.jour.lecons, d.jour.parfaites].every(entier));
  const cours = {};
  for (const code of [...Object.keys(LANGUES), ...MATIERES]) {
    if (!Object.hasOwn(d.cours, code)) continue;
    const p = d.cours[code];
    exiger(objet(p) && compteurs(p.lecons) && compteurs(p.coffres) && objet(p.memoire));
    exiger(Object.values(p.memoire).every((m) => objet(m) && entier(m.niveau) && m.niveau < INTERVALLES.length && date(m.du)));
    const histoires = p.histoires ?? {}; // absent des sauvegardes d'avant les histoires
    exiger(compteurs(histoires));
    cours[code] = { lecons: p.lecons, coffres: p.coffres, histoires, memoire: p.memoire };
  }
  const { date: dj, xp, lecons, parfaites } = d.jour;
  return { ...base, langue: d.langue, jour: { date: dj, xp, lecons, parfaites }, cours };
}
