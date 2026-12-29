// La fin du cours de musique : rythme, clé de fa, armures, intervalles et accords plus riches. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";

const note = (n, bemols) => (bemols ? { note: n, bemols: true } : { note: n });
/** Des notes séparées par des virgules. */
const suite = (l, bemols) => l.flatMap((n, i) => (i ? [",", note(n, bemols)] : [note(n, bemols)]));
const OUI_NON = [T("Oui"), T("Non")];

/* ---------- Le rythme ---------- */

/** Le nom et la durée, en temps, de chaque figure. */
export const TEMPS = {
  ronde: [T("Ronde"), 4], blanche: [T("Blanche"), 2], noire: [T("Noire"), 1], croche: [T("Croche"), 0.5], "double-croche": [T("Double croche"), 0.25],
  pause: [T("Pause"), 4], "demi-pause": [T("Demi-pause"), 2], soupir: [T("Soupir"), 1], "demi-soupir": [T("Demi-soupir"), 0.5],
  "blanche-pointee": [T("Blanche pointée"), 3], "noire-pointee": [T("Noire pointée"), 1.5],
};
const NOTES = ["ronde", "blanche", "noire", "croche"], SILENCES = ["pause", "demi-pause", "soupir", "demi-soupir"], POINTEES = ["blanche-pointee", "noire-pointee"];
const duree = (l) => l.reduce((s, x) => s + TEMPS[x][1], 0);
export const rythme = (figures) => ({ type: "rythme", figures });
export const plusieurs = (h, n, choix) => Array.from({ length: n }, () => tirer(h, choix));
export function total(h, l) {
  const n = duree(l);
  return qcm(h, { consigne: T("Combien de temps y a-t-il en tout ?"), visuel: rythme(l), bonne: n, leurres: melanger(h, [n + 1, n - 1, n + 2, n + 0.5, n - 0.5].filter((x) => x > 0)) });
}
function silences(h, niveau, i) {
  const x = tirer(h, SILENCES.slice(0, niveau ? 4 : 3));
  if (i % 3 === 0) return qcm(h, { consigne: T("Comment s'appelle ce silence ?"), visuel: rythme([x]), bonne: TEMPS[x][0], leurres: SILENCES.map((s) => TEMPS[s][0]), ordre: true });
  if (i % 3 === 1) return qcm(h, { consigne: T("Combien de temps dure ce silence ?"), visuel: rythme([x]), bonne: TEMPS[x][1], leurres: [4, 2, 1, 0.5], ordre: true });
  return total(h, melanger(h, [tirer(h, SILENCES.slice(1, niveau ? 4 : 3)), ...plusieurs(h, 1 + Math.min(2, niveau), NOTES.slice(1, niveau ? 4 : 3))]));
}
function pointees(h, niveau, i) {
  const x = tirer(h, i % 2 ? POINTEES : [...POINTEES, "blanche", "noire"]), tous = ["blanche-pointee", "blanche", "noire-pointee", "noire"];
  if (i % 3 === 0) return qcm(h, { consigne: T("Comment s'appelle cette figure ?"), visuel: rythme([x]), bonne: TEMPS[x][0], leurres: tous.map((k) => TEMPS[k][0]), ordre: true });
  if (i % 3 === 1) return qcm(h, { consigne: T("Combien de temps dure cette figure ?"), visuel: rythme([x]), bonne: TEMPS[x][1], leurres: [3, 2, 1.5, 1], ordre: true });
  return total(h, melanger(h, [tirer(h, POINTEES), ...plusieurs(h, 1 + Math.min(2, niveau), niveau ? [...NOTES.slice(1), "noire-pointee"] : ["blanche", "noire"])]));
}
/** Des figures qui font exactement n temps. */
export function remplir(h, n, choix) {
  const l = [];
  while (duree(l) < n) { const x = choix.filter((k) => TEMPS[k][1] <= n - duree(l)); if (!x.length) return null; l.push(tirer(h, x)); }
  return l;
}
function mesures(h, niveau, i) {
  const n = tirer(h, niveau ? [2, 3, 4] : [3, 4]), choix = ["blanche", "noire", ...(niveau ? ["croche", "soupir"] : []), ...(niveau > 1 ? ["noire-pointee", "demi-soupir"] : [])];
  if (i % 3 === 2) {
    const k = entre(h, 1, niveau ? 3 : 2), l = Array.from({ length: k }, () => remplir(h, n, choix)).flat();
    return l.includes(null) || l.length > 9 ? null : qcm(h, { consigne: T("Combien de mesures de {n} temps remplit ce rythme ?", { n }), visuel: rythme(l), bonne: k, leurres: [1, 2, 3, 4], ordre: true });
  }
  const l = remplir(h, n, choix);
  if (!l || l.length < 2 || l.length > 7) return null;
  const x = l.at(-1), debut = rythme(l.slice(0, -1));
  if (i % 3 === 0) return qcm(h, { consigne: T("Combien de temps manque-t-il pour remplir une mesure de {n} temps ?", { n }), visuel: debut, bonne: TEMPS[x][1], leurres: melanger(h, [0.5, 1, 1.5, 2, 3]) });
  return qcm(h, { consigne: T("Quelle note complète cette mesure de {n} temps ?", { n }), visuel: debut, bonne: TEMPS[{ soupir: "noire", "demi-soupir": "croche" }[x] ?? x][0], leurres: ["blanche-pointee", "blanche", "noire-pointee", "noire", "croche"].map((k) => TEMPS[k][0]), ordre: true });
}
/** Ce que l'oreille entend : les écarts entre les débuts des notes. La durée de la dernière ne s'entend pas. */
const ecarts = (l) => l.slice(0, -1).map((x) => TEMPS[x][1] / TEMPS[l[0]][1]).join();
const MINUSCULES = { blanche: T("blanche"), noire: T("noire"), croche: T("croche") };
/** « blanche, noire, croche » : les noms au milieu d'une phrase. */
export const nomsRythme = (l) => l.flatMap((x, i) => (i ? [",", MINUSCULES[x]] : [MINUSCULES[x]]));
function rythmesOreille(h, niveau, i) {
  const choix = niveau ? ["blanche", "noire", "croche"] : ["blanche", "noire"], n = niveau > 1 ? 5 : 4, a = plusieurs(h, n, choix), ecoute = (l) => ({ ecoute: l.map(() => 67), temps: l.map((x) => TEMPS[x][1]) });
  if (i % 3 === 2) { const l = plusieurs(h, entre(h, 3, 5 + niveau), choix); return qcm(h, { consigne: T("Écoute. Combien de notes entends-tu ?"), ...ecoute(l), bonne: l.length, leurres: [l.length - 1, l.length + 1, l.length + 2, l.length - 2] }); }
  const autres = [];
  for (let k = 0; k < 40 && autres.length < 2; k++) { const l = plusieurs(h, n, choix); if (![a, ...autres].some((x) => ecarts(x) === ecarts(l))) autres.push(l); }
  if (autres.length < 2) return null;
  if (i % 3) return qcm(h, { consigne: T("Écoute. Quel rythme entends-tu ?"), ...ecoute(a), bonne: nomsRythme(a), leurres: autres.map(nomsRythme) });
  const pareil = h() < 0.5;
  return qcm(h, { consigne: T("Écoute. Est-ce le rythme écrit ?"), visuel: rythme(a), ...ecoute(pareil ? a : autres[0]), bonne: OUI_NON[Number(!pareil)], leurres: OUI_NON, ordre: true });
}

