// Voir plus loin sur l'échiquier, des mats à deux pièces et quatre ouvertures : la dernière partie du cours d'échecs. Chaque réponse est calculée sur la position tirée.
import * as e from "./echecs.js";
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { chercher, melee, calme, poser, structure, visent } from "./echecs-plus.js";
import { foncee } from "./echecs-suite.js";

const { PION, FOU, ROI } = e;
const OUI_NON = [T("Oui"), T("Non")], CAMPS = [T("Les blancs"), T("Les noirs")];
const cases = (p) => [...p.cases.keys()], dx = (a, b) => Math.abs((a % 8) - (b % 8)), dy = (a, b) => Math.abs((a >> 3) - (b >> 3));

/* ---------- Voir plus loin ---------- */

/** La pièce peut-elle partir sans mettre son roi en échec ? */
const libre = (p, n) => !e.attaquee(p.cases.map((x, k) => (k === n ? 0 : x)), e.caseRoi(p, 1), -1);
export const coupsDe = (p, n) => e.coupsLegaux(p).filter((c) => c.de === n);
function mobilite(h, niveau, i) {
  const prises = i % 3 === 2, voulu = entre(h, 0, 3); let n;
  const p = chercher(() => melee(h, niveau), (q) => {
    n = tirer(h, cases(q).filter((k) => q.cases[k] > PION && (!prises || q.cases[k] !== ROI)));
    return calme(q) && n !== undefined && (q.cases[n] === ROI || libre(q, n)) && (prises ? coupsDe(q, n).filter((c) => c.prise).length === voulu : coupsDe(q, n).length > 1);
  });
  if (!p) return null;
  const visuel = { type: "echiquier", fen: e.ecrireFen(p), marques: [n] }, r = coupsDe(p, n).length;
  if (prises) return qcm(h, { consigne: T("Combien de pièces noires, pions compris, la pièce marquée peut-elle prendre ?"), visuel, bonne: voulu, leurres: [0, 1, 2, 3], ordre: true });
  return qcm(h, { consigne: T("Sur combien de cases la pièce marquée peut-elle aller ?"), visuel, bonne: r, leurres: melanger(h, [r + 1, r - 1, r + 2, r - 2, r + 3].filter((x) => x > 0)) });
}
/** Les pièces d'un camp, sauf le roi, que l'autre camp attaque et que rien ne défend. */
export const enDanger = (p, camp) => cases(p).filter((n) => p.cases[n] * camp > 0 && p.cases[n] !== camp * ROI && visent(p, n, -camp).length && !visent(p, n, camp).length);
function danger(h, niveau, i) {
  const camp = i % 2 ? -1 : 1, p = chercher(() => melee(h, niveau), (q) => {
    const l = calme(q) ? enDanger(q, camp) : [];
    return l.length === 1 && e.coupsLegaux({ ...q, trait: -camp }).some((c) => c.vers === l[0]); // une pièce clouée n'attaque pas vraiment
  });
  return p && { genre: "ech-cases", consigne: camp > 0 ? T("Touche la pièce blanche attaquée que rien ne défend") : T("Touche la pièce noire que tu peux prendre et que rien ne défend"), fen: e.ecrireFen(p), cases: enDanger(p, camp), reperes: true };
}
/** Les rois face à face sur une colonne ou une rangée, avec une seule case entre eux. */
export const opposes = (a, b) => (dx(a, b) === 0 && dy(a, b) === 2) || (dy(a, b) === 0 && dx(a, b) === 2);
/** Les autres alignements à distance paire : certains livres les appellent aussi « opposition », on les évite. */
const presque = (a, b) => !opposes(a, b) && dx(a, b) % 2 === 0 && dy(a, b) % 2 === 0;
function opposition(h, niveau, i) {
  const rois = () => { const a = entre(h, 0, 63), b = tirer(h, cases({ cases: Array(64).fill(0) }).filter((n) => Math.max(dx(a, n), dy(a, n)) > 1 && Math.max(dx(a, n), dy(a, n)) < 4)); return poser([[ROI, a], [-ROI, b], ...(niveau && i % 3 < 2 ? [[PION, entre(h, 8, 55)]] : [])]); };
  const [a, b] = [(p) => e.caseRoi(p, 1), (p) => e.caseRoi(p, -1)], complet = (p) => a(p) >= 0 && b(p) >= 0 && calme(p) && !(opposes(a(p), b(p)) && p.cases[(a(p) + b(p)) / 2]);
  if (i % 3 === 1) {
    const vont = (p) => coupsDe(p, a(p)).filter((c) => !c.prise && !p.cases[(c.vers + b(p)) / 2]), p = chercher(rois, (q) => complet(q) && !opposes(a(q), b(q)) && vont(q).filter((c) => opposes(c.vers, b(q))).length === 1 && !vont(q).some((c) => presque(c.vers, b(q))));
    if (!p) return null;
    const c = vont(p).find((x) => opposes(x.vers, b(p)));
    return { genre: "ech-coup", consigne: T("Mets ton roi en opposition avec le roi noir"), fen: e.ecrireFen(p), but: "exact", coups: [[c.de, c.vers]] };
  }
  const voulu = i % 3 === 2 || h() < 0.5, p = chercher(rois, (q) => complet(q) && opposes(a(q), b(q)) === voulu && !presque(a(q), b(q)));
  if (!p) return null;
  const visuel = { type: "echiquier", fen: e.ecrireFen(p) };
  if (i % 3 === 0) return qcm(h, { consigne: T("Les deux rois sont-ils en opposition ?"), visuel, bonne: OUI_NON[Number(!voulu)], leurres: OUI_NON, ordre: true });
  const noirs = h() < 0.5;
  return qcm(h, { consigne: noirs ? T("Les rois sont en opposition et les noirs doivent jouer. Quel camp a l'opposition ?") : T("Les rois sont en opposition et les blancs doivent jouer. Quel camp a l'opposition ?"), visuel, bonne: CAMPS[Number(!noirs)], leurres: CAMPS, ordre: true });
}
export const surCouleur = (p, n) => cases(p).filter((k) => p.cases[k] === -PION && foncee(k) === foncee(n));
function fous(h, niveau, i) {
  const voulu = i % 2 ? entre(h, 0, 4) : h() < 0.5, p = chercher(() => {
    const q = structure(h, niveau), libres = cases(q).filter((n) => !q.cases[n]), [a, b] = melanger(h, libres);
    q.cases[a] = FOU; if (i % 2 === 0) q.cases[b] = -FOU;
    return q;
  }, (q) => { const a = q.cases.indexOf(FOU); return calme(q) && (i % 2 ? surCouleur(q, a).length === voulu : (foncee(a) === foncee(q.cases.indexOf(-FOU))) === voulu); });
  if (!p) return null;
  const visuel = { type: "echiquier", fen: e.ecrireFen(p) };
  if (i % 2) return qcm(h, { consigne: T("Combien de pions noirs sont sur la couleur de ton fou ?"), visuel, bonne: voulu, leurres: [0, 1, 2, 3, 4], ordre: true });
  return qcm(h, { consigne: T("Les deux fous avancent-ils sur la même couleur ?"), visuel, bonne: OUI_NON[Number(!voulu)], leurres: OUI_NON, ordre: true });
}

