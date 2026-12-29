// Fabrique des problèmes d'échecs : des positions tirées au hasard, gardées seulement si un seul premier coup convient.
// node outils/fabriquer-problemes.js <matcavalier|sacrifice|mat3|matdouble|etouffe|escalier|deuxfous|matpion|damefou|tourcavalier|dametour|damecavalier|tourfou|matpromotion|damepion|cavalierpromu|deuxcavaliers|tourpion|foucavalier|foupion|cavalierpion|matdecouvert|matcloue|matprise|matdiagonale> <graine> <secondes>
import * as e from "../src/echecs.js";
import { visent } from "../src/echecs-plus.js";
import { hasardDe, tirer, entre } from "../src/outils.js";

const { PION, CAVALIER, FOU, TOUR, DAME, ROI, POINTS } = e;
const [, , theme, graine = "1", secondes = "30"] = process.argv, h = hasardDe(Number(graine));
const vide = () => ({ ...e.lireFen("8/8/8/8/8/8/8/8 w - - 0 1"), cases: e.lireFen("8/8/8/8/8/8/8/8 w - - 0 1").cases.slice() });
const n = e.numeroCase, ecart = (a, b) => Math.max(Math.abs((a >> 3) - (b >> 3)), Math.abs((a % 8) - (b % 8)));
/** Des rois à l'abri comme dans une vraie partie : [case du roi, pièces autour]. */
const ABRIS = [["g8", "f7 g7 h7", "f8"], ["h8", "g7 h7", "g8"], ["g8", "f7 g6 h7", "f8"], ["h8", "g7 h6", "f8"], ["b8", "a7 b7 c7", "d8"], ["a8", "a7 b7", "b8"], ["g8", "f7 g7 h6", "e8"]];
const semer = (p, pieces, garde = () => true) => { for (const x of pieces) { const l = [...p.cases.keys()].filter((c) => !p.cases[c] && garde(c, x) && (Math.abs(x) !== PION || (c > 7 && c < 56))); p.cases[tirer(h, l)] = x; } };
function abritee(attaquants) {
  const p = vide(), [roi, pions, tour] = tirer(h, ABRIS);
  p.cases[n(roi)] = -ROI; p.cases[n(tour)] = -TOUR;
  for (const c of pions.split(" ")) if (h() < 0.9) p.cases[n(c)] = -PION;
  p.cases[n("g1")] = ROI; for (const c of ["f2", "g2", "h2"]) if (h() < 0.85) p.cases[n(c)] = PION;
  semer(p, attaquants);
  semer(p, [-tirer(h, [CAVALIER, FOU, TOUR]), ...(h() < 0.6 ? [-DAME] : []), ...Array(entre(h, 0, 2)).fill(-PION), ...Array(entre(h, 0, 2)).fill(PION)]);
  return p;
}
function degagee() {
  const p = vide();
  semer(p, [-ROI], (c) => c % 8 === 0 || c % 8 === 7 || c < 8 || c > 55);
  semer(p, [ROI, ...tirer(h, [[DAME, CAVALIER], [TOUR, TOUR], [DAME, FOU], [TOUR, FOU], [TOUR, CAVALIER], [DAME, PION], [TOUR, FOU, PION]])]);
  semer(p, Array(entre(h, 0, 3)).fill(0).map(() => -tirer(h, [PION, PION, CAVALIER, FOU])));
  return p;
}
/** Un roi dans un coin, entouré de ses propres pièces. */
function enferme() {
  const p = vide(), [roi, autour] = tirer(h, [["h8", "g8 g7 h7"], ["a8", "b8 a7 b7"]]);
  p.cases[n(roi)] = -ROI;
  autour.split(" ").forEach((c, i) => { if (h() < 0.92) p.cases[n(c)] = i ? -PION : -tirer(h, [TOUR, TOUR, FOU, CAVALIER]); });
  semer(p, [CAVALIER, ROI], (c, x) => x !== ROI || c > 39);
  semer(p, [tirer(h, [TOUR, FOU, DAME]), ...Array(entre(h, 0, 3)).fill(PION), ...Array(entre(h, 1, 3)).fill(-PION), -tirer(h, [CAVALIER, FOU, TOUR, DAME])]);
  return p;
}
/** Un roi sorti sur la 7e rangée, serré par ses pièces, et un pion blanc prêt à devenir cavalier à deux colonnes de lui. */
function sortie() {
  const p = vide(), roi = tirer(h, [15, 14, 13, 8, 9, 10]), cote = roi % 8 > 3 ? -2 : 2;
  p.cases[roi] = -ROI; p.cases[roi + cote] = PION;
  for (const d of [-9, -8, -7, -1, 1, 7, 8, 9]) { const c = roi + d; if (c >= 0 && Math.abs((c % 8) - (roi % 8)) < 2 && !p.cases[c] && h() < 0.7) p.cases[c] = -(c < 8 ? tirer(h, [TOUR, FOU, CAVALIER, DAME]) : tirer(h, [PION, PION, FOU, CAVALIER])); }
  semer(p, [ROI], (c) => c > 39);
  semer(p, [tirer(h, [DAME, TOUR, FOU]), tirer(h, [TOUR, FOU, CAVALIER]), ...Array(entre(h, 0, 3)).fill(PION), -tirer(h, [TOUR, FOU, CAVALIER, DAME])]);
  return p;
}
const finale = (pieces) => () => { const p = vide(); semer(p, [-ROI], (c) => c % 8 === 0 || c % 8 === 7 || c < 8 || c > 55); semer(p, [ROI, ...pieces]); return p; };
const matEnDeux = (p) => { if (e.matsEn(p, 1).length) return null; const l = e.matsEn(p, 2); return l.length === 1 && l[0]; };
/** Un seul mat en un coup : la première pièce le donne à côté du roi, et seule la seconde la soutient. */
const duo = (a, b) => (p) => {
  const l = e.matsEn(p, 1); if (l.length !== 1 || l[0].piece !== a) return null;
  const q = e.jouer(p, l[0]), appuis = visent(q, l[0].vers, 1);
  return ecart(l[0].vers, e.caseRoi(q, -1)) === 1 && visent(q, e.caseRoi(q, -1), 1).includes(l[0].vers) && appuis.length === 1 && q.cases[appuis[0]] === b && l[0];
};
const avecPions = (x) => { const p = abritee([x, ...(h() < 0.8 ? [tirer(h, [DAME, TOUR, FOU, CAVALIER])] : [])]); semer(p, [PION, ...(h() < 0.5 ? [PION] : [])], (c) => c > 7 && c < 32); return p; };
/** Une tour, un fou ou une dame tournés vers le roi noir, avec une pièce blanche sur la route. */
function cachee() {
  const p = abritee(h() < 0.6 ? [tirer(h, [DAME, TOUR, FOU, CAVALIER])] : []), roi = e.caseRoi(p, -1), droit = h() < 0.5, [dx, dy] = tirer(h, droit ? [[1, 0], [-1, 0], [0, 1]] : [[1, 1], [-1, 1]]);
  const l = []; for (let x = (roi % 8) + dx, y = (roi >> 3) + dy; x >= 0 && x < 8 && y < 8; x += dx, y += dy) l.push(y * 8 + x);
  if (l.length < 3) return p;
  const j = entre(h, 2, l.length - 1), k = entre(h, 1, j - 1); l.slice(0, j).forEach((c) => { if (Math.abs(p.cases[c]) !== ROI) p.cases[c] = 0; });
  if (Math.abs(p.cases[l[j]]) !== ROI && Math.abs(p.cases[l[k]]) !== ROI) { p.cases[l[j]] = tirer(h, [droit ? TOUR : FOU, DAME]); p.cases[l[k]] = tirer(h, [CAVALIER, CAVALIER, droit ? FOU : TOUR]); }
  return p;
}
/** Un seul mat, donné par cette pièce, et un pion blanc y sert vraiment. */
const grace = (x) => (p) => {
  const l = e.matsEn(p, 1); if (l.length !== 1 || l[0].piece !== x) return null;
  return p.cases.some((y, k) => { if (y !== PION) return false; const c = p.cases.slice(); c[k] = 0; return !e.matsEn({ ...p, cases: c }, 1).some((m) => m.de === l[0].de && m.vers === l[0].vers); }) && l[0];
};
const FAIRE = {
  matdouble: [() => abritee([tirer(h, [CAVALIER, FOU, TOUR]), tirer(h, [CAVALIER, FOU, TOUR]), tirer(h, [TOUR, FOU, DAME])]), (p) => {
    const l = e.matsEn(p, 1); if (l.length !== 1) return null;
    const q = e.jouer(p, l[0]), roi = e.caseRoi(q, -1);
    return visent(q, roi, 1).length > 1 && l[0];
  }],
  etouffe: [enferme, (p) => {
    const l = e.matsEn(p, 1); if (l.length !== 1 || l[0].piece !== CAVALIER || l[0].prise) return null;
    const q = e.jouer(p, l[0]), roi = e.caseRoi(q, -1);
    return [...q.cases.keys()].every((c) => ecart(c, roi) !== 1 || q.cases[c] < 0) && l[0];
  }],
  escalier: [finale([TOUR, TOUR]), matEnDeux],
  deuxfous: [finale([FOU, FOU]), matEnDeux],
  matpion: [() => { const p = abritee([tirer(h, [FOU, CAVALIER, TOUR]), tirer(h, [DAME, TOUR, FOU, CAVALIER]), tirer(h, [FOU, CAVALIER, TOUR])]); semer(p, [PION, PION], (c) => c > 15 && c < 32); return p; }, (p) => { const l = e.matsEn(p, 1); return l.length === 1 && l[0].piece === PION && !l[0].promotion && !l[0].enPassant && visent(e.jouer(p, l[0]), e.caseRoi(p, -1), 1).includes(l[0].vers) && l[0]; }],
  damefou: [() => abritee([DAME, FOU, ...(h() < 0.5 ? [tirer(h, [CAVALIER, TOUR])] : [])]), duo(DAME, FOU)],
  tourcavalier: [() => abritee([TOUR, CAVALIER, ...(h() < 0.5 ? [tirer(h, [FOU, TOUR])] : [])]), duo(TOUR, CAVALIER)],
  dametour: [() => abritee([DAME, TOUR, ...(h() < 0.5 ? [tirer(h, [CAVALIER, FOU])] : [])]), duo(DAME, TOUR)],
  damecavalier: [() => abritee([DAME, CAVALIER, ...(h() < 0.5 ? [tirer(h, [FOU, TOUR])] : [])]), duo(DAME, CAVALIER)],
  tourfou: [() => abritee([TOUR, FOU, ...(h() < 0.5 ? [tirer(h, [CAVALIER, TOUR])] : [])]), duo(TOUR, FOU)],
  // Seule la promotion en cavalier fait mat.
  cavalierpromu: [() => sortie(), (p) => { if (e.caseRoi(p, 1) < 0) return null; const l = e.matsEn(p, 1); return l.length === 1 && l[0].promotion === CAVALIER && l[0]; }],
  // Un cavalier fait mat, et sans l'autre cavalier ce ne serait pas mat.
  deuxcavaliers: [() => abritee([CAVALIER, CAVALIER, ...(h() < 0.7 ? [tirer(h, [FOU, TOUR, DAME])] : [])]), (p) => { const l = e.matsEn(p, 1); if (l.length !== 1 || p.cases[l[0].de] !== CAVALIER) return null; const c = p.cases.slice(), autre = c.findIndex((x, k) => x === CAVALIER && k !== l[0].de); if (autre < 0) return null; c[autre] = 0; return !e.matsEn({ ...p, cases: c }, 1).some((m) => m.de === l[0].de && m.vers === l[0].vers) && l[0]; }],
  tourpion: [() => { const p = abritee([TOUR, ...(h() < 0.6 ? [tirer(h, [CAVALIER, TOUR, FOU])] : [])]); semer(p, [PION], (c) => c > 15 && c < 32); return p; }, duo(TOUR, PION)],
  // Le fou ou le cavalier fait mat, et sans l'autre ce ne serait pas mat.
  foucavalier: [() => abritee([FOU, CAVALIER, ...(h() < 0.5 ? [tirer(h, [TOUR, DAME])] : [])]), (p) => { const l = e.matsEn(p, 1); if (l.length !== 1 || ![FOU, CAVALIER].includes(p.cases[l[0].de])) return null; const c = p.cases.slice(), autre = c.findIndex((x, k) => x === FOU + CAVALIER - p.cases[l[0].de] && k !== l[0].de); if (autre < 0) return null; c[autre] = 0; return !e.matsEn({ ...p, cases: c }, 1).some((m) => m.de === l[0].de && m.vers === l[0].vers) && l[0]; }],
  // Le fou ou le cavalier fait mat, et sans un certain pion blanc ce ne serait pas mat.
  foupion: [() => avecPions(FOU), grace(FOU)],
  cavalierpion: [() => avecPions(CAVALIER), grace(CAVALIER)],
  // La pièce qui bouge ne donne pas échec : une seule autre le donne.
  matdecouvert: [() => cachee(), (p) => {
    const l = e.matsEn(p, 1); if (l.length !== 1 || l[0].piece === ROI || l[0].piece === PION) return null;
    const q = e.jouer(p, l[0]), qui = visent(q, e.caseRoi(q, -1), 1); return qui.length === 1 && qui[0] !== l[0].vers && l[0];
  }],
  // Une pièce noire vise celle qui donne échec, mais elle est clouée : la prendre laisserait son roi en échec.
  matcloue: [() => abritee([tirer(h, [DAME, TOUR]), tirer(h, [FOU, TOUR, DAME]), ...(h() < 0.6 ? [tirer(h, [FOU, CAVALIER, TOUR])] : [])]), (p) => {
    const l = e.matsEn(p, 1); if (l.length !== 1 || l[0].promotion) return null;
    const q = e.jouer(p, l[0]), roi = e.caseRoi(q, -1), qui = visent(q, roi, 1); if (qui.length !== 1 || qui[0] !== l[0].vers) return null;
    return visent(q, l[0].vers, -1).some((n) => n !== roi) && l[0];
  }],
  // Le mat est une prise.
  matprise: [() => abritee([tirer(h, [DAME, TOUR]), tirer(h, [FOU, CAVALIER, TOUR]), ...(h() < 0.6 ? [tirer(h, [FOU, CAVALIER, TOUR])] : [])]), (p) => { const l = e.matsEn(p, 1); return l.length === 1 && l[0].prise && !l[0].promotion && l[0]; }],
  // Une dame ou un fou donne échec en diagonale, avec au moins deux cases vides entre lui et le roi.
  matdiagonale: [() => abritee([tirer(h, [DAME, FOU]), tirer(h, [FOU, CAVALIER, TOUR]), ...(h() < 0.7 ? [tirer(h, [FOU, CAVALIER, TOUR])] : [])]), (p) => {
    const l = e.matsEn(p, 1); if (l.length !== 1 || ![DAME, FOU].includes(l[0].piece)) return null;
    const q = e.jouer(p, l[0]), roi = e.caseRoi(q, -1), qui = visent(q, roi, 1); return qui.length === 1 && qui[0] === l[0].vers && Math.abs((roi % 8) - (qui[0] % 8)) === Math.abs((roi >> 3) - (qui[0] >> 3)) && ecart(roi, qui[0]) > 2 && l[0];
  }],
  damepion: [() => { const p = abritee([DAME, ...(h() < 0.6 ? [tirer(h, [CAVALIER, TOUR, FOU])] : [])]); semer(p, [PION], (c) => c > 15 && c < 32); return p; }, duo(DAME, PION)],
  // Un pion devient une dame et fait mat : une tour, elle, ne suffirait pas toujours, mais aucun autre coup ne mate.
  matpromotion: [() => { const p = abritee([tirer(h, [DAME, TOUR, FOU, CAVALIER]), tirer(h, [TOUR, FOU, CAVALIER])]); semer(p, [PION], (c) => c > 7 && c < 16); return p; }, (p) => { const l = e.matsEn(p, 1); return l.length > 0 && l.every((c) => c.promotion && c.de === l[0].de && c.vers === l[0].vers) && l.some((c) => c.promotion === DAME) && l[0]; }],
  matcavalier: [() => abritee([CAVALIER, tirer(h, [DAME, TOUR, FOU, CAVALIER]), tirer(h, [TOUR, FOU])]), (p) => { const l = e.matsEn(p, 1); return l.length === 1 && l[0].piece === CAVALIER && l[0]; }],
  sacrifice: [() => abritee([DAME, tirer(h, [TOUR, CAVALIER, FOU]), tirer(h, [TOUR, CAVALIER])]), (p) => {
    if (e.matsEn(p, 1).length) return null;
    // Seul un sacrifice sur échec nous intéresse : on évite ainsi de chercher tous les mats en deux coups.
    const offre = (c) => { const q = e.jouer(p, c); return e.enEchec(q) && e.coupsLegaux(q).some((r) => r.vers === c.vers) && POINTS[c.piece] > POINTS[Math.abs(c.prise)]; };
    const force = (c) => { const q = e.jouer(p, c); return e.coupsLegaux(q).every((r) => e.matsEn(e.jouer(q, r), 1).length); };
    if (!e.coupsLegaux(p).some((c) => c.piece !== ROI && !c.promotion && offre(c) && force(c))) return null;
    const l = e.matsEn(p, 2); return l.length === 1 && l[0];
  }],
  mat3: [degagee, (p) => {
    if (e.matsEn(p, 2).length) return null;
    const t = performance.now(), l = e.matsEn(p, 3);
    return performance.now() - t < 120 && l.length === 1 && !l[0].promotion && l[0];
  }],
};
const fin = performance.now() + Number(secondes) * 1000, [faire, bon] = FAIRE[theme];
while (performance.now() < fin) {
  const p = faire(), rois = [e.caseRoi(p, 1), e.caseRoi(p, -1)];
  if (ecart(...rois) < 2 || e.enEchec(p, -1) || e.enEchec(p, 1)) continue;
  const c = bon(p);
  if (c) console.log(`${theme} | ${e.ecrireFen(p)} | ${e.nomCase(c.de)}${e.nomCase(c.vers)}`);
}