/* ---------- Lire plus loin ---------- */

const GRAVES = [48, 50, 52, 53, 55], OCTAVE_GRAVE = [...GRAVES, 57, 59, 60];
function promener(h, notes, n) {
  const l = [entre(h, 0, notes.length - 1)];
  while (l.length < n) { const j = l.at(-1) + entre(h, -2, 2); if (j >= 0 && j < notes.length && j !== l.at(-1)) l.push(j); }
  return l.map((k) => notes[k]);
}
const cleDeFa = (notes) => (h, niveau, i) => {
  if (i % 2) { const l = promener(h, notes, 1 + niveau + (i > 4 ? 1 : 0)); return { genre: "clavier", consigne: T("Joue ce qui est écrit"), notes: l, afficher: "portee", cle: "fa", reperes: niveau < 2 }; }
  const n = tirer(h, notes);
  return qcm(h, { consigne: T("Quelle est cette note ?"), visuel: { type: "portee", notes: [n], cle: "fa" }, bonne: note(n), leurres: melanger(h, notes.filter((x) => x % 12 !== n % 12)).map((x) => note(x)) });
};

const majeure = (n, bemols) => T("{note} majeur", { note: note(n, bemols) }), mineure = (n, bemols) => T("{note} mineur", { note: note(n, bemols) });
/** Les dièses et les bémols, dans l'ordre où ils s'ajoutent : fa♯ do♯ sol♯ ré♯ et si♭ mi♭ la♭ ré♭. */
const DIESES = [66, 61, 68, 63], BEMOLS = [70, 63, 68, 61];
/** [première note, nombre de dièses ou de bémols] */
const EN_DIESES = [[67, 1], [62, 2], [69, 3], [64, 4]], EN_BEMOLS = [[65, 1], [70, 2], [63, 3], [68, 4]];
function armures(h, niveau, i) {
  const diese = h() < 0.5, liste = (diese ? EN_DIESES : EN_BEMOLS).slice(0, niveau ? 4 : 3), [n, k] = tirer(h, liste), gamme = majeure(n, !diese), signes = diese ? DIESES : BEMOLS;
  if (i % 3 === 0) return qcm(h, { consigne: diese ? T("Combien de dièses a la gamme de {gamme} ?", { gamme }) : T("Combien de bémols a la gamme de {gamme} ?", { gamme }), bonne: k, leurres: [1, 2, 3, 4], ordre: true });
  if (i % 3 === 1) return qcm(h, { consigne: diese ? T("Quelle gamme majeure a ce nombre de dièses : {n} ?", { n: k }) : T("Quelle gamme majeure a ce nombre de bémols : {n} ?", { n: k }), bonne: gamme, leurres: melanger(h, [...EN_DIESES.map(([x]) => majeure(x)), ...EN_BEMOLS.map(([x]) => majeure(x, true))]) });
  const bonnes = signes.slice(0, k), faux = [signes.slice(0, (k % 4) + 1), signes.slice(1, k + 1), signes.slice(0, k === 1 ? 3 : k - 1), [signes[3], ...signes.slice(0, k - 1)]];
  return qcm(h, { consigne: T("Quelles touches noires joue-t-on dans la gamme de {gamme} ?", { gamme }), bonne: suite(bonnes, !diese), leurres: melanger(h, faux.filter((l) => l.length !== k || !l.every((x) => bonnes.includes(x))).map((l) => suite(l, !diese))) });
}
/** [gamme majeure, gamme mineure aux mêmes notes, bémols] */
const RELATIVES = [[60, 57], [67, 64], [65, 62, true], [62, 59], [70, 55, true], [63, 60, true], [69, 66]];
function relatives(h, niveau, i) {
  const [M, mi, bemols] = tirer(h, RELATIVES.slice(0, 4 + niveau)), autres = RELATIVES.filter((x) => x[0] !== M);
  if (i % 3 === 0) return qcm(h, { consigne: T("Quelle gamme mineure a les mêmes notes que {gamme} ?", { gamme: majeure(M, bemols) }), bonne: mineure(mi, bemols), leurres: melanger(h, autres.map((x) => mineure(x[1], x[2]))) });
  if (i % 3 === 1) return qcm(h, { consigne: T("Quelle gamme majeure a les mêmes notes que {gamme} ?", { gamme: mineure(mi, bemols) }), bonne: majeure(M, bemols), leurres: melanger(h, autres.map((x) => majeure(x[0], x[2]))) });
  const [, base, b] = tirer(h, RELATIVES.filter((x) => x[1] !== 59 && x[1] !== 66).slice(0, 2 + niveau));
  return { genre: "clavier", consigne: T("Joue la gamme de {gamme} en montant", { gamme: mineure(base, b) }), notes: [0, 2, 3, 5, 7, 8, 10, 12].map((x) => base + x), afficher: niveau > 2 ? "cache" : "noms", reperes: niveau < 3, ...(b ? { bemols: true } : {}) };
}

