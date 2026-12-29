// Le cours de musique : clavier, portée, rythme et oreille. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm, differents } from "./outils.js";
import { MELODIES } from "./melodies.js";
import { SECTIONS_AVANCEES } from "./musique-avancee.js";
import { SECTIONS_PLUS } from "./musique-plus.js";
import { SECTIONS_SUITE } from "./musique-suite.js";
import { SECTIONS_AUTRES } from "./musique-autres.js";
import { SECTIONS_ENCORE } from "./musique-encore.js";
import { SECTIONS_EXTRA } from "./musique-extra.js";
import { SECTIONS_BIS } from "./musique-bis.js";
import { SECTIONS_TER } from "./musique-ter.js";
import { SECTIONS_QUATER } from "./musique-quater.js";
import { SECTIONS_QUINQUIES } from "./musique-quinquies.js";
import { SECTIONS_SEXIES } from "./musique-sexies.js";

/** Noms des douze notes. En français, en espagnol, en italien et en portugais on dit do ré mi ; ailleurs, C D E. */
const NOMS = {
  fr: ["do", "do♯", "ré", "ré♯", "mi", "fa", "fa♯", "sol", "sol♯", "la", "la♯", "si"],
  es: ["do", "do♯", "re", "re♯", "mi", "fa", "fa♯", "sol", "sol♯", "la", "la♯", "si"],
  pt: ["dó", "dó♯", "ré", "ré♯", "mi", "fá", "fá♯", "sol", "sol♯", "lá", "lá♯", "si"],
  en: ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"],
  de: ["C", "Cis", "D", "Dis", "E", "F", "Fis", "G", "Gis", "A", "Ais", "H"],
};
NOMS.it = NOMS.es;
/** Les mêmes touches noires, nommées d'après la note juste à droite. */
const BEMOLS = Object.fromEntries(Object.entries(NOMS).map(([langue, l]) => [langue, l.map((x, n) => ([1, 3, 6, 8, 10].includes(n) ? `${l[n + 1]}♭` : x))]));
Object.assign(BEMOLS.de, { 1: "Des", 3: "Es", 6: "Ges", 8: "As", 10: "B" });
export const nomNote = (n, langue, bemols = false) => ((bemols ? BEMOLS : NOMS)[langue] ?? (bemols ? BEMOLS : NOMS).fr)[n % 12];
export const frequence = (n) => 440 * 2 ** ((n - 69) / 12);
export const noire = (n) => [1, 3, 6, 8, 10].includes(n % 12);

const CINQ = [60, 62, 64, 65, 67], OCTAVE = [...CINQ, 69, 71, 72], TOUTES = Array.from({ length: 13 }, (_, i) => 60 + i);
const note = (n) => ({ note: n });
const suite = (h, notes, n) => { const l = [tirer(h, notes)]; while (l.length < n) { const i = notes.indexOf(l.at(-1)), j = i + entre(h, -2, 2); if (j >= 0 && j < notes.length && j !== i) l.push(notes[j]); } return l; };
const parmi = (h, notes, bonne, reste) => qcm(h, { bonne: note(bonne), leurres: melanger(h, notes.filter((n) => n !== bonne && n % 12 !== bonne % 12)).map(note), ...reste });

/** Trouver une note au clavier, la nommer, puis jouer de petites suites. */
const clavier = (notes) => (h, niveau, i) => {
  const n = tirer(h, notes);
  if (i % 3 === 0) return parmi(h, notes, n, { consigne: T("Quelle est cette touche ?"), visuel: { type: "clavier", marques: [n] } });
  const suivre = i % 3 === 1 ? [n] : suite(h, notes, 2 + niveau);
  return { genre: "clavier", consigne: suivre.length > 1 ? T("Joue ces notes dans l'ordre") : T("Joue cette note"), notes: suivre, afficher: "noms", reperes: niveau === 0 };
};
const portee = (notes) => (h, niveau, i) => {
  const n = tirer(h, notes);
  if (i % 2 === 0) return parmi(h, notes, n, { consigne: T("Quelle est cette note ?"), visuel: { type: "portee", notes: [n] } });
  return { genre: "clavier", consigne: T("Joue ce qui est écrit"), notes: suite(h, notes, 1 + niveau + (i > 4 ? 1 : 0)), afficher: "portee", reperes: niveau < 2 };
};

const DUREES = [["ronde", T("Ronde"), 4], ["blanche", T("Blanche"), 2], ["noire", T("Noire"), 1], ["croche", T("Croche"), 0.5]];
function durees(h, niveau, i) {
  const l = DUREES.slice(0, niveau ? 4 : 3), [type, nom, temps] = tirer(h, l);
  if (i % 3 === 0) return qcm(h, { consigne: T("Comment s'appelle cette figure ?"), visuel: { type: "rythme", figures: [type] }, bonne: nom, leurres: DUREES.map((x) => x[1]), ordre: true });
  if (i % 3 === 1) return qcm(h, { consigne: T("Combien de temps dure cette figure ?"), visuel: { type: "rythme", figures: [type] }, bonne: temps, leurres: [4, 2, 1, 0.5], ordre: true });
  return rythmes(h, Math.max(0, niveau - 1), 0);
}
function rythmes(h, niveau, i) {
  const l = Array.from({ length: 2 + entre(h, 0, 1 + niveau) }, () => tirer(h, DUREES.slice(i % 2 ? 1 : 0, niveau ? 4 : 3)));
  const total = l.reduce((s, x) => s + x[2], 0);
  return qcm(h, { consigne: T("Combien de temps y a-t-il en tout ?"), visuel: { type: "rythme", figures: l.map((x) => x[0]) }, bonne: total, leurres: melanger(h, [total + 1, total - 1, total + 2, total + 0.5, total - 0.5].filter((x) => x > 0)) });
}
const HAUTEUR = [T("Elle monte"), T("Elle descend"), T("Elle reste pareille")];
function oreille(h, niveau, i) {
  const a = entre(h, 60, 72), sens = entre(h, 0, 2), ecart = entre(h, [7, 4, 2, 1][niveau], 12 - niveau * 2);
  if (i % 3 === 2) return { genre: "clavier", consigne: T("Écoute, puis rejoue la même chose"), notes: suite(h, CINQ, 2 + (niveau > 1)), afficher: "son", reperes: true };
  const b = a + [ecart, -ecart, 0][sens];
  return qcm(h, { consigne: T("Écoute les deux notes. Que fait la deuxième ?"), ecoute: [a, b], bonne: HAUTEUR[sens], leurres: HAUTEUR, ordre: true });
}

