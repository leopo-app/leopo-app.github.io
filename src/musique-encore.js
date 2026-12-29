// Sixtes, quintes, autres couleurs de gammes et d'accords, triolets et petits ensembles : la suite du cours de musique. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";

export const note = (n, bemols) => (bemols ? { note: n, bemols: true } : { note: n });
const BLANCHES = [60, 62, 64, 65, 67, 69, 71];
export const clavier = (niveau, consigne, notes, bemols) => ({ genre: "clavier", consigne, notes, afficher: niveau > 1 ? "cache" : "noms", reperes: niveau < 3, ...(bemols ? { bemols: true } : {}) });

/* ---------- Intervalles et quintes ---------- */

const MODE = [T("Majeure"), T("Mineure")];
function sixtes(h, niveau, i) {
  const a = tirer(h, BLANCHES.slice(0, 5)), mineur = h() < 0.5, deux = [a, a + (mineur ? 8 : 9)];
  if (i % 3 === 0) return qcm(h, { consigne: T("Cette sixte est-elle majeure ou mineure ?"), visuel: { type: "clavier", marques: deux }, bonne: MODE[Number(mineur)], leurres: MODE, ordre: true });
  if (i % 3 === 1) return qcm(h, { consigne: T("Écoute cette sixte. Est-elle majeure ou mineure ?"), ecoute: niveau > 2 ? [deux] : [...deux, deux], bonne: MODE[Number(mineur)], leurres: MODE, ordre: true });
  return { ...clavier(2, mineur ? T("Joue la note une sixte mineure au-dessus de {note}", { note: note(a) }) : T("Joue la note une sixte majeure au-dessus de {note}", { note: note(a) }), [deux[1]], mineur), reperes: niveau < 3 };
}
/** Dans l'ordre : deux notes, trois notes… jusqu'à sept. */
export const INTERVALLES = [T("Seconde"), T("Tierce"), T("Quarte"), T("Quinte"), T("Sixte"), T("Septième")];
function retourner(h, niveau, i) {
  const k = entre(h, 0, 5), a = entre(h, 0, 6), d = entre(h, 1, 6), n = entre(h, 2, 11);
  if (i % 4 === 0) return qcm(h, { consigne: T("Quel intervalle obtiens-tu en retournant celui-ci : {nom} ?", { nom: INTERVALLES[k] }), bonne: INTERVALLES[5 - k], leurres: melanger(h, INTERVALLES.filter((_, j) => j !== k)) });
  if (i % 4 === 1) return qcm(h, { consigne: T("En montant de {a} jusqu'au {b} suivant, quel intervalle fais-tu ?", { a: note(BLANCHES[a]), b: note(BLANCHES[(a + d) % 7]) }), bonne: INTERVALLES[d - 1], leurres: [INTERVALLES[6 - d], ...melanger(h, INTERVALLES)] });
  if (i % 4 === 2) { const bas = BLANCHES[Math.min(a, 2)], haut = BLANCHES[Math.min(Math.min(a, 2) + d, 6)]; return clavier(niveau, T("Un intervalle va de {a} à {b}. Retourne-le : joue {b}, puis {a} plus haut", { a: note(bas), b: note(haut) }), [haut, bas + 12]); }
  return n === 6 ? null : { genre: "nombre", consigne: T("Un intervalle a {n} demi-tons. Combien en a-t-il quand tu le retournes ?", { n }), question: null, reponse: 12 - n, attendu: 12 - n };
}
/** De quinte en quinte : si♭ fa do sol ré la mi si fa♯. */
export const CERCLE = [note(70, true), note(65), note(60), note(67), note(62), note(69), note(64), note(71), note(66)];
function quintes(h, niveau, i) {
  const large = niveau ? CERCLE : CERCLE.slice(1, 8), choix = (consigne, bonne, sauf) => qcm(h, { consigne, bonne, leurres: melanger(h, CERCLE.filter((x) => x !== sauf)) });
  if (i % 4 === 0) { const k = entre(h, 0, large.length - 2); return choix(T("Quelle note est une quinte au-dessus de {note} ?", { note: large[k] }), large[k + 1], large[k]); }
  if (i % 4 === 1) { const k = entre(h, 1, large.length - 1); return choix(T("Quelle note est une quinte au-dessous de {note} ?", { note: large[k] }), large[k - 1], large[k]); }
  if (i % 4 === 2) { const a = tirer(h, BLANCHES.slice(0, 6)); return { ...clavier(2, T("Joue la note une quinte au-dessus de {note}", { note: note(a) }), [a + 7]), reperes: niveau < 3 }; }
  const n = entre(h, 2, 3 + Math.min(1, niveau)), k = entre(h, 0, large.length - 1 - n);
  return choix(T("Pars de {note} et monte de {n} quintes. Sur quelle note arrives-tu ?", { note: large[k], n }), large[k + n], large[k]);
}

