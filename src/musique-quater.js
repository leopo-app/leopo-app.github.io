// Swing, rythmes croisés, canons, intervalles plus grands que l'octave, notes communes, dominantes, clé d'ut, trompette et trombone : la suite du cours de musique. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { note, clavier, INTERVALLES } from "./musique-encore.js";
import { nommee, accord } from "./musique-ter.js";

const nombre = (consigne, r, plus = {}) => ({ genre: "nombre", consigne, question: null, reponse: r, attendu: r, ...plus });
const BLANCHES = [0, 2, 4, 5, 7, 9, 11], blanche = (k) => 60 + 12 * Math.floor(k / 7) + BLANCHES[((k % 7) + 7) % 7];

/* ---------- Des rythmes qui se croisent ---------- */

const SWING = [T("Égales"), T("Swinguées")], LONGUE = [T("La première"), T("La seconde"), T("Aucune : elles sont égales")];
function swing(h, niveau, i) {
  const n0 = tirer(h, [60, 62, 64, 65, 67]), air = Array.from({ length: 8 }, () => n0 + tirer(h, [0, 2, 4, 7]));
  if (i % 4 === 0) { const s = h() < 0.5; return qcm(h, { consigne: T("Écoute ces croches. Sont-elles égales ou swinguées ?"), ecoute: air, temps: air.map((_, k) => (s ? (k % 2 ? 0.7 : 1.4) : 1.05)), bonne: SWING[Number(s)], leurres: SWING, ordre: true }); }
  if (i % 4 === 1) { const s = entre(h, 0, 2); return qcm(h, { consigne: T("Écoute ces croches deux par deux. Laquelle est la plus longue ?"), ecoute: air, temps: air.map((_, k) => [k % 2 ? 0.7 : 1.4, k % 2 ? 1.4 : 0.7, 1.05][s]), bonne: LONGUE[s], leurres: LONGUE, ordre: true }); }
  const b = entre(h, 3, 4), n = entre(h, 2, 5 + niveau * 3);
  if (i % 4 === 2) return nombre(T("Tu joues {n} mesures à {m}, tout en croches swinguées. Combien de croches joues-tu ?", { n, m: `${b}/4` }), 2 * b * n);
  return nombre(T("En swing, on partage chaque temps en trois parts : deux pour la première croche, une pour la seconde. Combien de parts durent {n} premières croches ensemble ?", { n }), 2 * n);
}
const pgcd = (a, b) => (b ? pgcd(b, a % b) : a), ppcm = (a, b) => (a * b) / pgcd(a, b);
const CROISES = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [4, 6], [5, 6]];
/** Les moments où l'on entend quelque chose : ce qu'on joue, et combien de temps cela dure avant le suivant. */
export function croiser(a, b, haut, bas) {
  const n = ppcm(a, b), l = Array.from({ length: n }, (_, k) => [...(k % (n / a) ? [] : [haut]), ...(k % (n / b) ? [] : [bas])]), quand = l.flatMap((x, k) => (x.length ? [k] : []));
  return { ecoute: quand.map((k) => (l[k].length > 1 ? l[k] : l[k][0])), temps: quand.map((k, j) => (((quand[j + 1] ?? n) - k) * 6) / n) };
}
const contre = ([a, b]) => T("{a} contre {b}", { a, b }), ENTENDUS = [[2, 3], [3, 4], [2, 4]];
function croises(h, niveau, i) {
  const [a, b] = melanger(h, tirer(h, CROISES.slice(0, 4 + niveau)));
  if (i % 4 === 0) return nombre(T("Une main joue {a} notes égales pendant que l'autre en joue {b}. Pour placer toutes les notes, en combien de parts égales faut-il couper cette durée, au minimum ?", { a, b }), ppcm(a, b));
  if (i % 4 === 1) return nombre(T("Une main joue {a} notes égales pendant que l'autre en joue {b}. Si deux notes tombent ensemble, tu entends un seul coup. Combien de coups entends-tu ?", { a, b }), a + b - pgcd(a, b));
  if (i % 4 === 2) { const x = tirer(h, ENTENDUS), s = croiser(x[1], x[0], 76, 55); return qcm(h, { consigne: T("Écoute les notes graves contre les notes aiguës. Quel rythme entends-tu ?"), ecoute: [...s.ecoute, ...s.ecoute], temps: [...s.temps, ...s.temps], bonne: contre(x), leurres: ENTENDUS.map(contre), ordre: true }); }
  const [c, d] = melanger(h, tirer(h, [[2, 3], [3, 4], [3, 5], [4, 6], [4, 5], [6, 8], [5, 7]].slice(0, 4 + niveau)));
  return nombre(T("Un musicien répète un motif de {a} temps, un autre un motif de {b} temps. Ils commencent ensemble. Au bout de combien de temps recommencent-ils ensemble ?", { a: c, b: d }), ppcm(c, d));
}
const ENSEMBLE = [T("Elles chantent en même temps"), T("Elles chantent en canon")];
function canons(h, niveau, i) {
  const n = entre(h, 6, 10 + niveau * 4), d = entre(h, 2, 4), k = entre(h, 3, 3 + Math.min(2, niveau));
  if (i % 4 === 0) return nombre(T("Une mélodie de {n} mesures est chantée en canon. La deuxième voix commence {d} mesures après la première. Combien de mesures dure le tout ?", { n, d }), n + d);
  if (i % 4 === 1) return nombre(T("Une mélodie de {n} mesures est chantée en canon à {k} voix. Chaque voix commence {d} mesures après la précédente. Combien de mesures dure le tout ?", { n, k, d }), n + (k - 1) * d);
  if (i % 4 === 2) return nombre(T("Dans un canon, chaque voix commence {d} mesures après la précédente. La première commence à la mesure 1. À quelle mesure commence la voix numéro {k} ?", { d, k }), 1 + (k - 1) * d);
  const s = h() < 0.5, g = tirer(h, [60, 62, 64, 65]), air = tirer(h, [[0, 2, 4, 5, 7, 7], [0, 4, 7, 4, 2, 0], [7, 5, 4, 2, 0, 0], [0, 2, 4, 0, 4, 7]]).map((x) => g + x);
  return qcm(h, { consigne: T("Écoute ces deux voix. Que font-elles ?"), ecoute: s ? [...air.slice(0, 2), ...air.slice(2).map((x, j) => [x, air[j] - 12]), air[4] - 12, air[5] - 12] : air.map((x) => [x, x - 12]), bonne: ENSEMBLE[Number(s)], leurres: ENSEMBLE, ordre: true });
}

