// Lire une position, d'autres mats et d'autres ouvertures : la fin du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { chercher, structure, melee, calme } from "./echecs-plus.js";

const { PION, TOUR, POINTS } = e;
const OUI_NON = [T("Oui"), T("Non")];

/* ---------- Lire une position ---------- */

/** Une position ordinaire où les blancs jouent, sans mat immédiat ni promotion. */
const ordinaire = (h, niveau) => chercher(() => melee(h, niveau), (q) => calme(q) && !e.coupsLegaux(q).some((c) => c.promotion || c.enPassant) && !e.matsEn(q, 1).length, 60);
function notation(h, niveau, i) {
  const p = ordinaire(h, niveau);
  if (!p) return null;
  const fen = e.ecrireFen(p), l = e.coupsLegaux(p), prises = l.filter((c) => c.prise), coup = tirer(h, i % 3 && prises.length ? prises : l), ecrit = (c) => e.noter(p, c);
  if (i % 2) return { genre: "ech-coup", consigne: T("Joue ce coup : {coup}", { coup: { coup, fen } }), fen, but: "exact", coups: [[coup.de, coup.vers]] };
  // Des leurres proches : la même case d'arrivée, puis la même pièce, puis les autres coups.
  const proches = [...melanger(h, l.filter((c) => c.vers === coup.vers)), ...melanger(h, l.filter((c) => c.de === coup.de)), ...melanger(h, l)].filter((c) => ecrit(c) !== ecrit(coup));
  return proches.length < 3 ? null : qcm(h, { consigne: T("Comment s'écrit le coup de la flèche ?"), visuel: { type: "echiquier", fen, fleche: [coup.de, coup.vers] }, bonne: { coup, fen }, leurres: [proches[0], ...melanger(h, proches.slice(1, 6))].map((c) => ({ coup: c, fen })) });
}

/** a1 est foncée ; la couleur change à chaque pas de côté ou vers le haut. */
export const foncee = (n) => ((n >> 3) + (n % 8)) % 2 === 1;
const COULEURS = [T("Claire"), T("Foncée")], couleur = (n) => COULEURS[Number(foncee(n))];
function couleurs(h, niveau, i) {
  const n = entre(h, 0, 63), nom = e.nomCase(n);
  if (i % 3 === 0) return qcm(h, { consigne: T("Sans échiquier, de quelle couleur est la case {case} ?", { case: nom }), bonne: couleur(n), leurres: COULEURS, ordre: true });
  if (i % 3 === 1) return qcm(h, { consigne: T("Un cavalier est en {case}. Sur quelle couleur sera-t-il après un coup ?", { case: nom }), bonne: couleur(n + 1 - 2 * (n % 2)), leurres: COULEURS, ordre: true });
  const m = entre(h, 0, 63);
  return m === n ? null : qcm(h, { consigne: T("Un fou est seul sur l'échiquier, en {a}. Peut-il atteindre {b}, en autant de coups qu'il veut ?", { a: nom, b: e.nomCase(m) }), bonne: OUI_NON[Number(foncee(n) !== foncee(m))], leurres: OUI_NON, ordre: true });
}

export const pointsDe = (p, camp) => p.cases.reduce((s, x) => s + (x * camp > 0 ? POINTS[Math.abs(x)] : 0), 0);
const QUI = [T("Les blancs"), T("Les noirs"), T("Personne : il y a égalité")];
function materiel(h, niveau, i) {
  const voulu = tirer(h, [1, -1, 0]);
  const p = chercher(() => melee(h, Math.max(0, niveau - 1)), (q) => { const d = pointsDe(q, 1) - pointsDe(q, -1); return calme(q) && (i % 2 ? d > 0 && d < 10 : Math.sign(d) === voulu); });
  if (!p) return null;
  const visuel = { type: "echiquier", fen: e.ecrireFen(p) }, d = pointsDe(p, 1) - pointsDe(p, -1);
  if (i % 2) return qcm(h, { consigne: T("Combien de points d'avance ont les blancs ?"), visuel, bonne: d, leurres: melanger(h, [d + 1, d - 1, d + 2, d - 2, d + 3].filter((x) => x > 0)) });
  return qcm(h, { consigne: T("Compte les points des pièces. Qui a l'avantage ?"), visuel, bonne: QUI[[0, 2, 1][1 - Math.sign(d)]], leurres: QUI, ordre: true });
}