const melodie = (choix) => (h, niveau, i) => {
  const [titre, notes, temps] = MELODIES[choix[i % choix.length]], n = Math.min(notes.length, 5 + niveau * 3);
  return { genre: "clavier", consigne: T("Joue la mélodie"), titre: T(titre), notes: notes.slice(0, n), temps: temps.slice(0, n), afficher: niveau > 1 ? "portee" : "noms", reperes: niveau < 3 };
};
function accords(h, niveau, i) {
  const mineur = h() < 0.5, base = tirer(h, [60, 62, 64, 65, 67]), l = [base, base + (mineur ? 3 : 4), base + 7];
  if (i % 2 === 0) return qcm(h, { consigne: T("Cet accord est-il majeur ou mineur ?"), ecoute: [l], visuel: niveau < 2 ? { type: "clavier", marques: l } : undefined, bonne: T(mineur ? "Mineur" : "Majeur"), leurres: [T("Majeur"), T("Mineur")], ordre: true });
  const [un, deux, trois] = tirer(h, [[60, 64, 67], [65, 69, 72], [67, 71, 74], [69, 72, 76]].slice(0, 2 + niveau));
  return { genre: "clavier", consigne: T("Joue les trois notes de cet accord"), notes: [un, deux, trois], afficher: "noms", reperes: niveau < 2 };
}

const SECTIONS = [
  ["Le clavier", [
    ["do-re-mi", "Trois premières notes", "Cherche le groupe de deux touches noires : la touche blanche juste à gauche est toujours la même note.", clavier([60, 62, 64])],
    ["cinq-notes", "Cinq notes", "Pose un doigt sur chaque touche blanche, du pouce au petit doigt : tu as cinq notes sous la main.", clavier(CINQ)],
    ["octave", "L'octave", "Après sept notes, on retrouve la première, plus aiguë. Cette distance s'appelle une octave.", clavier(OCTAVE)],
    ["dieses", "Les touches noires", "Le dièse (♯) monte une note jusqu'à la touche juste à droite, souvent une noire.", clavier(TOUTES)],
  ]],
  ["Lire la musique", [
    ["portee", "La portée", "La musique s'écrit sur cinq lignes. Plus une note est haute sur la portée, plus elle est aiguë.", portee(CINQ)],
    ["portee-octave", "Toute l'octave", "Les notes vont une fois sur une ligne, une fois entre deux lignes.", portee(OCTAVE)],
    ["durees", "La durée des notes", "La ronde dure 4 temps, la blanche 2, la noire 1 et la croche un demi.", durees],
    ["rythmes", "Compter les temps", "Additionne la durée de chaque figure pour connaître la longueur du rythme.", rythmes],
  ]],
  ["Écouter et jouer", [
    ["oreille", "Aigu ou grave", "Une note aiguë est haute, comme un sifflet. Une note grave est basse, comme un tambour.", oreille],
    ["melodies-1", "Premières mélodies", "Joue lentement et régulièrement. La vitesse viendra après.", melodie([0, 1, 4])],
    ["melodies-2", "Grandes mélodies", "Apprends la mélodie par petits morceaux, puis réunis-les.", melodie([2, 3, 1])],
    ["accords", "Les accords", "Un accord, c'est plusieurs notes jouées ensemble. L'accord majeur sonne joyeux, le mineur plus triste.", accords],
  ]],
];

/** Une mélodie revient moins souvent : les leçons de mélodies sont plus courtes. */
const longueur = (id) => (id.startsWith("melodies") ? 3 : id.startsWith("anciennes") ? 6 : 8);
export const UNITES = [...SECTIONS, ...SECTIONS_AVANCEES, ...SECTIONS_PLUS, ...SECTIONS_SUITE, ...SECTIONS_AUTRES, ...SECTIONS_ENCORE, ...SECTIONS_EXTRA, ...SECTIONS_BIS, ...SECTIONS_TER, ...SECTIONS_QUATER, ...SECTIONS_QUINQUIES, ...SECTIONS_SEXIES].flatMap(([section, unites]) => unites.map(([id, titre, explication, faire]) => ({
  id, titre, section, explication, exercices: (niveau, h) => differents(longueur(id), (i) => faire(h, niveau, i)),
})));
export const eclair = (h) => tirer(h, [portee(OCTAVE), clavier(OCTAVE)])(h, 1, 0);