/* ---------- Plus loin dans l'harmonie ---------- */

/** De neuf à treize notes : chacun est un intervalle simple plus une octave. */
export const COMPOSES = [T("Neuvième"), T("Dixième"), T("Onzième"), T("Douzième"), T("Treizième")];
function composes(h, niveau, i) {
  const k = entre(h, 0, 4);
  if (i % 4 === 0) return qcm(h, { consigne: T("Enlève une octave à cet intervalle : {nom}. Que reste-t-il ?", { nom: COMPOSES[k] }), bonne: INTERVALLES[k], leurres: melanger(h, INTERVALLES) });
  if (i % 4 === 1) return qcm(h, { consigne: T("Ajoute une octave à cet intervalle : {nom}. Qu'obtiens-tu ?", { nom: INTERVALLES[k] }), bonne: COMPOSES[k], leurres: melanger(h, COMPOSES) });
  if (i % 4 === 2) { const a = entre(h, 0, 6), bon = note(60 + BLANCHES[(a + k + 1) % 7]); return qcm(h, { consigne: T("Pars de {note} et compte seulement les touches blanches. Sur quelle note arrives-tu en montant de cet intervalle : {nom} ?", { note: note(60 + BLANCHES[a]), nom: COMPOSES[k] }), bonne: bon, leurres: melanger(h, BLANCHES.map((x) => note(60 + x))) }); }
  const n = entre(h, 14, 21); return nombre(T("Un grand intervalle compte {n} demi-tons. Combien en reste-t-il sans l'octave ?", { n }), n - 12);
}
/** Les accords faits de touches blanches, de do à la : [base, mineur ?]. */
export const SIMPLES = [[60, false], [62, true], [64, true], [65, false], [67, false], [69, true]];
export const notesDe = ([n, mineur]) => [n, n + (mineur ? 3 : 4), n + 7], nomSimple = ([n, mineur]) => (mineur ? T("{note} mineur", { note: note(n) }) : T("{note} majeur", { note: note(n) }));
export const communes = (a, b) => { const l = notesDe(a).map((n) => n % 12); return notesDe(b).map((n) => 60 + (n % 12)).filter((n) => l.includes(n % 12)); };
function notesCommunes(h, niveau, i) {
  const [a, b] = melanger(h, SIMPLES), l = communes(a, b), v = { a: nomSimple(a), b: nomSimple(b) };
  if (i % 3 === 0) return qcm(h, { consigne: T("Combien de notes ces deux accords ont-ils en commun : {a} et {b} ?", v), bonne: l.length, leurres: [0, 1, 2, 3], ordre: true });
  if (i % 3 === 1) return l.length !== 1 ? null : qcm(h, { consigne: T("Quelle note ces deux accords ont-ils en commun : {a} et {b} ?", v), bonne: note(l[0]), leurres: melanger(h, [...new Set([...notesDe(a), ...notesDe(b)].map((n) => 60 + (n % 12)))]).map((n) => note(n)) });
  return l.length !== 2 ? null : { ...clavier(niveau, T("Joue les deux notes que ces accords ont en commun : {a} et {b}", v), l.sort((x, y) => x - y)), ensemble: 2 };
}
/** Tonalité, puis degrés dont l'accord peut recevoir sa propre dominante. */
const TONALITES = [[60, [2, 4, 5, 7, 9]], [67, [2, 4, 5, 7, 9]], [65, [2, 4, 5, 7, 9]], [62, [2, 5, 7, 9]]];
export const ECARTS = { II: 2, III: 4, IV: 5, V: 7, VI: 9 };
function dominantes(h, niveau, i) {
  const n = tirer(h, [60, 62, 64, 65, 67, 69, 70]), autour = (x) => melanger(h, [x + 5, x + 2, x - 2, x + 1, x + 4].map(accord));
  if (i % 3 === 0) return qcm(h, { consigne: T("Quel accord est la dominante de {a} ?", { a: accord(n) }), bonne: accord(n + 7), leurres: autour(n + 7) });
  if (i % 3 === 1) return qcm(h, { consigne: T("De quel accord majeur {b} est-il la dominante ?", { b: accord(n + 7) }), bonne: accord(n), leurres: autour(n) });
  const [t, l] = tirer(h, TONALITES.slice(0, 2 + Math.min(2, niveau))), x = tirer(h, l), d = Object.keys(ECARTS).find((k) => ECARTS[k] === x);
  return qcm(h, { consigne: T("Dans la gamme de {gamme}, quel accord est la dominante de l'accord du degré {d} ?", { gamme: accord(t), d }), bonne: accord(t + x + 7), leurres: autour(t + x + 7) });
}

