// Pions arriérés, trous, cases sûres, chemins de la tour et du fou, deux sortes de mats et quatre ouvertures : la suite du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, qcm } from "./outils.js";
import { chercher, melee, calme, poser, structure } from "./echecs-plus.js";
import { dedans, ligneDe } from "./echecs-quater.js";

const { PION, CAVALIER, FOU, TOUR, DAME, ROI } = e;
const tableau = (p, plus = {}) => ({ type: "echiquier", fen: e.ecrireFen(p), ...plus });
const OUI_NON = [T("Oui"), T("Non")];
const colonne = (n) => n % 8, rangee = (n) => n >> 3, pions = (p, camp) => [...p.cases.keys()].filter((n) => p.cases[n] === camp * PION);

/* ---------- Les points faibles ---------- */

/** Les pions du même camp sur les deux colonnes d'à côté. */
export const voisinsDe = (p, n) => pions(p, Math.sign(p.cases[n])).filter((m) => Math.abs(colonne(m) - colonne(n)) === 1);
/** Parmi eux, ceux qui sont à côté ou derrière : ils peuvent encore aider. */
export const soutiens = (p, n) => voisinsDe(p, n).filter((m) => (rangee(m) - rangee(n)) * p.cases[n] >= 0);
/** Les pions adverses qui contrôlent la case devant ce pion. */
export const gardiens = (p, n) => { const camp = Math.sign(p.cases[n]), d = n - 8 * camp; return pions(p, -camp).filter((m) => Math.abs(colonne(m) - colonne(d)) === 1 && rangee(d) - rangee(m) === camp); };
export const arrieres = (p, camp) => pions(p, camp).filter((n) => voisinsDe(p, n).length && !soutiens(p, n).length && gardiens(p, n).length);
function pionsArrieres(h, niveau, i) {
  const camp = niveau && h() < 0.5 ? -1 : 1;
  if (i % 2) {
    const voulu = h() < 0.5; let n;
    const p = chercher(() => structure(h, niveau), (q) => { const l = arrieres(q, camp), autres = pions(q, camp).filter((x) => !l.includes(x)); return (voulu ? l : autres).length > 0 && ((n = tirer(h, voulu ? l : autres)), true); });
    return p && qcm(h, { consigne: T("Le pion marqué est-il un pion arriéré ?"), visuel: tableau(p, { marques: [n] }), bonne: OUI_NON[Number(!voulu)], leurres: OUI_NON, ordre: true });
  }
  const p = chercher(() => structure(h, niveau), (q) => arrieres(q, camp).length > 0 && calme(q), 1500);
  return p && { genre: "ech-cases", consigne: camp > 0 ? T("Touche tous les pions blancs arriérés") : T("Touche tous les pions noirs arriérés"), fen: e.ecrireFen(p), cases: arrieres(p, camp), reperes: true };
}
/** Les cases de la troisième rangée d'un camp qu'aucun de ses pions ne peut plus défendre. */
export const gardesDe = (p, camp) => pions(p, camp).filter((n) => rangee(n) === (camp > 0 ? 6 : 1));
export const trousDe = (p, camp) => { const r = camp > 0 ? 40 : 16; return Array.from({ length: 8 }, (_, c) => r + c).filter((n) => !gardesDe(p, camp).some((m) => Math.abs(colonne(m) - colonne(n)) === 1)); };
function rideau(h) {
  const l = [[ROI, entre(h, 57, 62)], [-ROI, entre(h, 1, 6)]];
  for (const camp of [1, -1]) for (let c = 0; c < 8; c++) if (h() < 0.85) l.push([camp * PION, (camp > 0 ? 6 - tirer(h, [0, 0, 1, 2]) : 1 + tirer(h, [0, 0, 1, 2])) * 8 + c]);
  return poser(l);
}
function trous(h, niveau, i) {
  const camp = niveau && h() < 0.5 ? -1 : 1, convient = (q) => { const n = trousDe(q, camp).length; return calme(q) && gardesDe(q, camp).length > 0 && n > 0 && n < 5; };
  const p = chercher(() => rideau(h), convient); if (!p) return null;
  if (i % 2) {
    const voulu = h() < 0.5, l = trousDe(p, camp), r = camp > 0 ? 40 : 16, n = tirer(h, Array.from({ length: 8 }, (_, c) => r + c).filter((x) => l.includes(x) === voulu));
    return qcm(h, { consigne: camp > 0 ? T("La case marquée est-elle un trou chez les blancs ?") : T("La case marquée est-elle un trou chez les noirs ?"), visuel: tableau(p, { marques: [n] }), bonne: OUI_NON[Number(!voulu)], leurres: OUI_NON, ordre: true });
  }
  return { genre: "ech-cases", consigne: camp > 0 ? T("Touche tous les trous de la rangée 3 chez les blancs") : T("Touche tous les trous de la rangée 6 chez les noirs"), fen: e.ecrireFen(p), cases: trousDe(p, camp), reperes: true };
}

