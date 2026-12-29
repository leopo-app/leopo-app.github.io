// Septièmes, triton, notes à deux noms, gamme mineure de cinq notes, accords rares, fréquences, instruments qui transposent, formes et durée d'un morceau : la suite du cours de musique. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { note, clavier, jouer, manque, laquelle, sortes } from "./musique-encore.js";

const OUI_NON = [T("Oui"), T("Non")], nombre = (consigne, r) => ({ genre: "nombre", consigne, question: null, reponse: r, attendu: r });

/* ---------- D'autres intervalles ---------- */

const MODE = [T("Majeure"), T("Mineure")];
function septiemes(h, niveau, i) {
  const a = tirer(h, [60, 62, 64, 65]), mineure = h() < 0.5, deux = [a, a + (mineure ? 10 : 11)], choix = { bonne: MODE[Number(mineure)], leurres: MODE, ordre: true };
  if (i % 3 === 0) return qcm(h, { consigne: T("Cette septième est-elle majeure ou mineure ?"), visuel: { type: "clavier", marques: deux }, ...choix });
  if (i % 3 === 1) return qcm(h, { consigne: T("Écoute cette septième. Est-elle majeure ou mineure ?"), ecoute: niveau > 2 ? [deux] : [...deux, deux], ...choix });
  return { ...clavier(2, T(mineure ? "Joue la note une septième mineure au-dessus de {note}" : "Joue la note une septième majeure au-dessus de {note}", { note: note(a) }), [deux[1]], mineure), reperes: niveau < 3 };
}
/** Trois intervalles voisins, avec leur nombre de demi-tons. */
export const VOISINS = [[T("Quarte"), 5], [T("Triton"), 6], [T("Quinte"), 7]];
function triton(h, niveau, i) {
  if (i % 3 === 2) { const a = tirer(h, [60, 62, 64, 65, 67, 69]); return { ...clavier(2, T("Joue la note un triton au-dessus de {note}", { note: note(a) }), [a + 6]), reperes: niveau < 3 }; }
  const [nom, d] = tirer(h, VOISINS), a = entre(h, 60, 67), deux = [a, a + d], choix = { bonne: nom, leurres: VOISINS.map((x) => x[0]), ordre: true };
  if (i % 3 === 0) return qcm(h, { consigne: T("Quarte, triton ou quinte ? Compte les demi-tons entre ces deux touches"), visuel: { type: "clavier", marques: deux }, ...choix });
  return qcm(h, { consigne: T("Écoute ces deux notes. Est-ce une quarte, un triton ou une quinte ?"), ecoute: niveau > 2 ? [deux] : [...deux, deux], ...choix });
}
const NOIRES = [61, 63, 66, 68, 70];
function deuxNoms(h, niveau, i) {
  const n = tirer(h, NOIRES), b = h() < 0.5;
  if (i % 3 === 0) return qcm(h, { consigne: T("Quelle note se joue sur la même touche que {note} ?", { note: note(n, b) }), bonne: note(n, !b), leurres: melanger(h, NOIRES.filter((x) => x !== n)).map((x) => note(x, !b)) });
  if (i % 3 === 1) { const oui = h() < 0.5, autre = oui ? n : tirer(h, NOIRES.filter((x) => x !== n && Math.abs(x - n) < 4)); return qcm(h, { consigne: T("{a} et {b} se jouent-ils sur la même touche ?", { a: note(n), b: note(autre, true) }), bonne: OUI_NON[Number(!oui)], leurres: OUI_NON, ordre: true }); }
  return clavier(Math.max(niveau, 1), T("Joue cette touche noire : {note}", { note: note(n, b) }), [n], b);
}

/* ---------- Couleurs plus rares ---------- */

