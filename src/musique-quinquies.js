// Moitiés de gamme, gamme diminuée, fausses notes, doubles altérations, accords de quinte, suite deux-cinq-un, tierce picarde, notes de passage et broderies : la suite du cours de musique. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { note, clavier } from "./musique-encore.js";
import { nommee, accord } from "./musique-ter.js";
import { SIMPLES, notesDe, nomSimple } from "./musique-quater.js";

const OUI_NON = [T("Oui"), T("Non")], MAJEURE = [0, 2, 4, 5, 7, 9, 11, 12], pc = (n) => 60 + (n % 12);
export const enPhrase = (l) => l.flatMap((n, k) => [n, ...(k < l.length - 1 ? [","] : [])]);

/* ---------- Des gammes en morceaux ---------- */

function moities(h, niveau, i) {
  const n = tirer(h, [60, 65, 67, 62].slice(0, 2 + Math.min(2, niveau))), haut = h() < 0.5, l = MAJEURE.slice(haut ? 4 : 0, haut ? 8 : 4).map((p) => n + p - (haut && n > 64 ? 12 : 0)), autres = (x) => melanger(h, [x + 2, x - 2, x + 5, x - 1, x + 7].map(accord));
  if (i % 4 === 0 || i % 4 === 2) return clavier(niveau, haut ? T("Joue la seconde moitié de la gamme de {gamme}, en montant", { gamme: accord(n) }) : T("Joue la première moitié de la gamme de {gamme}, en montant", { gamme: accord(n) }), l, n === 65);
  const g = tirer(h, [60, 62, 64, 65, 67, 69, 70]);
  if (i % 4 === 1) return qcm(h, { consigne: T("Par quelle note commence la seconde moitié de la gamme de {gamme} ?", { gamme: accord(g) }), bonne: nommee(g + 7), leurres: melanger(h, [g + 5, g + 4, g + 9, g + 2].map(nommee)) });
  return qcm(h, { consigne: T("La première moitié de la gamme de {gamme} est aussi la seconde moitié d'une autre gamme majeure. Laquelle ?", { gamme: accord(g) }), bonne: accord(g + 5), leurres: autres(g + 5) });
}
export const DIMINUEE = [0, 2, 3, 5, 6, 8, 9, 11, 12];
const GENRE = [T("Majeure"), T("Diminuée")];
function diminuee(h, niveau, i) {
  const n = tirer(h, [60, 62, 64, 65, 67, 69]);
  if (i % 4 === 0) return clavier(niveau, T("Joue les {k} premières notes de la gamme diminuée de {note}, en montant", { k: 4 + Math.min(niveau, 2) * 2, note: note(60) }), DIMINUEE.slice(0, 4 + Math.min(niveau, 2) * 2).map((p) => 60 + p), true);
  if (i % 4 === 1) { const d = h() < 0.5, l = d ? DIMINUEE : MAJEURE; return qcm(h, { consigne: T("Écoute cette gamme. Est-elle majeure ou diminuée ?"), ecoute: l.map((p) => n + p), bonne: GENRE[Number(d)], leurres: GENRE, ordre: true }); }
  if (i % 4 === 2) { const k = entre(h, 1, 6), l = [k - 1, k, k + 1].map((j) => n + DIMINUEE[j]); return qcm(h, { consigne: T("Dans une gamme diminuée, tu montes de {a} à {b}. Quelle note vient ensuite ?", { a: nommee(l[0]), b: nommee(l[1]) }), bonne: nommee(l[2]), leurres: melanger(h, [l[2] + (l[2] - l[1] > 1 ? -1 : 1), l[2] + 2, l[2] + 3, l[2] + 4].map(nommee)) }); }
  const s = tirer(h, [3, 6, 9]); return qcm(h, { consigne: T("Quelle gamme diminuée a exactement les mêmes notes que celle de {note} ?", { note: nommee(n) }), bonne: T("{note} diminuée", { note: nommee(n + s) }), leurres: melanger(h, [1, 2, 4, 5, 7, 8, 10, 11]).map((d) => T("{note} diminuée", { note: nommee(n + d) })) });
}
/** Une gamme majeure dont une note est déplacée d'un demi-ton, sans tomber sur sa voisine. */
export function faussee(n, k, d) { const l = MAJEURE.map((p) => n + p); l[k] += d; return l; }
function fausseNote(h, niveau, i) {
  const n = tirer(h, [60, 62, 65, 67]), bemols = n === 65;
  if (i % 3 === 0) {
    const k = entre(h, 1, 6), d = tirer(h, [-1, 1]), l = faussee(n, k, d); if (new Set(l).size < 8) return null;
    const nom = (j) => note(pc(n + MAJEURE[j]), bemols); return qcm(h, { consigne: T("Écoute cette gamme de {gamme}. Une seule note est fausse. Laquelle ?", { gamme: accord(n) }), ecoute: l, bonne: nom(k), leurres: melanger(h, [1, 2, 3, 4, 5, 6].filter((j) => j !== k)).map(nom), entendue: pc(l[k]) });
  }
  const air = Array.from({ length: 4 + (niveau > 1) }, () => n + tirer(h, MAJEURE.slice(0, 6))); if (air.some((x, k) => x === air[k + 1]) || new Set(air).size < 3) return null;
  const k = entre(h, 1, air.length - 1), change = i % 3 === 1 || h() < 0.5, autre = tirer(h, MAJEURE.slice(0, 6).map((p) => n + p).filter((x) => ![air[k], air[k - 1], air[k + 1]].includes(x) && Math.abs(x - air[k]) > (niveau > 1 ? 0 : 2)));
  if (autre === undefined) return null;
  const bis = air.map((x, j) => (j === k && change ? autre : x)), son = { ecoute: [...air, ...bis], temps: [...air, ...bis].map((_, j) => (j === air.length - 1 ? 3 : 1)), ...(bemols ? { bemols: true } : {}) };
  if (i % 3 === 1) return qcm(h, { consigne: T("Écoute cette mélodie de {n} notes, jouée deux fois. La seconde fois, une note change. Quel est son numéro ?", { n: air.length }), ...son, bonne: k + 1, leurres: air.map((_, j) => j + 1), ordre: true });
  return qcm(h, { consigne: T("Écoute deux mélodies de {n} notes. Sont-elles pareilles ?", { n: air.length }), ...son, bonne: OUI_NON[Number(change)], leurres: OUI_NON, ordre: true });
}

