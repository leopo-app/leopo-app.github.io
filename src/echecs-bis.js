// Pièces clouées, coups imaginés, chemins du roi, échecs sans danger, mats de cavaliers et quatre ouvertures : la suite du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, qcm } from "./outils.js";
import { chercher, melee, calme, poser } from "./echecs-plus.js";

const { FOU, TOUR, DAME, ROI, POINTS } = e;
const OUI_NON = [T("Oui"), T("Non")], tableau = (p, plus = {}) => ({ type: "echiquier", fen: e.ecrireFen(p), ...plus }), sans = (p, n) => ({ ...p, cases: p.cases.map((x, k) => (k === n ? 0 : x)) });

/* ---------- Regarder les lignes ---------- */

/** Les pièces d'un camp qui, en disparaissant, laisseraient leur roi en échec. */
export const clouees = (p, camp) => [...p.cases.keys()].filter((n) => p.cases[n] * camp > 0 && p.cases[n] !== camp * ROI && e.enEchec(sans(p, n), camp));
function toutesClouees(h, niveau) {
  const camp = niveau && h() < 0.5 ? 1 : -1, voulu = entre(h, 1, 2);
  const p = chercher(() => melee(h, niveau + 1), (q) => calme(q) && clouees(q, camp).length === voulu, 3000);
  return p && { genre: "ech-cases", consigne: T(camp > 0 ? "Touche toutes les pièces blanches clouées devant leur roi" : "Touche toutes les pièces noires clouées devant leur roi"), fen: e.ecrireFen(p), cases: clouees(p, camp), reperes: true };
}
/** Les cases où la dame blanche donne échec sans qu'aucune pièce noire puisse la prendre. */
export const surs = (p) => e.coupsLegaux(p).filter((c) => c.piece === DAME).filter((c) => { const q = e.jouer(p, c); return e.enEchec(q) && !e.coupsLegaux(q).some((r) => r.vers === c.vers); }).map((c) => c.vers);
function echecsSurs(h, niveau) {
  const voulu = entre(h, 1, 2 + Math.min(1, niveau)), p = chercher(() => melee(h, niveau), (q) => calme(q) && q.cases.filter((x) => x === DAME).length === 1 && surs(q).length === voulu, 1500);
  return p && { genre: "ech-cases", consigne: T("Touche toutes les cases où ta dame donne échec sans pouvoir être prise"), fen: e.ecrireFen(p), cases: surs(p), reperes: true };
}

/* ---------- Penser à l'avance ---------- */