const PAS_CINQ = { mineure: [0, 3, 5, 7, 10, 12], majeure: [0, 2, 4, 7, 9, 12] };
function cinqMineure(h, niveau, i) {
  const [n, bemols] = tirer(h, [[57], [64], [62], [60, true]].slice(0, 2 + Math.min(2, niveau))), gamme = T("{note} mineur pentatonique", { note: note(n, bemols) }), l = PAS_CINQ.mineure.map((x) => n + x);
  if (i % 4 === 0) return jouer(niveau, gamme, l, bemols);
  if (i % 4 === 1) return laquelle(h, T("Écoute cette gamme de cinq notes. Est-elle majeure ou mineure ?"), [PAS_CINQ.majeure, T("Majeure")], [PAS_CINQ.mineure, T("Mineure")]);
  if (i % 4 === 2) return manque(h, gamme, l, bemols);
  const dehors = [1, 2, 4, 6, 8, 9, 11].map((x) => n + x);
  return qcm(h, { consigne: T("Quelle note ne fait pas partie de la gamme de {gamme} ?", { gamme }), bonne: note(tirer(h, dehors), bemols), leurres: melanger(h, l.slice(0, 5)).map((x) => note(x, bemols)) });
}
const RARES = [[T("Demi-diminué"), [0, 3, 6, 10], "{note} demi-diminué", [[62, true], [64, true], [57, true]]], [T("Septième diminuée"), [0, 3, 6, 9], "{note} septième diminuée", [[64, true], [59, true], [57, true]]], [T("Mineur septième majeure"), [0, 3, 7, 11], "{note} mineur septième majeure", [[57], [62], [64], [60, true]]]];

/* ---------- Le son, les instruments et les formes ---------- */

function frequences(h, niveau, i) {
  const n = tirer(h, niveau ? [110, 220, 440, 330, 260, 196, 294] : [110, 220, 440, 100, 200]);
  if (i % 4 === 0) return nombre(T("Une note vibre {n} fois par seconde. Combien de fois vibre la note une octave plus haut ?", { n }), n * 2);
  if (i % 4 === 1) return nombre(T("Une note vibre {n} fois par seconde. Combien de fois vibre la note une octave plus bas ?", { n: n * 2 }), n);
  if (i % 4 === 2) { const k = entre(h, 2, 2 + Math.min(1, niveau)); return nombre(T("Une note vibre {n} fois par seconde. Combien de fois vibre la note {k} octaves plus haut ?", { n, k }), n * 2 ** k); }
  const c = entre(h, 15, 30 + niveau * 10);
  return nombre(T("Une corde mesure {n} cm. Avec la même corde, aussi tendue, quelle longueur donne la note une octave plus haut, en cm ?", { n: c * 2 }), c);
}
/** Des instruments qui transposent : [nom, demi-tons entre la note lue et la note entendue]. */
export const TRANSPOSITEURS = [[T("Clarinette en si♭"), 2], [T("Trompette en si♭"), 2], [T("Saxophone alto en mi♭"), 9], [T("Cor en fa"), 7]];
const LUES = [60, 62, 64, 65, 67, 69, 71];
/** La note entendue, écrite entre do et si. */
export const entendue = (lue, k) => { const n = 60 + ((lue - TRANSPOSITEURS[k][1]) % 12); return note(n, NOIRES.includes(n)); };
function transpositeurs(h, niveau, i) {
  const k = tirer(h, niveau ? [0, 1, 2, 3] : [0, 1, 3]), nom = TRANSPOSITEURS[k][0], lue = tirer(h, LUES.slice(1)), sons = LUES.map((n) => entendue(n, k));
  if (i % 3 === 0) return qcm(h, { consigne: T("{nom} : cet instrument joue un do écrit. Quelle note entend-on ?", { nom }), bonne: entendue(60, k), leurres: [note(70, true), note(63, true), note(65), note(60)] });
  if (i % 3 === 1) return qcm(h, { consigne: T("{nom} : cet instrument joue un {note} écrit. Quelle note entend-on ?", { note: note(lue), nom }), bonne: entendue(lue, k), leurres: [note(lue), ...melanger(h, sons)] });
  return qcm(h, { consigne: T("{nom} : on veut entendre {note}. Quelle note faut-il écrire ?", { note: entendue(lue, k), nom }), bonne: note(lue), leurres: melanger(h, LUES).map((n) => note(n)) });
}
/** Les plans d'un morceau : une lettre par partie, une apostrophe pour une partie variée. */
export const FORMES = [["A – B", T("Deux parties, la première ne revient pas")], ["A – B – A", T("Le début revient une seule fois")], ["A – B – A – C – A", T("Rondo")], ["A – A′ – A″ – A‴", T("Thème et variations")]];
const MOTIFS = [[0, 4, 7], [7, 4, 0], [0, 2, 4], [7, 9, 7], [4, 2, 0], [12, 7, 12], [0, 0, 7]], SUITES = ["A – B – A", "A – A – B", "A – B – B", "A – B – C"];
function formes(h, niveau, i) {
  const [plan, nom] = tirer(h, FORMES);
  if (i % 4 === 0) return qcm(h, { consigne: T("Que décrit ce plan : {plan} ?", { plan }), bonne: nom, leurres: FORMES.map((x) => x[1]), ordre: true });
  if (i % 4 === 1) return qcm(h, { consigne: T("Quel plan correspond à cette description : {nom} ?", { nom }), bonne: plan, leurres: FORMES.map((x) => x[0]) });
  if (i % 4 === 2) { const l = ["A"]; for (let k = entre(h, 1, 2 + niveau); k > 0; k--) l.push("BCD"[entre(h, 0, Math.min(2, niveau + 1))], "A"); if (h() < 0.4) l.push("B"); return nombre(T("Combien de fois entends-tu la partie A dans ce plan : {plan} ?", { plan: l.join(" – ") }), l.filter((x) => x === "A").length); }
  const suite = tirer(h, SUITES), trois = melanger(h, MOTIFS).slice(0, 3), n = entre(h, 60, 63), motifs = suite.split(" – ").map((x) => trois["ABC".indexOf(x)].map((p) => n + p));
  return qcm(h, { consigne: T("Écoute trois petites phrases de trois notes. Quel est leur plan ?"), ecoute: motifs.flat(), temps: motifs.flatMap(() => [1, 1, 2]), motifs, bemols: n % 2 === 1, bonne: suite, leurres: SUITES, ordre: true });
}
function duree(h, niveau, i) {
  const k = tirer(h, niveau ? [2, 3, 4, 6] : [3, 4]), b = tirer(h, niveau ? [60, 80, 90, 100, 120] : [60, 120]), m = entre(h, 4, 8 + niveau * 3) * 4;
  if (i % 4 === 0) return nombre(T("Un morceau a {m} mesures de {k} temps. Quel est le nombre total de temps ?", { m, k }), m * k);
  if (i % 4 === 1) return Number.isInteger((120 * k) / b) ? nombre(T("Le métronome bat {b} fois par minute, une fois par temps. Combien de secondes dure une mesure de {k} temps ?", { b, k }), (60 * k) / b) : null;
  const t = entre(h, 2, 4 + niveau);
  if (i % 4 === 2) return Number.isInteger((b * t) / k) ? nombre(T("Un morceau a {m} mesures de {k} temps. Le métronome bat {b} fois par minute, une fois par temps. Combien de minutes dure le morceau ?", { m: (b * t) / k, k, b }), t) : null;
  return nombre(T("Un morceau dure {t} minutes. Le métronome bat {b} fois par minute. Combien de battements y a-t-il en tout ?", { t, b }), t * b);
}

