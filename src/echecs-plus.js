// Structures de pions, attaquants et défenseurs : la suite du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, qcm } from "./outils.js";

const { PION, CAVALIER, FOU, TOUR, DAME, ROI } = e;
const VIDE = "8/8/8/8/8/8/8/8 w - - 0 1";
export const poser = (pieces) => { const p = e.lireFen(VIDE), cases = p.cases.slice(); for (const [x, n] of pieces) cases[n] = x; return { ...p, cases }; };
const colonne = (n) => n % 8, rangee = (n) => n >> 3;
const pions = (p, camp) => [...p.cases.keys()].filter((n) => p.cases[n] === camp * PION);

/** Aucun pion adverse devant lui, ni sur sa colonne ni sur les deux voisines. */
export const passes = (p, camp) => pions(p, camp).filter((n) => !pions(p, -camp).some((m) => Math.abs(colonne(m) - colonne(n)) < 2 && (rangee(n) - rangee(m)) * camp > 0));
/** Aucun pion de son camp sur les deux colonnes voisines. */
export const isoles = (p, camp) => pions(p, camp).filter((n) => !pions(p, camp).some((m) => Math.abs(colonne(m) - colonne(n)) === 1));
/** Un autre pion de son camp sur la même colonne. */
export const doubles = (p, camp) => pions(p, camp).filter((n) => pions(p, camp).some((m) => m !== n && colonne(m) === colonne(n)));
/** Les groupes de pions sur des colonnes qui se touchent, chacun donné par ses colonnes. */
export function groupes(p, camp) {
  const l = [];
  for (const c of [...new Set(pions(p, camp).map(colonne))].sort()) if (l.length && l.at(-1).at(-1) === c - 1) l.at(-1).push(c); else l.push([c]);
  return l;
}
/** Les cases des pièces d'un camp qui attaquent une case. Une pièce cachée derrière une autre ne compte pas. */
export const visent = (p, n, camp) => [...p.cases.keys()].filter((s) => p.cases[s] * camp > 0 && e.attaquee(p.cases.map((x, k) => (k !== s && x * camp > 0 ? -camp * PION : x)), n, camp));

/** Des pions sur les rangées 2 à 7 et deux rois au fond, loin l'un de l'autre. */
export function structure(h, niveau) {
  const l = [[ROI, entre(h, 57, 62)], [-ROI, entre(h, 1, 6)]], prises = new Set();
  for (const camp of [1, -1]) for (let k = 0; k < 4 + niveau; k++) {
    const n = entre(h, camp > 0 ? 24 : 8, camp > 0 ? 55 : 39);
    if (!prises.has(n)) { prises.add(n); l.push([camp * PION, n]); }
  }
  return poser(l);
}
export const chercher = (faire, bonne, essais = 600) => { for (let i = 0; i < essais; i++) { const p = faire(); if (bonne(p)) return p; } return null; };
const toucher = (trouver, blancs, noirs) => (h, niveau) => {
  const camp = niveau && h() < 0.5 ? -1 : 1, p = chercher(() => structure(h, niveau), (q) => { const n = trouver(q, camp).length; return n > 0 && n < pions(q, camp).length && n <= 2 + niveau; });
  return p && { genre: "ech-cases", consigne: camp > 0 ? blancs : noirs, fen: e.ecrireFen(p), cases: trouver(p, camp), reperes: true };
};
const compterGroupes = (h, niveau) => {
  const p = chercher(() => structure(h, niveau), (q) => { const n = groupes(q, 1).length; return n > 0 && n < 5; });
  return p && qcm(h, { consigne: T("Combien de groupes de pions ont les blancs ?"), visuel: { type: "echiquier", fen: e.ecrireFen(p) }, bonne: groupes(p, 1).length, leurres: [1, 2, 3, 4], ordre: true });
};