/** Les colonnes (0 à 7) sans aucun pion, ou sans pion blanc mais avec un pion noir. */
export function colonnes(p) {
  const avec = (x) => new Set([...p.cases.keys()].filter((n) => p.cases[n] === x).map((n) => n % 8)), [blancs, noirs] = [avec(PION), avec(-PION)], toutes = [0, 1, 2, 3, 4, 5, 6, 7];
  return { ouvertes: toutes.filter((c) => !blancs.has(c) && !noirs.has(c)), demi: toutes.filter((c) => !blancs.has(c) && noirs.has(c)) };
}
function colonnesOuvertes(h, niveau, i) {
  if (i % 3 === 1) { // une tour sur la première rangée, une seule colonne ouverte à prendre
    const p = chercher(() => { const q = structure(h, niveau + 1), libres = [56, 57, 58, 59, 60, 61, 62, 63].filter((n) => !q.cases[n]); q.cases[tirer(h, libres)] = TOUR; return q; }, (q) => {
      const l = colonnes(q).ouvertes, de = q.cases.indexOf(TOUR);
      return l.length === 1 && de % 8 !== l[0] && calme(q) && e.coupsLegaux(q).filter((c) => c.de === de && c.vers % 8 === l[0]).length === 1;
    });
    if (!p) return null;
    const [c] = colonnes(p).ouvertes, coup = e.coupsLegaux(p).find((x) => x.piece === TOUR && x.vers % 8 === c);
    return { genre: "ech-coup", consigne: T("Place ta tour sur la colonne ouverte"), fen: e.ecrireFen(p), but: "exact", coups: [[coup.de, coup.vers]] };
  }
  const cle = i % 3 ? "demi" : "ouvertes", voulu = entre(h, 0, 3), p = chercher(() => structure(h, niveau), (q) => colonnes(q)[cle].length === voulu);
  return p && qcm(h, { consigne: i % 3 ? T("Combien de colonnes ont un pion noir, mais aucun pion blanc ?") : T("Combien de colonnes ouvertes y a-t-il ?"), visuel: { type: "echiquier", fen: e.ecrireFen(p) }, bonne: voulu, leurres: [0, 1, 2, 3], ordre: true });
}

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_SUITE = {
  viennoise: ["La partie viennoise", 1, 3, ["e2e4 e7e5 b1c3 g8f6 f2f4 d7d5 f4e5 f6e4 g1f3 f8e7 d2d4 e8g8 f1d3", "e2e4 e7e5 b1c3 b8c6 f1c4 g8f6 d2d3 f8b4 g1e2 d7d5 e4d5 f6d5 c4d5 d8d5 e1g1", "e2e4 e7e5 b1c3 f8c5 g1f3 d7d6 d2d4 e5d4 f3d4 g8f6 f1e2 e8g8 e1g1"]],
  gambitroi: ["Le gambit du roi", 1, 3, ["e2e4 e7e5 f2f4 e5f4 g1f3 g7g5 h2h4 g5g4 f3e5 g8f6 d2d4 d7d6 e5d3 f6e4 c1f4", "e2e4 e7e5 f2f4 e5f4 g1f3 d7d5 e4d5 g8f6 f1c4 f6d5 e1g1 f8e7 c4d5 d8d5 b1c3", "e2e4 e7e5 f2f4 f8c5 g1f3 d7d6 b1c3 g8f6 f1c4 b8c6 d2d3"]],
  pirc: ["La défense Pirc", -1, 4, ["e2e4 d7d6 d2d4 g8f6 b1c3 g7g6 g1f3 f8g7 f1e2 e8g8 e1g1 c8g4", "e2e4 d7d6 d2d4 g8f6 b1c3 g7g6 f2f4 f8g7 g1f3 c7c5 f1b5 c8d7", "e2e4 d7d6 d2d4 g8f6 b1c3 g7g6 c1e3 c7c6 d1d2 b7b5 f2f3 b8d7"]],
  hollandaise: ["La défense hollandaise", -1, 2, ["d2d4 f7f5 g2g3 g8f6 f1g2 g7g6 g1f3 f8g7 e1g1 e8g8 c2c4 d7d6 b1c3 d8e8", "d2d4 f7f5 c2c4 g8f6 g2g3 e7e6 f1g2 d7d5 g1f3 c7c6 e1g1 f8d6", "d2d4 f7f5 b1c3 g8f6 c1g5 d7d5 g5f6 e7f6 e2e3 c8e6"]],
};

export const sectionsSuite = ({ problemes, ouverture }) => [
  ["Lire une position", [
    ["notation", "Écrire les coups", "On écrit la lettre de la pièce, puis la case d'arrivée. Le x veut dire « prend », le + veut dire « échec ». Le pion n'a pas de lettre.", notation],
    ["couleurs", "Clair ou foncé", "La case a1 est foncée. Chaque pas de côté ou vers le haut change la couleur. Le fou garde la sienne, le cavalier en change à chaque coup.", couleurs],
    ["materiel", "Qui a l'avantage ?", "Compte les points des deux camps : pion 1, cavalier et fou 3, tour 5, dame 9. Le roi ne compte pas.", materiel],
    ["colonnes-ouvertes", "Les colonnes ouvertes", "Une colonne sans aucun pion est ouverte. Une tour y voit loin : c'est souvent sa meilleure place.", colonnesOuvertes],
  ]],
  ["D'autres mats", [
    ["mat-double-echec", "Le double échec", "Deux pièces donnent échec en même temps. On ne peut ni bloquer ni prendre les deux : le roi doit bouger.", problemes("matdouble")],
    ["mat-etouffe", "Le mat étouffé", "Le roi est entouré de ses propres pièces. Un cavalier donne échec, et aucune case n'est libre.", problemes("etouffe")],
    ["mat-deux-tours", "Mat avec deux tours", "Une tour garde une rangée ou une colonne, l'autre donne échec sur la suivante. Le roi recule jusqu'au bord.", problemes("escalier")],
    ["mat-deux-fous", "Mat avec deux fous", "Côte à côte, les deux fous barrent des diagonales voisines. Ton roi doit aider à enfermer le roi noir dans un coin.", problemes("deuxfous")],
  ]],
  ["Encore des ouvertures", [
    ["ouv-viennoise", "La partie viennoise", "Les blancs sortent d'abord le cavalier en c3. Ils gardent ainsi la possibilité d'avancer le pion f.", ouverture("viennoise")],
    ["ouv-gambit-roi", "Le gambit du roi", "Les blancs offrent le pion f4 pour prendre le centre et ouvrir la colonne f. C'est risqué : leur roi est moins protégé.", ouverture("gambitroi")],
    ["ouv-pirc", "La défense Pirc", "Les noirs laissent les blancs occuper le centre, sortent le fou en g7, puis attaquent ce centre.", ouverture("pirc")],
    ["ouv-hollandaise", "La défense hollandaise", "Contre d4, les noirs jouent f5 et surveillent e4. Ils visent souvent le roi blanc, mais le leur est un peu plus exposé.", ouverture("hollandaise")],
  ]],
];
