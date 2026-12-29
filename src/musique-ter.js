// Neuvièmes, mode locrien, contretemps, anacrouse, liaisons, capodastre, violoncelle, ukulélé et ornements : la suite du cours de musique. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { note, clavier, jouer, manque, laquelle } from "./musique-encore.js";
import { TEMPS, rythme, nomsRythme } from "./musique-plus.js";

const nombre = (consigne, r, plus = {}) => ({ genre: "nombre", consigne, question: null, reponse: r, attendu: r, ...plus });

/* ---------- Des sons plus riches ---------- */

/** [genre, demi-tons, nom avec la note de base, premières notes possibles avec leur écriture]. */
export const NEUVIEMES = [
  [T("Neuvième de dominante"), [0, 4, 7, 10, 14], "{note} neuvième", [[55], [62], [60, true], [53, true]]],
  [T("Mineur neuvième"), [0, 3, 7, 10, 14], "{note} mineur neuvième", [[62], [55, true], [60, true], [53, true]]],
  [T("Majeur add9"), [0, 4, 7, 14], "{note} add9", [[60], [55], [53], [62]]],
];
function neuviemes(h, niveau, i) {
  if (i % 4 === 3) { const n = tirer(h, [60, 62, 65, 67, 69, 55, 57]); return qcm(h, { consigne: T("Quelle note est la neuvième de {note} ?", { note: note(n) }), bonne: note(n + 14), leurres: melanger(h, [n + 11, n + 12 + (n % 12 === 5 ? 6 : 5), n + 15, n + 13].map((x) => note(x))) }); }
  const x = tirer(h, NEUVIEMES), noms = NEUVIEMES.map((y) => y[0]), [n, bemols] = tirer(h, x[3].slice(0, i % 4 === 2 ? 2 + Math.min(2, niveau) : 4)), l = x[1].map((p) => n + p);
  if (i % 4 === 0) return qcm(h, { consigne: T("Quel genre d'accord est-ce ?"), visuel: { type: "clavier", marques: l }, bonne: x[0], leurres: noms, ordre: true });
  if (i % 4 === 1) return qcm(h, { consigne: T("Écoute cet accord. De quel genre est-il ?"), ecoute: niveau > 2 ? [l] : [...l, l], bonne: x[0], leurres: noms, ordre: true });
  return { ...clavier(niveau, T("Joue cet accord : {accord}", { accord: T(x[2], { note: note(n, bemols) }) }), l, bemols), ensemble: l.length };
}
export const LOCRIEN = [0, 1, 3, 5, 6, 8, 10, 12];
const MINEURE = [0, 2, 3, 5, 7, 8, 10, 12];
function locrien(h, niveau, i) {
  const [n] = tirer(h, [[64], [57], [62], [60]].slice(0, 2 + Math.min(2, niveau))), gamme = T("{note} locrien", { note: note(n) }), l = LOCRIEN.map((x) => n + x);
  if (i % 4 === 0) return jouer(niveau, gamme, l, true);
  if (i % 4 === 1) return laquelle(h, T("Écoute cette gamme. Est-elle mineure ou locrienne ?"), [MINEURE, T("Mineure")], [LOCRIEN, T("Locrienne")]);
  if (i % 4 === 2) return manque(h, gamme, l, true);
  return qcm(h, { consigne: T("Quelle est la cinquième note de la gamme de {gamme} ?", { gamme }), bonne: note(l[4], true), leurres: melanger(h, [l[4] + 1, l[3], l[5], l[2]]).map((x) => note(x, true)) });
}

/* ---------- Sur le temps, entre les temps ---------- */