/* ---------- Dans l'orchestre ---------- */

/** La note de la ligne n, comptée à partir du bas, quand le do du milieu est sur la ligne k. Un demi compte un espace. */
export const enUt = (k, n) => blanche(Math.round((n - k) * 2));
function cleUt(h, niveau, i) {
  const k = niveau && h() < 0.5 ? 4 : 3, notes = (x) => melanger(h, BLANCHES.map((y) => note(60 + y)).filter((y) => y.note % 12 !== x % 12)), seule = (x) => note(60 + (x % 12));
  if (i % 3 === 0) { const n = tirer(h, [1, 2, 3, 4, 5].filter((x) => x !== k)), x = enUt(k, n); return qcm(h, { consigne: T("En clé d'ut {k}, le do du milieu est sur la ligne {k}, en comptant à partir du bas. Quelle note est sur la ligne {n} ?", { k, n }), bonne: seule(x), leurres: notes(x) }); }
  if (i % 3 === 1) { const n = entre(h, 1, 4), x = enUt(k, n + 0.5); return qcm(h, { consigne: T("En clé d'ut {k}, le do du milieu est sur la ligne {k}, en comptant à partir du bas. Quelle note est entre les lignes {a} et {b} ?", { k, a: n, b: n + 1 }), bonne: seule(x), leurres: notes(x) }); }
  const n = tirer(h, [1, 2, 3, 4, 5].filter((x) => x !== k)); return nombre(T("En clé d'ut {k}, le do du milieu est sur la ligne {k}, en comptant à partir du bas. Quel est le numéro de la ligne de {note} ?", { k, note: seule(enUt(k, n)) }), n);
}
/** Les pistons de la trompette et de combien de demi-tons ils baissent la note ensemble. */
export const PISTONS = { "2": 1, "1": 2, "3": 3, "1 + 2": 3, "2 + 3": 4, "1 + 3": 5, "1 + 2 + 3": 6 };
function cuivres(h, niveau, i) {
  const p = tirer(h, ["1 + 2", "2 + 3", "1 + 3", "1 + 2 + 3"]), q = tirer(h, Object.keys(PISTONS)), n = tirer(h, [60, 67, 72, 76, 64]);
  if (i % 4 === 0) return nombre(T("Trompette : tu appuies sur ces pistons en même temps : {p}. De combien de demi-tons la note baisse-t-elle ?", { p }), PISTONS[p]);
  if (i % 4 === 1) { const r = n - PISTONS[q]; return qcm(h, { consigne: T("Trompette : sans piston, tu joues {a}. Quelle note entends-tu en appuyant sur {p} ?", { a: note(n), p: q }), bonne: nommee(r), leurres: melanger(h, [r + 1, r - 1, r + 2, r - 2]).map(nommee) }); }
  if (i % 4 === 2) return qcm(h, { consigne: T("Trompette : quels pistons baissent la note de {n} demi-tons ?", { n: PISTONS[p] }), bonne: p, leurres: ["1 + 2", "2 + 3", "1 + 3", "1 + 2 + 3"], ordre: true });
  const a = entre(h, 1, 4), b = entre(h, a + 2, 7); return nombre(T("Trombone : tu passes de la position {a} à la position {b}. De combien de demi-tons la note baisse-t-elle ?", { a, b }), b - a);
}