/* ---------- Autres couleurs ---------- */

export const PAS_ENCORE = { mineur: [0, 2, 3, 5, 7, 8, 10, 12], majeur: [0, 2, 4, 5, 7, 9, 11, 12], mélodique: [0, 2, 3, 5, 7, 9, 11, 12], phrygien: [0, 1, 3, 5, 7, 8, 10, 12], lydien: [0, 2, 4, 6, 7, 9, 11, 12] };
export const jouer = (niveau, gamme, l, bemols) => clavier(niveau, T("Joue la gamme de {gamme} en montant", { gamme }), l, bemols);
export function manque(h, gamme, l, bemols) {
  const k = entre(h, 1, l.length - 2), dehors = Array.from({ length: 11 }, (_, j) => l[0] + 1 + j).filter((n) => !l.includes(n));
  return qcm(h, { consigne: T("Quelle note manque dans la gamme de {gamme} ?", { gamme }), visuel: { type: "suite", notes: l.map((n, j) => (j === k ? null : note(n, bemols))) }, bonne: note(l[k], bemols), leurres: melanger(h, dehors).map((n) => note(n, bemols)) });
}
/** Deux gammes possibles, données par leur nom dans PAS_ENCORE ou par leurs demi-tons. */
export function laquelle(h, consigne, [a, nomA], [b, nomB]) {
  const premiere = h() < 0.5, n = entre(h, 60, 64);
  return qcm(h, { consigne, ecoute: (PAS_ENCORE[premiere ? a : b] ?? (premiere ? a : b)).map((x) => n + x), bonne: premiere ? nomA : nomB, leurres: [nomA, nomB], ordre: true });
}
function melodique(h, niveau, i) {
  const [n, bemols] = tirer(h, [[57], [62], [64], [60, true]].slice(0, 2 + Math.min(2, niveau))), gamme = T("{note} mineur mélodique", { note: note(n, bemols) }), l = PAS_ENCORE.mélodique.map((x) => n + x);
  if (i % 4 === 0) return jouer(niveau, gamme, l, bemols);
  if (i % 4 === 1) return laquelle(h, T("Écoute cette gamme mineure. Est-elle naturelle ou mélodique ?"), ["mineur", T("Naturelle")], ["mélodique", T("Mélodique")]);
  if (i % 4 === 2) return manque(h, gamme, l, bemols);
  return qcm(h, { consigne: T("Quelle est la sixième note de la gamme de {gamme} ?", { gamme }), bonne: note(l[5], bemols), leurres: melanger(h, [l[5] - 1, l[4], l[6], l[3]]).map((x) => note(x, bemols)) });
}
const DEPARTS = { phrygien: [[64], [57, true], [62, true], [55, true]], lydien: [[53], [60], [55], [62]] }, NOMS = { phrygien: "{note} phrygien", lydien: "{note} lydien" };
const SUR_BLANCHES = { 60: T("Majeure"), 64: T("Phrygienne"), 65: T("Lydienne"), 69: T("Mineure") };
function modes(h, niveau, i) {
  const m = tirer(h, ["phrygien", "lydien"]), [n, bemols] = tirer(h, DEPARTS[m].slice(0, 1 + Math.max(1, niveau))), gamme = T(NOMS[m], { note: note(n, bemols) }), l = PAS_ENCORE[m].map((x) => n + x);
  if (i % 4 === 0) return jouer(niveau, gamme, l, bemols);
  if (i % 4 === 1) { const a = Number(tirer(h, Object.keys(SUR_BLANCHES))); return qcm(h, { consigne: T("Tu joues huit touches blanches de suite en partant de {note}. Quelle gamme entends-tu ?", { note: note(a) }), bonne: SUR_BLANCHES[a], leurres: Object.values(SUR_BLANCHES), ordre: true }); }
  if (i % 4 === 2) return laquelle(h, T("Écoute cette gamme. Est-elle phrygienne ou lydienne ?"), ["phrygien", T("Phrygienne")], ["lydien", T("Lydienne")]);
  return manque(h, gamme, l, bemols);
}
/** Des accords : [genre, demi-tons, nom avec la note de base, premières notes possibles avec leur écriture]. */
const SUSPENDUS = [[T("Majeur"), [0, 4, 7]], [T("Mineur"), [0, 3, 7]], [T("Sus2"), [0, 2, 7], "{note} sus2", [[60], [62], [67], [65], [69]]], [T("Sus4"), [0, 5, 7], "{note} sus4", [[60], [62], [67], [64], [69]]]];
const SEPTIEMES = [[T("Septième de dominante"), [0, 4, 7, 10], "{note} septième", [[55], [62], [64], [60, true], [65, true]]], [T("Septième majeure"), [0, 4, 7, 11], "{note} septième majeure", [[60], [65], [55], [62]]], [T("Mineur septième"), [0, 3, 7, 10], "{note} mineur septième", [[62], [64], [57], [60, true], [55, true]]]];
const pose = (h, x, niveau) => { const [n, bemols] = tirer(h, x[3].slice(0, 3 + niveau)); return { notes: x[1].map((p) => n + p), bemols, n, accord: T(x[2], { note: note(n, bemols) }) }; };
function genres(h, niveau, i, liste, nommes) {
  const x = tirer(h, i % 3 === 2 ? nommes : liste), noms = liste.map((y) => y[0]);
  if (i % 3 === 2) { const { notes, bemols, accord } = pose(h, x, niveau); return { ...clavier(niveau, T("Joue cet accord : {accord}", { accord }), notes, bemols), ensemble: notes.length }; }
  const n = tirer(h, [60, 62, 64, 65]), l = x[1].map((p) => n + p);
  if (i % 3 === 0) return qcm(h, { consigne: T("Quel genre d'accord est-ce ?"), visuel: { type: "clavier", marques: l }, bonne: x[0], leurres: noms, ordre: true });
  return qcm(h, { consigne: T("Écoute cet accord. De quel genre est-il ?"), ecoute: niveau > 2 ? [l] : [...l, l], bonne: x[0], leurres: noms, ordre: true });
}
function suspendus(h, niveau, i) {
  if (i % 4 < 3) return genres(h, niveau, i % 4, SUSPENDUS, SUSPENDUS.slice(2));
  const { notes, accord, n } = pose(h, tirer(h, SUSPENDUS.slice(2)), niveau);
  return qcm(h, { consigne: T("Quelle est la note du milieu de cet accord : {accord} ?", { accord }), bonne: note(notes[1]), leurres: melanger(h, [2, 3, 4, 5, 6].map((p) => n + p)).map((y) => note(y)) });
}
/** Des accords de quatre notes à reconnaître, à jouer et à mesurer. */
export function sortes(h, niveau, i, liste = SEPTIEMES) {
  if (i % 4 < 3) return genres(h, niveau, i % 4, liste, liste);
  const x = tirer(h, liste), { accord } = pose(h, x, niveau), n = x[1][3];
  return qcm(h, { consigne: T("Dans cet accord, combien de demi-tons y a-t-il de la note du bas à celle du haut : {accord} ?", { accord }), bonne: n, leurres: [9, 10, 11, 12], ordre: true });
}