const PLACE = [T("Sur les temps"), T("Entre les temps")];
/** Les places, en croches, où commence chaque noire. */
export const debuts = (l) => { let t = 0; return l.flatMap((x) => { const d = t; t += TEMPS[x][1] * 2; return x === "noire" ? [d] : []; }); };
const suites = (n) => (n < 0 ? [] : n ? [...suites(n - 1).map((l) => [...l, "croche"]), ...suites(n - 2).map((l) => [...l, "noire"])] : [[]]);
function contretemps(h, niveau, i) {
  if (i % 3 === 0) {
    const entreDeux = h() < 0.5, d = entre(h, 0, 4), haut = 72 + d, bas = tirer(h, [55, 57, 59]) + d, k = 4 + Math.min(niveau, 2);
    return qcm(h, { consigne: T("Écoute. Une note aiguë marque chaque temps. La note grave tombe-t-elle sur les temps ou entre les temps ?"), ecoute: Array(k).fill(entreDeux ? [haut, bas] : [[haut, bas]]).flat(), temps: Array(entreDeux ? 2 * k : k).fill(entreDeux ? 1 : 2), bonne: PLACE[Number(entreDeux)], leurres: PLACE, ordre: true });
  }
  if (i % 3 === 1) { const b = tirer(h, [4, 3, 2]), n = entre(h, 2, 5 + niveau * 3); return nombre(T("Tu joues une seule croche par temps, toujours au milieu du temps. Combien de croches joues-tu dans {n} mesures à {m} ?", { n, m: `${b}/4` }), n * b); }
  const tous = melanger(h, suites(niveau > 1 ? 8 : 6).filter((l) => l.includes("noire") && l.filter((x) => x === "croche").length > 1)), decale = (l) => debuts(l).some((d) => d % 2);
  return qcm(h, { consigne: T("Dans lequel de ces rythmes une noire commence-t-elle au milieu d'un temps ?"), bonne: nomsRythme(tous.find(decale)), leurres: tous.filter((l) => !decale(l)).slice(0, 2).map(nomsRythme) });
}
function anacrouse(h, niveau, i) {
  const b = entre(h, 3, 4 + Math.min(2, niveau)), m = `${b}/4`, k = entre(h, 2, b - 1);
  if (i % 4 === 0) return nombre(T("Un morceau à {m} commence par une anacrouse de {k} temps. La dernière mesure est raccourcie d'autant. Combien de temps contient-elle ?", { m, k }), b - k);
  if (i % 4 === 1) { const c = entre(h, 2, 2 * b - 1); return nombre(T("Un morceau à {m} commence par une anacrouse de {k} croches. La dernière mesure est raccourcie d'autant. Combien de croches contient-elle ?", { m, k: c }), 2 * b - c); }
  if (i % 4 === 2) { const n = entre(h, 4, 8 + niveau * 4); return nombre(T("Un morceau à {m} a une anacrouse de {k} temps, puis {n} mesures complètes, puis une dernière mesure raccourcie d'autant. Combien de temps y a-t-il en tout ?", { m, k, n }), (n + 1) * b); }
  return nombre(T("Dans un morceau à {m}, l'anacrouse dure {k} temps. À quel temps de la mesure commence-t-elle ?", { m, k }), b - k + 1);
}
const TENUE = [T("Tenue"), T("Jouée deux fois")], LIABLES = ["blanche", "noire", "ronde", "croche", "blanche-pointee", "noire-pointee"];
function liaisons(h, niveau, i) {
  if (i % 4 === 0) {
    const deux = [0, 1].map(() => tirer(h, LIABLES.slice(0, 3 + niveau))), r = TEMPS[deux[0]][1] + TEMPS[deux[1]][1];
    return qcm(h, { consigne: T("Ces deux notes sont liées. Combien de temps dure le son ?"), visuel: rythme(deux), bonne: r, leurres: melanger(h, [Math.max(TEMPS[deux[0]][1], TEMPS[deux[1]][1]), r + 1, r + 0.5, r - 0.5, 2 * r].filter((x) => x > 0)) });
  }
  if (i % 4 === 1) { const tenue = h() < 0.5, n = entre(h, 62, 69); return qcm(h, { consigne: T("Écoute trois notes. Celle du milieu est-elle tenue ou jouée deux fois ?"), ecoute: tenue ? [n - 4, n, n - 4] : [n - 4, n, n, n - 4], temps: tenue ? [2, 4, 2] : [2, 2, 2, 2], bonne: TENUE[Number(!tenue)], leurres: TENUE, ordre: true }); }
  if (i % 4 === 2) { const l = Array.from({ length: entre(h, 3, 5 + Math.min(1, niveau)) }, () => tirer(h, ["blanche", "noire", "croche"])); return nombre(T("Ces notes ont toutes la même hauteur. Les deux premières sont liées. Combien de fois entends-tu une note commencer ?"), l.length - 1, { visuel: rythme(l) }); }
  const n = entre(h, 5, 9 + niveau * 3), k = entre(h, 2, n - 3);
  return nombre(T("Une même note est écrite {n} fois de suite, avec {k} liaisons. Combien de fois l'entends-tu commencer ?", { n, k }), n - k);
}

