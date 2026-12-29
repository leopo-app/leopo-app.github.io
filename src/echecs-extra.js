// Compter les échecs, répondre à un échec, majorités de pions, chemins du cavalier, mats avec un pion et quatre ouvertures : la suite du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { chercher, melee, calme, poser, structure, visent } from "./echecs-plus.js";

const { PION, CAVALIER, ROI } = e;
const OUI_NON = [T("Oui"), T("Non")], tableau = (p, plus = {}) => ({ type: "echiquier", fen: e.ecrireFen(p), ...plus });
const sansPromotion = (l) => l.every((c) => !c.promotion);

/* ---------- Donner et parer l'échec ---------- */

/** Les coups du camp qui joue qui mettent l'autre roi en échec. */
export const echecs = (p) => e.coupsLegaux(p).filter((c) => e.enEchec(e.jouer(p, c)));
function compterEchecs(h, niveau, i) {
  if (i % 2) {
    const oui = i % 4 === 1; let c;
    const p = chercher(() => melee(h, niveau), (q) => { if (!calme(q)) return false; const l = e.coupsLegaux(q).filter((x) => !x.promotion && x.piece !== ROI && e.enEchec(e.jouer(q, x)) === oui); return l.length > 0 && Boolean(c = tirer(h, l)); });
    return p && qcm(h, { consigne: T("Le coup de la flèche met-il le roi noir en échec ?"), visuel: tableau(p, { fleche: [c.de, c.vers] }), bonne: OUI_NON[Number(!oui)], leurres: OUI_NON, ordre: true });
  }
  const voulu = entre(h, 0, 4), p = chercher(() => melee(h, niveau), (q) => calme(q) && sansPromotion(e.coupsLegaux(q)) && echecs(q).length === voulu);
  return p && qcm(h, { consigne: T("Combien de coups blancs différents mettent le roi noir en échec ?"), visuel: tableau(p, { marques: [e.caseRoi(p, -1)] }), bonne: voulu, leurres: [0, 1, 2, 3, 4], nombre: 5, ordre: true });
}
/** Ton roi est attaqué par une seule pièce, et la partie n'est pas finie. */
const attaque = (q) => !e.enEchec(q, -1) && Math.abs(e.caseRoi(q, 1) - e.caseRoi(q, -1)) > 9 && visent(q, e.caseRoi(q, 1), -1).length === 1 && e.coupsLegaux(q).length > 0 && sansPromotion(e.coupsLegaux(q));
function repondre(h, niveau, i) {
  const oui = h() < 0.5, voulu = entre(h, 1, 5);
  const p = chercher(() => melee(h, niveau + 1), (q) => {
    if (!attaque(q)) return false;
    const l = e.coupsLegaux(q), n = visent(q, e.caseRoi(q, 1), -1)[0];
    return i % 3 === 0 || (i % 3 === 1 ? l.some((c) => c.vers === n) === oui : l.length === voulu);
  }, 2500);
  if (!p) return null;
  const n = visent(p, e.caseRoi(p, 1), -1)[0], fen = e.ecrireFen(p);
  if (i % 3 === 0) return { genre: "ech-cases", consigne: T("Ton roi est en échec. Touche la pièce noire qui l'attaque"), fen, cases: [n], reperes: true };
  if (i % 3 === 1) return qcm(h, { consigne: T("Ton roi est en échec. Peux-tu prendre la pièce qui l'attaque ?"), visuel: tableau(p, { marques: [n] }), bonne: OUI_NON[Number(!oui)], leurres: OUI_NON, ordre: true });
  return qcm(h, { consigne: T("Ton roi est en échec. Combien de coups permis as-tu ?"), visuel: tableau(p, { marques: [e.caseRoi(p, 1)] }), bonne: voulu, leurres: [1, 2, 3, 4, 5], nombre: 5, ordre: true });
}

/* ---------- Compter et prévoir ---------- */

