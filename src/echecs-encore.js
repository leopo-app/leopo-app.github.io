// Échanges, pions qui se défendent, avant-postes, fuites du roi, mats à deux pièces et quatre ouvertures : la suite du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, qcm } from "./outils.js";
import { chercher, melee, calme, poser, structure } from "./echecs-plus.js";

const { PION, CAVALIER, TOUR, DAME, ROI, POINTS } = e;
const OUI_NON = [T("Oui"), T("Non")], cases = (p) => [...p.cases.keys()], tableau = (p, plus = {}) => ({ type: "echiquier", fen: e.ecrireFen(p), ...plus });

/* ---------- Juger un coup ou une position ---------- */

/** Prendre, puis reprendre sur la même case tant qu'on y gagne : le résultat en points et les coups joués. Tous les ordres de reprise sont essayés. */
export function echange(p, c) {
  const q = e.jouer(p, c), pris = POINTS[Math.abs(c.prise)];
  let mieux = { points: 0, coups: [] };
  for (const r of e.coupsLegaux(q)) if (r.vers === c.vers && (!r.promotion || r.promotion === DAME)) { const x = echange(q, r); if (x.points > mieux.points) mieux = x; }
  return { points: pris - mieux.points, coups: [{ p, c }, ...mieux.coups] };
}
const RESULTATS = [T("Tu gagnes des points"), T("Personne n'y gagne"), T("Tu perds des points")];
function echanges(h, niveau, i) {
  const voulu = [1, -1, 0][i % 3]; let c;
  const p = chercher(() => melee(h, niveau + 1), (q) => {
    if (!calme(q)) return false;
    const l = e.coupsLegaux(q).filter((x) => x.prise && x.piece !== ROI && !x.promotion && x.vers > 7 && x.vers < 56 && Math.sign(echange(q, x).points) === voulu && (voulu < 1 || !niveau || echange(q, x).coups.length > 1));
    return l.length > 0 && Boolean(c = tirer(h, l));
  });
  return p && qcm(h, { consigne: T("Tu prends la pièce au bout de la flèche. Ensuite, chacun reprend sur cette case tant qu'il y gagne. Quel est le résultat ?"), visuel: tableau(p, { fleche: [c.de, c.vers] }), bonne: RESULTATS[1 - voulu], leurres: RESULTATS, ordre: true });
}
const pions = (p, camp) => cases(p).filter((n) => p.cases[n] === camp * PION);
/** Un pion du même camp est-il juste derrière, en diagonale ? */
export const soutenu = (p, n, camp) => pions(p, camp).some((k) => (k >> 3) - (n >> 3) === camp && Math.abs((k % 8) - (n % 8)) === 1);
function chaines(h, niveau, i) {
  const camp = niveau && h() < 0.5 ? -1 : 1, seuls = i % 3 === 2, trouver = (q) => pions(q, camp).filter((n) => soutenu(q, n, camp) !== seuls), p = chercher(() => structure(h, niveau + 1), (q) => { const n = trouver(q).length; return n > 0 && n < pions(q, camp).length && n < 5; });
  const consigne = seuls ? (camp > 0 ? T("Touche tous les pions blancs qu'aucun autre pion ne défend") : T("Touche tous les pions noirs qu'aucun autre pion ne défend")) : camp > 0 ? T("Touche tous les pions blancs défendus par un autre pion") : T("Touche tous les pions noirs défendus par un autre pion");
  return p && { genre: "ech-cases", consigne, fen: e.ecrireFen(p), cases: trouver(p), reperes: true };
}
/** Les pions noirs des colonnes voisines, encore devant cette case ; puis ceux dont la route est libre jusqu'à pouvoir l'attaquer. */
const voisins = (p, n) => pions(p, -1).filter((k) => k >> 3 < n >> 3 && Math.abs((k % 8) - (n % 8)) === 1);
export const chasseurs = (p, n) => voisins(p, n).filter((k) => { for (let c = k + 8; c >> 3 < n >> 3; c += 8) if (p.cases[c]) return false; return true; });
const candidates = (p) => cases(p).filter((n) => (n >> 3 === 2 || n >> 3 === 3) && !p.cases[n]);
export const avantPostes = (p) => candidates(p).filter((n) => soutenu(p, n, 1) && !voisins(p, n).length);
/** Un pion bloqué laisse un doute : ces positions ne servent pas. */
const net = (p) => candidates(p).every((n) => !soutenu(p, n, 1) || !voisins(p, n).length || chasseurs(p, n).length);
function postes(h, niveau, i) {
  if (i % 2) {
    const p = chercher(() => structure(h, niveau + 1), (q) => { const n = avantPostes(q).length; return net(q) && n > 0 && n < 4; });
    return p && { genre: "ech-cases", consigne: T("Touche tous les avant-postes de ton cavalier, sur les rangées 5 et 6"), fen: e.ecrireFen(p), cases: avantPostes(p), reperes: true };
  }
  const voulu = i % 4 === 0; let n;
  const p = chercher(() => structure(h, niveau + 1), (q) => {
    const l = candidates(q).filter((k) => (voulu ? avantPostes(q).includes(k) : soutenu(q, k, 1) === voisins(q, k).length > 0)); // un « non » auquel il manque une seule condition
    return net(q) && l.length > 0 && (n = tirer(h, l)) >= 0;
  });
  return p && qcm(h, { consigne: T("La case marquée est-elle un avant-poste pour ton cavalier ?"), visuel: tableau(p, { marques: [n] }), bonne: OUI_NON[Number(!voulu)], leurres: OUI_NON, ordre: true });
}

