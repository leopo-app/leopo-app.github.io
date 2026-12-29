// Fourchettes de pion, pions qui gênent leur fou, défenseurs surchargés, courses de pions, deux mats et quatre ouvertures : la suite du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { chercher, melee, calme, poser, structure, visent } from "./echecs-plus.js";
import { foncee } from "./echecs-suite.js";

const { PION, CAVALIER, FOU, TOUR, DAME, ROI } = e;
const tableau = (p, plus = {}) => ({ type: "echiquier", fen: e.ecrireFen(p), ...plus });

/* ---------- Attaquer et défendre ---------- */

/** Les cases qu'un pion blanc attaque. */
export const devant = (n) => [n - 9, n - 7].filter((x) => x >= 0 && Math.abs((x % 8) - (n % 8)) === 1);
/** Les coups de pion blancs qui attaquent ensuite deux cases occupées par les noirs. */
const doubles = (p) => e.coupsLegaux(p).filter((c) => c.piece === PION && !c.promotion && devant(c.vers).filter((n) => p.cases[n] < 0).length === 2);
/** Les cases où un pion blanc avance et attaque deux pièces noires. */
export const fourches = (p) => doubles(p).filter((c) => !c.prise).map((c) => c.vers);
function fourchettePion(h, niveau) {
  const p = chercher(() => {
    const q = melee(h, niveau), but = entre(h, 1, 6) + 8 * entre(h, 2, 5), cases = q.cases.slice();
    if ([but, but + 8, ...devant(but)].some((n) => Math.abs(cases[n]) === ROI)) return null;
    cases[but] = 0; cases[but + 8] = PION; for (const n of devant(but)) cases[n] = -tirer(h, [CAVALIER, FOU, TOUR, DAME]);
    return { ...q, cases };
  }, (q) => q && calme(q) && doubles(q).length === 1 && fourches(q).length === 1);
  return p && { genre: "ech-cases", consigne: T("Touche la case où un pion blanc peut avancer pour attaquer deux pièces noires à la fois"), fen: e.ecrireFen(p), cases: fourches(p), reperes: true };
}
/** Pour chaque pièce noire, sauf le roi : ce qu'elle est seule à défendre. */
export function gardees(p) {
  const seules = new Map();
  for (const n of p.cases.keys()) if (p.cases[n] < 0 && p.cases[n] !== -ROI) { const l = visent(p, n, -1); if (l.length === 1) seules.set(l[0], [...(seules.get(l[0]) ?? []), n]); }
  return seules;
}
export const surcharges = (p) => [...gardees(p)].filter(([, l]) => l.length > 1).map(([n]) => n);
function surcharge(h, niveau) {
  const p = chercher(() => melee(h, niveau), (q) => { if (!calme(q)) return false; const l = surcharges(q); return l.length === 1 && ![-ROI, -PION].includes(q.cases[l[0]]) && gardees(q).get(l[0]).length === 2; }, 1500);
  return p && { genre: "ech-cases", consigne: T("Touche la pièce noire qui défend, toute seule, deux autres pièces ou pions"), fen: e.ecrireFen(p), cases: surcharges(p), reperes: true };
}

/* ---------- Bien placer ses pions ---------- */

