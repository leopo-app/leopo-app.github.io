// Pourquoi cette réponse ? Après une erreur en musique, on rappelle où se trouve la note, ou comment se construit la gamme ou l'accord.
import { T } from "./outils.js";
import { MELODIES } from "./melodies.js";
import { TEMPS, enBemols, nomsRythme } from "./musique-plus.js";
import { TEMPOS, NUANCES, CHANGEMENTS, FAMILLES } from "./musique-suite.js";
import { PAS_ENCORE, INTERVALLES, CERCLE, ENSEMBLES } from "./musique-encore.js";
import { VOISINS, TRANSPOSITEURS, FORMES, entendue } from "./musique-extra.js";
import { REPRISES, DANSES, PAS_RARES, GUITARE, BLUES, AU_DESSUS, accordBlues } from "./musique-bis.js";
import { COMPOSES, ECARTS, PISTONS, SIMPLES, enUt, notesDe, nomSimple } from "./musique-quater.js";
import { mineur } from "./musique-quinquies.js";
import { ROLES, alberti, andalouse } from "./musique-sexies.js";
import { NEUVIEMES, LOCRIEN, ORNEMENTS, nommee } from "./musique-ter.js";
import { PAS, MOTS_ITALIENS, VOIX, ARCHETS, EPOQUES, montees } from "./musique-autres.js";

const pc = (n) => n % 12;
const note = (n, bemols) => (bemols ? { note: n, bemols: true } : { note: n });
/** Des notes séparées par des virgules, à mettre dans une phrase. */
const liste = (l, bemols) => l.map((n, i) => (i < l.length - 1 ? [note(n, bemols), ","] : [note(n, bemols)])).flat();

/* ---------- Trouver une note ---------- */

const REPERES = {
  0: T("{note} est juste à gauche du groupe de deux touches noires."), 2: T("{note} est au milieu du groupe de deux touches noires."), 4: T("{note} est juste à droite du groupe de deux touches noires."),
  5: T("{note} est juste à gauche du groupe de trois touches noires."), 7: T("{note} est entre la première et la deuxième touche noire du groupe de trois."),
  9: T("{note} est entre la deuxième et la troisième touche noire du groupe de trois."), 11: T("{note} est juste à droite du groupe de trois touches noires."),
};
const repere = (n, bemols) => {
  if (REPERES[pc(n)]) return T(REPERES[pc(n)].cle, { note: note(n) });
  return bemols ? T("{note} est la touche noire juste à gauche de {voisine}.", { note: note(n, true), voisine: note(n + 1) }) : T("{note} est la touche noire juste à droite de {voisine}.", { note: note(n), voisine: note(n - 1) });
};
/** Sa place sur la portée : lignes et espaces comptés à partir du bas. */
const surPortee = (n, bemols, cle) => {
  const degre = (bemols ? [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6] : [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6])[pc(n)] + 7 * (Math.floor(n / 12) - 5) + (cle === "fa" ? 12 : 0), valeurs = { note: note(n, bemols) };
  if (degre === 0) return T("{note} est sur une petite ligne, sous la portée.", valeurs);
  if (degre === 11) return T("{note} est juste au-dessus de la ligne du haut.", valeurs);
  if (degre === 12) return T("{note} est sur une petite ligne, au-dessus de la portée.", valeurs);
  if (degre === 1) return T("{note} est juste sous la ligne du bas.", valeurs);
  return degre % 2 ? T("{note} est entre les lignes {a} et {b}, en comptant à partir du bas.", { ...valeurs, a: (degre - 1) / 2, b: (degre + 1) / 2 }) : T("{note} est sur la ligne {a}, en comptant à partir du bas.", { ...valeurs, a: degre / 2 });
};
/** Ce que l'élève a joué, et de quel côté était la bonne touche. */
const jouee = (x, e) => (e?.joue === undefined ? [] : [e.joue < e.voulu
  ? T("Tu as joué {a}. La bonne touche, {b}, est plus à droite.", { a: note(e.joue, x.bemols), b: note(e.voulu, x.bemols) })
  : T("Tu as joué {a}. La bonne touche, {b}, est plus à gauche.", { a: note(e.joue, x.bemols), b: note(e.voulu, x.bemols) })]);
const trouver = (x, v, e) => [...jouee(x, e), repere(e?.voulu ?? x.notes[0], x.bemols)];

/* ---------- Durées, gammes et accords ---------- */