/* ---------- D'autres cordes ---------- */

const FORMES_OUVERTES = [60, 62, 67, 69, 64];
/** La note, écrite comme le nom d'un accord majeur : ré♭, mi♭, la♭ et si♭, mais fa♯. */
export const nommee = (n) => note(60 + (((n % 12) + 12) % 12), [1, 3, 8, 10].includes(((n % 12) + 12) % 12)), accord = (n) => T("{note} majeur", { note: nommee(n) });
function capodastre(h, niveau, i) {
  const n = tirer(h, FORMES_OUVERTES), c = entre(h, 1, 4 + niveau), autour = (x) => melanger(h, [x - 1, x + 1, x + 2, x - 2].map(accord));
  if (i % 3 === 0) return qcm(h, { consigne: T("Ton capodastre est à la case {c}. Tu joues la forme de {a}. Quel accord entends-tu ?", { c, a: accord(n) }), bonne: accord(n + c), leurres: autour(n + c) });
  if (i % 3 === 1) return nombre(T("Tu joues la forme de {a} et tu veux entendre {b}. À quelle case mets-tu le capodastre ?", { a: accord(n), b: accord(n + c) }), c);
  return qcm(h, { consigne: T("Ton capodastre est à la case {c}. On entend {b}. Quelle forme joues-tu ?", { c, b: accord(n + c) }), bonne: accord(n), leurres: autour(n) });
}
export const VIOLONCELLE = [36, 43, 50, 57], UKULELE = [67, 60, 64, 69];
function autresCordes(h, niveau, i) {
  if (i % 4 === 0) { const k = entre(h, 0, 2), v = { note: nommee(VIOLONCELLE[k]) }; return qcm(h, { consigne: T("Violoncelle : quelle corde vient juste après la corde de {note}, en allant vers l'aigu ?", v), bonne: nommee(VIOLONCELLE[k + 1]), leurres: melanger(h, [60, 62, 64, 65, 67, 69, 71].filter((x) => x !== v.note.note)).map((x) => note(x)) }); }
  if (i % 4 === 1) { const c = entre(h, 1, niveau ? 7 : 4), a = tirer(h, UKULELE); return qcm(h, { consigne: T("Ukulélé : tu appuies sur la case {c} de la corde de {a}. Quelle note entends-tu ?", { c, a: nommee(a) }), bonne: note(60 + ((a + c) % 12)), leurres: melanger(h, [1, -1, 2, -2].map((d) => note(60 + ((a + c + d) % 12)))) }); }
  if (i % 4 === 2) { const c = entre(h, 2, niveau ? 6 : 4), a = tirer(h, VIOLONCELLE); return qcm(h, { consigne: T("Violoncelle : sur la corde de {a}, tu montes de {c} demi-tons. Quelle note joues-tu ?", { c, a: nommee(a) }), bonne: note(60 + ((a + c) % 12)), leurres: melanger(h, [1, -1, 2, -2].map((d) => note(60 + ((a + c + d) % 12)))) }); }
  const k = entre(h, 0, 2), j = entre(h, k + 1, 3);
  return nombre(T("Violoncelle : combien de demi-tons y a-t-il de la corde de {a} à celle de {b}, plus aiguë ?", { a: nommee(VIOLONCELLE[k]), b: nommee(VIOLONCELLE[j]) }), VIOLONCELLE[j] - VIOLONCELLE[k]);
}