/* ---------- Écrire avec précision ---------- */

/** Un double dièse monte de deux demi-tons, un double bémol descend d'autant : [nom de départ, sens]. */
export const DOUBLES = [[65, 2], [60, 2], [67, 2], [62, 2], [71, -2], [64, -2], [69, -2], [62, -2]];
export const nomDouble = ([n, d]) => (d > 0 ? T("{note} double dièse", { note: note(n) }) : T("{note} double bémol", { note: note(n) }));
function doublesAlterations(h, niveau, i) {
  const x = tirer(h, DOUBLES.slice(0, niveau ? 8 : 6)), [n, d] = x, r = pc(n + d), blanches = [60, 62, 64, 65, 67, 69, 71];
  if (i % 4 === 0) return qcm(h, { consigne: T("Quelle touche joues-tu pour cette note : {x} ?", { x: nomDouble(x) }), bonne: note(r), leurres: melanger(h, blanches.filter((y) => y !== r)).map((y) => note(y)) });
  if (i % 4 === 1) return clavier(niveau, T("Joue cette note : {x}", { x: nomDouble(x) }), [n + d]);
  if (i % 4 === 2) return qcm(h, { consigne: T("Quel autre nom peut-on donner à {note} ?", { note: note(r) }), bonne: nomDouble(x), leurres: melanger(h, DOUBLES.filter(([a, b]) => pc(a + b) !== r)).map(nomDouble) });
  const demi = note(pc(n + d / 2), d < 0);
  return qcm(h, { consigne: d > 0 ? T("{note} monte d'un demi-ton, sans changer de nom de base. Comment l'écris-tu ?", { note: demi }) : T("{note} descend d'un demi-ton, sans changer de nom de base. Comment l'écris-tu ?", { note: demi }), bonne: nomDouble(x), leurres: melanger(h, [note(n), ...(d > 0 ? [nomDouble([n, -2])] : [nomDouble([n, 2])]), note(r)]) });
}

/* ---------- Des accords et leur rôle ---------- */