/* ---------- Autour du roi ---------- */

function fuites(h, niveau) {
  const voulu = entre(h, 0, 4), p = chercher(() => ({ ...melee(h, niveau), trait: -1 }), (q) => calme(q) && e.coupsLegaux(q).filter((c) => c.piece === ROI || c.piece === -ROI).length === voulu && e.coupsLegaux(q).length > 0);
  return p && qcm(h, { consigne: T("C'est aux noirs de jouer. Sur combien de cases leur roi peut-il aller ?"), visuel: tableau(p, { marques: [e.caseRoi(p, -1)] }), bonne: voulu, leurres: [0, 1, 2, 3, 4], nombre: 5, ordre: true });
}
const SUITES = { mat: T("Échec et mat"), pat: T("Pat : la partie est nulle"), normal: T("La partie continue") };
function matOuPat(h, niveau, i) {
  const voulu = ["mat", "pat", "normal"][i % 3], pieces = tirer(h, [[DAME], [DAME, PION], [TOUR, TOUR], [DAME, CAVALIER], [DAME, TOUR]].slice(0, 2 + niveau)); let c;
  const p = chercher(() => {
    const bord = tirer(h, [0, 1, 2, 5, 6, 7, 8, 15, 16, 23]), vus = new Set([bord]), libre = (a, b) => { let n; do n = entre(h, a, b); while (vus.has(n)); vus.add(n); return n; };
    return poser([[-ROI, bord], [ROI, libre(0, 47)], ...pieces.map((x) => [x, x === PION ? libre(16, 55) : libre(0, 63)])]);
  }, (q) => {
    if (!calme(q)) return false;
    // Pour « la partie continue », on garde les coups qui serrent vraiment le roi : il lui reste une ou deux cases.
    const l = e.coupsLegaux(q).filter((x) => { if (x.promotion) return false; const s = e.jouer(q, x); return e.situation(s) === voulu && (voulu !== "normal" || e.coupsLegaux(s).length < 3); });
    return l.length > 0 && Boolean(c = tirer(h, l));
  }, 3000);
  return p && qcm(h, { consigne: T("Les blancs jouent le coup de la flèche. Que se passe-t-il ?"), visuel: tableau(p, { fleche: [c.de, c.vers] }), bonne: SUITES[voulu], leurres: Object.values(SUITES), ordre: true });
}

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_ENCORE = {
  slave: ["La défense slave", -1, 4, ["d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4 c8f5 e2e3 e7e6 f1c4 f8b4", "d2d4 d7d5 c2c4 c7c6 c4d5 c6d5 b1c3 g8f6 g1f3 b8c6 c1f4 c8f5 e2e3 e7e6", "d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 e2e3 c8f5 b1c3 e7e6 f3h4 f5g6"]],
  grunfeld: ["La défense Grünfeld", -1, 6, ["d2d4 g8f6 c2c4 g7g6 b1c3 d7d5 c4d5 f6d5 e2e4 d5c3 b2c3 f8g7 g1f3 c7c5", "d2d4 g8f6 c2c4 g7g6 b1c3 d7d5 g1f3 f8g7 d1b3 d5c4 b3c4 e8g8", "d2d4 g8f6 c2c4 g7g6 b1c3 d7d5 c1f4 f8g7 e2e3 c7c5 d4c5 d8a5"]],
  ouestindienne: ["La défense ouest-indienne", -1, 6, ["d2d4 g8f6 c2c4 e7e6 g1f3 b7b6 g2g3 c8b7 f1g2 f8e7 e1g1 e8g8 b1c3 f6e4", "d2d4 g8f6 c2c4 e7e6 g1f3 b7b6 a2a3 c8b7 b1c3 d7d5 c4d5 f6d5", "d2d4 g8f6 c2c4 e7e6 g1f3 b7b6 e2e3 c8b7 f1d3 d7d5 e1g1 f8d6"]],
  benoni: ["La défense Benoni", -1, 6, ["d2d4 g8f6 c2c4 c7c5 d4d5 e7e6 b1c3 e6d5 c4d5 d7d6 e2e4 g7g6 g1f3 f8g7 f1e2 e8g8 e1g1 f8e8", "d2d4 g8f6 c2c4 c7c5 d4d5 e7e6 b1c3 e6d5 c4d5 d7d6 g1f3 g7g6 g2g3 f8g7 f1g2 e8g8", "d2d4 g8f6 c2c4 c7c5 d4d5 e7e6 b1c3 e6d5 c4d5 d7d6 e2e4 g7g6 f2f4 f8g7"]],
};