/* ---------- Décorer une mélodie ---------- */

/** [nom, ce qu'on fait, notes à partir de n, durées]. */
export const ORNEMENTS = [
  [T("Trille"), T("On alterne très vite avec la note juste au-dessus."), (n) => Array.from({ length: 12 }, (_, k) => n + (k % 2) * 2), Array(12).fill(0.25)],
  [T("Trémolo"), T("On répète très vite la même note."), (n) => Array(12).fill(n), Array(12).fill(0.25)],
  [T("Gruppetto"), T("On tourne autour de la note, en passant par celle du dessus et celle du dessous."), (n) => [n, n + 2, n, n - 1, n], [2, 0.4, 0.4, 0.4, 2]],
  [T("Glissando"), T("On glisse d'une note à une autre, en passant par toutes les notes entre les deux."), (n) => Array.from({ length: 13 }, (_, k) => n + k), [...Array(12).fill(0.4), 2]],
];
function ornements(h, niveau, i) {
  const x = tirer(h, ORNEMENTS), noms = ORNEMENTS.map((y) => y[0]);
  if (i % 4 === 0) return qcm(h, { consigne: T("Quel mot correspond à cette description ? {d}", { d: x[1] }), bonne: x[0], leurres: noms });
  if (i % 4 === 1) return qcm(h, { consigne: T("Écoute. Qu'entends-tu ?"), ecoute: x[2](tirer(h, [60, 62, 64, 65])), temps: x[3], bonne: x[0], leurres: noms, ordre: true });
  if (i % 4 === 2) return qcm(h, { consigne: T("Que fait-on quand on joue cet ornement : {nom} ?", { nom: x[0] }), bonne: x[1], leurres: ORNEMENTS.map((y) => y[1]) });
  const k = tirer(h, [4, 6, 8]), n = entre(h, 2, 4 + niveau * 2);
  return nombre(T("Tu joues un trille avec {k} notes par temps. Combien de notes joues-tu en {n} temps ?", { k, n }), k * n);
}

export const SECTIONS_TER = [
  ["Des sons plus riches", [
    ["neuviemes", "Les accords de neuvième", "La neuvième est la seconde, une octave plus haut. Ajoutée à un accord, elle le rend plus doux et plus large.", neuviemes],
    ["locrien", "Le mode locrien", "C'est la gamme mineure avec deux notes plus basses d'un demi-ton : la deuxième et la cinquième. Elle ne donne jamais une impression de repos complet.", locrien],
  ]],
  ["Sur le temps, entre les temps", [
    ["contretemps", "Jouer à contretemps", "Compte « 1 et 2 et 3 et 4 et ». Les chiffres sont les temps ; les « et » tombent au milieu, à contretemps.", contretemps],
    ["anacrouse", "Commencer avant le premier temps", "Une anacrouse, ce sont quelques notes avant la première mesure complète. Souvent, la dernière mesure est raccourcie d'autant.", anacrouse],
    ["liaisons", "Lier deux notes", "Une liaison entre deux notes de même hauteur additionne leurs durées. On joue la première et on la tient.", liaisons],
  ]],
  ["D'autres cordes", [
    ["capodastre", "Le capodastre", "Un capodastre serre toutes les cordes de la guitare à la même case. Chaque case monte tous les accords d'un demi-ton.", capodastre],
    ["cordes-autres", "Le violoncelle et le ukulélé", "Le violoncelle monte de quinte en quinte : do, sol, ré, la. Le ukulélé a sol, do, mi et la, et sa corde de sol est souvent plus aiguë que celle de do.", autresCordes],
  ]],
  ["Décorer une mélodie", [
    ["ornements", "Les ornements", "Un ornement décore une note sans changer la mélodie. Le trille, par exemple, alterne très vite deux notes voisines.", ornements],
  ]],
];
