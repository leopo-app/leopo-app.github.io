// Pièces sans défense, batteries, cases du centre, opposition éloignée, deux mats aidés par un pion et quatre ouvertures : la suite du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, qcm } from "./outils.js";
import { chercher, melee, calme, poser, visent } from "./echecs-plus.js";

const { PION, FOU, TOUR, DAME, ROI } = e;
const tableau = (p, plus = {}) => ({ type: "echiquier", fen: e.ecrireFen(p), ...plus });
const OUI_NON = [T("Oui"), T("Non")];

/* ---------- Voir comment les pièces s'aident ---------- */

/** Les pièces et les pions d'un camp que rien ne défend. Le roi ne compte pas. */
export const libres = (p, camp) => [...p.cases.keys()].filter((n) => p.cases[n] * camp > 0 && p.cases[n] !== camp * ROI && !visent(p, n, camp).length);
function sansDefense(h, niveau, i) {
  const compter = i % 3 === 2, camp = !compter && niveau && h() < 0.5 ? -1 : 1, voulu = entre(h, 0, 3);
  const p = chercher(() => melee(h, niveau), (q) => { const n = calme(q) && libres(q, camp).length; return compter ? n === voulu : n > 0 && n < 4; });
  if (!p) return null;
  if (compter) return qcm(h, { consigne: T("À part le roi, combien de pièces blanches, pions compris, ne sont défendues par rien ?"), visuel: tableau(p), bonne: voulu, leurres: [0, 1, 2, 3], ordre: true });
  return { genre: "ech-cases", consigne: camp > 0 ? T("À part le roi, touche toutes les pièces blanches que rien ne défend, pions compris") : T("À part le roi, touche toutes les pièces noires que rien ne défend, pions compris"), fen: e.ecrireFen(p), cases: libres(p, camp), reperes: true };
}
/** La ligne qui passe par deux cases : 1 pour une colonne ou une rangée, 2 pour une diagonale, 0 sinon. */
export const ligneDe = (a, b) => { const x = Math.abs((a % 8) - (b % 8)), y = Math.abs((a >> 3) - (b >> 3)); return !x || !y ? 1 : x === y ? 2 : 0; };
/** Les cases strictement entre deux cases d'une même ligne. */
export const dedans = (a, b) => { const n = Math.max(Math.abs((a % 8) - (b % 8)), Math.abs((a >> 3) - (b >> 3))); return Array.from({ length: n - 1 }, (_, k) => a + ((b - a) / n) * (k + 1)); };
const file = { 1: [TOUR, DAME], 2: [FOU, DAME] };
export const enBatterie = (p, a, b) => { const l = ligneDe(a, b); return l > 0 && [a, b].every((n) => file[l].includes(p.cases[n])) && dedans(a, b).every((n) => !p.cases[n]); };
const longues = (p) => [...p.cases.keys()].filter((n) => [FOU, TOUR, DAME].includes(p.cases[n]));
const paires = (p) => { const l = longues(p); return l.flatMap((a, k) => l.slice(k + 1).map((b) => [a, b])).filter(([a, b]) => ligneDe(a, b)); };
export const batteries = (p) => paires(p).filter(([a, b]) => enBatterie(p, a, b));
function batterie(h, niveau, i) {
  if (i % 2) {
    const voulu = h() < 0.5; let deux;
    const p = chercher(() => melee(h, niveau), (q) => { if (!calme(q)) return false; const l = paires(q).filter(([a, b]) => enBatterie(q, a, b) === voulu); return l.length > 0 && (deux = tirer(h, l)); });
    return p && qcm(h, { consigne: T("Les deux pièces marquées forment-elles une batterie ?"), visuel: tableau(p, { marques: deux }), bonne: OUI_NON[Number(!voulu)], leurres: OUI_NON, ordre: true });
  }
  const p = chercher(() => melee(h, niveau), (q) => calme(q) && batteries(q).length === 1, 1500);
  return p && { genre: "ech-cases", consigne: T("Touche les deux pièces blanches qui forment une batterie"), fen: e.ecrireFen(p), cases: batteries(p)[0], reperes: true };
}

/* ---------- Le centre et les rois ---------- */