export const SECTIONS_QUATER = [
  ["Des rythmes qui se croisent", [
    ["swing", "Les croches swinguées", "En jazz, on allonge souvent la première croche de chaque temps et on raccourcit la seconde : long, court, long, court.", swing],
    ["croises", "Deux contre trois", "Une main joue deux notes pendant que l'autre en joue trois. Coupe la durée en six parts : les unes tombent toutes les trois parts, les autres toutes les deux.", croises],
    ["canons", "Le canon", "Dans un canon, chaque voix chante la même mélodie, mais commence un peu après la précédente. Elle finit donc aussi plus tard.", canons],
  ]],
  ["Plus loin dans l'harmonie", [
    ["composes", "Plus grand qu'une octave", "Une neuvième est une seconde plus une octave, une dixième est une tierce plus une octave. Enlève 7 au numéro pour retrouver l'intervalle simple.", composes],
    ["communes", "Les notes communes", "Deux accords qui partagent des notes s'enchaînent en douceur : tes doigts restent sur les notes communes.", notesCommunes],
    ["dominantes", "La dominante d'un accord", "L'accord majeur placé sept demi-tons plus haut attire vers l'accord de départ. On l'appelle sa dominante : sol majeur mène à do majeur.", dominantes],
  ]],
  ["Dans l'orchestre", [
    ["cle-ut", "La clé d'ut", "« Ut » est l'ancien nom de do. Le centre de cette clé montre la ligne du do du milieu : la ligne 3 pour l'alto, la ligne 4 pour le violoncelle dans l'aigu.", cleUt],
    ["cuivres", "Trompette et trombone", "Le piston 1 baisse la note de 2 demi-tons, le 2 d'un demi-ton et le 3 de 3 demi-tons. Au trombone, chaque position baisse la note d'un demi-ton.", cuivres],
  ]],
];
