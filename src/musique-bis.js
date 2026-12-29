// Altérations, reprises, mesures irrégulières, danses, accords avec sixte, gammes rares, cordes, harmoniques et blues : la suite du cours de musique. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { note, jouer, manque, laquelle, sortes } from "./musique-encore.js";

const nombre = (consigne, r) => ({ genre: "nombre", consigne, question: null, reponse: r, attendu: r });

/* ---------- Lire sans se tromper ---------- */

export const SIGNES = [["♯", T("Il monte la note d'un demi-ton")], ["♭", T("Il descend la note d'un demi-ton")], ["♮", T("Il annule un dièse ou un bémol")]];
/** Des notes avec un signe : [touche jouée, touche sans le signe, écrite avec un bémol ?]. */
const SIGNEES = [[66, 65], [61, 60], [68, 67], [63, 62], [70, 71, true], [63, 64, true], [68, 69, true]];
function alterations(h, niveau, i) {
  if (i % 4 === 0) { const [signe, sens] = tirer(h, SIGNES); return qcm(h, { consigne: T("Que fait ce signe devant une note : {signe} ?", { signe }), bonne: sens, leurres: SIGNES.map((x) => x[1]), ordre: true }); }
  const [n, sans, b] = tirer(h, SIGNEES.slice(0, 4 + niveau)), a = note(n, b), reste = i % 4 === 1, leurres = [a, note(sans), note(sans + (b ? 1 : -1), !b && sans !== 60 && sans !== 65), note(sans + (b ? -2 : 2))];
  const consigne = reste ? T("Au début d'une mesure, tu lis {a}. Plus loin dans la même mesure, au même endroit de la portée, la note n'a pas de signe. Que joues-tu ?", { a })
    : i % 4 === 2 ? T("Au début d'une mesure, tu lis {a}. Plus loin dans la même mesure, au même endroit de la portée, la note a un bécarre. Que joues-tu ?", { a })
      : T("La clé n'a ni dièse ni bémol. Dans une mesure, tu lis {a}. À la mesure suivante, au même endroit de la portée, la note n'a pas de signe. Que joues-tu ?", { a });
  return qcm(h, { consigne, bonne: reste ? a : note(sans), leurres });
}
/** Ce qui est écrit, puis l'ordre dans lequel on joue. */
export const REPRISES = [[T("Seule la partie A est reprise."), "A – A – B"], [T("Seule la partie B est reprise."), "A – B – B"], [T("Chaque partie est reprise."), "A – A – B – B"], [T("À la fin de B, on lit « D.C. al Fine ». Le mot « Fine » est à la fin de A."), "A – B – A"]];
function reprises(h, niveau, i) {
  const n = entre(h, 2, 6 + niveau * 2) * 4;
  if (i % 4 === 0) return nombre(T("Un morceau a {n} mesures, avec un signe de reprise à la fin. Combien de mesures joues-tu en tout ?", { n }), n * 2);
  if (i % 4 === 1) { const [signe, plan] = tirer(h, REPRISES); return qcm(h, { consigne: T("Un morceau a deux parties, A puis B. {signe} Dans quel ordre joues-tu ?", { signe }), bonne: plan, leurres: REPRISES.map((x) => x[1]) }); }
  if (i % 4 === 2) { const f = entre(h, 1, n / 4 - 1) * 4; return nombre(T("Un morceau a {n} mesures. À la fin, « D.C. al Fine » te renvoie au début, et le mot « Fine » est à la fin de la mesure {f}. Combien de mesures joues-tu en tout ?", { n, f }), n + f); }
  const k = entre(h, 2, 3 + niveau);
  return nombre(T("Une partie de {n} mesures se joue deux fois. La première fois, on ajoute une fin de {k} mesures. La deuxième fois, on ajoute une autre fin de {k} mesures. Combien de mesures joues-tu en tout ?", { n, k }), 2 * (n + k));
}

/* ---------- D'autres mesures ---------- */