/** D'autres ouvertures, au même format que LIGNES dans cours-echecs.js. */
export const LIGNES_AUTRES = {
  russe: ["La défense russe", -1, 4, ["e2e4 e7e5 g1f3 g8f6 f3e5 d7d6 e5f3 f6e4 d2d4 d6d5 f1d3 f8e7 e1g1 b8c6", "e2e4 e7e5 g1f3 g8f6 d2d4 f6e4 f1d3 d7d5 f3e5 b8d7 e5d7 c8d7 e1g1", "e2e4 e7e5 g1f3 g8f6 d2d3 b8c6 f1e2 d7d5 b1d2 f8e7 e1g1 e8g8"]],
  philidor: ["La défense Philidor", -1, 4, ["e2e4 e7e5 g1f3 d7d6 d2d4 g8f6 b1c3 b8d7 f1c4 f8e7 e1g1 e8g8", "e2e4 e7e5 g1f3 d7d6 d2d4 g8f6 d4e5 f6e4 d1d5 e4c5 c1g5 f8e7 e5d6 d8d6 b1c3", "e2e4 e7e5 g1f3 d7d6 f1c4 f8e7 d2d4 e5d4 f3d4 g8f6 b1c3 e8g8 e1g1"]],
  alekhine: ["La défense Alekhine", -1, 2, ["e2e4 g8f6 e4e5 f6d5 d2d4 d7d6 g1f3 c8g4 f1e2 e7e6 e1g1 f8e7", "e2e4 g8f6 e4e5 f6d5 c2c4 d5b6 d2d4 d7d6 e5d6 e7d6 b1c3 f8e7 g1f3 e8g8", "e2e4 g8f6 b1c3 d7d5 e4d5 f6d5 f1c4 d5b6 c4b3 b8c6 g1f3"]],
  catalane: ["La partie catalane", 1, 5, ["d2d4 g8f6 c2c4 e7e6 g2g3 d7d5 f1g2 f8e7 g1f3 e8g8 e1g1 d5c4 d1c2 a7a6 c2c4", "d2d4 g8f6 c2c4 e7e6 g2g3 d7d5 f1g2 d5c4 g1f3 a7a6 e1g1 b8c6 e2e3", "d2d4 g8f6 c2c4 e7e6 g2g3 f8b4 c1d2 d8e7 f1g2 b8c6 g1f3 b4d2 b1d2"]],
};