export const sectionsEncore = ({ problemes, ouverture }) => [
  ["Juger une position", [
    ["echanges", "Prendre ou ne pas prendre", "Avant de prendre, compte ce que tu gagnes et ce que l'adversaire reprend. Une dame contre un pion défendu, c'est une mauvaise affaire.", echanges],
    ["chaines", "Les pions qui se défendent", "Un pion défend les deux cases en diagonale devant lui. Des pions en diagonale forment une chaîne : chacun protège celui de devant.", chaines],
    ["avant-postes", "L'avant-poste", "C'est une case avancée et vide, défendue par un de tes pions, qu'aucun pion adverse ne peut attaquer en avançant. Un cavalier y est très fort.", postes],
  ]],
  ["Autour du roi", [
    ["fuites", "Les cases de fuite", "Le roi ne peut pas aller sur une case attaquée. Moins il lui reste de cases, plus il risque le mat.", fuites],
    ["mat-ou-pat", "Mat ou pat ?", "Si le roi est attaqué et que rien ne le sauve, c'est mat : tu gagnes. S'il n'est pas attaqué mais que l'adversaire n'a aucun coup, c'est pat : la partie est nulle.", matOuPat],
  ]],
  ["Encore des mats à deux", [
    ["mat-dame-tour", "La dame et la tour", "La tour soutient la dame, souvent de loin, le long d'une colonne ou d'une rangée. La dame fait mat à côté du roi.", problemes("dametour")],
    ["mat-dame-cavalier", "La dame et le cavalier", "Le cavalier protège la case où la dame va faire mat. Cherche les cases à côté du roi que ton cavalier attaque.", problemes("damecavalier")],
    ["mat-tour-fou", "La tour et le fou", "La tour attaque le roi de tout près. Le fou la protège en diagonale : le roi ne peut pas la prendre.", problemes("tourfou")],
  ]],
  ["Des défenses contre d4", [
    ["ouv-slave", "La défense slave", "Les noirs soutiennent d5 avec le pion c6. Leur fou de c8 garde ainsi sa route ouverte.", ouverture("slave")],
    ["ouv-grunfeld", "La défense Grünfeld", "Les noirs laissent les blancs occuper le centre, puis l'attaquent avec leur fou en g7 et le pion c5.", ouverture("grunfeld")],
    ["ouv-ouest-indienne", "La défense ouest-indienne", "Les noirs jouent b6 et placent leur fou en b7. De là, il surveille e4 et le centre.", ouverture("ouestindienne")],
    ["ouv-benoni", "La défense Benoni", "Les noirs attaquent d4 dès le deuxième coup avec c5. Après l'échange en d5, leur fou va en g7 et vise de loin.", ouverture("benoni")],
  ]],
];