/* ---------- Compter et jouer ensemble ---------- */

function triolets(h, niveau, i) {
  const n = entre(h, 2, 6 + niveau * 2), dire = (consigne, r) => ({ genre: "nombre", consigne, question: null, reponse: r, attendu: r });
  if (i % 4 === 0) return dire(T("Un triolet de croches fait trois notes égales en un temps. Combien de notes y a-t-il dans {n} temps de triolets ?", { n }), n * 3);
  if (i % 4 === 1) { // deux temps simples pour prendre le pouls, puis deux temps divisés ; le début de chaque temps est plus aigu
    const k = tirer(h, niveau ? [2, 3, 4] : [2, 3]), temps = [72, ...Array(k - 1).fill(67)], aigu = entre(h, 0, 2);
    return qcm(h, { consigne: T("Écoute deux temps simples, puis deux temps divisés. En combien de notes chaque temps est-il divisé ?"), ecoute: [72, 72, ...temps, ...temps, 72].map((x) => x + aigu), temps: [2, 2, ...Array(k * 2).fill(2 / k), 2], bonne: k, leurres: [2, 3, 4], ordre: true });
  }
  if (i % 4 === 2) { const b = entre(h, 4, 8 + niveau * 2) * 10; return dire(T("Le métronome bat {n} fois par minute. Tu joues un triolet de croches à chaque battement. Combien de notes joues-tu en une minute ?", { n: b }), b * 3); }
  const t = entre(h, 4, 6 + niveau * 2), k = entre(h, 2, t - 2);
  return dire(T("Sur {t} temps, tu joues {k} triolets de croches, puis une noire à chaque temps qui reste. Combien de notes joues-tu ?", { t, k }), k * 3 + (t - k));
}
/** Les ensembles de deux à huit personnes. */
export const ENSEMBLES = [T("Duo"), T("Trio"), T("Quatuor"), T("Quintette"), T("Sextuor"), T("Septuor"), T("Octuor")];
const QUATUOR = [T("Violon"), T("Alto"), T("Violoncelle"), T("Contrebasse")];
function ensembles(h, niveau, i) {
  const k = entre(h, 0, niveau ? 6 : 4), voisins = (n) => [n - 1, n, n + 1, n + 2].filter((x) => x > 1);
  if (i % 4 === 0) return qcm(h, { consigne: T("Combien de personnes jouent dans ce groupe : {nom} ?", { nom: ENSEMBLES[k] }), bonne: k + 2, leurres: voisins(k + 2), ordre: true });
  if (i % 4 === 1) return qcm(h, { consigne: T("Comment appelle-t-on un groupe de {n} personnes qui jouent ensemble ?", { n: k + 2 }), bonne: ENSEMBLES[k], leurres: melanger(h, ENSEMBLES) });
  if (i % 4 === 2) { const j = entre(h, 0, niveau ? 6 : 4), n = k + j + 4; return qcm(h, { consigne: T("Ces deux groupes se réunissent : {a} + {b}. Combien de personnes y a-t-il ?", { a: ENSEMBLES[k], b: ENSEMBLES[j] }), bonne: n, leurres: melanger(h, [n - 1, n + 1, n + 2, n - 2]) }); }
  if (h() < 0.5) return qcm(h, { consigne: T("Quel instrument ne fait pas partie d'un quatuor à cordes habituel ?"), bonne: QUATUOR[3], leurres: QUATUOR });
  const [nom, n] = tirer(h, [[T("Violon"), 2], [T("Alto"), 1], [T("Violoncelle"), 1]]);
  return qcm(h, { consigne: T("Dans un quatuor à cordes habituel, combien y a-t-il d'instruments de cette sorte : {nom} ?", { nom }), bonne: n, leurres: [1, 2, 3, 4], ordre: true });
}