export const points = (p, camp) => p.cases.reduce((s, x) => s + (x * camp > 0 && Math.abs(x) !== ROI ? POINTS[Math.abs(x)] : 0), 0);
const QUI = [T("Les blancs"), T("Les noirs"), T("Personne : il y a égalité")];
/** La position après les coups donnés dans la question. */
export const apres = (l) => l.filter((x) => x.coup).reduce((p, { coup, fen }) => e.jouer(p ?? e.lireFen(fen), coup), null);
function imaginer(h, niveau, i) {
  const materiel = i % 2, voulu = materiel ? entre(h, 0, 2) : Number(h() < 0.5), combien = niveau > 1 ? 4 : 2; let l;
  const p = chercher(() => melee(h, Math.min(niveau, 2)), (q) => {
    if (!calme(q)) return false;
    l = []; let r = q;
    for (let k = 0; k < combien; k++) { const c = e.coupsLegaux(r).filter((x) => !x.promotion && (!materiel || x.prise || k % 2)); if (!c.length) return false; const prises = c.filter((x) => x.prise), x = tirer(h, prises.length && h() < 0.6 ? prises : c); l.push({ coup: x, fen: e.ecrireFen(r) }); r = e.jouer(r, x); }
    const d = Math.sign(points(r, 1) - points(r, -1));
    return materiel ? d === [1, -1, 0][voulu] : e.enEchec(r, 1) === Boolean(voulu);
  }, 1500);
  if (!p) return null;
  const valeurs = { l: l.flatMap((x, k) => (k < l.length - 1 ? [x, ","] : [x])) }, visuel = tableau(p);
  if (materiel) return qcm(h, { consigne: T("Imagine ces coups : {l}. Qui a le plus de points à la fin ?", valeurs), visuel, bonne: QUI[voulu], leurres: QUI, ordre: true });
  return qcm(h, { consigne: T("Imagine ces coups : {l}. Ton roi est-il en échec à la fin ?", valeurs), visuel, bonne: OUI_NON[Number(!voulu)], leurres: OUI_NON, ordre: true });
}
const voisines = (n) => [-9, -8, -7, -1, 1, 7, 8, 9].map((d) => n + d).filter((m) => m >= 0 && m < 64 && Math.abs((m % 8) - (n % 8)) < 2);
/** Un chemin le plus court du roi blanc, sans case attaquée et sans prendre ; rien s'il n'y en a pas. */
export function cheminRoi(p, but) {
  const depart = e.caseRoi(p, 1), vide = sans(p, depart), venu = new Map([[depart, null]]);
  for (const n of venu.keys()) for (const v of voisines(n)) if (!venu.has(v) && !vide.cases[v] && !e.attaquee(vide.cases, v, -1)) venu.set(v, n);
  if (!venu.has(but)) return null;
  const l = []; for (let n = but; n !== null; n = venu.get(n)) l.unshift(n);
  return l;
}
const loin = (a, b) => Math.max(Math.abs((a % 8) - (b % 8)), Math.abs((a >> 3) - (b >> 3)));
function cheminsRoi(h, niveau, i) {
  const seul = i % 2 === 0, voulu = entre(h, 2, seul ? 6 : 5 + Math.min(1, niveau)); let but;
  const p = chercher(() => poser(seul ? [[ROI, entre(h, 0, 63)]] : [[-tirer(h, [TOUR, FOU]), entre(h, 0, 63)], [ROI, entre(h, 0, 63)]]), (q) => {
    but = entre(h, 0, 63); const roi = e.caseRoi(q, 1), garde = q.cases.findIndex((x) => x < 0);
    if (q.cases[but] || (!seul && (garde < 0 || e.enEchec(q, 1)))) return false;
    const l = cheminRoi(q, but); if (!l || l.length - 1 !== voulu) return false;
    return seul || (voulu > loin(roi, but) && voulu <= loin(roi, garde) + loin(garde, but)); // le détour est obligatoire, et prendre la pièce n'irait pas plus vite
  }, 4000);
  const premier = entre(h, Math.max(1, voulu - 3), voulu);
  return p && qcm(h, { consigne: seul ? T("En combien de coups, au minimum, ton roi peut-il aller sur la case marquée ?") : T("La pièce noire ne bouge pas. En combien de coups, au minimum, ton roi peut-il aller sur la case marquée ?"), visuel: tableau(p, { marques: [but] }), bonne: voulu, leurres: [0, 1, 2, 3].map((k) => premier + k), ordre: true });
}

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_BIS = {
  ponziani: ["La partie Ponziani", 1, 5, ["e2e4 e7e5 g1f3 b8c6 c2c3 g8f6 d2d4 f6e4 d4d5 c6e7 f3e5 e7g6", "e2e4 e7e5 g1f3 b8c6 c2c3 d7d5 d1a4 f7f6 f1b5 g8e7 e4d5 d8d5", "e2e4 e7e5 g1f3 b8c6 c2c3 f8c5 b2b4 c5b6 b4b5 c6a5 f3e5"]],
  danois: ["Le gambit danois", 1, 5, ["e2e4 e7e5 d2d4 e5d4 c2c3 d4c3 f1c4 c3b2 c1b2 d7d5 c4d5 g8f6 d5f7 e8f7 d1d8", "e2e4 e7e5 d2d4 e5d4 c2c3 d7d5 e4d5 d8d5 c3d4 b8c6 g1f3 c8g4 f1e2", "e2e4 e7e5 d2d4 e5d4 c2c3 d8e7 c3d4 e7e4 f1e2"]],
  budapest: ["Le gambit de Budapest", -1, 4, ["d2d4 g8f6 c2c4 e7e5 d4e5 f6g4 c1f4 b8c6 g1f3 f8b4 b1d2 d8e7 e2e3 g4e5", "d2d4 g8f6 c2c4 e7e5 d4e5 f6g4 g1f3 f8c5 e2e3 b8c6 f1e2 g4e5 e1g1 e8g8", "d2d4 g8f6 c2c4 e7e5 d4e5 f6g4 e2e4 g4e5 f2f4 e5c6"]],
  bird: ["L'ouverture Bird", 1, 1, ["f2f4 d7d5 g1f3 g8f6 e2e3 g7g6 f1e2 f8g7 e1g1 e8g8 d2d3 c7c5", "f2f4 e7e5 f4e5 d7d6 e5d6 f8d6 g1f3 g7g5 d2d4 g5g4 f3e5", "f2f4 c7c5 g1f3 b8c6 e2e3 g7g6 f1e2 f8g7 e1g1 g8f6"]],
};

export const sectionsBis = ({ problemes, ouverture }) => [
  ["Regarder les lignes", [
    ["toutes-clouees", "Trouver toutes les pièces clouées", "Pars du roi et suis chaque ligne et chaque diagonale. Si une seule pièce de son camp le protège d'une tour, d'un fou ou d'une dame, elle est clouée.", toutesClouees],
    ["echecs-surs", "L'échec sans danger", "Un échec ne vaut rien si la dame se fait prendre. Vérifie toujours qui attaque la case d'arrivée, le roi compris.", echecsSurs],
  ]],
  ["Penser à l'avance", [
    ["imaginer", "Imaginer les coups", "Joue les coups dans ta tête, un par un. Retiens la case que chaque pièce quitte et celle où elle arrive.", imaginer],
    ["chemins-roi", "Les chemins du roi", "Le roi avance aussi vite en diagonale que tout droit. Il ne passe jamais par une case attaquée.", cheminsRoi],
  ]],
  ["Des mats de cavaliers", [
    ["mat-deux-cavaliers", "Les deux cavaliers", "Un cavalier donne l'échec, l'autre ferme une case de fuite ou protège le premier.", problemes("deuxcavaliers")],
    ["promotion-cavalier", "Promouvoir en cavalier", "La dame est presque toujours le meilleur choix. Mais un cavalier peut donner un échec qu'elle ne peut pas donner.", problemes("cavalierpromu")],
  ]],
  ["Des ouvertures plus rares", [
    ["ouv-ponziani", "La partie Ponziani", "Avec c3, les blancs préparent d4 pour prendre tout le centre.", ouverture("ponziani")],
    ["ouv-danois", "Le gambit danois", "Les blancs donnent un ou deux pions pour ouvrir le jeu et sortir vite leurs fous.", ouverture("danois")],
    ["ouv-budapest", "Le gambit de Budapest", "Les noirs donnent le pion e5, puis leur cavalier va en g4 pour essayer de le reprendre.", ouverture("budapest")],
    ["ouv-bird", "L'ouverture Bird", "Les blancs commencent par f4 pour surveiller la case e5. Ensuite, ils font souvent le petit roque.", ouverture("bird")],
  ]],
];