const FIGURES = {
  ronde: [4, T("La ronde est creuse et n'a pas de queue : elle dure 4 temps.")], blanche: [2, T("La blanche est creuse avec une queue : elle dure 2 temps.")],
  noire: [1, T("La noire est pleine avec une queue : elle dure 1 temps.")], croche: [0.5, T("La croche est pleine, avec une queue et un crochet : elle dure un demi-temps.")],
  "double-croche": [0.25, T("La double croche a deux crochets : elle dure un quart de temps.")],
  pause: [4, T("La pause est un rectangle suspendu sous la ligne : elle dure 4 temps.")], "demi-pause": [2, T("La demi-pause est un rectangle posé sur la ligne : elle dure 2 temps.")],
  soupir: [1, T("Le soupir ressemble à un zigzag : il dure 1 temps.")], "demi-soupir": [0.5, T("Le demi-soupir a un point et une barre penchée : il dure un demi-temps.")],
  "blanche-pointee": [3, T("Le point ajoute la moitié de la durée. Blanche pointée : 2 + 1 = 3 temps.")], "noire-pointee": [1.5, T("Le point ajoute la moitié de la durée. Noire pointée : 1 + 0,5 = 1,5 temps.")],
};
/** « 2 + 1 + 0.5 = 3.5 », ou rien pour une seule figure. */
const somme = (l) => l.reduce((s, k) => s + FIGURES[k][0], 0);
const addition = (l) => (l.length > 1 ? [`${l.map((k) => FIGURES[k][0]).join(" + ")} = ${somme(l)}`] : []);
const figureDe = (nom) => Object.keys(TEMPS).find((k) => TEMPS[k][0].cle === nom.cle);
const manque = ({ visuel: { figures: l } }, { n }) => [T("Compte les temps déjà écrits, silences compris."), ...addition(l), `${n} − ${somme(l)} = ${n - somme(l)}`];
const entendu = ({ temps }) => [T("Tu as entendu : {l}.", { l: nomsRythme(temps.map((d) => ({ 2: "blanche", 1: "noire", 0.5: "croche" })[d])) })];
const CHEMINS = {
  majeur: [[0, 2, 4, 5, 7, 9, 11, 12], T("En montant, une gamme majeure fait : ton, ton, demi-ton, ton, ton, ton, demi-ton.")],
  mineur: [[0, 2, 3, 5, 7, 8, 10, 12], T("En montant, une gamme mineure fait : ton, demi-ton, ton, ton, demi-ton, ton, ton.")],
  cinq: [[0, 2, 4, 7, 9, 12], T("En montant, cette gamme fait : ton, ton, ton et demi, ton, ton et demi.")],
};
CHEMINS.harmonique = [[0, 2, 3, 5, 7, 8, 11, 12], T("En montant, cette gamme fait : ton, demi-ton, ton, ton, demi-ton, un ton et demi, demi-ton.")];
CHEMINS.blues = [[0, 3, 5, 6, 7, 10, 12], T("En montant, cette gamme fait : un ton et demi, ton, demi-ton, demi-ton, un ton et demi, ton.")];
CHEMINS.chromatique = [PAS.chromatique, T("Une gamme chromatique avance toujours d'un demi-ton.")];
CHEMINS["par tons"] = [PAS["par tons"], T("Une gamme par tons avance toujours d'un ton.")];
CHEMINS.dorien = [PAS.dorien, T("Le mode dorien est la gamme mineure avec la sixième note un demi-ton plus haut.")];
CHEMINS.mixolydien = [PAS.mixolydien, T("Le mode mixolydien est la gamme majeure avec la septième note un demi-ton plus bas.")];
CHEMINS.mélodique = [PAS_ENCORE.mélodique, T("En montant, cette gamme fait : ton, demi-ton, ton, ton, ton, ton, demi-ton.")];
CHEMINS.phrygien = [PAS_ENCORE.phrygien, T("Le mode phrygien est la gamme mineure avec la deuxième note un demi-ton plus bas.")];
CHEMINS.lydien = [PAS_ENCORE.lydien, T("Le mode lydien est la gamme majeure avec la quatrième note un demi-ton plus haut.")];
CHEMINS.pentatonique = [[0, 3, 5, 7, 10, 12], T("En montant, cette gamme fait : un ton et demi, ton, ton, un ton et demi, ton.")];
CHEMINS.hongrois = [PAS_RARES.hongrois, T("En montant, cette gamme fait : ton, demi-ton, un ton et demi, demi-ton, demi-ton, un ton et demi, demi-ton.")];
CHEMINS["double harmonique"] = [PAS_RARES.double, T("En montant, cette gamme fait : demi-ton, un ton et demi, demi-ton, ton, demi-ton, un ton et demi, demi-ton.")];
CHEMINS.locrien = [LOCRIEN, T("Le mode locrien est la gamme mineure avec la deuxième et la cinquième note un demi-ton plus bas.")];
/** Des sept premières notes d'une gamme majeure par quintes : l'ordre des dièses et des bémols. */
const ORDRE = [T("Les dièses s'ajoutent dans cet ordre : {l}.", { l: liste([66, 61, 68, 63]) }), T("Les bémols s'ajoutent dans cet ordre : {l}.", { l: liste([70, 63, 68, 61], true) })];
const armure = (g) => [ORDRE[Number(Boolean(base(g).bemols))], ...deLaGamme(g)];
const relative = (g) => [T("La gamme mineure part trois demi-tons plus bas que la gamme majeure."), deLaGamme(g)[1]];
const mode = (nom) => (/locrien|hongrois|double harmonique|pentatonique|harmonique|mélodique|blues|dorien|mixolydien|phrygien|lydien|par tons/.exec(nom.cle)?.[0] ?? (/majeur/.test(nom.cle) ? "majeur" : /mineur/.test(nom.cle) ? "mineur" : /septième/.test(nom.cle) ? "septieme" : "cinq"));
const base = (nom) => nom.valeurs.note;
const NOTES = (l, bemols) => T("Ses notes : {l}.", { l: liste(l, bemols) });
const deLaGamme = (g) => { const { note: n, bemols } = base(g), [pas, chemin] = CHEMINS[mode(g)]; return [chemin, NOTES(pas.map((p) => n + p), bemols)]; };
const REGLES = {
  majeur: [[0, 4, 7], T("Un accord majeur monte de 4 demi-tons, puis de 3.")], mineur: [[0, 3, 7], T("Un accord mineur monte de 3 demi-tons, puis de 4.")],
  septieme: [[0, 4, 7, 10], T("Un accord de septième est un accord majeur, avec une note 3 demi-tons plus haut.")],
};
const deLAccord = (a) => { const { note: n, bemols } = base(a), [pas, regle] = REGLES[mode(a)]; return [regle, T("À partir de {note} : {l}.", { note: note(n, bemols), l: liste(pas.map((p) => n + p), bemols) })]; };
const RICHES = {
  "Majeur": REGLES.majeur, "Mineur": REGLES.mineur, "{note} diminué": [[0, 3, 6], T("Un accord diminué monte de 3 demi-tons, puis encore de 3.")], "{note} augmenté": [[0, 4, 8], T("Un accord augmenté monte de 4 demi-tons, puis encore de 4.")],
};
RICHES["Diminué"] = RICHES["{note} diminué"]; RICHES["Augmenté"] = RICHES["{note} augmenté"];
Object.assign(RICHES, {
  "Sus2": [[0, 2, 7], T("Un accord sus2 monte de 2 demi-tons, puis de 5.")], "Sus4": [[0, 5, 7], T("Un accord sus4 monte de 5 demi-tons, puis de 2.")], "Septième de dominante": [[0, 4, 7, 10], T("Un accord de septième de dominante monte de 4 demi-tons, puis de 3, puis encore de 3.")],
  "Septième majeure": [[0, 4, 7, 11], T("Un accord de septième majeure monte de 4 demi-tons, puis de 3, puis de 4.")], "Mineur septième": [[0, 3, 7, 10], T("Un accord mineur septième monte de 3 demi-tons, puis de 4, puis de 3.")],
});
Object.assign(RICHES, {
  "Demi-diminué": [[0, 3, 6, 10], T("Un accord demi-diminué monte de 3 demi-tons, puis de 3, puis de 4.")], "Septième diminuée": [[0, 3, 6, 9], T("Un accord de septième diminuée monte toujours de 3 demi-tons.")],
  "Mineur septième majeure": [[0, 3, 7, 11], T("Un accord mineur septième majeure monte de 3 demi-tons, puis de 4, puis encore de 4.")],
});
Object.assign(RICHES, {
  "Majeur sixte": [[0, 4, 7, 9], T("Un accord majeur sixte monte de 4 demi-tons, puis de 3, puis de 2.")], "Mineur sixte": [[0, 3, 7, 9], T("Un accord mineur sixte monte de 3 demi-tons, puis de 4, puis de 2.")],
  "Septième sus4": [[0, 5, 7, 10], T("Un accord septième sus4 monte de 5 demi-tons, puis de 2, puis de 3.")],
});
Object.assign(RICHES, {
  "Neuvième de dominante": [NEUVIEMES[0][1], T("Un accord de neuvième est un accord de septième, avec une note 4 demi-tons au-dessus de la plus aiguë.")], "Mineur neuvième": [NEUVIEMES[1][1], T("Un accord mineur neuvième est un accord mineur septième, avec une note 4 demi-tons au-dessus de la plus aiguë.")],
  "Majeur add9": [NEUVIEMES[2][1], T("Un accord add9 est un accord majeur, avec une note 7 demi-tons au-dessus de la plus aiguë. Il n'a pas de septième.")],
});
for (const [nom, genre] of [["{note} neuvième", "Neuvième de dominante"], ["{note} mineur neuvième", "Mineur neuvième"], ["{note} add9", "Majeur add9"], ["{note} sixte", "Majeur sixte"], ["{note} mineur sixte", "Mineur sixte"], ["{note} septième sus4", "Septième sus4"], ["{note} demi-diminué", "Demi-diminué"], ["{note} septième diminuée", "Septième diminuée"], ["{note} mineur septième majeure", "Mineur septième majeure"], ["{note} sus2", "Sus2"], ["{note} sus4", "Sus4"], ["{note} septième", "Septième de dominante"], ["{note} septième majeure", "Septième majeure"], ["{note} mineur septième", "Mineur septième"]]) RICHES[nom] = RICHES[genre];
/** La règle d'un accord et ses notes à partir de la base. */
const riche = (a) => { const { note: n, bemols } = base(a), [pas, regle] = RICHES[a.cle]; return [regle, NOTES(pas.map((p) => n + p), bemols)]; };
const SIXTES = { 9: T("Avec 9 demi-tons, la sixte est majeure."), 8: T("Avec 8 demi-tons, la sixte est mineure.") }, sixte = (l) => [TOUCHES(l[1] - l[0]), SIXTES[l[1] - l[0]]];
const NEUF = T("Les deux intervalles font toujours 9 ensemble : 2 et 7, 3 et 6, 4 et 5."), CERCLE_ENTIER = T("De quinte en quinte : {l}.", { l: CERCLE.flatMap((x, i) => (i ? [",", x] : [x])) }), SEPT = T("Une quinte fait 7 demi-tons.");
const POUR_ENSEMBLE = (nom) => T("{nom} = {n}", { nom, n: ENSEMBLES.findIndex((x) => x.cle === nom.cle) + 2 }), QUATUOR = T("Un quatuor à cordes réunit deux violons, un alto et un violoncelle.");
const SEPTIEMES = { 11: T("Avec 11 demi-tons, la septième est majeure."), 10: T("Avec 10 demi-tons, la septième est mineure.") }, septieme = (l) => [TOUCHES(l[1] - l[0]), SEPTIEMES[l[1] - l[0]]];
const VOISIN = { 5: T("Une quarte fait 5 demi-tons."), 6: T("Un triton fait 6 demi-tons."), 7: SEPT }, voisin = (l) => [TOUCHES(l[1] - l[0]), VOISIN[l[1] - l[0]]];
const tempsDe = (nom) => DANSES.find((x) => x[0].cle === nom.cle)[1], danse = (nom) => T("{nom} : d'habitude, {n} temps par mesure.", { nom, n: tempsDe(nom) });
const CORDES = T("Les cordes de la guitare, de la plus grave à la plus aiguë : {l}.", { l: liste(GUITARE.map((n) => 60 + (n % 12))) }), HARMONIQUE = T("Le numéro dit combien de fois l'harmonique vibre plus vite que la corde entière.");
const grille = (n) => ({ a: accordBlues(n, "I"), b: accordBlues(n, "IV"), c: accordBlues(n, "V") }), GRILLE = T("Les 12 mesures : {l}.", { l: BLUES.join(" – ") });
/** Ce que fait l'instrument : la note entendue quand il lit do, et la distance. */
const quandDo = (nom) => { const k = TRANSPOSITEURS.findIndex((x) => x[0].cle === nom.cle); return [T("Quand cet instrument joue un do écrit, on entend {note}.", { note: entendue(60, k) }), T("Chaque note entendue est {n} demi-tons plus bas que la note écrite.", { n: TRANSPOSITEURS[k][1] })]; };
const PLANS = [T("La deuxième partie est nouvelle, et la première ne revient pas."), T("La première partie revient une seule fois, après une partie différente."), T("Dans un rondo, la partie A revient entre des parties différentes."), T("L'apostrophe veut dire que la partie revient un peu changée : c'est une variation.")];
const plan = (k) => [T("Chaque lettre est une partie. La même lettre veut dire la même musique."), PLANS[k]];
const TIERCES = { 4: T("Avec 4 demi-tons, la tierce est majeure."), 3: T("Avec 3 demi-tons, la tierce est mineure.") };
const tierce = (l) => [TOUCHES(l[1] - l[0]), TIERCES[l[1] - l[0]]];
const jouerTierce = (n) => (x, v, e) => [...jouee(x, e), T("Compte {n} demi-tons à partir de {note}, touches noires comprises.", { n, note: v.note })];
const transposer = (n) => (x, v, e) => { const voulue = e?.voulu ?? x.notes[0]; return [...jouee(x, e), T("Déplace chaque note de la même distance. Ici, {a} devient {b}.", { a: note(voulue - n), b: note(voulue, x.bemols) }), Math.abs(n) === 12 ? T("Une octave plus haut, la note garde son nom.") : TOUCHES(Math.abs(n))]; };
const MILIEU = { 4: T("De la note du bas à celle du milieu, il y a 4 demi-tons : l'accord est majeur."), 3: T("De la note du bas à celle du milieu, il y a 3 demi-tons : l'accord est mineur.") };
const milieu = (l) => MILIEU[l[1] - l[0]];
const TROISIEME = { 4: T("De la première à la troisième note, il y a 4 demi-tons : la gamme est majeure."), 3: T("De la première à la troisième note, il y a 3 demi-tons : la gamme est mineure.") };
const TOUCHES = (n) => T("Compte chaque touche, même les noires. Demi-tons : {n}.", { n });
const DEUX = T("Deux demi-tons font un ton.");
const blanches = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i).filter((n) => REPERES[pc(n)]);
const CASE = T("Chaque case monte la note d'un demi-ton."), monter = (a, c) => T("À partir de {a}, demi-ton après demi-ton : {l}.", { a, l: liste(Array.from({ length: c }, (_, k) => 60 + ((a.note + k + 1) % 12))) });
/** Les mêmes pas, écrits comme les accords du capodastre : la dernière note porte le nom de la réponse. */
const monterAccord = (a, c) => T("À partir de {a}, demi-ton après demi-ton : {l}.", { a, l: Array.from({ length: c }, (_, k) => [nommee(a.note + k + 1), ...(k < c - 1 ? [","] : [])]).flat() });
const CAPO = T("Le capodastre monte tous les accords d'un demi-ton par case."), VIOLONCELLES = T("Les cordes du violoncelle montent de quinte en quinte : do, sol, ré, la."), ANACROUSE = T("Ensemble, l'anacrouse et la dernière mesure font une mesure complète.");
const ornement = (nom) => T("{nom}. {d}", { nom, d: ORNEMENTS.find((o) => o[0].cle === nom.cle)[1] });
/** L'accord formé par trois notes, dans n'importe quel ordre : { note, mode }. */
const reconnaitre = (l) => { for (const n of l) for (const k of ["majeur", "mineur"]) if (REGLES[k][0].every((p) => l.some((x) => pc(x) === pc(n + p)))) return [n, k]; };
const NOMS = { majeur: T("{note} majeur"), mineur: T("{note} mineur") };
/** Les accords qui s'écrivent avec des bémols : do mineur contient mi♭, pas ré♯. */
const EN_BEMOLS = { majeur: [1, 3, 5, 8, 10], mineur: [0, 3, 5, 7, 10] };
const nommer = (l) => { const [n, k] = reconnaitre(l); return T(NOMS[k].cle, { note: note(n, EN_BEMOLS[k].includes(pc(n))) }); };
const voisine = (x, v, e) => [...jouee(x, e), T("Un demi-ton mène à la touche voisine, noire ou blanche.")];
const deuxVoisines = (x, v, e) => [...jouee(x, e), T("Un ton mène deux touches plus loin, en comptant les noires.")];
const gamme = (x, v, e) => [...jouee(x, e), ...deLaGamme(v.gamme)];
const accord = (x, v, e) => [...jouee(x, e), ...deLAccord(v.accord)];

/* ---------- Tempo, nuances, instruments et degrés ---------- */

const ORDRE_TEMPO = T("Du plus lent au plus rapide : {l}.", { l: TEMPOS.map((x) => x[0]).join(", ") }), ORDRE_NUANCES = T("Du plus doux au plus fort : {l}.", { l: NUANCES.map((x) => x[0]).join(", ") });
const MOTS = [...TEMPOS, ...NUANCES, ...CHANGEMENTS, ...MOTS_ITALIENS], ordreDe = (mot) => (TEMPOS.some((x) => x[0] === mot) ? [ORDRE_TEMPO] : NUANCES.some((x) => x[0] === mot) ? [ORDRE_NUANCES] : []);
const veutDire = (mot) => T("{mot} = {sens}", { mot, sens: MOTS.find((x) => x[0] === mot)[1] });
const nuance = (x) => [ORDRE_NUANCES, veutDire(x.attendu)];
const COMMENT = { cordes: T("Les cordes : on les frotte ou on les pince, et elles vibrent."), bois: T("Les bois : on souffle dedans, et des trous ou des clés changent la note. Certains, comme la flûte, sont en métal."), cuivres: T("Les cuivres : on fait vibrer ses lèvres dans une embouchure."), percussions: T("Les percussions : on les frappe ou on les entrechoque.") };
const familleDe = (nom) => { const [k, [famille]] = Object.entries(FAMILLES).find(([, [, l]]) => l.some((x) => x.cle === nom.cle)); return [T("{nom} = {famille}", { nom, famille }), COMMENT[k]]; };
/** Des noms du plus grave au plus aigu, séparés par des virgules. */
const enOrdre = (l) => T("Du plus grave au plus aigu : {l}.", { l: l.flatMap((x, i) => (i ? [",", x] : [x])) });
const ORDRE_VOIX = () => [enOrdre(VOIX)], ORDRE_ARCHETS = () => [enOrdre(ARCHETS), T("Plus l'instrument est grand, plus il joue grave.")];
const epoqueDe = (nom) => EPOQUES.find(([, , l]) => l.some(([x]) => x.cle === nom.cle)), naissance = (nom) => T("{nom} : {n}", { nom, n: epoqueDe(nom)[2].find(([x]) => x.cle === nom.cle)[1] });
const ORDRE_EPOQUES = EPOQUES.map((x) => x[1]);
/** « 6/8 » → [6, 8]. */
const chiffres = (m) => m.split("/").map(Number);
const COMPTE = { 2: T("Un 2 en bas veut dire qu'on compte en blanches."), 4: T("Un 4 en bas veut dire qu'on compte en noires."), 8: T("Un 8 en bas veut dire qu'on compte en croches.") };
const RANG = { I: 0, II: 1, IV: 3, V: 4, VI: 5 };
function degre(g, d) {
  const { note: n, bemols } = base(g), l = CHEMINS.majeur[0].slice(0, 7).map((p) => n + p);
  return [NOTES(l, bemols), T("L'accord du degré {d} commence sur la note numéro {n} : {note}.", { d, n: RANG[d] + 1, note: note(l[RANG[d]], bemols) })];
}