/** Les pions d'un camp de a à d, puis de e à h. */
export const ailes = (p, camp) => [0, 1].map((k) => p.cases.filter((x, n) => x === camp * PION && n % 8 >> 2 === k).length);
const COTES = [T("Seulement de a à d"), T("Seulement de e à h"), T("Des deux côtés"), T("D'aucun côté")];
function majorites(h, niveau, i) {
  const voulu = i % 4, p = chercher(() => structure(h, niveau), (q) => { const b = ailes(q, 1), n = ailes(q, -1), [x, y] = [b[0] > n[0], b[1] > n[1]]; return (x ? (y ? 2 : 0) : y ? 1 : 3) === voulu; });
  return p && qcm(h, { consigne: T("Compare les pions sur chaque moitié de l'échiquier. Où les blancs en ont-ils plus que les noirs ?"), visuel: tableau(p), bonne: COTES[voulu], leurres: COTES, ordre: true });
}
const SAUTS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
export const sauts = (n) => SAUTS.map(([x, y]) => [(n % 8) + x, (n >> 3) + y]).filter(([x, y]) => x >= 0 && x < 8 && y >= 0 && y < 8).map(([x, y]) => x + 8 * y);
/** Un chemin le plus court du cavalier sur un échiquier vide, cases de départ et d'arrivée comprises. */
export function chemin(a, b) {
  const venu = new Map([[a, null]]);
  for (const n of venu.keys()) { if (n === b) break; for (const s of sauts(n)) if (!venu.has(s)) venu.set(s, n); }
  const l = []; for (let n = b; n !== null; n = venu.get(n)) l.unshift(n);
  return l;
}
function cavalier(h, niveau, i) {
  const a = entre(h, 0, 63), loin = (b) => chemin(a, b).length - 1, toutes = [...Array(64).keys()].filter((b) => b !== a), visuel = (marques) => tableau(poser([[CAVALIER, a]]), { marques });
  if (i % 2) {
    const deux = toutes.filter((b) => loin(b) === 2), autres = melanger(h, toutes.filter((b) => loin(b) !== 2));
    return qcm(h, { consigne: T("Quelle case ton cavalier peut-il atteindre en deux coups exactement ?"), visuel: visuel([a]), bonne: e.nomCase(tirer(h, deux)), leurres: autres.slice(0, 3).map(e.nomCase) });
  }
  const voulu = entre(h, 1, 3 + Math.min(2, niveau)), l = toutes.filter((b) => loin(b) === voulu);
  return l.length ? qcm(h, { consigne: T("En combien de coups, au minimum, ton cavalier peut-il aller sur la case marquée ?"), visuel: visuel([tirer(h, l)]), bonne: voulu, leurres: [1, 2, 3, 4, 5], nombre: 5, ordre: true }) : null;
}

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_EXTRA = {
  reti: ["L'ouverture Réti", 1, 3, ["g1f3 d7d5 c2c4 e7e6 g2g3 g8f6 f1g2 f8e7 e1g1 e8g8 b2b3 c7c5", "g1f3 d7d5 c2c4 d5c4 e2e3 g8f6 f1c4 e7e6 e1g1 c7c5", "g1f3 d7d5 c2c4 c7c6 b2b3 g8f6 c1b2 c8f5 g2g3 e7e6 f1g2"]],
  trompowsky: ["L'attaque Trompowsky", 1, 3, ["d2d4 g8f6 c1g5 f6e4 g5f4 d7d5 e2e3 c7c5 f1d3", "d2d4 g8f6 c1g5 e7e6 e2e4 h7h6 g5f6 d8f6 b1c3 d7d6 d1d2", "d2d4 g8f6 c1g5 d7d5 g5f6 e7f6 e2e3 f8d6 c2c4 d5c4 f1c4 e8g8"]],
  evans: ["Le gambit Evans", 1, 7, ["e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4 c5b4 c2c3 b4a5 d2d4 e5d4 e1g1 g8e7 c3d4 d7d5", "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4 c5b4 c2c3 b4e7 d2d4 c6a5 c4e2 e5d4 d1d4", "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 b2b4 c5b6 a2a4 a7a6 b1c3 g8f6 c3d5"]],
  benko: ["Le gambit Benko", -1, 6, ["d2d4 g8f6 c2c4 c7c5 d4d5 b7b5 c4b5 a7a6 b5a6 g7g6 b1c3 c8a6 e2e4 a6f1 e1f1 d7d6 g1f3 f8g7", "d2d4 g8f6 c2c4 c7c5 d4d5 b7b5 c4b5 a7a6 b1c3 a6b5 e2e4 b5b4 c3b5 d7d6", "d2d4 g8f6 c2c4 c7c5 d4d5 b7b5 g1f3 g7g6 c4b5 a7a6 b5a6 c8a6 b1c3 f8g7"]],
};

export const sectionsExtra = ({ problemes, ouverture }) => [
  ["Donner et parer l'échec", [
    ["compter-echecs", "Voir tous les échecs", "À chaque tour, regarde d'abord les coups qui donnent échec. Pense aussi aux pièces cachées derrière celle qui bouge.", compterEchecs],
    ["repondre-echec", "Répondre à un échec", "Il y a trois façons de parer un échec : prendre la pièce qui attaque, mettre une pièce entre les deux, ou déplacer le roi.", repondre],
  ]],
  ["Compter et prévoir", [
    ["majorites", "La majorité de pions", "Là où tu as plus de pions que l'adversaire, tu peux souvent avancer et créer un pion passé.", majorites],
    ["chemins-cavalier", "Les chemins du cavalier", "Une case de la même couleur demande un nombre pair de coups. Une case de l'autre couleur demande un nombre impair.", cavalier],
  ]],
  ["Des mats avec un pion", [
    ["mat-promotion", "Mat par promotion", "Un pion qui arrive au bout peut devenir une dame et donner mat tout de suite. Surveille tes pions avancés.", problemes("matpromotion")],
    ["mat-dame-pion", "La dame et le pion", "Un pion avancé protège une case juste à côté du roi. La dame s'y pose et fait mat.", problemes("damepion")],
  ]],
  ["Quatre autres ouvertures", [
    ["ouv-reti", "L'ouverture Réti", "Les blancs sortent d'abord le cavalier en f3, puis attaquent d5 avec le pion c4. Le fou va souvent en g2.", ouverture("reti")],
    ["ouv-trompowsky", "L'attaque Trompowsky", "Dès le deuxième coup, le fou va en g5 et attaque le cavalier de f6.", ouverture("trompowsky")],
    ["ouv-evans", "Le gambit Evans", "Les blancs donnent le pion b4 pour gagner du temps. Avec c3 et d4, ils prennent ensuite le centre.", ouverture("evans")],
    ["ouv-benko", "Le gambit Benko", "Les noirs donnent un pion avec b5. En échange, leurs tours ont des colonnes demi-ouvertes en a et en b.", ouverture("benko")],
  ]],
];