/* ---------- Bien placer ses pièces ---------- */

/** Où une pièce peut aller : [les cases sûres, celles où elle peut être prise au coup suivant]. */
export function sorties(p, n) {
  const l = e.coupsLegaux(p).filter((c) => c.de === n), prise = (c) => e.coupsLegaux(e.jouer(p, c)).some((x) => x.vers === c.vers);
  return [l.filter((c) => !prise(c)).map((c) => c.vers), l.filter(prise).map((c) => c.vers)];
}
function casesSures(h, niveau, i) {
  const pieces = [CAVALIER, FOU, TOUR, ...(niveau > 1 ? [DAME] : [])], compter = i % 2 === 1, voulu = entre(h, 0, 5); let n;
  const p = chercher(() => melee(h, niveau + 1), (q) => {
    if (!calme(q)) return false;
    n = tirer(h, [...q.cases.keys()].filter((x) => pieces.includes(q.cases[x]))); if (n === undefined) return false;
    const [s, d] = sorties(q, n); return d.length > 0 && (compter ? s.length === voulu : s.length > 0 && s.length < 7);
  });
  if (!p) return null;
  if (compter) return qcm(h, { consigne: T("Sur combien de cases la pièce marquée peut-elle aller sans pouvoir être prise juste après ?"), visuel: tableau(p, { marques: [n] }), bonne: voulu, leurres: [0, 1, 2, 3, 4, 5], ordre: true });
  return { genre: "ech-cases", consigne: T("Touche toutes les cases où ta pièce de {case} peut aller sans pouvoir être prise juste après", { case: e.nomCase(n) }), fen: e.ecrireFen(p), cases: sorties(p, n)[0], reperes: true };
}
/** Un chemin le plus court d'une tour ou d'un fou, quand rien d'autre ne bouge ; rien s'il n'y en a pas. */
export function cheminLigne(p, de, but) {
  const sorte = p.cases[de] === TOUR ? 1 : 2, venu = new Map([[de, null]]);
  for (const n of venu.keys()) for (let v = 0; v < 64; v++) if (!venu.has(v) && !p.cases[v] && ligneDe(n, v) === sorte && dedans(n, v).every((x) => !p.cases[x] || x === de)) venu.set(v, n);
  if (!venu.has(but)) return null;
  const l = []; for (let n = but; n !== null; n = venu.get(n)) l.unshift(n);
  return l;
}
function cheminsLignes(h, niveau, i) {
  const x = i % 2 ? FOU : TOUR, voulu = entre(h, 1, niveau ? 4 : 3); let de, but;
  const p = chercher(() => { de = entre(h, 0, 63); const l = [[x, de]]; for (let k = 0; k < 7 + niveau * 2; k++) { const n = entre(h, 8, 55); if (!l.some(([, m]) => m === n)) l.push([PION, n]); } return poser(l); }, (q) => {
    const l = [...q.cases.keys()].filter((n) => !q.cases[n] && cheminLigne(q, de, n)?.length === voulu + 1); return l.length > 0 && ((but = tirer(h, l)), true);
  }, 300);
  return p && qcm(h, { consigne: x === TOUR ? T("Les pions ne bougent pas. En combien de coups, au minimum, ta tour peut-elle aller sur la case marquée ?") : T("Les pions ne bougent pas. En combien de coups, au minimum, ton fou peut-il aller sur la case marquée ?"), visuel: tableau(p, { marques: [but] }), bonne: voulu, leurres: [1, 2, 3, 4], ordre: true });
}

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_QUINQUIES = {
  sokolsky: ["L'ouverture Sokolsky", 1, 1, ["b2b4 e7e5 c1b2 f8b4 b2e5 g8f6 c2c4 e8g8 g1f3 f8e8 e2e3 d7d5 c4d5 f6d5 f1e2", "b2b4 d7d5 c1b2 g8f6 e2e3 e7e6 b4b5 c7c5 g1f3 f8d6 c2c4 e8g8", "b2b4 g8f6 c1b2 e7e6 b4b5 a7a6 a2a4 a6b5 a4b5 a8a1 b2a1 b7b6 g1f3"]],
  fou: ["L'ouverture du fou", 1, 3, ["e2e4 e7e5 f1c4 g8f6 d2d3 c7c6 g1f3 d7d5 c4b3 f8d6 e1g1 e8g8", "e2e4 e7e5 f1c4 f8c5 c2c3 d7d6 d2d4 e5d4 c3d4 c5b6 b1c3 g8f6 g1f3 e8g8 e1g1", "e2e4 e7e5 f1c4 c7c6 d2d4 d7d5 e4d5 c6d5 c4b3 e5d4 g1f3 b8c6 e1g1"]],
  nimzowitsch: ["La défense Nimzowitsch", -1, 2, ["e2e4 b8c6 d2d4 d7d5 e4e5 c8f5 c2c3 e7e6 g1f3 g8e7 f1d3 f5d3 d1d3 d8d7", "e2e4 b8c6 d2d4 d7d5 b1c3 d5e4 d4d5 c6e5 c1f4 e5g6 f4g3 g8f6", "e2e4 b8c6 g1f3 d7d6 d2d4 g8f6 b1c3 c8g4 c1e3 e7e6 h2h3 g4h5"]],
  letton: ["Le gambit letton", -1, 4, ["e2e4 e7e5 g1f3 f7f5 f3e5 d8f6 d2d4 d7d6 e5c4 f5e4 b1c3 f6g6 f2f3 e4f3 d1f3 b8c6", "e2e4 e7e5 g1f3 f7f5 e4f5 e5e4 f3e5 g8f6 d2d4 d7d6 e5c4 c8f5 c4e3 f5g6 f1c4 b8c6", "e2e4 e7e5 g1f3 f7f5 d2d4 f5e4 f3e5 g8f6 c1g5 d7d6 e5g4 f8e7 g4f6 e7f6"]],
};