export const CENTRE = [27, 28, 35, 36];
export const tenues = (p, camp) => CENTRE.filter((n) => visent(p, n, camp).length);
function centre(h, niveau, i) {
  const camp = niveau && h() < 0.5 ? -1 : 1;
  if (i % 2) {
    const voulu = entre(h, 0, 4), p = chercher(() => melee(h, niveau), (q) => calme(q) && tenues(q, camp).length === voulu);
    return p && qcm(h, { consigne: camp > 0 ? T("Combien de cases du centre les blancs contrôlent-ils ?") : T("Combien de cases du centre les noirs contrôlent-ils ?"), visuel: tableau(p, { marques: CENTRE }), bonne: voulu, leurres: [0, 1, 2, 3, 4], ordre: true });
  }
  const p = chercher(() => melee(h, niveau), (q) => { const n = calme(q) && tenues(q, camp).length; return n > 0 && n < 4; });
  return p && { genre: "ech-cases", consigne: camp > 0 ? T("Touche toutes les cases du centre (d4, e4, d5 et e5) que les blancs contrôlent") : T("Touche toutes les cases du centre (d4, e4, d5 et e5) que les noirs contrôlent"), fen: e.ecrireFen(p), cases: tenues(p, camp), reperes: true };
}
/** Trois ou cinq cases entre les rois, sur la même colonne ou la même rangée. */
export const deLoin = (a, b) => ligneDe(a, b) === 1 && [3, 5].includes(dedans(a, b).length);
/** Des cases de même couleur sans être en face : d'autres sortes d'opposition, on les évite. */
const ambigu = (a, b) => !deLoin(a, b) && [(a % 8) - (b % 8), (a >> 3) - (b >> 3)].every((d) => d % 2 === 0);
function oppositionLoin(h, niveau, i) {
  const deux = () => { const a = entre(h, 0, 63), b = entre(h, 0, 63); return a === b ? null : [a, b]; }, position = ([a, b]) => poser([[ROI, a], [-ROI, b]]);
  if (i % 3 === 0) { const l = chercher(deux, (x) => x && ligneDe(...x) === 1 && dedans(...x).length > 0); return l && qcm(h, { consigne: T("Combien de cases y a-t-il entre les deux rois ?"), visuel: tableau(position(l)), bonne: dedans(...l).length, leurres: [1, 2, 3, 4, 5, 6], ordre: true }); }
  if (i % 3 === 1) {
    const voulu = h() < 0.5, l = chercher(deux, (x) => x && dedans(...x).length > 1 && deLoin(...x) === voulu && !ambigu(...x) && (niveau || ligneDe(...x) === 1));
    return l && qcm(h, { consigne: T("Les deux rois sont-ils en opposition éloignée ?"), visuel: tableau(position(l)), bonne: OUI_NON[Number(!voulu)], leurres: OUI_NON, ordre: true });
  }
  const vont = ([a, b]) => e.coupsLegaux(position([a, b])).filter((c) => c.de === a), l = chercher(deux, (x) => x && calme(position(x)) && !deLoin(...x) && vont(x).filter((c) => deLoin(c.vers, x[1])).length === 1 && !vont(x).some((c) => ambigu(c.vers, x[1])));
  if (!l) return null;
  const c = vont(l).find((x) => deLoin(x.vers, l[1]));
  return { genre: "ech-coup", consigne: T("Mets ton roi en opposition éloignée avec le roi noir"), fen: e.ecrireFen(position(l)), but: "exact", coups: [[c.de, c.vers]] };
}

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_QUATER = {
  larsen: ["L'ouverture Larsen", 1, 1, ["b2b3 e7e5 c1b2 b8c6 e2e3 d7d5 f1b5 f8d6 f2f4 d8h4 g2g3 h4e7 g1f3", "b2b3 d7d5 c1b2 g8f6 e2e3 e7e6 g1f3 f8e7 f1e2 e8g8 e1g1 c7c5", "b2b3 g8f6 c1b2 g7g6 g1f3 f8g7 g2g3 e8g8 f1g2 d7d6 e1g1"]],
  blackmar: ["Le gambit Blackmar-Diemer", 1, 5, ["d2d4 d7d5 e2e4 d5e4 b1c3 g8f6 f2f3 e4f3 g1f3 g7g6 f1c4 f8g7 e1g1 e8g8", "d2d4 d7d5 e2e4 d5e4 b1c3 g8f6 f2f3 e4f3 g1f3 c8g4 h2h3 g4f3 d1f3 c7c6 c1e3 e7e6 f1d3", "d2d4 d7d5 e2e4 d5e4 b1c3 g8f6 f2f3 e4f3 g1f3 e7e6 c1g5 f8e7 f1d3"]],
  owen: ["La défense Owen", -1, 2, ["e2e4 b7b6 d2d4 c8b7 f1d3 e7e6 g1f3 c7c5 c2c3 g8f6 d1e2 f8e7 e1g1 b8c6", "e2e4 b7b6 d2d4 c8b7 b1c3 e7e6 g1f3 f8b4 f1d3 g8f6 d1e2 d7d5", "e2e4 b7b6 d2d4 c8b7 f2f3 e7e6 c1e3 d7d5 e4e5 c7c5 c2c3 b8c6"]],
  tchigorine: ["La défense Tchigorine", -1, 4, ["d2d4 d7d5 c2c4 b8c6 b1c3 d5c4 g1f3 g8f6 e2e4 c8g4 c1e3 e7e6 f1c4 f8b4", "d2d4 d7d5 c2c4 b8c6 g1f3 c8g4 c4d5 g4f3 g2f3 d8d5 e2e3 e7e5 b1c3 f8b4", "d2d4 d7d5 c2c4 b8c6 c4d5 d8d5 e2e3 e7e5 b1c3 f8b4 c1d2 b4c3"]],
};