export const sectionsAutres = ({ problemes, ouverture }) => [
  ["Voir plus loin", [
    ["mobilite", "La liberté d'une pièce", "Une pièce qui a beaucoup de cases est plus forte. Compte où elle peut aller. Seul le cavalier saute par-dessus les autres.", mobilite],
    ["en-danger", "Attaquée et sans défense", "Avant chaque coup, cherche les pièces attaquées que rien ne défend : les tiennes à sauver, celles des noirs à prendre.", danger],
    ["opposition", "L'opposition", "Deux rois face à face, avec une seule case entre eux, sont en opposition. Celui qui doit jouer est obligé de céder le passage.", opposition],
    ["couleur-des-fous", "La couleur des fous", "Un fou reste toujours sur la couleur de sa case. Si l'un est sur une case claire et l'autre sur une foncée, ils ne se rencontrent jamais.", fous],
  ]],
  ["Mater à deux pièces", [
    ["mat-pion", "Mat avec un pion", "Un pion attaque en diagonale. Bien soutenu, il peut donner le coup final.", problemes("matpion")],
    ["mat-dame-fou", "La dame et le fou", "Le fou soutient la dame, de près ou de loin. Elle se pose à côté du roi noir, qui ne peut pas la prendre.", problemes("damefou")],
    ["mat-tour-cavalier", "La tour et le cavalier", "La tour fait mat à côté du roi. Le cavalier la protège, et il garde parfois aussi une case de fuite.", problemes("tourcavalier")],
  ]],
  ["Quatre ouvertures de plus", [
    ["ouv-russe", "La défense russe", "Au lieu de défendre e5, les noirs attaquent e4 avec leur cavalier. Attention : après Cxe5, ils jouent d'abord d6.", ouverture("russe")],
    ["ouv-philidor", "La défense Philidor", "Les noirs défendent e5 avec le pion d6. C'est solide, mais leur fou de f8 a moins de place.", ouverture("philidor")],
    ["ouv-alekhine", "La défense Alekhine", "Les noirs laissent les pions blancs chasser leur cavalier, puis attaquent ces pions trop avancés.", ouverture("alekhine")],
    ["ouv-catalane", "La partie catalane", "Les blancs jouent d4 et c4, puis placent leur fou en g2. De là, il presse le centre de loin.", ouverture("catalane")],
  ]],
];