export const sectionsQuinquies = ({ problemes, ouverture }) => [
  ["Les points faibles", [
    ["pions-arrieres", "Le pion arriéré", "Un pion arriéré est resté derrière ses voisins. Aucun pion de son camp ne peut plus l'aider, et un pion adverse contrôle la case juste devant lui.", pionsArrieres],
    ["trous", "Les trous", "Un pion ne recule jamais. Quand il avance, il laisse derrière lui des cases qu'il ne peut plus défendre. Si aucun autre pion ne peut les défendre, ce sont des trous.", trous],
  ]],
  ["Bien placer ses pièces", [
    ["cases-sures", "Les cases sûres", "Avant de bouger une pièce, regarde si l'adversaire peut la prendre sur sa nouvelle case.", casesSures],
    ["chemins-lignes", "Les chemins de la tour et du fou", "Sans obstacle, une tour va partout en deux coups au plus, et un fou aussi sur les cases de sa couleur. Avec des pions sur la route, il faut faire un détour.", cheminsLignes],
  ]],
  ["Des mats plus rusés", [
    ["mat-decouverte", "Mat à la découverte", "Une pièce s'écarte, et celle qui était derrière donne échec. Cherche quelle pièce cache une ligne vers le roi.", problemes("matdecouvert")],
    ["mat-clouage", "Mat grâce à un clouage", "Une pièce clouée devant son roi ne peut pas prendre la pièce qui donne échec. Elle semble défendre son roi, mais elle ne peut pas l'aider.", problemes("matcloue")],
  ]],
  ["Des ouvertures surprenantes", [
    ["ouv-sokolsky", "L'ouverture Sokolsky", "Les blancs commencent par avancer le pion b de deux cases. Leur fou va en b2 et vise le pion e5.", ouverture("sokolsky")],
    ["ouv-fou", "L'ouverture du fou", "Les blancs sortent le fou en c4 avant le cavalier. Il vise tout de suite f7, la case la plus faible des noirs.", ouverture("fou")],
    ["ouv-nimzowitsch", "La défense Nimzowitsch", "Contre le pion e4, les noirs sortent d'abord le cavalier en c6. Ils laissent les blancs prendre le centre, puis l'attaquent.", ouverture("nimzowitsch")],
    ["ouv-letton", "Le gambit letton", "Au deuxième coup, les noirs poussent leur pion f de deux cases. Ils attaquent e4, mais leur roi est moins protégé.", ouverture("letton")],
  ]],
];