export const sectionsQuater = ({ problemes, ouverture }) => [
  ["Voir comment les pièces s'aident", [
    ["sans-defense", "Les pièces sans défense", "Une pièce que rien ne défend est une cible, même si personne ne l'attaque encore. Repère-les dans les deux camps.", sansDefense],
    ["batterie", "La batterie", "Deux pièces alignées, sans rien entre elles, forment une batterie si elles avancent toutes les deux sur cette ligne. Deux tours sur une colonne, par exemple.", batterie],
  ]],
  ["Le centre et les rois", [
    ["centre", "Contrôler le centre", "Le centre, ce sont les cases d4, e4, d5 et e5. Une pièce contrôle une case si elle pourrait y prendre. Un pion contrôle donc les deux cases en diagonale devant lui, pas celle juste devant.", centre],
    ["opposition-loin", "L'opposition éloignée", "Deux rois sur la même colonne ou la même rangée, avec trois ou cinq cases entre eux, sont en opposition éloignée. Quand les rois se rapprochent, elle devient l'opposition simple.", oppositionLoin],
  ]],
  ["Des mats aidés par un pion", [
    ["mat-fou-pion", "Le fou et le pion", "Le fou donne l'échec de loin. Le pion ferme une case de fuite ou protège le fou.", problemes("foupion")],
    ["mat-cavalier-pion", "Le cavalier et le pion", "Le cavalier donne un échec qu'on ne peut pas bloquer. Le pion ferme une case de fuite ou protège le cavalier.", problemes("cavalierpion")],
  ]],
  ["Des ouvertures peu jouées", [
    ["ouv-larsen", "L'ouverture Larsen", "Les blancs avancent le pion b d'une case. Leur fou va en b2 et vise le centre de loin.", ouverture("larsen")],
    ["ouv-blackmar", "Le gambit Blackmar-Diemer", "Les blancs donnent le pion e4, puis poussent en f3 pour ouvrir des lignes et sortir vite leurs pièces.", ouverture("blackmar")],
    ["ouv-owen", "La défense Owen", "Les noirs avancent le pion b d'une case. Leur fou va en b7 et vise le pion e4.", ouverture("owen")],
    ["ouv-tchigorine", "La défense Tchigorine", "Contre le gambit dame, les noirs sortent tout de suite leur cavalier en c6 au lieu de protéger le pion d5.", ouverture("tchigorine")],
  ]],
];