/* ---------- Aller plus loin ---------- */

const BLANCHES = [60, 62, 64, 65, 67, 69, 71], MODE = [T("Majeure"), T("Mineure")];
function tierces(h, niveau, i) {
  const a = tirer(h, niveau ? BLANCHES : BLANCHES.slice(0, 5)), mineur = h() < 0.5, deux = [a, a + (mineur ? 3 : 4)];
  if (i % 3 === 2) return { genre: "clavier", consigne: mineur ? T("Joue la note une tierce mineure au-dessus de {note}", { note: note(a) }) : T("Joue la note une tierce majeure au-dessus de {note}", { note: note(a) }), notes: [deux[1]], afficher: "cache", reperes: niveau < 3, ...(mineur ? { bemols: true } : {}) };
  if (i % 3 === 0) return qcm(h, { consigne: T("Cette tierce est-elle majeure ou mineure ?"), visuel: { type: "clavier", marques: deux }, bonne: MODE[Number(mineur)], leurres: MODE, ordre: true });
  return qcm(h, { consigne: T("Écoute cette tierce. Est-elle majeure ou mineure ?"), ecoute: niveau > 2 ? [deux] : [...deux, deux], bonne: MODE[Number(mineur)], leurres: MODE, ordre: true });
}
/** Faut-il écrire ces deux notes avec des bémols ? Une tierce saute une lettre : ré♭–fa, et non do♯–fa. */
const LETTRES = [[0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6], [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6]], PAS = { 2: 1, 4: 2, 5: 3, 7: 4, 12: 7 };
export const enBemols = (a, b) => LETTRES.findIndex((l) => l[b % 12] - l[a % 12] + 7 * (Math.floor(b / 12) - Math.floor(a / 12)) === PAS[b - a]) === 1;
/** Les intervalles à reconnaître à l'oreille, avec leurs demi-tons, du plus facile au plus fin. */
const A_ENTENDRE = [[4, T("Tierce")], [12, T("Octave")], [7, T("Quinte")], [2, T("Seconde")], [5, T("Quarte")]];
function intervallesOreille(h, niveau, i) {
  const l = A_ENTENDRE.slice(0, 2 + niveau), [ecart, nom] = tirer(h, l), a = entre(h, 60, 76 - ecart), deux = [a, a + ecart];
  if (i % 3 === 2) return { genre: "clavier", consigne: T("Écoute, puis rejoue la même chose"), notes: deux, afficher: "son", reperes: true, ...(enBemols(...deux) ? { bemols: true } : {}) };
  return qcm(h, { consigne: T("Écoute ces deux notes. Quel intervalle forment-elles ?"), ecoute: niveau > 1 && h() < 0.5 ? [...deux, deux] : deux, bonne: nom, leurres: [...l].sort((x, y) => x[0] - y[0]).map((x) => x[1]), ordre: true, nombre: 5 });
}
/** Les quatre accords de trois notes : [nom, demi-tons, nom avec la note de base]. */
const QUATRE = [[T("Majeur"), [0, 4, 7], T("{note} majeur")], [T("Mineur"), [0, 3, 7], T("{note} mineur")], [T("Diminué"), [0, 3, 6], T("{note} diminué")], [T("Augmenté"), [0, 4, 8], T("{note} augmenté")]];
function accordsTendus(h, niveau, i) {
  const k = entre(h, 0, 3), [nom, pas] = QUATRE[k], base = tirer(h, k === 3 ? [60, 65, 67] : BLANCHES.slice(0, 5)), l = pas.map((x) => base + x), leurres = QUATRE.map((x) => x[0]);
  if (i % 3 === 0) return qcm(h, { consigne: T("Quel genre d'accord est-ce ?"), visuel: { type: "clavier", marques: l }, bonne: nom, leurres, ordre: true });
  if (i % 3 === 1) return qcm(h, { consigne: T("Écoute cet accord. De quel genre est-il ?"), ecoute: niveau < 2 ? [...l, l] : [l], bonne: nom, leurres, ordre: true });
  const g = tirer(h, [2, 3]), de = tirer(h, g === 3 ? [60, 65, 67] : [60, 62, 64, 67, 69]); // fa diminué demanderait un do♭
  return { genre: "clavier", consigne: T("Joue cet accord : {accord}", { accord: T(QUATRE[g][2].cle, { note: note(de) }) }), notes: QUATRE[g][1].map((x) => de + x), afficher: niveau > 1 ? "cache" : "noms", reperes: niveau < 3, ensemble: 3, ...(g === 2 ? { bemols: true } : {}) };
}
const DE_COMBIEN = [[1, T("Un demi-ton")], [2, T("Un ton")], [4, T("Deux tons")], [12, T("Une octave")]];
const VERS = { 1: T("Joue ces notes un demi-ton plus haut"), 2: T("Joue ces notes un ton plus haut"), "-2": T("Joue ces notes un ton plus bas"), 12: T("Joue ces notes une octave plus haut") };
function transposer(h, niveau, i) {
  const BASE = [60, 62, 64, 65, 67], l = promener(h, BASE, 2 + Math.min(2, niveau));
  if (i % 2) { const [n, nom] = tirer(h, DE_COMBIEN); return qcm(h, { consigne: T("De combien a-t-on monté ces notes ?"), question: [suite(l), "→", suite(l.map((x) => x + n))], bonne: nom, leurres: DE_COMBIEN.map((x) => x[1]), ordre: true, ...(n === 12 ? { ecoute: [...l, ...l.map((x) => x + 12)] } : {}) }); }
  const n = tirer(h, niveau ? [2, 1, -2, 12] : [2, 12]), arrivee = l.map((x) => x + n);
  if (Math.max(...arrivee) > 76 || (n < 0 && Math.max(...arrivee) > 69)) return null;
  return { genre: "clavier", consigne: VERS[n], titre: suite(l), notes: arrivee, afficher: "cache", reperes: niveau < 3, ...(n < 0 ? { bemols: true } : {}) }; // un ton sous fa : mi♭
}