export const SECTIONS_ENCORE = [
  ["De quinte en quinte", [
    ["sixtes", "Les sixtes", "Une sixte majeure compte 9 demi-tons, comme de do à la. Une sixte mineure en compte 8, comme de mi à do.", sixtes],
    ["retourner", "Retourner un intervalle", "Monte la note du bas d'une octave : la tierce do–mi devient la sixte mi–do. Les deux nombres font toujours 9 : 3 et 6, 4 et 5, 2 et 7.", retourner],
    ["cercle-quintes", "Le cercle des quintes", "Avance toujours de sept demi-tons : fa, do, sol, ré, la, mi, si. Au bout de douze quintes, tu retrouves la note de départ.", quintes],
  ]],
  ["D'autres couleurs", [
    ["mineure-melodique", "La gamme mineure mélodique", "En montant, la sixième et la septième note sont un demi-ton plus haut que dans la gamme mineure naturelle. En descendant, on joue souvent la gamme naturelle.", melodique],
    ["phrygien-lydien", "Les modes phrygien et lydien", "Joue les touches blanches de mi à mi : c'est le mode phrygien. De fa à fa, c'est le mode lydien.", modes],
    ["accords-suspendus", "Les accords suspendus", "On remplace la note du milieu par une voisine : 2 demi-tons au-dessus de la base pour sus2, 5 pour sus4. L'accord n'est alors ni majeur ni mineur.", suspendus],
    ["sortes-septiemes", "Trois accords de septième", "Prends un accord majeur ou mineur et ajoute une quatrième note, 10 ou 11 demi-tons au-dessus de la base : elle change toute la couleur.", sortes],
  ]],
  ["Compter et jouer à plusieurs", [
    ["triolets", "Les triolets", "Un triolet de croches met trois notes égales dans un temps, au lieu de deux.", triolets],
    ["ensembles", "Du duo à l'octuor", "Le nom d'un petit groupe dit combien de personnes jouent. Un quatuor à cordes réunit deux violons, un alto et un violoncelle.", ensembles],
  ]],
];
