// Bloquer un échec, cases gardées par les pions, tours reliées, pièces encore au départ, deux sortes de mats et quatre ouvertures : la suite du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, qcm } from "./outils.js";
import { chercher, melee, poser, structure, visent } from "./echecs-plus.js";
import { dedans, ligneDe } from "./echecs-quater.js";

const { PION, CAVALIER, FOU, TOUR, ROI } = e;
const tableau = (p, plus = {}) => ({ type: "echiquier", fen: e.ecrireFen(p), ...plus });
const OUI_NON = [T("Oui"), T("Non")], ecart = (a, b) => Math.max(Math.abs((a >> 3) - (b >> 3)), Math.abs((a % 8) - (b % 8)));

/* ---------- Des réflexes utiles ---------- */

/** Le roi blanc est attaqué par une seule pièce : [ses cases, les cases sur la route, les coups qui s'y placent]. */
export function blocage(p) {
  const roi = e.caseRoi(p, 1), [de] = visent(p, roi, -1), route = ligneDe(de, roi) && Math.abs(p.cases[de]) !== CAVALIER ? dedans(de, roi) : [];
  return [de, route, e.coupsLegaux(p).filter((c) => c.piece !== ROI && route.includes(c.vers))];
}
const attaque = (p) => ecart(e.caseRoi(p, 1), e.caseRoi(p, -1)) > 1 && !e.enEchec(p, -1) && visent(p, e.caseRoi(p, 1), -1).length === 1;
function bloquer(h, niveau, i) {
  const oui = i % 2 === 0 || h() < 0.5, p = chercher(() => melee(h, niveau + 1), (q) => attaque(q) && blocage(q)[2].length > 0 === oui, 3000); if (!p) return null;
  if (i % 2) return qcm(h, { consigne: T("Ton roi est en échec. Une autre de tes pièces peut-elle bloquer cet échec ?"), visuel: tableau(p), bonne: OUI_NON[Number(!oui)], leurres: OUI_NON, ordre: true });
  return { genre: "ech-cases", consigne: T("Ton roi est en échec. Touche toutes les cases où une autre de tes pièces peut se placer pour bloquer l'échec"), fen: e.ecrireFen(p), cases: [...new Set(blocage(p)[2].map((c) => c.vers))].sort((a, b) => a - b), reperes: true };
}
/** Les cases vides qu'un pion d'un camp attaque. */
export const gardeesParPions = (p, camp) => [...p.cases.keys()].filter((n) => !p.cases[n] && [n + 8 * camp - 1, n + 8 * camp + 1].some((m) => p.cases[m] === camp * PION && Math.abs((m % 8) - (n % 8)) === 1));
function gardePions(h, niveau, i) {
  const camp = niveau && h() < 0.5 ? 1 : -1, p = chercher(() => structure(h, niveau), (q) => { const n = gardeesParPions(q, camp).length; return n > 2 && n < 9 && ecart(e.caseRoi(q, 1), e.caseRoi(q, -1)) > 1; }); if (!p) return null;
  const l = gardeesParPions(p, camp);
  if (i % 2 === 0) return { genre: "ech-cases", consigne: camp < 0 ? T("Touche toutes les cases vides que les pions noirs attaquent") : T("Touche toutes les cases vides que les pions blancs attaquent"), fen: e.ecrireFen(p), cases: l, reperes: true };
  const oui = h() < 0.5, n = tirer(h, oui ? l : [...p.cases.keys()].filter((x) => x > 7 && x < 56 && !p.cases[x] && !l.includes(x)));
  return qcm(h, { consigne: camp < 0 ? T("Si tu mets une pièce blanche sur la case marquée, un pion noir peut-il la prendre ?") : T("Si tu mets une pièce noire sur la case marquée, un pion blanc peut-il la prendre ?"), visuel: tableau(p, { marques: [n] }), bonne: OUI_NON[Number(!oui)], leurres: OUI_NON, ordre: true });
}
const toursDe = (p) => [...p.cases.keys()].filter((n) => p.cases[n] === TOUR);
/** Ce qui sépare les deux tours : une liste de cases, ou null si elles ne sont pas sur la même ligne. */
export const separees = (p) => { const [a, b] = toursDe(p); return ligneDe(a, b) === 1 ? dedans(a, b).filter((n) => p.cases[n]) : null; };
function deuxTours(h, niveau) {
  const p = melee(h, niveau); p.cases = p.cases.map((x) => (x === TOUR ? 0 : x));
  const libre = (l) => l.filter((n) => !p.cases[n]), a = tirer(h, libre([...p.cases.keys()])); p.cases[a] = TOUR;
  const b = tirer(h, libre([...p.cases.keys()].filter((n) => (h() < 0.85 ? ligneDe(a, n) === 1 && ecart(a, n) > 1 : ligneDe(a, n) !== 1)))); if (b !== undefined) p.cases[b] = TOUR;
  return p;
}
function toursReliees(h, niveau, i) {
  const oui = h() < 0.5, k = entre(h, 0, 3), l = (q) => separees(q)?.length, convient = [(q) => (l(q) === 0) === oui, (q) => l(q) === k, (q) => l(q) > 0][i % 3];
  const p = chercher(() => deuxTours(h, niveau + 1), (q) => toursDe(q).length === 2 && attaqueNulle(q) && convient(q), 3000); if (!p) return null;
  if (i % 3 === 0) return qcm(h, { consigne: T("Tes deux tours se protègent-elles l'une l'autre ?"), visuel: tableau(p, { marques: toursDe(p) }), bonne: OUI_NON[Number(!oui)], leurres: OUI_NON, ordre: true });
  if (i % 3 === 1) return qcm(h, { consigne: T("Combien de pièces, pions compris, y a-t-il entre tes deux tours ?"), visuel: tableau(p, { marques: toursDe(p) }), bonne: k, leurres: [0, 1, 2, 3], ordre: true });
  return { genre: "ech-cases", consigne: T("Touche tout ce qui empêche tes deux tours de se protéger"), fen: e.ecrireFen(p), cases: separees(p), reperes: true };
}
const attaqueNulle = (p) => ecart(e.caseRoi(p, 1), e.caseRoi(p, -1)) > 1 && !e.enEchec(p, 1) && !e.enEchec(p, -1);
/** Les cavaliers et les fous d'un camp encore sur leur case de départ. */
export const auDepart = (p, camp) => [[1, CAVALIER], [2, FOU], [5, FOU], [6, CAVALIER]].map(([c, x]) => [camp > 0 ? 56 + c : c, camp * x]).filter(([n, x]) => p.cases[n] === x).map(([n]) => n);
const QUI = [T("Les blancs"), T("Les noirs"), T("Personne : il y a égalité")];
const sortir = (lignes) => (h, niveau, i) => {
  const l = Object.values(lignes()).flatMap(([, , , suites]) => suites), voulu = entre(h, 0, 2), combien = entre(h, 0, 4), camp = niveau && h() < 0.5 ? -1 : 1;
  const p = chercher(() => { const suite = tirer(h, l).split(" "); let q = e.lireFen(e.DEPART); for (const x of suite.slice(0, entre(h, 4, suite.length))) q = e.jouer(q, e.coupsLegaux(q).find((c) => e.nomCase(c.de) + e.nomCase(c.vers) === x)); return q; }, (q) => { const [a, b] = [1, -1].map((c) => auDepart(q, c).length); return i % 3 === 2 ? (a > b ? 1 : a < b ? 0 : 2) === voulu : i % 3 === 1 ? auDepart(q, camp).length === combien : auDepart(q, camp).length > 0; }, 200); if (!p) return null;
  if (i % 3 === 0) return { genre: "ech-cases", consigne: camp > 0 ? T("Touche tous les cavaliers et les fous blancs encore sur leur case de départ") : T("Touche tous les cavaliers et les fous noirs encore sur leur case de départ"), fen: e.ecrireFen(p), cases: auDepart(p, camp), reperes: true };
  if (i % 3 === 1) return qcm(h, { consigne: camp > 0 ? T("Combien de cavaliers et de fous blancs sont encore sur leur case de départ ?") : T("Combien de cavaliers et de fous noirs sont encore sur leur case de départ ?"), visuel: tableau(p), bonne: auDepart(p, camp).length, leurres: [0, 1, 2, 3, 4], ordre: true });
  return qcm(h, { consigne: T("Quel camp a le moins de cavaliers et de fous encore sur leur case de départ ?"), visuel: tableau(p), bonne: QUI[voulu], leurres: QUI, ordre: true });
};

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_SEXIES = {
  centre: ["La partie du centre", 1, 5, ["e2e4 e7e5 d2d4 e5d4 d1d4 b8c6 d4e3 g8f6 b1c3 f8b4 c1d2 e8g8 e1c1 f8e8", "e2e4 e7e5 d2d4 e5d4 d1d4 b8c6 d4e3 d7d6 b1c3 g8f6 c1d2 f8e7 e1c1 e8g8", "e2e4 e7e5 d2d4 e5d4 d1d4 b8c6 d4e3 f8e7 b1c3 g8f6 c1d2 e8g8 e1c1 d7d6"]],
  elephant: ["Le gambit éléphant", -1, 4, ["e2e4 e7e5 g1f3 d7d5 e4d5 f8d6 d2d4 e5e4 f3e5 g8f6 b1c3 e8g8", "e2e4 e7e5 g1f3 d7d5 e4d5 f8d6 b1c3 g8f6 f1c4 e8g8 d2d3 h7h6 e1g1 a7a6", "e2e4 e7e5 g1f3 d7d5 f3e5 d5e4 d2d4 f8d6 b1c3 g8f6 f1c4 e8g8 e1g1 b8c6"]],
  torre: ["L'attaque Torre", 1, 5, ["d2d4 g8f6 g1f3 e7e6 c1g5 c7c5 e2e3 f8e7 b1d2 b7b6 c2c3 c8b7 f1d3 e8g8 e1g1", "d2d4 g8f6 g1f3 e7e6 c1g5 d7d5 e2e3 f8e7 b1d2 e8g8 f1d3 c7c5 c2c3 b7b6", "d2d4 g8f6 g1f3 e7e6 c1g5 h7h6 g5f6 d8f6 e2e4 d7d6 b1c3 b8d7 d1d2 a7a6 e1c1"]],
  vieilleindienne: ["La vieille défense indienne", -1, 4, ["d2d4 g8f6 c2c4 d7d6 b1c3 e7e5 g1f3 b8d7 e2e4 f8e7 f1e2 e8g8 e1g1 c7c6", "d2d4 g8f6 c2c4 d7d6 b1c3 e7e5 d4e5 d6e5 d1d8 e8d8 g1f3 f6d7", "d2d4 g8f6 c2c4 d7d6 g1f3 b8d7 b1c3 e7e5 c1g5 f8e7 e2e3 e8g8 d1c2 c7c6"]],
};