const GROUPES = { "5/8": ["2 + 3", "3 + 2"], "7/8": ["2 + 2 + 3", "3 + 2 + 2", "2 + 3 + 2"], "8/8": ["3 + 3 + 2", "3 + 2 + 3", "2 + 3 + 3"] }, COMPOSEES = [["6/8", 2], ["9/8", 3], ["12/8", 4]];
function mesures(h, niveau, i) {
  if (i % 4 === 0) { const [m, n] = tirer(h, COMPOSEES); return nombre(T("Dans une mesure à {m}, chaque temps dure trois croches. Combien de temps y a-t-il ?", { m }), n); }
  if (i % 4 === 1) { const [m, n] = tirer(h, COMPOSEES); return qcm(h, { consigne: T("Quelle mesure a {n} temps qui se divisent chacun en trois croches ?", { n }), bonne: m, leurres: [...COMPOSEES.map((x) => x[0]), "3/4"], ordre: true }); }
  const m = tirer(h, Object.keys(GROUPES).slice(0, 2 + Math.min(1, niveau))), x = tirer(h, GROUPES[m]);
  if (i % 4 === 2) { const l = x.split(" + "), p = entre(h, 0, l.length - 1), r = Number(l[p]); l[p] = "□"; return nombre(T("Dans une mesure à {m}, les croches se groupent ainsi : {x}. Quel nombre remplace □ ?", { m, x: l.join(" + ") }), r); }
  const mesure = x.split(" + ").flatMap((k) => [72, ...Array(k - 1).fill(65)]), d = entre(h, 0, 2), ecoute = [...mesure, ...mesure].map((n) => n + d);
  return qcm(h, { consigne: T("Écoute deux mesures à {m}. Une note aiguë commence chaque groupe. Comment les croches sont-elles groupées ?", { m }), ecoute, temps: ecoute.map(() => (niveau > 1 ? 0.5 : 0.75)), bonne: x, leurres: GROUPES[m], ordre: true });
}
export const DANSES = [[T("Valse"), 3], [T("Marche"), 2], [T("Polka"), 2], [T("Menuet"), 3], [T("Mazurka"), 3]];
function danses(h, niveau, i) {
  const [nom, k] = tirer(h, DANSES.slice(0, 3 + Math.min(2, niveau)));
  if (i % 4 === 0) return qcm(h, { consigne: T("D'habitude, combien de temps y a-t-il dans chaque mesure de cette musique : {nom} ?", { nom }), bonne: k, leurres: [2, 3, 5], ordre: true });
  if (i % 4 === 1) return qcm(h, { consigne: T("Laquelle de ces musiques a d'habitude {n} temps par mesure ?", { n: k }), bonne: nom, leurres: melanger(h, DANSES.filter((x) => x[1] !== k).map((x) => x[0])) });
  if (i % 4 === 2) { const m = entre(h, 2, 5 + niveau * 2) * 4; return nombre(T("{nom} : le morceau a {m} mesures. D'habitude, combien de temps y a-t-il en tout ?", { nom, m }), m * k); }
  const n = entre(h, 2, 3 + Math.min(2, niveau)), d = entre(h, 0, 3), ecoute = Array.from({ length: n * 3 + 1 }, (_, j) => (j % n ? 60 : 67) + d);
  return qcm(h, { consigne: T("Écoute. La note aiguë marque le premier temps. Combien de temps y a-t-il par mesure ?"), ecoute, bonne: n, leurres: [2, 3, 4, 5], ordre: true });
}

/* ---------- Des sons plus rares ---------- */