export const SECTIONS_EXTRA = [
  ["D'autres intervalles", [
    ["septiemes-intervalles", "Les septièmes", "Une septième majeure compte 11 demi-tons, un de moins que l'octave. Une septième mineure en compte 10.", septiemes],
    ["triton", "Le triton", "Le triton compte 6 demi-tons, la moitié d'une octave. Il se glisse entre la quarte et la quinte, et il sonne tendu.", triton],
    ["deux-noms", "Une touche, deux noms", "La touche noire entre do et ré s'appelle do♯ ou ré♭. Le nom dépend de la gamme où l'on se trouve.", deuxNoms],
  ]],
  ["Couleurs plus rares", [
    ["cinq-mineure", "La gamme mineure de cinq notes", "La, do, ré, mi, sol : cinq notes suffisent. On l'entend beaucoup dans le blues et le rock.", cinqMineure],
    ["septiemes-rares", "Trois accords plus tendus", "Pars d'un accord diminué ou mineur, puis ajoute une quatrième note. Le résultat semble attendre la suite.", (h, niveau, i) => sortes(h, niveau, i, RARES)],
  ]],
  ["Le son et les instruments", [
    ["frequences", "Les vibrations", "Une note est une vibration. Quand elle vibre deux fois plus vite, on l'entend une octave plus haut.", frequences],
    ["transpositeurs", "Les instruments qui transposent", "Quand une clarinette en si♭ joue un do écrit, on entend un si♭. Le nom de l'instrument donne la note qu'on entend.", transpositeurs],
  ]],
  ["Le plan d'un morceau", [
    ["formes", "Reconnaître le plan", "On donne une lettre à chaque partie. Quand la même musique revient, on reprend la même lettre.", formes],
    ["duree-morceau", "Combien de temps dure un morceau ?", "Compte tous les temps du morceau, puis divise par le nombre de battements par minute.", duree],
  ]],
];