const TROIS = [T("Accord de quinte"), T("Accord majeur"), T("Accord mineur")];
function quintes(h, niveau, i) {
  const n = tirer(h, niveau ? [60, 62, 64, 65, 67, 69] : [60, 62, 65, 67]), s = tirer(h, SIMPLES);
  if (i % 4 === 0) return clavier(niveau, T("Joue l'accord de quinte de {note}, de bas en haut", { note: note(n) }), [n, n + 7]);
  if (i % 4 === 1) { const k = entre(h, 0, 2); return qcm(h, { consigne: T("Écoute cet accord. Est-ce un accord de quinte, majeur ou mineur ?"), ecoute: [[n - 5, ...(k ? [n - (k === 1 ? 1 : 2)] : []), n + 2]], bonne: TROIS[k], leurres: TROIS, ordre: true }); }
  if (i % 4 === 2) return qcm(h, { consigne: T("Quelle note ajoutes-tu à {note} pour jouer son accord de quinte ?", { note: note(n) }), bonne: nommee(n + 7), leurres: melanger(h, [n + 4, n + 5, n + 9, n + 2].map(nommee)) });
  return qcm(h, { consigne: T("Quelle note enlèves-tu à l'accord de {accord} pour garder seulement un accord de quinte ?", { accord: nomSimple(s) }), bonne: note(pc(notesDe(s)[1])), leurres: notesDe(s).map((x) => note(pc(x))), ordre: true });
}
export const mineur = (n) => T("{note} mineur", { note: nommee(n) });
const TROIS_ACCORDS = [[2, 5, 9], [-1, 2, 7], [0, 4, 7]];
function deuxCinqUn(h, niveau, i) {
  const n = tirer(h, [60, 67, 65, 62, 70].slice(0, 3 + Math.min(2, niveau))), v = { gamme: accord(n) };
  if (i % 5 === 0) return qcm(h, { consigne: T("Dans la suite deux, cinq, un en {gamme}, quel accord vient en premier ?", v), bonne: mineur(n + 2), leurres: melanger(h, [accord(n + 2), mineur(n + 9), mineur(n + 4), accord(n + 5), mineur(n)]) });
  if (i % 5 === 1) return qcm(h, { consigne: T("Dans la suite deux, cinq, un en {gamme}, quel accord vient juste avant la fin ?", v), bonne: accord(n + 7), leurres: melanger(h, [mineur(n + 7), accord(n + 5), mineur(n + 9), accord(n + 2)]) });
  if (i % 5 === 2) return qcm(h, { consigne: T("Un morceau enchaîne {a}, puis {b}. C'est le début d'une suite deux, cinq, un. Quel accord vient ensuite ?", { a: mineur(n + 2), b: accord(n + 7) }), bonne: accord(n), leurres: melanger(h, [n + 5, n + 2, n + 9, n + 7].map(accord)) });
  if (i % 5 === 3) return clavier(niveau, T("Suite deux, cinq, un en {gamme} : joue la note qui donne son nom à chaque accord", v), [n + 2, n + 7, n].map((x) => (n === 70 ? x - 12 : x)), n === 65 || n === 70);
  const bon = h() < 0.5, t = tirer(h, [60, 62, 65, 67]), l = bon ? TROIS_ACCORDS : tirer(h, [[2, 1, 0], [2, 0, 1]]).map((k) => TROIS_ACCORDS[k]);
  return qcm(h, { consigne: T("Écoute ces trois accords. Reviennent-ils au repos, comme une suite deux, cinq, un ?"), ecoute: l.map((x) => x.map((p) => t + p)), temps: [2, 2, 4], bonne: OUI_NON[Number(!bon)], leurres: OUI_NON, ordre: true });
}
/** Des gammes mineures, et celles dont la tierce s'écrit avec un bémol. */
const FINS = [69, 62, 64, 67, 60, 65], tierceMineure = (n) => note(pc(n + 3), [60, 65, 67].includes(n)), FIN = [T("Majeur"), T("Mineur")];
function picarde(h, niveau, i) {
  const n = tirer(h, FINS.slice(0, 4 + Math.min(2, niveau))), gamme = mineur(n), bas = n > 65 ? n - 12 : n;
  if (i % 4 === 0) return qcm(h, { consigne: T("Un morceau en {gamme} finit par une tierce picarde. Quel est son dernier accord ?", { gamme }), bonne: accord(n), leurres: melanger(h, [gamme, accord(n + 3), accord(n + 7), mineur(n + 7)]) });
  if (i % 4 === 1) return qcm(h, { consigne: T("Un morceau en {gamme} finit par une tierce picarde. Dans le dernier accord, quelle note remplace {note} ?", { gamme, note: tierceMineure(n) }), bonne: note(pc(n + 4)), leurres: melanger(h, [note(pc(n + 2)), note(pc(n + 5)), nommee(n), nommee(n + 7)]) });
  if (i % 4 === 2) return clavier(niveau, T("Un morceau en {gamme} finit par une tierce picarde. Joue son dernier accord, de bas en haut", { gamme }), [n, n + 4, n + 7]);
  const p = h() < 0.5; return qcm(h, { consigne: T("Écoute la fin de ce morceau en mineur. Le dernier accord est-il majeur ou mineur ?"), ecoute: [[bas, bas + 3, bas + 7], [bas, bas + 5, bas + 8], [bas - 1, bas + 2, bas + 7], [bas, bas + (p ? 4 : 3), bas + 7]], temps: [2, 2, 2, 4], bonne: FIN[Number(!p)], leurres: FIN, ordre: true });
}