const AVEC_SIXTE = [[T("Majeur sixte"), [0, 4, 7, 9], "{note} sixte", [[60], [65], [67], [62]]], [T("Mineur sixte"), [0, 3, 7, 9], "{note} mineur sixte", [[57], [62], [64], [60, true]]], [T("Septième sus4"), [0, 5, 7, 10], "{note} septième sus4", [[62], [64], [57], [65, true]]]];
export const PAS_RARES = { hongrois: [0, 2, 3, 6, 7, 8, 11, 12], double: [0, 1, 4, 5, 7, 8, 11, 12] };
const RARES = [["hongrois", "{note} mineur hongrois", [[57], [64]]], ["double", "{note} double harmonique", [[60, true], [64]]]];
function gammesRares(h, niveau, i) {
  const [genre, nom, departs] = tirer(h, RARES), [n, bemols] = tirer(h, departs.slice(0, 1 + Math.max(1, niveau))), gamme = T(nom, { note: note(n, bemols) }), l = PAS_RARES[genre].map((x) => n + x);
  if (i % 4 === 0) return jouer(niveau, gamme, l, bemols);
  if (i % 4 === 1) return laquelle(h, T("Écoute cette gamme. Est-elle mineure hongroise ou double harmonique ?"), [PAS_RARES.hongrois, T("Mineure hongroise")], [PAS_RARES.double, T("Double harmonique")]);
  if (i % 4 === 2) return manque(h, gamme, l, bemols);
  const dehors = Array.from({ length: 12 }, (_, k) => n + k).filter((x) => !l.includes(x));
  return qcm(h, { consigne: T("Quelle note ne fait pas partie de la gamme de {gamme} ?", { gamme }), bonne: note(tirer(h, dehors), bemols), leurres: melanger(h, l.slice(0, 7)).map((x) => note(x, bemols)) });
}

/* ---------- Autour des cordes ---------- */

export const GUITARE = [40, 45, 50, 55, 59, 64], VIOLON = [55, 62, 69, 76];
const nommee = (n) => note(60 + (n % 12));
function cordes(h, niveau, i) {
  const k = entre(h, 0, 4), a = nommee(GUITARE[k]), b = nommee(GUITARE[k + 1]);
  if (i % 4 === 0) return nombre(T("Sur une guitare, combien de demi-tons y a-t-il de la corde de {a} à la corde voisine, plus aiguë, de {b} ?", { a, b }), GUITARE[k + 1] - GUITARE[k]);
  if (i % 4 === 1) { const c = entre(h, 1, niveau ? 7 : 5), n = tirer(h, GUITARE) + c; return qcm(h, { consigne: T("Guitare : tu appuies sur la case {c} de la corde de {a}. Quelle note entends-tu ?", { c, a: nommee(n - c) }), bonne: nommee(n), leurres: [n + 1, n - 1, n + 2, n - 2].map(nommee) }); }
  if (i % 4 === 2) { const guitare = h() < 0.6, l = guitare ? GUITARE.slice(1, 5) : VIOLON, j = entre(h, 0, l.length - 2), v = { note: nommee(l[j]) }; return qcm(h, { consigne: guitare ? T("Guitare : quelle corde vient juste après la corde de {note}, en allant vers l'aigu ?", v) : T("Violon : quelle corde vient juste après la corde de {note}, en allant vers l'aigu ?", v), bonne: nommee(l[j + 1]), leurres: melanger(h, [60, 62, 64, 65, 67, 69, 71].filter((x) => x !== v.note.note)).map((x) => note(x)) }); }
  const c = entre(h, 1, 4 + niveau * 2);
  return nombre(T("Guitare : tu joues à la case {c}, puis à la case {d} de la même corde. De combien de demi-tons montes-tu ?", { c, d: c + entre(h, 2, 5) }), 0);
}
const cordesJustes = (h, niveau, i) => { const x = cordes(h, niveau, i), v = x.consigne.valeurs; if (v.d) x.reponse = x.attendu = v.d - v.c; return x; };
export const HARMONIQUES = { 2: T("Une octave"), 3: T("Une octave et une quinte"), 4: T("Deux octaves"), 5: T("Deux octaves et une tierce majeure"), 6: T("Deux octaves et une quinte") };
function harmoniques(h, niveau, i) {
  const n = tirer(h, niveau ? [55, 80, 110, 150, 196, 220] : [100, 110, 200]), k = entre(h, 2, 4 + Math.min(2, niveau));
  if (i % 3 === 0) return nombre(T("Une corde vibre {n} fois par seconde. Combien de fois vibre son harmonique numéro {k} ?", { n, k }), n * k);
  if (i % 3 === 1) return nombre(T("L'harmonique numéro {k} d'une corde vibre {n} fois par seconde. Combien de fois vibre la corde entière ?", { k, n: n * k }), n);
  return qcm(h, { consigne: T("Quelle distance y a-t-il entre la note de la corde entière et son harmonique numéro {k} ?", { k }), bonne: HARMONIQUES[k], leurres: melanger(h, Object.values(HARMONIQUES)) });
}