/* ---------- Swing, rythmes croisés, canons, harmonie et orchestre ---------- */

const LONG_COURT = T("En swing, la première croche de chaque temps dure deux fois plus longtemps que la seconde."), PARTAGE = T("Cherche le plus petit nombre qui se divise exactement par les deux.");
const enParts = (a, b, n) => [PARTAGE, `${n} ÷ ${a} = ${n / a}`, `${n} ÷ ${b} = ${n / b}`], numero = (nom) => COMPOSES.findIndex((x) => x.cle === nom.cle) + 9;
const simple = (nom) => SIMPLES.find((x) => { const y = nomSimple(x); return y.cle === nom.cle && y.valeurs.note.note === nom.valeurs.note.note; }), contenu = (nom) => T("{accord} : {l}.", { accord: nom, l: liste(notesDe(simple(nom)).map((n) => 60 + (n % 12))) });
const ensembleDe = (x, { a, b }) => [contenu(a), contenu(b)], monterDe = (a, b) => T("Sept demi-tons au-dessus de {a}, c'est {b}.", { a: a.valeurs.note, b: b.valeurs.note });
const LIGNE_UT = (k) => T("En clé d'ut {k}, les cinq lignes, à partir du bas : {l}.", { k, l: liste([1, 2, 3, 4, 5].map((n) => 60 + (enUt(k, n) % 12))) }), TROIS_PISTONS = T("Piston 1 : 2 demi-tons. Piston 2 : 1 demi-ton. Piston 3 : 3 demi-tons.");
const somme3 = (p) => { const l = p.split(" + ").map((x) => PISTONS[x]); return l.length > 1 ? [`${l.join(" + ")} = ${PISTONS[p]}`] : []; };
const NOUVELLES = {
  "Écoute ces croches. Sont-elles égales ou swinguées ?": (x) => [LONG_COURT, x.attendu.cle === "Égales" ? T("Ici, elles durent toutes le même temps.") : T("Ici, tu entends : long, court, long, court.")],
  "Écoute ces croches deux par deux. Laquelle est la plus longue ?": (x) => [{ "La première": T("Ici, tu entends : long, court, long, court."), "La seconde": T("Ici, tu entends : court, long, court, long.") }[x.attendu.cle] ?? T("Ici, elles durent toutes le même temps.")],
  "Tu joues {n} mesures à {m}, tout en croches swinguées. Combien de croches joues-tu ?": (x, { n, m }) => { const b = chiffres(m)[0]; return [T("Le swing change la durée des croches, pas leur nombre : il y en a toujours deux par temps."), `${n} × ${b} × 2 = ${n * b * 2}`]; },
  "En swing, on partage chaque temps en trois parts : deux pour la première croche, une pour la seconde. Combien de parts durent {n} premières croches ensemble ?": (x, { n }) => [T("Chaque première croche dure deux parts."), `${n} × 2 = ${n * 2}`],
  "Une main joue {a} notes égales pendant que l'autre en joue {b}. Pour placer toutes les notes, en combien de parts égales faut-il couper cette durée, au minimum ?": (x, { a, b }) => [...enParts(a, b, x.reponse), T("Il faut donc {n} parts.", { n: x.reponse })],
  "Une main joue {a} notes égales pendant que l'autre en joue {b}. Si deux notes tombent ensemble, tu entends un seul coup. Combien de coups entends-tu ?": (x, { a, b }) => [a + b - x.reponse === 1 ? T("Seules les deux premières notes tombent ensemble.") : T("Les deux mains tombent ensemble deux fois : au début et au milieu."), `${a} + ${b} − ${a + b - x.reponse} = ${x.reponse}`],
  "Écoute les notes graves contre les notes aiguës. Quel rythme entends-tu ?": (x) => [T("Pendant {a} notes graves, tu entends {b} notes aiguës.", x.attendu.valeurs), T("À « 2 contre 4 », chaque note grave tombe avec une note aiguë. Sinon, les deux mains se croisent.")],
  "Un musicien répète un motif de {a} temps, un autre un motif de {b} temps. Ils commencent ensemble. Au bout de combien de temps recommencent-ils ensemble ?": (x, { a, b }) => [...enParts(a, b, x.reponse), T("Ils se retrouvent donc au bout de {n} temps.", { n: x.reponse })],
  "Une mélodie de {n} mesures est chantée en canon. La deuxième voix commence {d} mesures après la première. Combien de mesures dure le tout ?": (x, { n, d }) => [T("La dernière voix finit en retard, comme elle a commencé."), `${n} + ${d} = ${n + d}`],
  "Une mélodie de {n} mesures est chantée en canon à {k} voix. Chaque voix commence {d} mesures après la précédente. Combien de mesures dure le tout ?": (x, { n, k, d }) => [T("Calcule d'abord le retard de la dernière voix."), `${k - 1} × ${d} = ${(k - 1) * d}`, `${n} + ${(k - 1) * d} = ${x.reponse}`],
  "Dans un canon, chaque voix commence {d} mesures après la précédente. La première commence à la mesure 1. À quelle mesure commence la voix numéro {k} ?": (x, { d, k }) => [T("Pour arriver à la voix {k}, on avance {n} fois.", { k, n: k - 1 }), `1 + ${k - 1} × ${d} = ${x.reponse}`],
  "Écoute ces deux voix. Que font-elles ?": (x) => [x.attendu.cle === "Elles chantent en canon" ? T("Une voix commence seule. L'autre reprend la même mélodie un peu plus tard, plus grave.") : T("Les deux voix commencent et finissent ensemble, avec les mêmes notes à une octave d'écart.")],
  "Enlève une octave à cet intervalle : {nom}. Que reste-t-il ?": (x, { nom }) => [T("Enlève 7 au numéro de l'intervalle."), `${numero(nom)} − 7 = ${numero(nom) - 7}`],
  "Ajoute une octave à cet intervalle : {nom}. Qu'obtiens-tu ?": (x) => [T("Ajoute 7 au numéro de l'intervalle."), `${numero(x.attendu) - 7} + 7 = ${numero(x.attendu)}`],
  "Pars de {note} et compte seulement les touches blanches. Sur quelle note arrives-tu en montant de cet intervalle : {nom} ?": (x, { note: a, nom }) => { const k = numero(nom) - 7, b = [60, 62, 64, 65, 67, 69, 71], d = b.indexOf(a.note); return [T("Enlève l'octave : le nom de la note ne change pas."), T("Compte la note de départ : {l}.", { l: liste(Array.from({ length: k }, (_, j) => b[(d + j) % 7])) })]; },
  "Un grand intervalle compte {n} demi-tons. Combien en reste-t-il sans l'octave ?": (x, { n }) => [T("Une octave fait 12 demi-tons."), `${n} − 12 = ${n - 12}`],
  "Combien de notes ces deux accords ont-ils en commun : {a} et {b} ?": ensembleDe, "Quelle note ces deux accords ont-ils en commun : {a} et {b} ?": ensembleDe,
  "Joue les deux notes que ces accords ont en commun : {a} et {b}": (x, v, e) => [...jouee(x, e), ...ensembleDe(x, v)],
  "Quel accord est la dominante de {a} ?": (x, { a }) => [monterDe(a, x.attendu)], "De quel accord majeur {b} est-il la dominante ?": (x, { b }) => [monterDe(x.attendu, b)],
  "Dans la gamme de {gamme}, quel accord est la dominante de l'accord du degré {d} ?": (x, { gamme, d }) => { const a = nommee(gamme.valeurs.note.note + ECARTS[d]); return [T("L'accord du degré {d} est construit sur {a}.", { d, a }), T("Sept demi-tons au-dessus de {a}, c'est {b}.", { a, b: x.attendu.valeurs.note })]; },
  "En clé d'ut {k}, le do du milieu est sur la ligne {k}, en comptant à partir du bas. Quelle note est sur la ligne {n} ?": (x, { k }) => [LIGNE_UT(k)], "En clé d'ut {k}, le do du milieu est sur la ligne {k}, en comptant à partir du bas. Quel est le numéro de la ligne de {note} ?": (x, { k }) => [LIGNE_UT(k)],
  "En clé d'ut {k}, le do du milieu est sur la ligne {k}, en comptant à partir du bas. Quelle note est entre les lignes {a} et {b} ?": (x, { k }) => [LIGNE_UT(k), T("Entre deux lignes se place la note qui vient entre les deux.")],
  "Trompette : tu appuies sur ces pistons en même temps : {p}. De combien de demi-tons la note baisse-t-elle ?": (x, { p }) => [TROIS_PISTONS, ...somme3(p)], "Trompette : quels pistons baissent la note de {n} demi-tons ?": (x) => [TROIS_PISTONS, ...somme3(x.attendu)],
  "Trompette : sans piston, tu joues {a}. Quelle note entends-tu en appuyant sur {p} ?": (x, { a, p }) => [TROIS_PISTONS, ...somme3(p), T("En descendant depuis {a}, demi-ton après demi-ton : {l}.", { a, l: Array.from({ length: PISTONS[p] }, (_, k) => [nommee(a.note - k - 1), ...(k < PISTONS[p] - 1 ? [","] : [])]).flat() })],
  "Trombone : tu passes de la position {a} à la position {b}. De combien de demi-tons la note baisse-t-elle ?": (x, { a, b }) => [T("Chaque position baisse la note d'un demi-ton."), `${b} − ${a} = ${b - a}`],
};
/* ---------- Moitiés de gamme, gamme diminuée, fausses notes, doubles altérations, quintes, deux-cinq-un, tierce picarde et broderies ---------- */