/* ---------- Entre les notes de l'accord ---------- */

const BLANCHES = [55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79], SORTE = [T("Une note de passage"), T("Une broderie")];
/** Trois notes sur un accord : celle du milieu n'en fait pas partie. Elle continue son chemin (passage) ou revient (broderie). */
export function decor(h, passage) {
  const x = tirer(h, SIMPLES), [a, b, c] = notesDe(x);
  if (passage) { const l = tirer(h, [[a, b], [b, c]]), k = BLANCHES.indexOf(l[0]), t = [l[0], BLANCHES[k + 1], l[1]]; return [x, h() < 0.5 ? t : t.reverse()]; }
  const n = tirer(h, [a, b, c]); return [x, [n, BLANCHES[BLANCHES.indexOf(n) + tirer(h, [-1, 1])], n]];
}
const dites = (l) => enPhrase(l.map((n) => note(pc(n))));
function passages(h, niveau, i) {
  const passage = h() < 0.5, [x, l] = decor(h, passage), v = { accord: nomSimple(x), l: dites(l) };
  if (i % 4 === 0) return qcm(h, { consigne: T("Pendant un accord de {accord}, tu joues {l}. Quelle note n'est pas dans l'accord ?", v), bonne: note(pc(l[1])), leurres: melanger(h, notesDe(x)).map((n) => note(pc(n))) });
  if (i % 4 === 1) return qcm(h, { consigne: T("Pendant un accord de {accord}, tu joues {l}. Comment s'appelle la note du milieu ?", v), bonne: SORTE[Number(!passage)], leurres: SORTE, ordre: true });
  if (i % 4 === 2) return qcm(h, { consigne: T("Écoute ces trois notes. Celle du milieu est-elle une note de passage ou une broderie ?"), ecoute: l, temps: [2, 1, 3], bonne: SORTE[Number(!passage)], leurres: SORTE, ordre: true });
  const [, t] = decor(h, true); return clavier(niveau, T("Va de {a} à {b} en ajoutant une note de passage sur une touche blanche. Joue les trois notes", { a: note(pc(t[0])), b: note(pc(t[2])) }), t);
}

export const SECTIONS_QUINQUIES = [
  ["Des gammes en morceaux", [
    ["moities", "Les deux moitiés d'une gamme", "Une gamme majeure se coupe en deux groupes de quatre notes. Chacun fait : ton, ton, demi-ton. Un ton les sépare.", moities],
    ["diminuee", "La gamme diminuée", "Cette gamme alterne : un ton, un demi-ton, un ton, un demi-ton. Elle a huit notes différentes et un son mystérieux.", diminuee],
    ["fausse-note", "Trouver la fausse note", "Écoute note par note et garde le début en tête. Une fausse note surprend : elle semble trop haute ou trop basse.", fausseNote],
  ]],
  ["Écrire avec précision", [
    ["doubles-alterations", "Double dièse et double bémol", "Un double dièse monte la note de deux demi-tons, un double bémol la descend de deux demi-tons. Ainsi, une même touche a plusieurs noms.", doublesAlterations],
  ]],
  ["Des accords et leur rôle", [
    ["accords-quinte", "L'accord de quinte", "Il a seulement deux notes différentes, séparées de sept demi-tons. Sans tierce, il n'est ni majeur ni mineur. On l'entend beaucoup dans le rock.", quintes],
    ["deux-cinq-un", "Deux, cinq, un", "C'est la suite préférée du jazz : un accord mineur sur le degré II, un accord majeur sur le degré V, puis le repos sur le degré I.", deuxCinqUn],
    ["picarde", "La tierce picarde", "Un morceau en mineur peut finir par un accord majeur. On monte d'un demi-ton la note du milieu du dernier accord : c'est la tierce picarde.", picarde],
  ]],
  ["Entre les notes de l'accord", [
    ["passages", "Notes de passage et broderies", "Une note de passage relie deux notes différentes de l'accord. Une broderie s'écarte d'une note, puis y revient.", passages],
  ]],
];