/* ---------- Accompagner ---------- */

/** Le degré joué à chaque mesure. */
export const BLUES = ["I", "I", "I", "I", "IV", "IV", "I", "I", "V", "IV", "I", "I"], AU_DESSUS = { I: 0, IV: 5, V: 7 };
export const accordBlues = (n, d) => { const x = 60 + ((n + AU_DESSUS[d]) % 12); return T("{note} majeur", { note: note(x, x === 70 || x === 63) }); };
function blues(h, niveau, i) {
  const m = tirer(h, i % 8 < 4 ? [5, 6, 9, 10] : [1, 2, 3, 4, 7, 8, 11, 12]), d = BLUES[m - 1], degres = Object.keys(AU_DESSUS);
  if (i % 4 === 0) return qcm(h, { consigne: T("Dans ce blues de 12 mesures, quel degré joue-t-on à la mesure {n} ?", { n: m }), bonne: d, leurres: degres, ordre: true });
  if (i % 4 < 3) { const n = tirer(h, [60, 67, 69, 64, 62, 65].slice(0, 3 + niveau)); return qcm(h, { consigne: T("Ce blues de 12 mesures est en {note}. Quel accord joue-t-on à la mesure {n} ?", { note: note(n), n: m }), bonne: accordBlues(n, d), leurres: degres.map((x) => accordBlues(n, x)), ordre: true }); }
  if (h() < 0.5) { const x = tirer(h, degres); return nombre(T("Dans ce blues de 12 mesures, combien de mesures jouent l'accord du degré {d} ?", { d: x }), BLUES.filter((y) => y === x).length); }
  const k = entre(h, 2, 5 + niveau);
  return nombre(T("Tu joues ce blues de 12 mesures {k} fois de suite. Combien de mesures joues-tu en tout ?", { k }), 12 * k);
}

export const SECTIONS_BIS = [
  ["Lire sans se tromper", [
    ["alterations", "Dièse, bémol, bécarre", "Un dièse ou un bémol reste valable jusqu'à la fin de la mesure, au même endroit de la portée. Le bécarre l'annule.", alterations],
    ["reprises", "Les reprises", "Le signe de reprise demande de rejouer un passage. « D.C. al Fine » veut dire : retourne au début et arrête-toi au mot « Fine ».", reprises],
  ]],
  ["D'autres mesures", [
    ["mesures-irregulieres", "Grouper les croches", "À 6/8, les croches vont par trois. À 5/8 ou à 7/8, on mélange des groupes de deux et de trois.", mesures],
    ["danses", "Marcher, valser", "La valse a trois temps par mesure : un fort, deux légers. La marche en a souvent deux, un pour chaque pied.", danses],
  ]],
  ["Des sons plus rares", [
    ["accords-sixte", "Ajouter une sixte", "Ajoute une note un ton au-dessus de la quinte : l'accord majeur devient un accord avec sixte, plus doux.", (h, niveau, i) => sortes(h, niveau, i, AVEC_SIXTE)],
    ["gammes-rares", "Deux gammes à grands sauts", "Ces deux gammes ont chacune deux sauts d'un ton et demi. C'est ce qui leur donne leur couleur.", gammesRares],
  ]],
  ["Autour des cordes", [
    ["cordes", "Les cordes de la guitare", "De la plus grave à la plus aiguë : mi, la, ré, sol, si, mi. Chaque case monte la note d'un demi-ton. Le violon a quatre cordes : sol, ré, la, mi.", cordesJustes],
    ["harmoniques", "Les harmoniques", "Une corde vibre aussi par moitiés, par tiers, par quarts. L'harmonique numéro 3 vibre trois fois plus vite que la corde entière.", harmoniques],
  ]],
  ["Accompagner un blues", [
    ["blues-douze", "Le blues de 12 mesures", "Quatre mesures sur I, deux sur IV, deux sur I, une sur V, une sur IV, puis deux sur I. C'est une des versions les plus simples.", blues],
  ]],
];