const MOITIE = T("Chaque moitié fait : ton, ton, demi-ton."), ALTERNE = T("Cette gamme alterne : un ton, un demi-ton, un ton, un demi-ton."), PASSAGE = T("Une note de passage relie deux notes différentes. Une broderie revient à la note de départ.");
const enSuite = (l) => l.map((x, k) => (k < l.length - 1 ? [x, ","] : [x])).flat(), enPas = (n, k) => [1, 2, 3, 4].slice(0, Math.abs(k)).map((j) => n + j * Math.sign(k));
const moitieDe = (x, { gamme }, e) => [...jouee(x, e), MOITIE, T("Les quatre notes : {l}.", { l: liste(x.notes, x.bemols) })];
const deLaSuite = ({ gamme }) => { const n = gamme.valeurs.note.note; return T("En {gamme}, la suite est : {l}.", { gamme, l: enSuite([mineur(n + 2), nomMajeur(n + 7), nomMajeur(n)]) }); }, nomMajeur = (n) => T("{note} majeur", { note: nommee(n) });
/** Les notes d'une gamme majeure : des bémols en fa et en si♭, des dièses ailleurs. */
const gammeNote = (a, p) => note(60 + ((a.note + p) % 12), [65, 70].includes(a.note)), MONTER = T("À partir de {a}, monte de deux demi-tons : {l}."), DESCENDRE = T("À partir de {a}, descends de deux demi-tons : {l}.");
/** D'une note à l'autre, demi-ton par demi-ton. */
const doublee = ({ cle, valeurs: { note: a } }) => { const d = cle.endsWith("dièse") ? 1 : -1, n = a.note; return T((d > 0 ? MONTER : DESCENDRE).cle, { a, l: liste(enPas(n, 2 * d).map((x) => 60 + (x % 12)), d < 0) }); };
const picardeDe = ({ gamme }) => { const n = gamme.valeurs.note.note, b = [60, 65, 67].includes(n); return T("Dans l'accord de {gamme}, monte {a} d'un demi-ton : tu obtiens {b}.", { gamme, a: note(60 + ((n + 3) % 12), b), b: note(60 + ((n + 4) % 12)) }); };
const BIS = ({ ecoute: l, bemols }) => [T("La première fois : {l}.", { l: liste(l.slice(0, l.length / 2), bemols) }), T("La seconde fois : {l}.", { l: liste(l.slice(l.length / 2), bemols) })];
const RECENTES = {
  "Joue la première moitié de la gamme de {gamme}, en montant": moitieDe, "Joue la seconde moitié de la gamme de {gamme}, en montant": moitieDe,
  "Par quelle note commence la seconde moitié de la gamme de {gamme} ?": (x, { gamme }) => [T("Compte cinq notes dans la gamme, première comprise : {l}.", { l: enSuite([0, 2, 4, 5, 7].map((p) => gammeNote(gamme.valeurs.note, p))) })],
  "La première moitié de la gamme de {gamme} est aussi la seconde moitié d'une autre gamme majeure. Laquelle ?": (x, { gamme }) => [T("La seconde moitié d'une gamme majeure commence sept demi-tons au-dessus de sa première note."), T("Sept demi-tons au-dessus de {a}, c'est {b}.", { a: x.attendu.valeurs.note, b: gamme.valeurs.note })],
  "Joue les {k} premières notes de la gamme diminuée de {note}, en montant": (x, v, e) => [...jouee(x, e), ALTERNE, T("Les notes : {l}.", { l: liste(x.notes, true) })],
  "Écoute cette gamme. Est-elle majeure ou diminuée ?": (x) => [x.attendu.cle === "Diminuée" ? ALTERNE : CHEMINS.majeur[1]],
  "Dans une gamme diminuée, tu montes de {a} à {b}. Quelle note vient ensuite ?": (x, { a, b }) => { const d = (b.note - a.note + 12) % 12; return [d > 1 ? T("De {a} à {b}, il y a un ton. Un demi-ton vient donc ensuite.", { a, b }) : T("De {a} à {b}, il y a un demi-ton. Un ton vient donc ensuite.", { a, b }), d > 1 ? T("Un demi-ton au-dessus de {a}, c'est {b}.", { a: b, b: x.attendu }) : T("Un ton au-dessus de {a}, c'est {b}.", { a: b, b: x.attendu })]; },
  "Quelle gamme diminuée a exactement les mêmes notes que celle de {note} ?": (x, { note: a }) => [T("Quand on monte de trois demi-tons, la gamme diminuée retrouve les mêmes notes."), T("Les quatre gammes qui ont les mêmes notes partent de : {l}.", { l: enSuite([0, 3, 6, 9].map((d) => nommee(a.note + d))) })],
  "Écoute cette gamme de {gamme}. Une seule note est fausse. Laquelle ?": (x) => [x.entendue % 12 === (x.attendu.note + 1) % 12 ? T("La note {note} était trop haute d'un demi-ton.", { note: x.attendu }) : T("La note {note} était trop basse d'un demi-ton.", { note: x.attendu })],
  "Écoute cette mélodie de {n} notes, jouée deux fois. La seconde fois, une note change. Quel est son numéro ?": BIS, "Écoute deux mélodies de {n} notes. Sont-elles pareilles ?": BIS,
  "Quelle touche joues-tu pour cette note : {x} ?": (x, { x: a }) => [doublee(a)], "Joue cette note : {x}": (x, { x: a }, e) => [...jouee(x, e), doublee(a)], "Quel autre nom peut-on donner à {note} ?": (x) => [doublee(x.attendu)],
  "{note} monte d'un demi-ton, sans changer de nom de base. Comment l'écris-tu ?": (x) => [T("Un dièse monte la note d'un demi-ton. Un double dièse la monte de deux demi-tons."), doublee(x.attendu)],
  "{note} descend d'un demi-ton, sans changer de nom de base. Comment l'écris-tu ?": (x) => [T("Un bémol descend la note d'un demi-ton. Un double bémol la descend de deux demi-tons."), doublee(x.attendu)],
  "Joue l'accord de quinte de {note}, de bas en haut": (x, { note: a }, e) => [...jouee(x, e), T("Sept demi-tons au-dessus de {a}, c'est {b}.", { a, b: nommee(a.note + 7) })],
  "Quelle note ajoutes-tu à {note} pour jouer son accord de quinte ?": (x, { note: a }) => [T("Sept demi-tons au-dessus de {a}, c'est {b}.", { a, b: x.attendu })],
  "Écoute cet accord. Est-ce un accord de quinte, majeur ou mineur ?": ({ ecoute: [l] }) => (l.length < 3 ? [T("Il n'y a pas de note au milieu : c'est un accord de quinte, ni majeur ni mineur.")] : [T("Il y a une note au milieu : ce n'est pas un accord de quinte."), milieu(l)]),
  "Quelle note enlèves-tu à l'accord de {accord} pour garder seulement un accord de quinte ?": (x, { accord: a }) => [contenu(a), T("Garde la première et la dernière. Enlève celle du milieu.")],
  "Dans la suite deux, cinq, un en {gamme}, quel accord vient en premier ?": (x, v) => [deLaSuite(v)], "Dans la suite deux, cinq, un en {gamme}, quel accord vient juste avant la fin ?": (x, v) => [deLaSuite(v)],
  "Un morceau enchaîne {a}, puis {b}. C'est le début d'une suite deux, cinq, un. Quel accord vient ensuite ?": (x, { b }) => [T("Le deuxième accord est la dominante du dernier."), monterDe(x.attendu, b)],
  "Suite deux, cinq, un en {gamme} : joue la note qui donne son nom à chaque accord": (x, v, e) => [...jouee(x, e), deLaSuite(v)],
  "Écoute ces trois accords. Reviennent-ils au repos, comme une suite deux, cinq, un ?": (x) => [x.attendu.cle === "Oui" ? T("Le dernier accord est celui du degré I : la musique se pose.") : T("Le dernier accord n'est pas celui du degré I : on attend encore une suite.")],
  "Un morceau en {gamme} finit par une tierce picarde. Quel est son dernier accord ?": (x, v) => [picardeDe(v), T("L'accord garde le même nom de base, mais il devient majeur.")],
  "Un morceau en {gamme} finit par une tierce picarde. Dans le dernier accord, quelle note remplace {note} ?": (x, v) => [picardeDe(v)],
  "Un morceau en {gamme} finit par une tierce picarde. Joue son dernier accord, de bas en haut": (x, v, e) => [...jouee(x, e), picardeDe(v)],
  "Écoute la fin de ce morceau en mineur. Le dernier accord est-il majeur ou mineur ?": (x) => [milieu(x.ecoute.at(-1)), ...(x.attendu.cle === "Majeur" ? [T("Le morceau finit donc par une tierce picarde.")] : [])],
  "Pendant un accord de {accord}, tu joues {l}. Quelle note n'est pas dans l'accord ?": (x, { accord: a }) => [contenu(a)],
  "Pendant un accord de {accord}, tu joues {l}. Comment s'appelle la note du milieu ?": () => [PASSAGE],
  "Écoute ces trois notes. Celle du milieu est-elle une note de passage ou une broderie ?": (x) => [PASSAGE, T("Tu as entendu : {l}.", { l: liste(x.ecoute.map((n) => 60 + (n % 12))) })],
  "Va de {a} à {b} en ajoutant une note de passage sur une touche blanche. Joue les trois notes": (x, { a, b }, e) => [...jouee(x, e), T("La touche blanche entre {a} et {b}, c'est {note}.", { a, b, note: note(60 + (x.notes[1] % 12)) })],
};
/* ---------- Rôles, sensible, cadence andalouse, pédale, basse d'Alberti, mouvements, mélodies à l'envers et motifs ---------- */