export const SECTIONS_PLUS = [
  ["Le rythme", [
    ["silences", "Les silences", "Un silence dure autant que la note correspondante : la pause 4 temps, la demi-pause 2, le soupir 1 et le demi-soupir un demi-temps.", silences],
    ["notes-pointees", "Les notes pointées", "Un point après une note ajoute la moitié de sa durée : une blanche pointée dure 2 + 1 = 3 temps.", pointees],
    ["mesures", "Remplir une mesure", "La musique est découpée en mesures de même durée. Additionne les temps, silences compris, pour savoir si la mesure est pleine.", mesures],
    ["rythmes-oreille", "Le rythme à l'oreille", "Tape du pied régulièrement pendant l'écoute. Repère les notes qui tombent entre deux coups de pied.", rythmesOreille],
  ]],
  ["Lire plus loin", [
    ["cle-fa", "La clé de fa", "La clé de fa sert aux notes graves, souvent jouées par la main gauche. Ses deux points entourent la ligne du fa.", cleDeFa(GRAVES)],
    ["cle-fa-octave", "Toute l'octave en clé de fa", "Le do du milieu s'écrit ici sur une petite ligne, juste au-dessus de la portée.", cleDeFa(OCTAVE_GRAVE)],
    ["armures", "Dièses et bémols des gammes", "Les dièses s'ajoutent toujours dans le même ordre : fa, do, sol, ré. Les bémols aussi : si, mi, la, ré.", armures],
    ["gammes-relatives", "Deux gammes, mêmes notes", "Chaque gamme majeure a une gamme mineure qui utilise les mêmes notes. Elle part trois demi-tons plus bas.", relatives],
  ]],
  ["Aller plus loin", [
    ["tierces", "Tierces majeures et mineures", "Une tierce majeure compte 4 demi-tons, une tierce mineure en compte 3.", tierces],
    ["intervalles-oreille", "Les intervalles à l'oreille", "Associe chaque intervalle au début d'une chanson que tu connais : il devient facile à reconnaître.", intervallesOreille],
    ["accords-tendus", "Diminué et augmenté", "L'accord diminué monte de 3 et 3 demi-tons, l'augmenté de 4 et 4. Les deux semblent attendre une suite.", accordsTendus],
    ["transposer", "Changer de hauteur", "Transposer, c'est déplacer toutes les notes de la même distance. La mélodie reste reconnaissable.", transposer],
  ]],
];