export const sectionsSexies = ({ problemes, ouverture, lignes }) => [
  ["Des réflexes utiles", [
    ["bloquer", "Bloquer un échec", "Quand une tour, un fou ou une dame donne échec de loin, tu peux placer une pièce sur la route. Contre un cavalier, c'est impossible.", bloquer],
    ["garde-pions", "Les cases gardées par les pions", "Un pion avance tout droit, mais il attaque en diagonale. Évite de poser une pièce sur une case qu'un pion adverse attaque.", gardePions],
  ]],
  ["Faire travailler ses pièces", [
    ["tours-reliees", "Les tours reliées", "Deux tours sur la même ligne, sans rien entre elles, se protègent l'une l'autre. On dit qu'elles sont reliées.", toursReliees],
    ["sortir-pieces", "Sortir ses pièces", "Au début, sors vite tes cavaliers et tes fous. Une pièce restée sur sa case de départ aide peu.", sortir(lignes)],
  ]],
  ["Regarder plus loin", [
    ["mat-prise", "Mat en prenant une pièce", "Regarde toutes les prises qui donnent échec. Prendre une pièce peut ouvrir une ligne ou enlever un défenseur.", problemes("matprise")],
    ["mat-diagonale", "Mat sur une diagonale", "Une dame ou un fou peut faire mat de loin, le long d'une diagonale. Les longues lignes sont faciles à oublier.", problemes("matdiagonale")],
  ]],
  ["D'autres façons de commencer", [
    ["ouv-centre", "La partie du centre", "Les blancs ouvrent le centre dès le deuxième coup et reprennent avec la dame. Elle va ensuite en e3, et le grand roque suit souvent.", ouverture("centre")],
    ["ouv-elephant", "Le gambit éléphant", "Au deuxième coup, les noirs attaquent aussitôt e4 avec le pion d. Ils donnent un pion pour sortir vite leurs pièces.", ouverture("elephant")],
    ["ouv-torre", "L'attaque Torre", "Les blancs avancent le pion d, sortent le cavalier en f3, puis placent leur fou en g5. Leur plan est simple et solide.", ouverture("torre")],
    ["ouv-vieille-indienne", "La vieille défense indienne", "Les noirs jouent d6 et e5, et leur fou va souvent en e7. Leur position est solide, mais un peu serrée.", ouverture("vieilleindienne")],
  ]],
];