const NOMS_ROLES = T("Tonique : degré I. Sous-dominante : degré IV. Dominante : degré V. Sensible : degré VII."), SEPT_NOTES = [0, 2, 4, 5, 7, 9, 11], lesNotes = (g) => T("Les notes : {l}.", { l: enSuite(SEPT_NOTES.map((p) => gammeNote(g.valeurs.note, p))) });
const duRole = (x, { gamme }) => [NOMS_ROLES, lesNotes(gamme)], SOUS = T("La note sensible est un demi-ton sous la tonique."), sousLa = (a, b) => T("Un demi-ton sous {a}, c'est {b}.", { a, b });
const DESCENTE = T("La cadence andalouse descend d'un ton, encore d'un ton, puis d'un demi-ton."), laCadence = (nom) => T("À partir de {a}, la cadence andalouse est : {l}.", { a: nom, l: enSuite(andalouse(nom.valeurs.note.note)) });
const graves = (l) => T("Les notes graves : {l}.", { l: enSuite(l.map((x) => nommee(x[0]))) }), MOTIF_ALBERTI = T("Le motif d'Alberti : bas, haut, milieu, haut."), albertiDe = (nom) => T("Pour {accord}, les quatre notes sont : {l}.", { accord: nom, l: liste(alberti(notesDe(simple(nom))).map((n) => 60 + (n % 12))) });
const SELON = { "Mouvement contraire": T("Contraire : les voix vont en sens opposés."), "Mouvement parallèle": T("Parallèle : les voix vont dans le même sens et gardent le même écart."), "Mouvement oblique": T("Oblique : une voix garde sa note, l'autre bouge.") };
const TOUCHES_BLANCHES = [60, 62, 64, 65, 67, 69, 71], blancheApres = (a, d) => note(TOUCHES_BLANCHES[(TOUCHES_BLANCHES.indexOf(a.note) + d + 7) % 7]), PAREIL = T("Chaque note se déplace de la même façon."), dansLOrdre = (l) => T("Les notes : {l}.", { l: liste(l.map((n) => 60 + (n % 12))) });
const pedaleSur = (x, { gamme }) => [T("La tonique est la première note de la gamme, la dominante la cinquième."), lesNotes(gamme)];
const NOUVEAUX_ROLES = {
  "Gamme de {gamme}. Quelle note a ce rôle : {role} ?": duRole, "Gamme de {gamme}. Quel est le rôle de cette note : {note} ?": duRole, "Gamme de {gamme}. Joue la note qui a ce rôle : {role}": (x, v, e) => [...jouee(x, e), ...duRole(x, v)],
  "Quel degré de la gamme porte ce nom : {role} ?": () => [NOMS_ROLES],
  "Quelle est la note sensible de la gamme de {gamme} ?": (x, { gamme }) => [SOUS, sousLa(gamme.valeurs.note, x.attendu)],
  "{note} est la note sensible d'une gamme majeure. Laquelle ?": (x, { note: s }) => [SOUS, sousLa(x.attendu.valeurs.note, s)],
  "Joue la note sensible de {gamme}, puis sa tonique": (x, { gamme }, e) => [...jouee(x, e), sousLa(gamme.valeurs.note, note(60 + (x.notes[0] % 12)))],
  "Écoute cette gamme majeure. Sur quelle note s'arrête-t-elle ?": (x) => [x.attendu.cle === "Sur la tonique" ? T("Tu as entendu huit notes : la dernière est la même que la première, une octave plus haut.") : T("Tu as entendu sept notes : il manque la tonique, un demi-ton plus haut.")],
  "En {gamme}, on monte {note} d'un demi-ton pour obtenir la note sensible. Quelle note obtiens-tu ?": (x, { gamme }) => [SOUS, sousLa(gamme.valeurs.note, x.attendu)],
  "Une cadence andalouse commence par l'accord de {a}. Quel est son dernier accord ?": (x, { a }) => [DESCENTE, laCadence(a)],
  "Voici une cadence andalouse : {l}. Quel accord remplace □ ?": (x, { l }) => [DESCENTE, laCadence(l[0])],
  "Cadence andalouse à partir de {a} : joue la note qui donne son nom à chaque accord": (x, { a }, e) => [...jouee(x, e), laCadence(a)],
  "Écoute ces quatre accords. Descendent-ils toujours, comme dans une cadence andalouse ?": (x) => [graves(x.ecoute), x.attendu.cle === "Oui" ? DESCENTE : T("Ici, les accords ne descendent pas toujours.")],
  "Écoute ces quatre accords. La note la plus grave reste-t-elle toujours la même ?": (x) => [graves(x.ecoute), x.attendu.cle === "Oui" ? T("La basse tient une pédale.") : T("La basse suit les accords : il n'y a pas de pédale.")],
  "Un morceau en {gamme} tient une pédale sur la dominante. Quelle note reste à la basse ?": pedaleSur, "Un morceau en {gamme} tient une pédale sur la tonique. Quelle note reste à la basse ?": pedaleSur,
  "La basse tient {note} pendant ces accords : {l}. Quel accord ne contient pas cette note ?": (x, { l }) => l.filter((y) => y !== ",").map(contenu),
  "Fais revenir la pédale entre les autres notes. Joue {l}": (x, { l }, e) => [...jouee(x, e), T("La note {note} revient une fois sur deux.", { note: l[0] })],
  "Joue une basse d'Alberti sur l'accord de {accord}": (x, { accord: a }, e) => [...jouee(x, e), MOTIF_ALBERTI, albertiDe(a)],
  "Basse d'Alberti sur l'accord de {accord}. Quelle est la note numéro {k} du motif ?": (x, { accord: a }) => [MOTIF_ALBERTI, albertiDe(a)],
  "Écoute ce motif, joué deux fois. Qu'entends-tu ?": (x) => [x.attendu.cle === "Une basse d'Alberti" ? T("Tu as entendu : bas, haut, milieu, haut.") : T("Chaque note est plus aiguë que la précédente : l'arpège monte.")],
  "Tu joues une basse d'Alberti en croches pendant {n} mesures à {m}. Combien de fois joues-tu le motif de quatre notes ?": (x, { n, m }) => { const t = Number(m.split("/")[0]); return [T("Il y a deux croches par temps, donc un motif dure deux temps."), `${n} × ${t} = ${n * t}`, `${n * t} ÷ 2 = ${x.reponse}`]; },
  "Écoute ces deux voix, l'une grave, l'autre aiguë. Quel mouvement font-elles ?": (x) => [T("La voix grave : {l}.", { l: enSuite(x.ecoute.map((y) => nommee(y[0]))) }), T("La voix aiguë : {l}.", { l: enSuite(x.ecoute.map((y) => nommee(y[1]))) }), SELON[x.attendu.cle]],
  "Une voix monte pendant que l'autre descend. Comment s'appelle ce mouvement ?": (x) => [SELON[x.attendu.cle]], "Deux voix montent ensemble et gardent le même écart. Comment s'appelle ce mouvement ?": (x) => [SELON[x.attendu.cle]], "Une voix garde sa note pendant que l'autre bouge. Comment s'appelle ce mouvement ?": (x) => [SELON[x.attendu.cle]],
  "La voix grave est sur {a}, la voix aiguë sur {b}. La voix aiguë monte d'une touche blanche. En mouvement contraire, sur quelle note va la voix grave ?": (x, { a }) => [SELON["Mouvement contraire"], T("La touche blanche juste en dessous de {a}, c'est {b}.", { a, b: x.attendu })],
  "La voix grave est sur {a}, la voix aiguë sur {b}. La voix aiguë monte d'une touche blanche. En mouvement parallèle, sur quelle note va la voix grave ?": (x, { a }) => [SELON["Mouvement parallèle"], T("La touche blanche juste au-dessus de {a}, c'est {b}.", { a, b: x.attendu })],
  "La voix aiguë joue {l}. Joue la voix grave en mouvement contraire, sur les touches blanches, à partir de {a}": (x, v, e) => [...jouee(x, e), T("Quand la voix aiguë monte, descends d'autant. Quand elle descend, monte d'autant."), dansLOrdre(x.notes)],
  "Joue ces notes à l'envers, en commençant par la dernière : {l}": (x, v, e) => [...jouee(x, e), T("À l'envers : {l}.", { l: liste(x.notes) })],
  "Une mélodie joue {l}. Quand tu la joues à l'envers, quelle est la note numéro {k} ?": (x, { l }) => [T("À l'envers : {l}.", { l: enSuite(l.filter((y) => y !== ",").reverse()) })],
  "Écoute deux mélodies de {n} notes. La seconde est-elle la première, jouée à l'envers ?": (x, { n }) => [T("La première : {l}.", { l: liste(x.ecoute.slice(0, n)) }), T("La première, à l'envers : {l}.", { l: liste(x.ecoute.slice(0, n).reverse()) }), T("La seconde : {l}.", { l: liste(x.ecoute.slice(n)) })],
  "Cette mélodie est la même dans les deux sens : {l}. Quelle note remplace □ ?": (x) => [T("Compte à partir de chaque bout : la première note est aussi la dernière, la deuxième est aussi l'avant-dernière, et ainsi de suite."), T("La note cachée est donc {note}.", { note: x.attendu })],
  "Motif : {l}. Rejoue-le une touche blanche plus haut": (x, v, e) => [...jouee(x, e), PAREIL, dansLOrdre(x.notes)], "Motif : {l}. Rejoue-le une touche blanche plus bas": (x, v, e) => [...jouee(x, e), PAREIL, dansLOrdre(x.notes)],
  "Motif : {l}. Il recommence à partir de {a}, sur les touches blanches, avec la même forme. Quelle est alors sa dernière note ?": (x, { l, a }) => { const d = TOUCHES_BLANCHES.indexOf(a.note) - TOUCHES_BLANCHES.indexOf(l[0].note); return [PAREIL, T("Les notes : {l}.", { l: enSuite(l.filter((y) => y !== ",").map((y) => blancheApres(y, d % 7))) })]; },
  "Écoute ce motif, joué trois fois. Que fait-il d'une fois à l'autre ?": (x) => [T("Sa première note, fois après fois : {l}.", { l: liste([0, 3, 6].map((k) => 60 + (x.ecoute[k] % 12))) })],
  "Un motif commence sur {a}. À chaque reprise, il commence une touche blanche plus haut. Sur quelle note commence-t-il la fois numéro {k} ?": (x, { a, k }) => [T("Fois après fois, il commence sur : {l}.", { l: enSuite(Array.from({ length: k }, (_, j) => blancheApres(a, j))) })],
};
/** Par consigne : (exercice, valeurs, erreur) → lignes. « erreur » dit ce qui a été joué et ce qu'il fallait. */
export const MUSIQUE = {
  "Quelle est cette touche ?": (x) => [repere(x.visuel.marques[0])],
  "Joue cette note": trouver,
  "Joue ces notes dans l'ordre": trouver,
  "Quelle est cette note ?": (x) => [surPortee(x.visuel.notes[0], x.visuel.bemols, x.visuel.cle)],
  "Joue ce qui est écrit": (x, v, e) => [...jouee(x, e), surPortee(e?.voulu ?? x.notes[0], x.bemols, x.cle)],
  "Comment s'appelle cette figure ?": (x) => [FIGURES[x.visuel.figures[0]][1]],
  "Combien de temps dure cette figure ?": (x) => [FIGURES[x.visuel.figures[0]][1]],
  "Combien de temps y a-t-il en tout ?": ({ visuel: { figures: l } }) => [...[...new Set(l)].map((k) => FIGURES[k][1]), `${l.map((k) => FIGURES[k][0]).join(" + ")} = ${l.reduce((s, k) => s + FIGURES[k][0], 0)}`],
  "Écoute les deux notes. Que fait la deuxième ?": ({ ecoute: [a, b] }) => [a === b ? T("C'est deux fois la même note : {a}.", { a: note(a) }) : b > a ? T("On passe de {a} à {b}, plus à droite sur le clavier : le son est plus aigu.", { a: note(a), b: note(b) }) : T("On passe de {a} à {b}, plus à gauche sur le clavier : le son est plus grave.", { a: note(a), b: note(b) })],
  "Écoute, puis rejoue la même chose": trouver,
  "Joue la mélodie": (x, v, e) => [...jouee(x, e), x.afficher === "portee" ? surPortee(e?.voulu ?? x.notes[0], x.bemols) : repere(e?.voulu ?? x.notes[0], x.bemols)],
  "Cet accord est-il majeur ou mineur ?": (x) => [milieu(x.ecoute[0])],
  "Joue les trois notes de cet accord": trouver,
  // Rythme
  "Comment s'appelle ce silence ?": (x) => [FIGURES[x.visuel.figures[0]][1]],
  "Combien de temps dure ce silence ?": (x) => [FIGURES[x.visuel.figures[0]][1]],
  "Combien de temps manque-t-il pour remplir une mesure de {n} temps ?": manque,
  "Quelle note complète cette mesure de {n} temps ?": (x, v) => [...manque(x, v), FIGURES[figureDe(x.attendu)][1]],
  "Combien de mesures de {n} temps remplit ce rythme ?": ({ visuel: { figures: l } }, { n }) => [T("Compte tous les temps, puis divise par la durée d'une mesure."), ...addition(l), `${somme(l)} ÷ ${n} = ${somme(l) / n}`],
  "Écoute. Combien de notes entends-tu ?": entendu,
  "Écoute. Quel rythme entends-tu ?": entendu,
  "Écoute. Est-ce le rythme écrit ?": (x) => [...entendu(x), T("Le rythme écrit est : {l}.", { l: nomsRythme(x.visuel.figures) })],
  // Armures, intervalles et accords plus riches
  "Combien de dièses a la gamme de {gamme} ?": (x, v) => armure(v.gamme),
  "Combien de bémols a la gamme de {gamme} ?": (x, v) => armure(v.gamme),
  "Quelles touches noires joue-t-on dans la gamme de {gamme} ?": (x, v) => armure(v.gamme),
  "Quelle gamme majeure a ce nombre de dièses : {n} ?": (x) => armure(x.attendu),
  "Quelle gamme majeure a ce nombre de bémols : {n} ?": (x) => armure(x.attendu),
  "Quelle gamme mineure a les mêmes notes que {gamme} ?": (x) => relative(x.attendu),
  "Quelle gamme majeure a les mêmes notes que {gamme} ?": (x) => relative(x.attendu),
  "Cette tierce est-elle majeure ou mineure ?": (x) => tierce(x.visuel.marques),
  "Écoute cette tierce. Est-elle majeure ou mineure ?": (x) => tierce(x.ecoute.at(-1)),
  "Joue la note une tierce majeure au-dessus de {note}": jouerTierce(4),
  "Joue la note une tierce mineure au-dessus de {note}": jouerTierce(3),
  "Écoute ces deux notes. Quel intervalle forment-elles ?": (x) => { const [a, b] = x.ecoute; return [T("On passe de {a} à {b}.", { a: note(a, enBemols(a, b)), b: note(b, enBemols(a, b)) }), T("Nombre de demi-tons : {n}. Intervalle : {nom}.", { n: b - a, nom: x.attendu })]; },
  "Quel genre d'accord est-ce ?": (x) => [RICHES[x.attendu.cle][1]],
  "Écoute cet accord. De quel genre est-il ?": (x) => [RICHES[x.attendu.cle][1]],
  "Joue cet accord : {accord}": (x, v, e) => [...jouee(x, e), RICHES[v.accord.cle][1], NOTES(x.notes, x.bemols)],
  "De combien a-t-on monté ces notes ?": ({ question: [a, , b] }) => [T("La première note passe de {a} à {b}.", { a: a[0], b: b[0] }), TOUCHES(b[0].note - a[0].note)],
  "Joue ces notes un demi-ton plus haut": transposer(1),
  "Joue ces notes un ton plus haut": transposer(2),
  "Joue ces notes un ton plus bas": transposer(-2),
  "Joue ces notes une octave plus haut": transposer(12),
  // Tempo, nuances, instruments et harmonie
  "Combien de doubles croches durent aussi longtemps que cette figure ?": ({ visuel: { figures: [k] }, attendu }) => [FIGURES[k][1], FIGURES["double-croche"][1], `${attendu} × 0.25 = ${FIGURES[k][0]}`],
  "Dans une mesure à {m}, combien de noires peut-on mettre ?": (x, { m }) => [COMPTE[4], T("Le chiffre du haut dit combien il y en a : {n}.", { n: chiffres(m)[0] })],
  "Dans une mesure à {m}, combien de croches peut-on mettre ?": (x, { m }) => { const [a, b] = chiffres(m); return [COMPTE[b], T("Le chiffre du haut dit combien il y en a : {n}.", { n: a }), ...(b === 4 ? [T("Une noire vaut deux croches."), `${a} × 2 = ${a * 2}`] : [])]; },
  "Que compte le chiffre du bas dans la mesure à {m} ?": (x, { m }) => [COMPTE[chiffres(m)[1]], T("Le chiffre du haut dit combien il y en a : {n}.", { n: chiffres(m)[0] })],
  "Quelle mesure ce rythme remplit-il exactement ?": ({ visuel: { figures: l }, attendu }) => [T("Compte les temps, silences compris."), ...addition(l), T("Avec {n} temps d'une noire, la mesure est à {m}.", { n: somme(l), m: attendu })],
  "En musique, que veut dire « {mot} » ?": (x, { mot }) => [veutDire(mot), ...ordreDe(mot)],
  "Quel mot demande la musique la plus rapide ?": (x) => [ORDRE_TEMPO, veutDire(x.attendu)],
  "Quel mot demande la musique la plus lente ?": (x) => [ORDRE_TEMPO, veutDire(x.attendu)],
  "Le métronome bat {n} fois par minute. Combien de secondes durent {k} temps ?": (x, { n, k }) => [T("Une minute a 60 secondes. Divise-les par le nombre de battements, puis multiplie par le nombre de temps."), `60 ÷ ${n} × ${k} = ${(60 * k) / n}`],
  "Laquelle de ces nuances est la plus forte ?": nuance, "Laquelle de ces nuances est la plus douce ?": nuance,
  "Quelle nuance est juste un peu plus forte que {mot} ?": nuance, "Quelle nuance est juste un peu plus douce que {mot} ?": nuance,
  "À quelle famille appartient cet instrument : {nom} ?": (x, v) => familleDe(v.nom),
  "Quel instrument appartient à cette famille : {famille} ?": (x) => familleDe(x.attendu),
  "Quel instrument n'est pas de la même famille que les autres ?": (x) => [familleDe(x.attendu)[0], T("Famille des autres : {famille}.", { famille: familleDe(x.options.find((o) => o.cle !== x.attendu.cle))[0].valeurs.famille })],
  "Quelle est la septième note de la gamme de {gamme} ?": gamme,
  "Écoute cette gamme mineure. Est-elle naturelle ou harmonique ?": (x) => [x.attendu.cle === "Harmonique" ? T("Vers la fin, tu entends un grand saut d'un ton et demi, puis un demi-ton : la gamme est harmonique.") : T("Il n'y a pas de grand saut vers la fin : la gamme est naturelle.")],
  "Quelle est la note bleue de la gamme de {gamme} ?": (x, v, e) => [T("La note bleue est six demi-tons au-dessus de la première note."), ...gamme(x, v, e)],
  "Écoute cette gamme. Est-ce une gamme majeure ou une gamme blues ?": (x) => [CHEMINS[x.attendu.cle === "Blues" ? "blues" : "majeur"][1], T("Nombre de notes entendues : {n}.", { n: x.ecoute.length })],
  "Dans la gamme de {gamme}, quel est l'accord du degré {d} ?": (x, v) => [...degre(v.gamme, v.d), ...deLAccord(x.attendu)],
  "Dans la gamme de {gamme}, quel degré porte l'accord de {accord} ?": (x, v) => degre(v.gamme, x.attendu),
  "Dans la gamme de {gamme}, joue l'accord du degré {d}": (x, v, e) => [...jouee(x, e), ...degre(v.gamme, v.d), deLAccord(nommer(x.notes))[1]],
  "En {gamme}, quels accords donnent la fin la plus nette ?": (x, v) => [T("Le degré V crée une attente, et le degré I la termine."), T("Degré V : {a}. Degré I : {b}.", { a: x.attendu[0], b: x.attendu[2] })],
  "Écoute cette suite d'accords. A-t-elle l'air finie ?": (x) => [x.attendu.cle === "Oui" ? T("La suite s'arrête sur le degré I, {accord} : on se sent arrivé.", { accord: x.dernier }) : T("La suite s'arrête sur le degré V, {accord} : on attend encore quelque chose.", { accord: x.dernier })],
  // Autres gammes, arpèges, voix et histoire
  "Joue toutes les touches de {a} à {b}, sans en sauter": voisine,
  "En montant, combien de demi-tons y a-t-il de {a} à {b} ?": (x, { a, b }) => [T("Pars de {a} et avance touche par touche, noires comprises, jusqu'à {b}.", { a, b }), TOUCHES(b.note - a.note)],
  "Écoute cette gamme. Est-elle majeure ou chromatique ?": (x) => [CHEMINS[x.attendu.cle === "Majeure" ? "majeur" : "chromatique"][1], T("Nombre de notes entendues : {n}.", { n: x.ecoute.length })],
  "Quelle touche est juste entre {a} et {b} ?": (x, { a, b }) => [T("Il y a un ton de {a} à {b}. La touche du milieu est un demi-ton au-dessus de {a}.", { a, b }), repere(x.attendu.note)],
  "Écoute cette gamme. Est-elle majeure ou par tons ?": (x) => [CHEMINS[x.attendu.cle === "Majeure" ? "majeur" : "par tons"][1], T("Nombre de notes entendues : {n}.", { n: x.ecoute.length })],
  "Quelle note est un ton au-dessus de {note} ?": (x) => [T("Un ton mène deux touches plus loin, en comptant les noires."), repere(x.attendu.note)],
  "Tu joues huit touches blanches de suite en partant de {note}. Quelle gamme entends-tu ?": (x, v) => [x.options.some((o) => o.cle === "Lydienne") ? T("Sur les touches blanches, chaque départ donne une gamme : do, majeure ; mi, phrygienne ; fa, lydienne ; la, mineure.") : T("Sur les touches blanches, chaque départ donne une gamme : do, majeure ; ré, dorienne ; sol, mixolydienne ; la, mineure."), CHEMINS[{ Majeure: "majeur", Dorienne: "dorien", Mixolydienne: "mixolydien", Phrygienne: "phrygien", Lydienne: "lydien", Mineure: "mineur" }[x.attendu.cle]][1]],
  "Écoute cette gamme. Est-elle dorienne ou mixolydienne ?": (x) => { const l = x.ecoute; return [TROISIEME[l[2] - l[0]], CHEMINS[l[2] - l[0] === 3 ? "dorien" : "mixolydien"][1]]; },
  "Joue cet arpège : {accord}": accord,
  "Quel accord joue-t-on avec cet arpège ?": (x) => deLAccord(x.attendu),
  "Écoute. Les notes viennent-elles ensemble ou l'une après l'autre ?": () => [T("Un accord fait sonner toutes ses notes en même temps. Un arpège les donne une par une.")],
  "Quelle note manque dans cet arpège : {accord} ?": (x, v) => deLAccord(v.accord),
  "Écoute. La première note est {note}. Quelles notes entends-tu ?": (x) => [T("Tu as entendu : {l}.", { l: liste(x.ecoute) }), T("Suis chaque note : monte-t-elle ou descend-elle ?")],
  "Écoute. Combien de fois la mélodie monte-t-elle ?": (x) => [T("Tu as entendu : {l}.", { l: liste(x.ecoute) }), T("Nombre de montées : {n}.", { n: montees(x.ecoute) })],
  "Écoute. La dernière note est-elle la même que la première ?": (x) => [T("Tu as entendu : {l}.", { l: liste(x.ecoute) })],
  "En {gamme}, quels accords donnent la suite {suite} ?": (x, v) => x.degres.flatMap((d, i) => degre(v.gamme, d).slice(i ? 1 : 0)),
  "Écoute ces quatre accords. À quelle place est l'accord mineur ?": (x) => [T("Tu as entendu : {l}.", { l: x.accords }), T("L'accord mineur sonne plus sombre que les trois autres.")],
  "Quel mot de musique correspond à cette idée : {sens} ?": (x) => [veutDire(x.attendu)],
  "Laquelle de ces voix est la plus aiguë ?": ORDRE_VOIX, "Laquelle de ces voix est la plus grave ?": ORDRE_VOIX,
  "Quelle voix est juste un peu plus aiguë que celle-ci : {voix} ?": ORDRE_VOIX, "Quelle voix est juste un peu plus grave que celle-ci : {voix} ?": ORDRE_VOIX,
  "Lequel de ces instruments joue le plus aigu ?": ORDRE_ARCHETS, "Lequel de ces instruments joue le plus grave ?": ORDRE_ARCHETS,
  "À quelle époque associe-t-on la musique de {nom} ?": (x, v) => [T("Année de naissance. {l}.", { l: naissance(v.nom) }), epoqueDe(v.nom)[1]],
  "Quel nom associe-t-on à cette époque : {epoque} ?": (x) => [epoqueDe(x.attendu)[1], T("Année de naissance. {l}.", { l: naissance(x.attendu) })],
  "Quelle époque vient juste après celle-ci : {epoque} ?": () => ORDRE_EPOQUES,
  "Qui est né en premier ?": (x) => [T("Année de naissance. {l}.", { l: x.options.flatMap((o, i) => (i ? [",", naissance(o)] : [naissance(o)])) })],
  // Sixtes, quintes, autres couleurs, triolets et petits ensembles
  "Cette sixte est-elle majeure ou mineure ?": (x) => sixte(x.visuel.marques),
  "Écoute cette sixte. Est-elle majeure ou mineure ?": (x) => sixte(x.ecoute.at(-1)),
  "Joue la note une sixte majeure au-dessus de {note}": jouerTierce(9),
  "Joue la note une sixte mineure au-dessus de {note}": jouerTierce(8),
  "Quel intervalle obtiens-tu en retournant celui-ci : {nom} ?": () => [NEUF, T("Du plus petit au plus grand : {l}.", { l: INTERVALLES.flatMap((x, i) => (i ? [",", x] : [x])) })],
  "En montant de {a} jusqu'au {b} suivant, quel intervalle fais-tu ?": (x, { a, b }) => { const l = blanches(a.note, b.note > a.note ? b.note : b.note + 12); return [T("Compte les touches blanches, première et dernière comprises : {l}.", { l: liste(l) }), T("Nombre de notes : {n}. C'est l'intervalle : {nom}.", { n: l.length, nom: x.attendu })]; },
  "Un intervalle va de {a} à {b}. Retourne-le : joue {b}, puis {a} plus haut": (x, { a, b }, e) => [...jouee(x, e), T("{b} reste en place, et {a} monte d'une octave.", { a, b })],
  "Un intervalle a {n} demi-tons. Combien en a-t-il quand tu le retournes ?": (x, { n }) => [T("Un intervalle et son retournement remplissent une octave : 12 demi-tons."), `12 − ${n} = ${12 - n}`],
  "Quelle note est une quinte au-dessus de {note} ?": () => [SEPT, CERCLE_ENTIER],
  "Quelle note est une quinte au-dessous de {note} ?": () => [SEPT, CERCLE_ENTIER],
  "Joue la note une quinte au-dessus de {note}": jouerTierce(7),
  "Pars de {note} et monte de {n} quintes. Sur quelle note arrives-tu ?": () => [CERCLE_ENTIER, T("Avance d'une place à chaque quinte.")],
  "Écoute cette gamme mineure. Est-elle naturelle ou mélodique ?": (x) => [x.attendu.cle === "Mélodique" ? T("La sixième et la septième note sont plus hautes : la fin sonne comme une gamme majeure.") : T("La sixième et la septième note restent basses : la gamme est naturelle.")],
  "Quelle est la sixième note de la gamme de {gamme} ?": gamme,
  "Écoute cette gamme. Est-elle phrygienne ou lydienne ?": (x) => [CHEMINS[x.attendu.cle === "Phrygienne" ? "phrygien" : "lydien"][1], T("La phrygienne commence par un demi-ton et a un son plus sombre. La lydienne commence par un ton et a un son plus clair.")],
  "Quelle est la note du milieu de cet accord : {accord} ?": (x, v) => riche(v.accord),
  "Dans cet accord, combien de demi-tons y a-t-il de la note du bas à celle du haut : {accord} ?": (x, v) => [...riche(v.accord), `${RICHES[v.accord.cle][0].slice(1).map((p, i) => p - RICHES[v.accord.cle][0][i]).join(" + ")} = ${x.attendu}`],
  "Un triolet de croches fait trois notes égales en un temps. Combien de notes y a-t-il dans {n} temps de triolets ?": (x, { n }) => [T("Compte trois notes par temps."), `${n} × 3 = ${n * 3}`],
  "Écoute deux temps simples, puis deux temps divisés. En combien de notes chaque temps est-il divisé ?": (x) => [T("La note la plus aiguë marque le début de chaque temps. Compte à partir d'elle, jusqu'à la suivante."), T("Nombre de notes par temps : {n}.", { n: x.attendu })],
  "Le métronome bat {n} fois par minute. Tu joues un triolet de croches à chaque battement. Combien de notes joues-tu en une minute ?": (x, { n }) => [T("Chaque battement donne trois notes."), `${n} × 3 = ${n * 3}`],
  "Sur {t} temps, tu joues {k} triolets de croches, puis une noire à chaque temps qui reste. Combien de notes joues-tu ?": (x, { t, k }) => [T("Un triolet de croches prend un temps et donne trois notes."), `${k} × 3 = ${k * 3}`, T("Temps qui restent pour les noires : {n}.", { n: t - k }), `${k * 3} + ${t - k} = ${k * 3 + t - k}`],
  "Combien de personnes jouent dans ce groupe : {nom} ?": (x, v) => [POUR_ENSEMBLE(v.nom)],
  "Comment appelle-t-on un groupe de {n} personnes qui jouent ensemble ?": (x) => [POUR_ENSEMBLE(x.attendu)],
  "Ces deux groupes se réunissent : {a} + {b}. Combien de personnes y a-t-il ?": (x, { a, b }) => { const [n, k] = [a, b].map((y) => POUR_ENSEMBLE(y).valeurs.n); return [POUR_ENSEMBLE(a), ...(n === k ? [] : [POUR_ENSEMBLE(b)]), `${n} + ${k} = ${n + k}`]; },
  "Quel instrument ne fait pas partie d'un quatuor à cordes habituel ?": () => [QUATUOR],
  "Dans un quatuor à cordes habituel, combien y a-t-il d'instruments de cette sorte : {nom} ?": () => [QUATUOR],
  // Septièmes, triton, deux noms, gamme mineure de cinq notes, vibrations, instruments et plans
  "Cette septième est-elle majeure ou mineure ?": (x) => septieme(x.visuel.marques),
  "Écoute cette septième. Est-elle majeure ou mineure ?": (x) => septieme(x.ecoute.at(-1)),
  "Joue la note une septième majeure au-dessus de {note}": jouerTierce(11),
  "Joue la note une septième mineure au-dessus de {note}": jouerTierce(10),
  "Quarte, triton ou quinte ? Compte les demi-tons entre ces deux touches": (x) => voisin(x.visuel.marques),
  "Écoute ces deux notes. Est-ce une quarte, un triton ou une quinte ?": (x) => voisin(x.ecoute.at(-1)),
  "Joue la note un triton au-dessus de {note}": jouerTierce(VOISINS[1][1]),
  "Quelle note se joue sur la même touche que {note} ?": (x, v) => [repere(v.note.note, v.note.bemols), repere(x.attendu.note, x.attendu.bemols)],
  "{a} et {b} se jouent-ils sur la même touche ?": (x, { a, b }) => [repere(a.note), repere(b.note, true)],
  "Joue cette touche noire : {note}": trouver,
  "Écoute cette gamme de cinq notes. Est-elle majeure ou mineure ?": (x) => [x.ecoute[1] - x.ecoute[0] === 2 ? T("La deuxième note est 2 demi-tons plus haut que la première : la gamme est majeure.") : T("La deuxième note est 3 demi-tons plus haut que la première : la gamme est mineure.")],
  "Une note vibre {n} fois par seconde. Combien de fois vibre la note une octave plus haut ?": (x, { n }) => [T("Une octave plus haut, la note vibre deux fois plus vite."), `${n} × 2 = ${n * 2}`],
  "Une note vibre {n} fois par seconde. Combien de fois vibre la note une octave plus bas ?": (x, { n }) => [T("Une octave plus bas, la note vibre deux fois moins vite."), `${n} ÷ 2 = ${n / 2}`],
  "Une note vibre {n} fois par seconde. Combien de fois vibre la note {k} octaves plus haut ?": (x, { n, k }) => [T("Double le nombre à chaque octave : {l}.", { l: Array.from({ length: k + 1 }, (_, j) => n * 2 ** j).join(" → ") })],
  "Une corde mesure {n} cm. Avec la même corde, aussi tendue, quelle longueur donne la note une octave plus haut, en cm ?": (x, { n }) => [T("Une corde deux fois plus courte vibre deux fois plus vite."), `${n} ÷ 2 = ${n / 2}`],
  "{nom} : cet instrument joue un do écrit. Quelle note entend-on ?": (x, v) => quandDo(v.nom),
  "{nom} : cet instrument joue un {note} écrit. Quelle note entend-on ?": (x, v) => quandDo(v.nom),
  "{nom} : on veut entendre {note}. Quelle note faut-il écrire ?": (x, v) => [...quandDo(v.nom), T("Fais le chemin inverse : pars de la note voulue et monte d'autant.")],
  "Que décrit ce plan : {plan} ?": (x, v) => plan(FORMES.findIndex((f) => f[0] === v.plan)),
  "Quel plan correspond à cette description : {nom} ?": (x) => plan(FORMES.findIndex((f) => f[0] === x.attendu)),
  "Combien de fois entends-tu la partie A dans ce plan : {plan} ?": () => [T("Compte seulement les A. Les autres lettres sont d'autres parties.")],
  "Écoute trois petites phrases de trois notes. Quel est leur plan ?": ({ motifs: [a, b, c], bemols }) => [T("Première phrase : {a}. Deuxième : {b}. Troisième : {c}.", { a: liste(a, bemols), b: liste(b, bemols), c: liste(c, bemols) }), T("Donne la même lettre aux phrases qui sont pareilles.")],
  // Signes, reprises, mesures irrégulières, danses, gammes rares, cordes, harmoniques et blues
  "Que fait ce signe devant une note : {signe} ?": (x, { signe }) => [{ "♯": T("♯ est un dièse : on joue la touche juste à droite."), "♭": T("♭ est un bémol : on joue la touche juste à gauche."), "♮": T("♮ est un bécarre : on joue la note sans dièse ni bémol.") }[signe]],
  "Au début d'une mesure, tu lis {a}. Plus loin dans la même mesure, au même endroit de la portée, la note n'a pas de signe. Que joues-tu ?": () => [T("Le signe reste valable jusqu'à la fin de la mesure.")],
  "Au début d'une mesure, tu lis {a}. Plus loin dans la même mesure, au même endroit de la portée, la note a un bécarre. Que joues-tu ?": () => [T("Le bécarre annule le signe écrit avant lui.")],
  "La clé n'a ni dièse ni bémol. Dans une mesure, tu lis {a}. À la mesure suivante, au même endroit de la portée, la note n'a pas de signe. Que joues-tu ?": () => [T("La barre de mesure efface les signes écrits dans la mesure d'avant.")],
  "Un morceau a {n} mesures, avec un signe de reprise à la fin. Combien de mesures joues-tu en tout ?": (x, { n }) => [T("La reprise fait jouer tout le morceau deux fois."), `${n} × 2 = ${n * 2}`],
  "Un morceau a deux parties, A puis B. {signe} Dans quel ordre joues-tu ?": (x, v) => [REPRISES[3][0].cle === v.signe.cle ? T("« D.C. al Fine » : retourne au début et arrête-toi au mot « Fine ».") : T("Une partie reprise se joue deux fois de suite.")],
  "Un morceau a {n} mesures. À la fin, « D.C. al Fine » te renvoie au début, et le mot « Fine » est à la fin de la mesure {f}. Combien de mesures joues-tu en tout ?": (x, { n, f }) => [T("Tu joues tout le morceau, puis tu recommences du début jusqu'à « Fine »."), `${n} + ${f} = ${n + f}`],
  "Une partie de {n} mesures se joue deux fois. La première fois, on ajoute une fin de {k} mesures. La deuxième fois, on ajoute une autre fin de {k} mesures. Combien de mesures joues-tu en tout ?": (x, { n, k }) => [T("Chaque fois, on joue la partie, puis une fin."), `${n} + ${k} = ${n + k}`, `${n + k} × 2 = ${2 * (n + k)}`],
  "Dans une mesure à {m}, chaque temps dure trois croches. Combien de temps y a-t-il ?": (x, { m }) => [T("Le nombre du haut compte les croches. Divise-le par 3."), `${chiffres(m)[0]} ÷ 3 = ${chiffres(m)[0] / 3}`],
  "Quelle mesure a {n} temps qui se divisent chacun en trois croches ?": (x, { n }) => [T("Il faut trois croches par temps."), `${n} × 3 = ${n * 3}`],
  "Dans une mesure à {m}, les croches se groupent ainsi : {x}. Quel nombre remplace □ ?": (ex, { m, x }) => { const n = chiffres(m)[0], s = x.match(/\d/g).reduce((a, b) => a + Number(b), 0); return [T("Les groupes doivent faire {n} croches en tout.", { n }), `${n} − ${s} = ${n - s}`]; },
  "Écoute deux mesures à {m}. Une note aiguë commence chaque groupe. Comment les croches sont-elles groupées ?": (x) => [T("Compte les notes à partir de chaque note aiguë, jusqu'à la suivante."), `${x.attendu} = ${x.ecoute.length / 2}`],
  "D'habitude, combien de temps y a-t-il dans chaque mesure de cette musique : {nom} ?": (x, v) => [danse(v.nom)],
  "Laquelle de ces musiques a d'habitude {n} temps par mesure ?": (x) => [danse(x.attendu)],
  "{nom} : le morceau a {m} mesures. D'habitude, combien de temps y a-t-il en tout ?": (x, { nom, m }) => [danse(nom), `${m} × ${tempsDe(nom)} = ${m * tempsDe(nom)}`],
  "Écoute. La note aiguë marque le premier temps. Combien de temps y a-t-il par mesure ?": () => [T("Compte à partir d'une note aiguë, et arrête-toi juste avant la suivante.")],
  "Écoute cette gamme. Est-elle mineure hongroise ou double harmonique ?": (x) => [x.attendu.cle === "Double harmonique" ? T("Elle commence par un demi-ton, puis un grand saut : c'est la double harmonique.") : T("Elle commence par un ton, puis un demi-ton : c'est la mineure hongroise.")],
  "Sur une guitare, combien de demi-tons y a-t-il de la corde de {a} à la corde voisine, plus aiguë, de {b} ?": (x) => [CORDES, x.attendu === 4 ? T("De sol à si, il n'y a que 4 demi-tons. C'est la seule exception.") : T("Presque toutes les cordes voisines sont à 5 demi-tons.")],
  "Guitare : tu appuies sur la case {c} de la corde de {a}. Quelle note entends-tu ?": (x, { c, a }) => [T("Chaque case monte la note d'un demi-ton."), T("À partir de {a}, case après case : {l}.", { a, l: liste(Array.from({ length: c }, (_, k) => 60 + ((a.note + k + 1) % 12))) })],
  "Guitare : quelle corde vient juste après la corde de {note}, en allant vers l'aigu ?": () => [CORDES],
  "Violon : quelle corde vient juste après la corde de {note}, en allant vers l'aigu ?": () => [T("Les cordes du violon montent de quinte en quinte : sol, ré, la, mi.")],
  "Guitare : tu joues à la case {c}, puis à la case {d} de la même corde. De combien de demi-tons montes-tu ?": (x, { c, d }) => [T("Chaque case monte la note d'un demi-ton."), `${d} − ${c} = ${d - c}`],
  "Une corde vibre {n} fois par seconde. Combien de fois vibre son harmonique numéro {k} ?": (x, { n, k }) => [HARMONIQUE, `${n} × ${k} = ${n * k}`],
  "L'harmonique numéro {k} d'une corde vibre {n} fois par seconde. Combien de fois vibre la corde entière ?": (x, { k, n }) => [HARMONIQUE, `${n} ÷ ${k} = ${n / k}`],
  "Quelle distance y a-t-il entre la note de la corde entière et son harmonique numéro {k} ?": (x, { k }) => [HARMONIQUE, k === 2 || k === 4 ? T("Chaque fois que la vitesse double, on monte d'une octave.") : T("Repères : 2, une octave ; 3, une quinte de plus ; 4, deux octaves ; 5, une tierce majeure de plus ; 6, une quinte au-dessus de deux octaves.")],
  "Dans ce blues de 12 mesures, quel degré joue-t-on à la mesure {n} ?": (x, { n }) => [GRILLE, T("Mesure {n} : degré {d}.", { n, d: BLUES[n - 1] })],
  "Ce blues de 12 mesures est en {note}. Quel accord joue-t-on à la mesure {n} ?": (x, { note: a, n }) => [GRILLE, T("Mesure {n} : degré {d}.", { n, d: BLUES[n - 1] }), T("Ici, I est {a}, IV est {b} et V est {c}.", grille(a.note))],
  "Dans ce blues de 12 mesures, combien de mesures jouent l'accord du degré {d} ?": () => [GRILLE],
  // Neuvièmes, mode locrien, contretemps, anacrouse, liaisons, capodastre, violoncelle, ukulélé et ornements
  "Quelle note est la neuvième de {note} ?": (x, { note: a }) => [T("La neuvième a le même nom que la seconde, une octave plus haut."), T("Dans une neuvième majeure, il y a une octave et un ton. Un ton au-dessus de {a}, c'est {b}.", { a, b: x.attendu })],
  "Écoute cette gamme. Est-elle mineure ou locrienne ?": (x) => [x.attendu.cle === "Mineure" ? T("Elle commence par un ton : c'est la gamme mineure.") : T("Elle commence par un demi-ton : c'est la gamme locrienne.")],
  "Quelle est la cinquième note de la gamme de {gamme} ?": (x, { gamme }) => deLaGamme(gamme),
  "Écoute. Une note aiguë marque chaque temps. La note grave tombe-t-elle sur les temps ou entre les temps ?": (x) => [x.attendu.cle === "Sur les temps" ? T("Les deux notes sonnent ensemble : la grave tombe sur les temps.") : T("Les deux notes sonnent chacune à leur tour : la grave tombe entre les temps.")],
  "Tu joues une seule croche par temps, toujours au milieu du temps. Combien de croches joues-tu dans {n} mesures à {m} ?": (x, { n, m }) => [T("Il y a autant de croches que de temps."), `${n} × ${chiffres(m)[0]} = ${n * chiffres(m)[0]}`],
  "Dans lequel de ces rythmes une noire commence-t-elle au milieu d'un temps ?": () => [T("Une croche dure un demi-temps, une noire dure un temps."), T("Cherche une noire qui vient après une croche seule, sans l'autre croche pour finir le temps.")],
  "Un morceau à {m} commence par une anacrouse de {k} temps. La dernière mesure est raccourcie d'autant. Combien de temps contient-elle ?": (x, { m, k }) => [ANACROUSE, `${chiffres(m)[0]} − ${k} = ${chiffres(m)[0] - k}`],
  "Un morceau à {m} commence par une anacrouse de {k} croches. La dernière mesure est raccourcie d'autant. Combien de croches contient-elle ?": (x, { m, k }) => { const b = chiffres(m)[0]; return [ANACROUSE, T("Il y a deux croches par temps."), `${b} × 2 = ${2 * b}`, `${2 * b} − ${k} = ${2 * b - k}`]; },
  "Un morceau à {m} a une anacrouse de {k} temps, puis {n} mesures complètes, puis une dernière mesure raccourcie d'autant. Combien de temps y a-t-il en tout ?": (x, { m, n }) => { const b = chiffres(m)[0]; return [ANACROUSE, `${n} + 1 = ${n + 1}`, `${n + 1} × ${b} = ${(n + 1) * b}`]; },
  "Dans un morceau à {m}, l'anacrouse dure {k} temps. À quel temps de la mesure commence-t-elle ?": (x, { m, k }) => { const b = chiffres(m)[0]; return [T("L'anacrouse prend les derniers temps d'une mesure : {l}.", { l: Array.from({ length: k }, (_, i) => b - k + 1 + i).join(", ") })]; },
  "Ces deux notes sont liées. Combien de temps dure le son ?": (x) => { const [a, b] = x.visuel.figures.map((f) => TEMPS[f][1]); return [T("Une liaison additionne les deux durées."), `${a} + ${b} = ${a + b}`]; },
  "Écoute trois notes. Celle du milieu est-elle tenue ou jouée deux fois ?": (x) => [x.attendu.cle === "Tenue" ? T("Le son du milieu ne s'arrête pas : la note est tenue, comme avec une liaison.") : T("Le son du milieu repart une deuxième fois : il n'y a pas de liaison.")],
  "Ces notes ont toutes la même hauteur. Les deux premières sont liées. Combien de fois entends-tu une note commencer ?": (x) => [T("On ne rejoue pas la deuxième note d'une liaison."), `${x.reponse + 1} − 1 = ${x.reponse}`],
  "Une même note est écrite {n} fois de suite, avec {k} liaisons. Combien de fois l'entends-tu commencer ?": (x, { n, k }) => [T("On ne rejoue pas la deuxième note d'une liaison."), `${n} − ${k} = ${n - k}`],
  "Ton capodastre est à la case {c}. Tu joues la forme de {a}. Quel accord entends-tu ?": (x, { c, a }) => [CAPO, monterAccord(a.valeurs.note, c)],
  "Tu joues la forme de {a} et tu veux entendre {b}. À quelle case mets-tu le capodastre ?": (x, { a }) => [CAPO, monterAccord(a.valeurs.note, x.reponse)],
  "Ton capodastre est à la case {c}. On entend {b}. Quelle forme joues-tu ?": (x, { c }) => [CAPO, monterAccord(x.attendu.valeurs.note, c)],
  "Violoncelle : quelle corde vient juste après la corde de {note}, en allant vers l'aigu ?": () => [VIOLONCELLES],
  "Ukulélé : tu appuies sur la case {c} de la corde de {a}. Quelle note entends-tu ?": (x, { c, a }) => [CASE, monter(a, c)],
  "Violoncelle : sur la corde de {a}, tu montes de {c} demi-tons. Quelle note joues-tu ?": (x, { c, a }) => [monter(a, c)],
  "Violoncelle : combien de demi-tons y a-t-il de la corde de {a} à celle de {b}, plus aiguë ?": (x) => [VIOLONCELLES, SEPT, `${x.reponse / 7} × 7 = ${x.reponse}`],
  "Quel mot correspond à cette description ? {d}": (x) => [ornement(x.attendu)], "Écoute. Qu'entends-tu ?": (x) => [ornement(x.attendu)], "Que fait-on quand on joue cet ornement : {nom} ?": (x, { nom }) => [ornement(nom)],
  "Tu joues un trille avec {k} notes par temps. Combien de notes joues-tu en {n} temps ?": (x, { k, n }) => [T("Multiplie les notes par le nombre de temps."), `${k} × ${n} = ${k * n}`],
  "Tu joues ce blues de 12 mesures {k} fois de suite. Combien de mesures joues-tu en tout ?": (x, { k }) => [T("Multiplie 12 par le nombre de fois."), `12 × ${k} = ${12 * k}`],
  "Un morceau a {m} mesures de {k} temps. Quel est le nombre total de temps ?": (x, { m, k }) => [T("Multiplie le nombre de mesures par les temps de chaque mesure."), `${m} × ${k} = ${m * k}`],
  "Le métronome bat {b} fois par minute, une fois par temps. Combien de secondes dure une mesure de {k} temps ?": (x, { b, k }) => [T("Une minute a 60 secondes. Trouve la durée d'un temps, puis multiplie."), `60 ÷ ${b} × ${k} = ${(60 * k) / b}`],
  "Un morceau a {m} mesures de {k} temps. Le métronome bat {b} fois par minute, une fois par temps. Combien de minutes dure le morceau ?": (x, { m, k, b }) => [T("Compte tous les temps, puis divise par les battements d'une minute."), `${m} × ${k} = ${m * k}`, `${m * k} ÷ ${b} = ${(m * k) / b}`],
  "Un morceau dure {t} minutes. Le métronome bat {b} fois par minute. Combien de battements y a-t-il en tout ?": (x, { t, b }) => [T("Multiplie les battements d'une minute par le nombre de minutes."), `${b} × ${t} = ${b * t}`],
  // Gammes
  "Quelle distance sépare ces deux touches ?": ({ visuel: { marques: [a, b] } }) => [TOUCHES(b - a), DEUX],
  "Combien de demi-tons y a-t-il entre ces deux touches ?": ({ visuel: { marques: [a, b] } }) => [T("Pars de {a} et avance touche par touche, noires comprises, jusqu'à {b}.", { a: note(a), b: note(b) }), TOUCHES(b - a)],
  "Joue la note un demi-ton plus haut que {note}": voisine,
  "Joue la note un demi-ton plus bas que {note}": voisine,
  "Joue la note un ton plus haut que {note}": deuxVoisines,
  "Joue la note un ton plus bas que {note}": deuxVoisines,
  "Joue la gamme de {gamme} en montant": gamme,
  "Joue la gamme de {gamme} en descendant": gamme,
  "Quelle note manque dans la gamme de {gamme} ?": gamme,
  "Quelle note ne fait pas partie de la gamme de {gamme} ?": gamme,
  "Dans la gamme de {gamme}, quelle distance y a-t-il de {a} à {b} ?": (x, v) => [TOUCHES(v.b.note - v.a.note), DEUX],
  "Écoute cette gamme. Est-elle majeure ou mineure ?": (x) => { const l = [...x.ecoute].sort((a, b) => a - b); return [TROISIEME[l[2] - l[0]]]; },
  "Quel est cet intervalle ?": (x) => { const l = blanches(...(x.visuel.marques ?? x.visuel.notes)); return [T("Compte les touches blanches, première et dernière comprises : {l}.", { l: liste(l) }), T("Nombre de notes : {n}. C'est l'intervalle : {nom}.", { n: l.length, nom: x.attendu })]; },
  "Joue la touche blanche qui forme cet intervalle au-dessus de {note}": (x, v, e) => { const l = blanches(v.note.note, x.notes[0]); return [...jouee(x, e), T("Compte les touches blanches, première et dernière comprises : {l}.", { l: liste(l) }), T("Nombre de notes : {n}. C'est l'intervalle : {nom}.", { n: l.length, nom: x.titre })]; },
  // Accords
  "Joue l'accord de {accord}": accord,
  "Joue l'accord de {accord}, avec {note} en bas": accord,
  "Quelle est la note du milieu dans l'accord de {accord} ?": accord,
  "Quel est cet accord ?": (x) => deLAccord(x.attendu),
  "Quelle note donne son nom à cet accord ?": (x) => deLAccord(nommer(x.visuel.marques ?? x.visuel.notes)),
  "Quelle note ajoute-t-on à {accord} pour jouer {septieme} ?": (x, v) => { const a = v.septieme, b = base(v.accord); return deLAccord(T(a.cle, { note: b })); },
  "Écoute cet accord. Est-il majeur ou mineur ?": (x) => [milieu(x.ecoute.at(-1))],
  "Écoute les deux accords. Lequel est majeur ?": () => [T("L'accord majeur a sa note du milieu un demi-ton plus haut. Il sonne plus clair, plus joyeux.")],
  "Écoute cet accord. Combien de notes a-t-il ?": (x) => [x.ecoute[0].length > 3 ? T("Avec quatre notes, l'accord est plus riche et semble attendre une suite.") : T("Avec trois notes, l'accord sonne posé, comme une fin.")],
  "Dans la gamme de {gamme}, l'accord construit sur {note} est…": (x, v) => { const n = v.note.note, g = CHEMINS.majeur[0].map((p) => pc(base(v.gamme).note + p)), l = Array.from({ length: 8 }, (_, i) => n + i).filter((y) => g.includes(pc(y))); return [T("Prends une note sur deux dans la gamme : {l}.", { l: liste([l[0], l[2], l[4]]) }), milieu([l[0], l[2]])]; },
  "Joue ces accords l'un après l'autre": (x, v, e) => { const k = Math.floor((e?.rang ?? 0) / 3) * 3; return [...jouee(x, e), ...deLAccord(nommer(x.notes.slice(k, k + 3)))]; },
  "Écoute deux fois. Est-ce le même accord ?": ({ ecoute: [a, b] }) => [T("Tu as entendu : {a}, puis {b}.", { a: nommer(a), b: nommer(b) })],
  ...NOUVELLES, ...RECENTES, ...NOUVEAUX_ROLES,
  "Écoute. Quelle est cette mélodie ?": (x) => [T("Elle commence par : {l}.", { l: liste(x.ecoute.slice(0, 5), MELODIES.find((m) => m[0] === x.attendu.cle)[3]) })],
};