/** Les pions blancs sur la même couleur que le fou blanc. */
export const genants = (p) => { const fou = p.cases.indexOf(FOU); return [...p.cases.keys()].filter((n) => p.cases[n] === PION && foncee(n) === foncee(fou)); };
function fouGene(h, niveau, i) {
  const p = chercher(() => { const q = structure(h, niveau + 1), cases = q.cases.slice(), n = entre(h, 32, 63); if (cases[n]) return null; cases[n] = FOU; return { ...q, cases }; }, (q) => { if (!q || !calme(q)) return false; const n = genants(q).length; return n > 0 && n < q.cases.filter((x) => x === PION).length; });
  if (!p) return null;
  if (i % 2) return { genre: "ech-cases", consigne: T("Touche tous les pions blancs qui sont sur la même couleur que ton fou"), fen: e.ecrireFen(p), cases: genants(p), reperes: true };
  const n = genants(p).length;
  return qcm(h, { consigne: T("Combien de pions blancs sont sur la même couleur que ton fou ?"), visuel: tableau(p), bonne: n, leurres: n < 4 ? [1, 2, 3, 4] : [n - 2, n - 1, n, n + 1], ordre: true });
}
/** Le nombre de coups qu'il faut à un pion seul pour arriver au bout. */
export const coupsJusquAuBout = (n, camp) => { const reste = camp > 0 ? n >> 3 : 7 - (n >> 3); return reste === 6 ? 5 : reste; };
const ARRIVE = [T("Le pion blanc"), T("Le pion noir")];
function course(h, niveau, i) {
  const voulu = h() < 0.5; let a, b, trait;
  const p = chercher(() => {
    a = entre(h, 0, 7); b = entre(h, 0, 7); if (Math.abs(a - b) < 2) return null;
    const libres = [0, 1, 2, 3, 4, 5, 6, 7].filter((c) => Math.abs(c - a) > 1 && Math.abs(c - b) > 1); if (!libres.length) return null;
    const c = tirer(h, libres); a += 8 * entre(h, 2, 6); b += 8 * entre(h, 1, 5); trait = niveau && h() < 0.5 ? -1 : 1;
    const [n, m] = melanger(h, [c, c + 56]); return { ...poser([[PION, a], [-PION, b], [ROI, n], [-ROI, m]]), trait };
  }, (q) => { if (!q || !calme(q)) return false; const [x, y] = [coupsJusquAuBout(a, 1), coupsJusquAuBout(b, -1)]; return Math.abs(x - y) < 3 && (i % 3 === 2 || (trait > 0 ? x <= y : x < y) === voulu); }, 2000);
  if (!p) return null;
  if (i % 3 === 2) { const n = coupsJusquAuBout(a, 1); return qcm(h, { consigne: T("Rien n'arrête ton pion. En combien de coups arrive-t-il au bout ?"), visuel: tableau({ ...p, trait: 1 }), bonne: n, leurres: [2, 3, 4, 5, 6], ordre: true }); }
  return qcm(h, { consigne: trait > 0 ? T("Les blancs jouent. Chaque camp avance seulement son pion. Lequel arrive au bout le premier ?") : T("Les noirs jouent. Chaque camp avance seulement son pion. Lequel arrive au bout le premier ?"), visuel: tableau(p), bonne: ARRIVE[Number(!voulu)], leurres: ARRIVE, ordre: true });
}

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_TER = {
  moderne: ["La défense moderne", -1, 4, ["e2e4 g7g6 d2d4 f8g7 b1c3 d7d6 c1e3 a7a6 d1d2 b7b5", "e2e4 g7g6 d2d4 f8g7 g1f3 d7d6 f1e2 g8f6 b1c3 e8g8", "e2e4 g7g6 d2d4 f8g7 c2c4 d7d6 b1c3 b8c6 c1e3 e7e5 d4d5 c6d4"]],
  colle: ["Le système Colle", 1, 7, ["d2d4 d7d5 g1f3 g8f6 e2e3 e7e6 f1d3 c7c5 c2c3 b8c6 b1d2 f8d6 e1g1 e8g8 d4c5 d6c5 e3e4", "d2d4 d7d5 g1f3 g8f6 e2e3 e7e6 f1d3 f8e7 b1d2 e8g8 e1g1 c7c5 c2c3 b8c6 d4c5 e7c5 e3e4", "d2d4 d7d5 g1f3 g8f6 e2e3 e7e6 f1d3 b8d7 e1g1 f8d6 b1d2 e8g8 e3e4"]],
  morra: ["Le gambit Morra", 1, 5, ["e2e4 c7c5 d2d4 c5d4 c2c3 d4c3 b1c3 b8c6 g1f3 d7d6 f1c4 e7e6 e1g1 g8f6 d1e2 f8e7 f1d1", "e2e4 c7c5 d2d4 c5d4 c2c3 g8f6 e4e5 f6d5 g1f3 b8c6 c3d4 d7d6 f1c4", "e2e4 c7c5 d2d4 c5d4 c2c3 d7d5 e4d5 d8d5 c3d4 g8f6 b1c3"]],
  albin: ["Le contre-gambit Albin", -1, 4, ["d2d4 d7d5 c2c4 e7e5 d4e5 d5d4 g1f3 b8c6 g2g3 c8e6 b1d2 d8d7 f1g2 g8e7", "d2d4 d7d5 c2c4 e7e5 d4e5 d5d4 e2e3 f8b4 c1d2 d4e3 f2e3 d8h4 g2g3 h4e4", "d2d4 d7d5 c2c4 e7e5 c4d5 d8d5 d4e5 d5d1 e1d1 b8c6"]],
};

export const sectionsTer = ({ problemes, ouverture }) => [
  ["Attaquer et défendre", [
    ["fourchette-pion", "La fourchette de pion", "Un pion attaque en diagonale, une case devant lui, à gauche et à droite. S'il attaque deux pièces, l'adversaire n'en sauve souvent qu'une.", fourchettePion],
    ["surcharge", "Le défenseur surchargé", "Une pièce qui défend seule deux autres pièces a trop de travail. Si elle doit prendre d'un côté, elle abandonne souvent l'autre.", surcharge],
  ]],
  ["Bien utiliser ses pions", [
    ["fou-gene", "Le fou gêné par ses pions", "Ton fou reste toujours sur la même couleur. Tes pions placés sur cette couleur lui barrent la route : mets-les plutôt sur l'autre.", fouGene],
    ["course-pions", "La course des pions", "Compte les coups de chaque pion jusqu'au bout. Si les deux nombres sont égaux, celui qui joue en premier arrive en premier.", course],
  ]],
  ["D'autres mats à deux", [
    ["mat-tour-pion", "La tour et le pion", "Le pion protège la tour. Elle peut alors donner échec tout près du roi.", problemes("tourpion")],
    ["mat-fou-cavalier", "Le fou et le cavalier", "L'un donne l'échec, l'autre ferme une case de fuite ou protège son partenaire.", problemes("foucavalier")],
  ]],
  ["Des ouvertures à surprise", [
    ["ouv-moderne", "La défense moderne", "Les noirs laissent les blancs prendre le centre, puis l'attaquent de loin avec leur fou en g7.", ouverture("moderne")],
    ["ouv-colle", "Le système Colle", "Les blancs construisent un mur de pions en c3, d4 et e3. Une fois leurs pièces sorties, ils poussent le pion e en e4.", ouverture("colle")],
    ["ouv-morra", "Le gambit Morra", "Contre la défense sicilienne, les blancs donnent un pion pour sortir leurs pièces très vite.", ouverture("morra")],
    ["ouv-albin", "Le contre-gambit Albin", "Les noirs donnent le pion e5. Si les blancs le prennent, le pion noir avance en d4, où il les gêne.", ouverture("albin")],
  ]],
];