const ecart = (a, b) => Math.max(Math.abs(rangee(a) - rangee(b)), Math.abs(colonne(a) - colonne(b)));
export function melee(h, niveau) {
  const p = poser([[ROI, entre(h, 57, 62)], [-ROI, entre(h, 1, 6)]]);
  for (const camp of [1, -1]) for (let k = 0; k < 4 + niveau; k++) {
    const x = tirer(h, [PION, PION, CAVALIER, FOU, TOUR, DAME]), n = entre(h, x === PION ? 8 : 0, x === PION ? 55 : 63);
    if (!p.cases[n]) p.cases[n] = camp * x;
  }
  return p;
}
export const calme = (p) => ecart(e.caseRoi(p, 1), e.caseRoi(p, -1)) > 1 && !e.enEchec(p, 1) && !e.enEchec(p, -1);
function compterAttaquants(h, niveau, i) {
  const defendue = i % 3 === 2, voulu = defendue ? h() < 0.5 : entre(h, niveau ? 1 : 0, 2 + (niveau > 0)); let cible;
  const p = chercher(() => melee(h, niveau), (q) => {
    if (!calme(q)) return false;
    cible = tirer(h, [...q.cases.keys()].filter((n) => (defendue || niveau ? q.cases[n] < 0 && q.cases[n] !== -ROI : !q.cases[n] && n > 7 && n < 56)));
    return cible !== undefined && (defendue ? visent(q, cible, -1).length > 0 === voulu && visent(q, cible, 1).length > 0 : visent(q, cible, 1).length === voulu);
  });
  if (!p) return null;
  const visuel = { type: "echiquier", fen: e.ecrireFen(p), marques: [cible] };
  if (defendue) return qcm(h, { consigne: T("Les noirs défendent-ils la case marquée ?"), visuel, bonne: T(voulu ? "Oui" : "Non"), leurres: [T("Oui"), T("Non")], ordre: true });
  return qcm(h, { consigne: T("Combien de pièces blanches, pions compris, attaquent la case marquée ?"), visuel, bonne: voulu, leurres: [0, 1, 2, 3], ordre: true });
}

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_PLUS = {
  ecossaise: ["La partie écossaise", 1, 5, ["e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 d4c6 b7c6 e4e5 d8e7 d1e2 f6d5 c2c4", "e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 f8c5 c1e3 d8f6 c2c3 g8e7 f1c4", "e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 d7d6 b1c3 g8f6 f1e2 f8e7 e1g1 e8g8"]],
  quatrecavaliers: ["Les quatre cavaliers", 1, 6, ["e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1b5 f8b4 e1g1 e8g8 d2d3 d7d6 c1g5", "e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1b5 c6d4 f3d4 e5d4 e4e5 d4c3 e5f6 d8f6 d2c3", "e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1b5 d7d6 d2d4 c8d7 e1g1 e5d4 f3d4 f8e7"]],
  anglaise: ["L'ouverture anglaise", 1, 1, ["c2c4 e7e5 b1c3 g8f6 g1f3 b8c6 g2g3 d7d5 c4d5 f6d5 f1g2 d5b6 e1g1", "c2c4 g8f6 b1c3 g7g6 g2g3 f8g7 f1g2 e8g8 g1f3 d7d6 e1g1", "c2c4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7 g1f3 g8f6 e1g1 e8g8"]],
  scandinave: ["La défense scandinave", -1, 2, ["e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c7c6 f1c4 c8f5", "e2e4 d7d5 e4d5 d8d5 d2d4 g8f6 g1f3 c8g4 f1e2 b8c6", "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 g1f3 c7c5 c2c3 b8c6"]],
  nimzo: ["La défense nimzo-indienne", -1, 6, ["d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 e2e3 e8g8 f1d3 d7d5 g1f3 c7c5 e1g1 b8c6", "d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 d1c2 e8g8 a2a3 b4c3 c2c3 b7b6 c1g5 c8b7", "d2d4 g8f6 c2c4 e7e6 b1c3 f8b4 a2a3 b4c3 b2c3 c7c5 e2e3 b8c6"]],
};

const alterner = (...f) => (h, niveau, i) => f[i % f.length](h, niveau, i);
/** « problemes » et « ouverture » viennent de cours-echecs.js, qui possède le recueil et les suites. */
export const sectionsPlus = ({ problemes, ouverture }) => [
  ["Les pions", [
    ["pions-passes", "Le pion passé", "Un pion est passé si aucun pion adverse ne peut plus l'arrêter : ni devant lui, ni sur les deux colonnes voisines.", toucher(passes, T("Touche tous les pions blancs passés"), T("Touche tous les pions noirs passés"))],
    ["pions-isoles", "Le pion isolé", "Un pion isolé n'a aucun pion ami sur les colonnes voisines. Il ne peut être défendu que par des pièces.", alterner(toucher(isoles, T("Touche tous les pions blancs isolés"), T("Touche tous les pions noirs isolés")), toucher(isoles, T("Touche tous les pions blancs isolés"), T("Touche tous les pions noirs isolés")), compterGroupes)],
    ["pions-doubles", "Les pions doublés", "Deux pions du même camp sur la même colonne sont doublés. Ils se gênent et ne peuvent pas se défendre l'un l'autre.", toucher(doubles, T("Touche tous les pions blancs doublés"), T("Touche tous les pions noirs doublés"))],
  ]],
  ["L'attaque", [
    ["attaquants", "Compter les attaquants", "Avant une prise, compte les pièces et les pions qui attaquent la case, puis ceux qui la défendent.", compterAttaquants],
    ["mat-cavalier", "Mat avec le cavalier", "Un cavalier saute par-dessus les pièces : on ne peut pas bloquer son échec. Un roi coincé par ses propres pièces est donc en danger.", problemes("matcavalier")],
    ["sacrifice", "Le sacrifice", "Donner une pièce peut forcer le roi à aller là où le mat l'attend. Vérifie toutes les réponses avant de sacrifier.", problemes("sacrifice")],
    ["mat-en-trois", "Mat en trois coups", "Retire d'abord des cases au roi. Le bon premier coup n'est pas toujours un échec.", problemes("mat3")],
  ]],
  ["D'autres ouvertures", [
    ["ouv-ecossaise", "La partie écossaise", "Les blancs ouvrent le centre dès le troisième coup avec d4. Leurs pièces sortent vite et facilement.", ouverture("ecossaise")],
    ["ouv-quatre-cavaliers", "Les quatre cavaliers", "Chaque camp sort ses deux cavaliers. La position est équilibrée et suit tous les bons principes.", ouverture("quatrecavaliers")],
    ["ouv-anglaise", "L'ouverture anglaise", "Les blancs commencent par c4 et surveillent d5 de loin. Le fou va souvent en g2.", ouverture("anglaise")],
    ["ouv-scandinave", "La défense scandinave", "Les noirs attaquent e4 dès le premier coup avec d5. Leur dame sort tôt, mais trouve une bonne case en a5.", ouverture("scandinave")],
    ["ouv-nimzo", "La défense nimzo-indienne", "Le fou en b4 cloue le cavalier de c3 et empêche les blancs de jouer e4 tranquillement.", ouverture("nimzo")],
  ]],
];
