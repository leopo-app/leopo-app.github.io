// Le cours d'échecs : les positions sont tirées au hasard et chaque réponse est calculée par les règles.
import * as e from "./echecs.js";
import { T, entre, tirer, melanger, qcm, differents } from "./outils.js";
import { LIGNES_PLUS, sectionsPlus } from "./echecs-plus.js";
import { LIGNES_SUITE, sectionsSuite } from "./echecs-suite.js";
import { LIGNES_AUTRES, sectionsAutres } from "./echecs-autres.js";
import { LIGNES_ENCORE, sectionsEncore } from "./echecs-encore.js";
import { LIGNES_EXTRA, sectionsExtra } from "./echecs-extra.js";
import { LIGNES_BIS, sectionsBis } from "./echecs-bis.js";
import { LIGNES_TER, sectionsTer } from "./echecs-ter.js";
import { LIGNES_QUATER, sectionsQuater } from "./echecs-quater.js";
import { LIGNES_QUINQUIES, sectionsQuinquies } from "./echecs-quinquies.js";
import { LIGNES_SEXIES, sectionsSexies } from "./echecs-sexies.js";

const { PION, CAVALIER, FOU, TOUR, DAME, ROI } = e;
const NOMS = [null, T("pion"), T("cavalier"), T("fou"), T("tour"), T("dame"), T("roi")];
const VIDE = "8/8/8/8/8/8/8/8 w - - 0 1";

/** Une position faite de [pièce, case]. */
function position(pieces, trait = 1, plus = {}) {
  const p = { ...e.lireFen(VIDE), trait, ...plus };
  for (const [piece, n] of pieces) p.cases[n] = piece;
  return p;
}
const libres = (p) => [...p.cases.keys()].filter((n) => !p.cases[n]);
/** Pose au hasard des pièces sur les cases libres ; jamais de pion sur un bord. */
function semer(hasard, p, pieces) {
  for (const x of pieces) p.cases[tirer(hasard, libres(p).filter((n) => Math.abs(x) !== PION || (n > 7 && n < 56)))] = x;
  return p;
}
const ecart = (a, b) => Math.max(Math.abs((a >> 3) - (b >> 3)), Math.abs((a % 8) - (b % 8)));
/** Une position possible : les deux rois séparés, et le camp qui vient de jouer n'est pas en échec. */
const correcte = (p) => ecart(e.caseRoi(p, 1), e.caseRoi(p, -1)) > 1 && !e.enEchec(p, -p.trait);
function chercherPosition(faire, bonne, essais = 4000) {
  for (let i = 0; i < essais; i++) {
    const p = faire();
    if (p && bonne(p)) return p;
  }
  return null;
}
const coup = (p, consigne, but, plus = {}) => ({ genre: "ech-coup", consigne, fen: e.ecrireFen(p), but, ...plus });

/* ---------- Les genres d'exercices ---------- */

const trouverCase = (h, niveau) => {
  const n = entre(h, 0, 63), nom = e.nomCase(n);
  if (h() < 0.5) return { genre: "ech-cases", consigne: T("Touche la case {case}", { case: nom }), fen: VIDE, cases: [n], reperes: niveau < 2, reponse: nom };
  const [c, r] = nom;
  const leurres = melanger(h, [r <= 8 && "abcdefgh"[Number(r) - 1] + ("abcdefgh".indexOf(c) + 1), c + (9 - r), "hgfedcba"["abcdefgh".indexOf(c)] + r, c + ((r % 8) + 1), "bcdefgha"["abcdefgh".indexOf(c)] + r]);
  return qcm(h, { consigne: T("Quelle est cette case ?"), visuel: { type: "echiquier", fen: VIDE, marques: [n], reperes: niveau < 2 }, bonne: nom, leurres });
};

/** Toutes les cases où une pièce peut aller. */
function toutesLesCases(h, genre, niveau) {
  const p = semer(h, position([]), [genre, ...Array(genre === ROI ? 0 : genre === DAME ? niveau + 5 : niveau).fill(PION), ...(genre === ROI ? (niveau ? [-TOUR] : []) : Array(niveau > 1 ? 2 : 0).fill(-PION))]);
  const cases = e.coupsLegaux(p).filter((c) => Math.abs(c.piece) === genre).map((c) => c.vers);
  if (cases.length < 2 || cases.length > 14 || (genre === ROI && e.enEchec(p))) return null;
  return { genre: "ech-cases", consigne: T("Touche toutes les cases où cette pièce peut aller : {piece}", { piece: NOMS[genre] }), fen: e.ecrireFen(p), cases, reperes: true };
}

/** Le plus petit nombre de coups d'une pièce seule vers chaque case. */
export function distances(p, de) {
  const d = new Map([[de, 0]]), file = [de];
  while (file.length) {
    const n = file.shift(), q = { ...p, cases: p.cases.slice(), trait: 1 };
    q.cases[de] = 0;
    q.cases[n] = p.cases[de];
    for (const c of e.coupsLegaux(q)) if (c.de === n && !d.has(c.vers)) { d.set(c.vers, d.get(n) + 1); file.push(c.vers); }
  }
  return d;
}

function versLEtoile(h, genre, niveau) {
  const p = semer(h, position([]), [genre, ...Array(niveau * 2).fill(PION)]);
  const de = p.cases.indexOf(genre), coups = niveau === 0 ? 1 : genre === CAVALIER || genre === ROI ? Math.min(3, 1 + niveau) : 2;
  const loin = [...distances(p, de)].filter(([n, d]) => d === coups && !p.cases[n]).map(([n]) => n);
  if (!loin.length) return null;
  return { genre: "ech-etoile", consigne: coups === 1 ? T("Amène cette pièce sur l'étoile : {piece}", { piece: NOMS[genre] }) : T("Amène cette pièce sur l'étoile en {n} coups : {piece}", { n: coups, piece: NOMS[genre] }), fen: e.ecrireFen(p), depart: de, etoile: tirer(h, loin), coups };
}

/** Une seule pièce noire peut être prise. */
function laBonnePrise(h, genre, niveau) {
  const p = chercherPosition(() => semer(h, position([]), [genre, ...Array(3 + niveau).fill(0).map(() => -entre(h, 1, 4)), ...Array(niveau).fill(PION)]),
    (q) => e.coupsLegaux(q).filter((c) => c.prise).length === 1 && e.coupsLegaux(q).some((c) => c.prise && c.piece === genre), 400);
  return p && coup(p, T("Prends la pièce noire qui est à ta portée"), "prise");
}

const piece = (genre) => (h, niveau, i) => (genre === PION
  ? [marchePion, laBonnePrise, laBonnePrise][i % 3]
  : [toutesLesCases, versLEtoile, laBonnePrise, versLEtoile][i % 4])(h, genre, niveau);

function marchePion(h, _, niveau) {
  const p = semer(h, position([[PION, entre(h, 48, 55)]]), Array(1 + niveau).fill(-PION));
  if (h() < 0.5) p.cases.set(position([[PION, entre(h, 16, 47)]]).cases.map((x, n) => x || (p.cases[n] < 0 ? p.cases[n] : 0)));
  const cases = e.coupsLegaux(p).map((c) => c.vers);
  if (!cases.length) return null;
  return { genre: "ech-cases", consigne: T("Touche toutes les cases où cette pièce peut aller : {piece}", { piece: NOMS[PION] }), fen: e.ecrireFen(p), cases, reperes: true };
}

const REPONSES = { normal: T("Rien de spécial"), echec: T("Échec"), mat: T("Échec et mat"), pat: T("Pat") };
function queSePasseTil(h, voulu, possibles) {
  const attaquants = tirer(h, [[DAME], [TOUR, TOUR], [DAME, TOUR], [DAME, PION]]);
  const p = chercherPosition(() => {
    const bord = tirer(h, [0, 1, 2, 5, 6, 7, 8, 15, 16, 23, 56, 57, 62, 63]);
    return semer(h, position([[-ROI, bord]], -1), [ROI, ...attaquants, ...(h() < 0.5 ? [-PION] : [])]);
  }, (q) => correcte(q) && e.situation(q) === voulu, 6000);
  return p && qcm(h, { consigne: T("Les noirs doivent jouer. Que se passe-t-il ?"), visuel: { type: "echiquier", fen: e.ecrireFen(p) }, bonne: REPONSES[voulu], leurres: possibles.map((x) => REPONSES[x]), ordre: true });
}

function donnerEchec(h, niveau) {
  const p = chercherPosition(() => semer(h, position([]), [ROI, -ROI, tirer(h, [TOUR, FOU, CAVALIER, DAME]), ...Array(niveau * 2).fill(0).map((_, i) => (i % 2 ? PION : -PION))]), (q) => {
    if (!correcte(q) || e.enEchec(q)) return false;
    const n = e.coupsLegaux(q).filter((c) => e.enEchec(e.jouer(q, c))).length;
    return n > 0 && n < 5;
  });
  return p && coup(p, T("Mets le roi noir en échec"), "echec");
}

const roqueEn = (h, cote) => chercherPosition(() => {
  const p = position([[ROI, 60], [TOUR, 63], [TOUR, 56], [-ROI, 4], [PION, 53], [PION, 54], [PION, 55], [PION, 48], [PION, 49], [PION, 50]], 1, { droits: 3 });
  return semer(h, p, [tirer(h, [-TOUR, -FOU, -DAME, -CAVALIER]), ...(h() < 0.4 ? [FOU] : [])]);
}, (q) => correcte(q) && !e.enEchec(q) && (cote === undefined || e.coupsLegaux(q).some((c) => c.roque === cote)));

function roquer(h, niveau, i) {
  const cote = tirer(h, ["petit", "grand"]);
  if (i % 2 === 0) {
    const p = roqueEn(h, cote);
    return coup(p, cote === "petit" ? T("Fais le petit roque") : T("Fais le grand roque"), "roque", { cote });
  }
  const p = roqueEn(h, h() < 0.4 ? cote : undefined);
  const oui = e.coupsLegaux(p).some((c) => c.roque === cote);
  return qcm(h, { consigne: cote === "petit" ? T("Les blancs peuvent-ils faire le petit roque ?") : T("Les blancs peuvent-ils faire le grand roque ?"), visuel: { type: "echiquier", fen: e.ecrireFen(p) }, bonne: T(oui ? "Oui" : "Non"), leurres: [T("Oui"), T("Non")], ordre: true });
}

function promouvoir(h, niveau) {
  const c = entre(h, 0, 7);
  const p = chercherPosition(() => semer(h, position([[PION, 8 + c], ...(niveau ? [[-CAVALIER, c]] : [])]), [ROI, -ROI, ...(niveau ? [-TOUR, -FOU] : [])]),
    (q) => correcte(q) && !e.enEchec(q) && e.coupsLegaux(q).some((x) => x.promotion));
  return p && coup(p, T("Avance ton pion jusqu'au bout et change-le en dame"), "promotion");
}

function enPassant(h, niveau, i) {
  const c = entre(h, 0, 7), voisins = [c - 1, c + 1].filter((x) => x >= 0 && x < 8), v = tirer(h, voisins);
  const vrai = i % 2 === 0;
  const p = chercherPosition(() => semer(h, position([[-PION, 24 + c], [PION, 24 + v]], 1, { passant: vrai ? 16 + c : -1 }), [ROI, -ROI, ...Array(niveau).fill(-PION)]),
    (q) => correcte(q) && !e.enEchec(q) && !q.cases[16 + c] && !q.cases[8 + c] && !e.coupsLegaux(q).some((x) => x.prise && !x.enPassant) && (!vrai || e.coupsLegaux(q).some((x) => x.enPassant)));
  if (!p) return null;
  const fleche = [vrai ? 8 + c : 16 + c, 24 + c];
  if (vrai && h() < 0.7) return coup(p, T("Le pion noir vient d'avancer de deux cases. Prends-le en passant"), "enPassant", { fleche });
  return qcm(h, { consigne: T("La flèche montre le dernier coup noir. Peux-tu prendre ce pion en passant ?"), visuel: { type: "echiquier", fen: e.ecrireFen(p), fleche }, bonne: T(vrai ? "Oui" : "Non"), leurres: [T("Oui"), T("Non")], ordre: true });
}

function valeurs(h, niveau, i) {
  const sac = (n) => Array.from({ length: n }, () => entre(h, 1, 5)).sort((a, b) => b - a);
  const total = (l) => l.reduce((s, x) => s + e.POINTS[x], 0);
  if (i % 2 === 0) {
    const l = sac(1 + Math.min(3, niveau + (i > 2 ? 1 : 0))), n = total(l);
    return qcm(h, { consigne: T("Combien de points valent ces pièces ?"), visuel: { type: "pieces", listes: [l] }, bonne: n, leurres: melanger(h, [n + 1, n - 1, n + 2, n + 3, n - 2].filter((x) => x > 0)) });
  }
  const donne = sac(1 + (niveau > 1)), prend = sac(1 + (niveau > 0));
  if (total(donne) === total(prend)) return null;
  return qcm(h, { consigne: T("Tu donnes les pièces de gauche et tu prends celles de droite. Est-ce un bon échange ?"), visuel: { type: "pieces", listes: [donne, prend.map((x) => -x)] }, bonne: T(total(prend) > total(donne) ? "Oui" : "Non"), leurres: [T("Oui"), T("Non")], ordre: true });
}

function fourchetteSimple(h) {
  const fait = (q, c) => {
    const s = e.jouer(q, c);
    if (Math.abs(c.piece) !== CAVALIER || c.prise || !e.enEchec(s) || e.attaquee(s.cases, c.vers, -1)) return false;
    return e.coupsLegaux({ ...s, trait: 1 }).some((x) => x.de === c.vers && x.prise <= -TOUR && x.prise > -ROI);
  };
  const p = chercherPosition(() => semer(h, position([]), [CAVALIER, ROI, -ROI, tirer(h, [-TOUR, -DAME]), -PION, PION]), (q) => correcte(q) && !e.enEchec(q) && e.coupsLegaux(q).filter((c) => fait(q, c)).length === 1);
  if (!p) return null;
  const c = e.coupsLegaux(p).find((x) => fait(p, x));
  return coup(p, T("Attaque le roi et une autre pièce avec ton cavalier"), "exact", { coups: [[c.de, c.vers]] });
}

/** Une pièce clouée ne peut plus bouger sans découvrir son roi. */
function clouee(h, niveau) {
  const clouees = (q) => libres({ cases: q.cases.map((x) => (x < 0 && x !== -ROI ? 0 : 1)) }).filter((n) => {
    const s = q.cases.slice();
    s[n] = 0;
    return e.attaquee(s, e.caseRoi(q, -1), 1);
  });
  const p = chercherPosition(() => semer(h, position([]), [ROI, -ROI, tirer(h, [TOUR, FOU, DAME]), ...Array(3 + niveau).fill(0).map(() => -tirer(h, [PION, CAVALIER, FOU, TOUR]))]),
    (q) => correcte(q) && clouees(q).length === 1);
  return p && { genre: "ech-cases", consigne: T("Touche la pièce noire clouée"), fen: e.ecrireFen(p), cases: clouees(p), reperes: true };
}

/** Position | bon coup | deux coups moins bons, choisis selon les principes : centre, développement, roi à l'abri. */
const OUVERTURES = `rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 | e2e4 | h2h4 a2a3
rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 | d2d4 | b1a3 g2g4
rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2 | g1f3 | e1e2 a2a4
rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2 | b1c3 | g1h3 h2h4
r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3 | f1c4 | e1e2 h1g1
r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4 | e1g1 | e1e2 h2h4
r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 4 4 | f1b5 | a1b1 a2a4
rnbqkbnr/ppp1pppp/8/3p4/3P4/8/PPP1PPPP/RNBQKBNR w KQkq - 0 2 | c2c4 | e1d2 h2h3
rnbqkb1r/ppp1pppp/5n2/3p4/3P4/5N2/PPP1PPPP/RNBQKB1R w KQkq - 2 3 | c1f4 | h1g1 a2a3
rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 0 4 | c1g5 | e1d2 h2h4
r1bqk2r/ppppbppp/2n2n2/4p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 1 5 | e1g1 | e1d2 g2g4
rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2 | g1f3 | d1h5 a2a4`.split("\n").map((l) => l.split(" | "));

function ouvrir(h, _, i) {
  const [fen, bon, moins] = OUVERTURES[(i + entre(h, 0, 2) * 4) % OUVERTURES.length];
  const p = e.lireFen(fen), lire = (x) => ({ coup: e.coupsLegaux(p).find((c) => e.nomCase(c.de) + e.nomCase(c.vers) === x), fen });
  return qcm(h, { consigne: T("Quel est le meilleur coup dans cette ouverture ?"), visuel: { type: "echiquier", fen }, bonne: lire(bon), leurres: moins.split(" ").map(lire) });
}

const FINALES = [[DAME], [TOUR, TOUR], [DAME, TOUR], [TOUR]];
function finale(h, niveau) {
  const p = chercherPosition(() => semer(h, position([[-ROI, tirer(h, [18, 19, 20, 21, 26, 27, 28, 29])]]), [ROI, ...FINALES[niveau]]), (q) => correcte(q) && !e.coupsLegaux({ ...q, trait: -1 }).some((c) => c.prise));
  return { genre: "ech-finale", consigne: T("Fais échec et mat au roi noir, sans le mettre pat"), fen: e.ecrireFen(p) };
}

/* ---------- Problèmes ---------- */

export const lireProblemes = (texte) => texte.split("\n").filter((l) => l && l[0] !== "#").map((l) => {
  const [theme, fen, bon] = l.split(" | ");
  if (theme === "carre") return { theme, fen, rattrape: bon === "oui" };
  return { theme, fen, coups: [[e.numeroCase(bon.slice(0, 2)), e.numeroCase(bon.slice(2, 4))]] };
});
/** Chaque thème : sa consigne et, pour un mat, le nombre de coups. */
const THEMES = {
  mat1: [T("Trouve l'échec et mat en un coup"), 1], mat2: [T("Trouve l'échec et mat en deux coups"), 2],
  couloir1: [T("Le roi noir est coincé derrière ses pions. Fais mat en un coup"), 1], couloir2: [T("Le roi noir est coincé derrière ses pions. Fais mat en deux coups"), 2],
  matdame: [T("Fais échec et mat en deux coups avec ta dame"), 2], matour: [T("Fais échec et mat en deux coups avec ta tour"), 2],
  prise: [T("Une pièce est mal défendue. Prends-la")], fourchette: [T("Attaque deux pièces à la fois")], tactique: [T("Trouve le meilleur coup")],
  enfilade: [T("Attaque une pièce pour gagner celle qui est derrière")], decouverte: [T("Bouge une pièce pour ouvrir l'attaque d'une autre")],
  defense: [T("Les noirs menacent de faire mat. Trouve le seul coup qui l'évite")],
  matcavalier: [T("Fais échec et mat avec un cavalier"), 1], sacrifice: [T("Sacrifie une pièce, puis fais mat au coup suivant"), 2], mat3: [T("Trouve l'échec et mat en trois coups"), 3],
  matdouble: [T("Fais mat en donnant un double échec"), 1], etouffe: [T("Le roi noir est entouré de ses pièces. Fais mat avec ton cavalier"), 1],
  escalier: [T("Fais échec et mat en deux coups avec tes deux tours"), 2], deuxfous: [T("Fais échec et mat en deux coups avec tes deux fous"), 2],
  matpion: [T("Fais échec et mat avec un pion"), 1], damefou: [T("Ta dame et ton fou travaillent ensemble. Fais mat en un coup"), 1], tourcavalier: [T("Ta tour et ton cavalier travaillent ensemble. Fais mat en un coup"), 1],
  dametour: [T("Ta dame et ta tour travaillent ensemble. Fais mat en un coup"), 1], damecavalier: [T("Ta dame et ton cavalier travaillent ensemble. Fais mat en un coup"), 1], tourfou: [T("Ta tour et ton fou travaillent ensemble. Fais mat en un coup"), 1],
  matpromotion: [T("Un pion peut arriver au bout. Fais mat en un coup"), 1], damepion: [T("Ta dame et ton pion travaillent ensemble. Fais mat en un coup"), 1],
  tourpion: [T("Ta tour et ton pion travaillent ensemble. Fais mat en un coup"), 1], foucavalier: [T("Ton fou et ton cavalier travaillent ensemble. Fais mat en un coup"), 1],
  foupion: [T("Ton fou et ton pion travaillent ensemble. Fais mat en un coup"), 1], cavalierpion: [T("Ton cavalier et ton pion travaillent ensemble. Fais mat en un coup"), 1],
  matdecouvert: [T("Écarte une pièce pour qu'une autre donne échec. Fais mat en un coup"), 1], matcloue: [T("Une pièce noire est clouée et ne peut pas aider son roi. Fais mat en un coup"), 1],
  matprise: [T("Prends une pièce ou un pion et fais mat en un coup"), 1], matdiagonale: [T("Donne échec de loin, sur une diagonale. Fais mat en un coup"), 1],
  deuxcavaliers: [T("Tes deux cavaliers travaillent ensemble. Fais mat en un coup"), 1], cavalierpromu: [T("Un pion arrive au bout. Choisis bien sa nouvelle pièce, et fais mat en un coup"), 1],
  pion: [T("Les blancs jouent. Trouve le seul coup qui gagne")], nulle: [T("Les noirs jouent. Trouve le seul coup qui garde la nulle")],
};
export function exerciceDe({ theme, fen, coups, rattrape }) {
  if (theme === "carre") return { genre: "qcm", consigne: T("Les blancs jouent. Le roi noir peut-il rattraper le pion ?"), visuel: { type: "echiquier", fen }, options: [T("Oui"), T("Non")], bonne: rattrape ? 0 : 1, attendu: T(rattrape ? "Oui" : "Non") };
  const [consigne, n] = THEMES[theme];
  return { genre: "ech-coup", consigne, fen, ...(n ? { but: "mat", n } : { but: "exact" }), coups };
}
/** Des problèmes d'un thème, les plus dégagés pour les premières leçons. */
const problemes = (...themes) => (h, niveau, i, tous) => {
  const l = tous.filter((x) => x.theme === themes[i % themes.length]), part = Math.ceil(l.length / 4);
  return exerciceDe(tirer(h, l.slice(niveau * part, (niveau + 1) * part)));
};
/** Le problème du jour : le même pour tout le monde, différent chaque jour. */
export const problemeDuJour = (tous, jour) => exerciceDe(tous[rangDuJour(tous, jour)]);
export function rangDuJour(tous, jour) {
  const l = tous.filter((x) => ["mat2", "fourchette", "tactique", "couloir2", "enfilade", "decouverte", "defense"].includes(x.theme));
  return tous.indexOf(l[(Math.round(Date.parse(`${jour}T12:00:00Z`) / 86400000) * 37) % l.length]);
}

/* ---------- Ouvertures et méthodes : une suite de coups à connaître ---------- */

/** id : [nom, camp de l'élève, nombre de demi-coups qui la définissent, suites]. Dans une même ouverture, l'élève a toujours un seul coup prévu par position. */
export const LIGNES = {
  italienne: ["La partie italienne", 1, 5, ["e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8", "e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 d2d3 f8e7 e1g1 e8g8 f1e1 d7d6", "e2e4 e7e5 g1f3 b8c6 f1c4 d7d6 c2c3 g8f6 d2d3 f8e7 e1g1 e8g8"]],
  espagnole: ["La partie espagnole", 1, 5, ["e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7 f1e1 b7b5 a4b3 d7d6 c2c3 e8g8", "e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4 d2d4 e4d6 b5c6 d7c6 d4e5 d6f5", "e2e4 e7e5 g1f3 b8c6 f1b5 d7d6 d2d4 c8d7 b1c3 g8f6 e1g1 f8e7"]],
  gambit: ["Le gambit dame", 1, 3, ["d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 b8d7", "d2d4 d7d5 c2c4 d5c4 g1f3 g8f6 e2e3 e7e6 f1c4 c7c5 e1g1 a7a6", "d2d4 d7d5 c2c4 c7c6 g1f3 g8f6 b1c3 d5c4 a2a4 c8f5 e2e3 e7e6 f1c4 f8b4"]],
  londres: ["Le système de Londres", 1, 3, ["d2d4 d7d5 c1f4 g8f6 e2e3 e7e6 g1f3 f8d6 f4g3 e8g8 f1d3 b7b6 b1d2", "d2d4 d7d5 c1f4 g8f6 e2e3 c7c5 c2c3 b8c6 b1d2 e7e6 g1f3 f8d6 f4g3", "d2d4 g8f6 c1f4 g7g6 e2e3 f8g7 g1f3 e8g8 f1e2 d7d6 h2h3"]],
  sicilienne: ["La défense sicilienne", -1, 2, ["e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6", "e2e4 c7c5 b1c3 b8c6 g2g3 g7g6 f1g2 f8g7 d2d3 d7d6", "e2e4 c7c5 c2c3 d7d5 e4d5 d8d5 d2d4 g8f6 g1f3 e7e6"]],
  francaise: ["La défense française", -1, 2, ["e2e4 e7e6 d2d4 d7d5 e4e5 c7c5 c2c3 b8c6 g1f3 d8b6", "e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5 f8e7 e4e5 f6d7 g5e7 d8e7", "e2e4 e7e6 d2d4 d7d5 e4d5 e6d5 g1f3 g8f6 f1d3 f8d6 e1g1 e8g8"]],
  carokann: ["La défense Caro-Kann", -1, 2, ["e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6 h2h4 h7h6", "e2e4 c7c6 d2d4 d7d5 e4e5 c8f5 g1f3 e7e6 f1e2 c6c5", "e2e4 c7c6 d2d4 d7d5 e4d5 c6d5 f1d3 b8c6 c2c3 g8f6"]],
  estindienne: ["La défense est-indienne", -1, 6, ["d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6 g1f3 e8g8 f1e2 e7e5", "d2d4 g8f6 c2c4 g7g6 g1f3 f8g7 g2g3 e8g8 f1g2 d7d6", "d2d4 g8f6 g1f3 g7g6 c1f4 f8g7 e2e3 e8g8 f1e2 d7d6"]],
  ...LIGNES_PLUS, ...LIGNES_SUITE, ...LIGNES_AUTRES, ...LIGNES_ENCORE, ...LIGNES_EXTRA, ...LIGNES_BIS, ...LIGNES_TER, ...LIGNES_QUATER, ...LIGNES_QUINQUIES, ...LIGNES_SEXIES,
};
/** Les pièges : [camp de l'élève, suite, consigne]. */
export const PIEGES = [
  [-1, "e2e4 e7e5 f1c4 b8c6 d1h5 g7g6 h5f3 g8f6", T("Les blancs visent f7 avec la dame et le fou. Défends-toi")],
  [-1, "e2e4 e7e5 d1h5 b8c6 f1c4 g7g6 h5f3 g8f6", T("Les blancs visent f7 avec la dame et le fou. Défends-toi")],
  [1, "e2e4 e7e5 g1f3 d7d6 f1c4 c8g4 b1c3 g7g6 f3e5 g4d1 c4f7 e8e7 c3d5", T("Les noirs vont prendre ta dame trop vite. Fais mat")],
  [1, "e2e4 g7g5 d2d4 f7f6 d1h5", T("Les noirs affaiblissent leur roi. Fais mat")],
  [1, "e2e4 e7e5 g1f3 b8c6 f1c4 c6d4 f3d4 e5d4 e1g1", T("Le pion e5 est un appât. Échange le cavalier, puis mets ton roi à l'abri")],
];
/** Deux méthodes de finale : [position, camp de l'élève, suite, consigne]. */
export const METHODES = [
  ["3K4/3P2k1/8/8/8/8/2r5/5R2 w - - 0 1", 1, "f1f4 c2c1 d8e7 c1e1 e7d6 e1d1 d6e6 d1e1 e6d5 e1d1 f4d4", T("Construis le pont : ta tour abrite ton roi des échecs")],
  ["4k3/7R/8/3KP3/8/8/8/r7 b - - 0 1", -1, "a1a6 e5e6 a6a1 d5d6 a1d1 d6e5 d1e1", T("Garde ta tour sur la sixième rangée, puis donne des échecs de loin")],
];
/** « aide » est le nombre de coups montrés par une flèche, « debut » le demi-coup où l'élève commence. */
const ligne = (h, niveau, consigne, camp, suite, { fen = e.DEPART, milieu = false } = {}) => {
  const coups = suite.split(" "), trait = e.lireFen(fen).trait, aMoi = coups.map((_, i) => i).filter((i) => (i % 2 ? -trait : trait) === camp);
  const debut = milieu ? tirer(h, aMoi.slice(1, -1).length ? aMoi.slice(1, -1) : aMoi) : 0, reste = aMoi.filter((i) => i >= debut).length;
  return { genre: "ech-ligne", consigne, fen, camp, coups, debut, aide: milieu ? 0 : [reste, Math.ceil(reste / 2), 0, 0][niveau] };
};
/** Une ouverture qui en prolonge une autre : les deux noms seraient justes, on ne les propose jamais ensemble. */
const DEUX_NOMS = [["gambit", "slave"], ["italienne", "evans"], ["benoni", "benko"], ["sicilienne", "morra"], ["gambit", "albin"], ["gambit", "tchigorine"]];
const ouverture = (cle) => (h, niveau, i) => {
  const [nom, camp, plis, suites] = LIGNES[cle], suite = suites[(Math.floor(i / 3) + niveau) % suites.length];
  if (i % 3 !== 1) return ligne(h, niveau, T("Joue cette ouverture : {nom}", { nom: T(nom) }), camp, suite, { milieu: i % 3 === 2 });
  let p = e.lireFen(e.DEPART);
  suite.split(" ").slice(0, plis + entre(h, 0, niveau)).forEach((x) => { p = e.jouer(p, coupDe(p, x)); });
  return qcm(h, { consigne: T("Comment s'appelle cette ouverture ?"), visuel: { type: "echiquier", fen: e.ecrireFen(p) }, bonne: T(nom), leurres: melanger(h, Object.entries(LIGNES).filter(([k]) => k !== cle && !DEUX_NOMS.some((l) => l.includes(k) && l.includes(cle))).map(([, x]) => T(x[0]))) });
};
export const coupDe = (p, uci) => e.coupsLegaux(p).find((c) => e.nomCase(c.de) + e.nomCase(c.vers) === uci && (!c.promotion || c.promotion === DAME));
const pieges = (h, niveau, i) => { const [camp, suite, consigne] = PIEGES[(i + niveau) % PIEGES.length]; return ligne(h, niveau, consigne, camp, suite); };
const methodes = (h, niveau, i) => { const [fen, camp, suite, consigne] = METHODES[i % 2]; return ligne(h, i < 2 ? niveau : 3, consigne, camp, suite, { fen, milieu: i >= 2 }); };

/** Roi et pion : des coups uniques, puis une finale à gagner jusqu'au mat. */
function roiEtPion(h, niveau, i, tous) {
  if (niveau < 3 || i !== 5) return problemes("pion")(h, niveau, i, tous);
  const avances = tous.filter((x) => x.theme === "pion" && x.fen.split("/").slice(0, 4).join().includes("P"));
  return { genre: "ech-finale", consigne: T("Amène ton pion au bout, puis fais échec et mat"), fen: tirer(h, avances).fen };
}

/* ---------- Unités ---------- */

const melange = (...f) => (h, niveau, i, tous) => f[i % f.length](h, niveau, Math.floor(i / f.length), tous);
const SECTIONS = [
  ["Les pièces", [
    ["echiquier", "L'échiquier", "L'échiquier a 64 cases. Chaque case porte la lettre de sa colonne, puis le numéro de sa rangée : e4, par exemple.", trouverCase],
    ["tour", "La tour", "La tour avance en ligne droite, autant de cases qu'elle veut. Elle ne saute jamais par-dessus une pièce.", piece(TOUR)],
    ["fou", "Le fou", "Le fou avance en diagonale, autant de cases qu'il veut. Il reste toujours sur la même couleur.", piece(FOU)],
    ["dame", "La dame", "La dame avance comme la tour et comme le fou. C'est la pièce la plus forte.", piece(DAME)],
    ["roi", "Le roi", "Le roi avance d'une seule case, dans toutes les directions. Il ne va jamais sur une case attaquée.", melange((h, n) => toutesLesCases(h, ROI, n), (h, n) => versLEtoile(h, ROI, n))],
    ["cavalier", "Le cavalier", "Le cavalier avance en L : deux cases dans un sens, puis une de côté. C'est la seule pièce qui saute par-dessus les autres.", piece(CAVALIER)],
    ["pion", "Le pion", "Le pion avance d'une case, ou de deux à son premier coup. Il prend en diagonale, d'une seule case.", piece(PION)],
  ]],
  ["Les règles", [
    ["echec", "L'échec", "Un roi attaqué est en échec. Il doit fuir, bloquer l'attaque ou prendre l'attaquant.", melange(donnerEchec, (h) => queSePasseTil(h, tirer(h, ["echec", "normal"]), ["echec", "normal"]))],
    ["mat", "Échec et mat", "Si le roi est en échec et que rien ne peut le sauver, c'est échec et mat : la partie est finie.", melange((h) => queSePasseTil(h, tirer(h, ["echec", "mat"]), ["echec", "mat", "normal"]), problemes("mat1"))],
    ["pat", "Le pat", "Si un joueur n'est pas en échec mais ne peut plus rien jouer, c'est pat : la partie est nulle.", (h) => queSePasseTil(h, tirer(h, ["pat", "pat", "mat", "echec"]), ["echec", "mat", "pat"])],
    ["roque", "Le roque", "Le roi avance de deux cases vers une tour, qui passe de l'autre côté. Il faut que les deux n'aient jamais bougé, que le chemin soit libre et que le roi ne soit pas en échec ni ne traverse une case attaquée.", roquer],
    ["promotion", "La promotion", "Un pion qui atteint la dernière rangée se change en dame, en tour, en fou ou en cavalier.", promouvoir],
    ["en-passant", "La prise en passant", "Quand un pion avance de deux cases et arrive à côté du tien, tu peux le prendre comme s'il n'avait avancé que d'une. Il faut le faire tout de suite.", enPassant],
    ["valeurs", "La valeur des pièces", "Un pion vaut 1 point, un cavalier ou un fou 3, une tour 5 et une dame 9. Le roi n'a pas de prix.", valeurs],
  ]],
  ["La tactique", [
    ["en-prise", "Les pièces en prise", "Avant chaque coup, regarde si une pièce adverse est mal défendue. Regarde aussi les tiennes.", problemes("prise")],
    ["fourchette", "La fourchette", "Une fourchette attaque deux pièces à la fois. L'adversaire ne peut en sauver qu'une.", melange(fourchetteSimple, problemes("fourchette"))],
    ["clouage", "Le clouage", "Une pièce clouée protège son roi : si elle bouge, il est en échec. Elle n'a donc pas le droit de quitter la ligne.", clouee],
    ["mat-en-un", "Mat en un coup", "Cherche les échecs, puis vérifie que le roi n'a ni fuite, ni défenseur.", problemes("mat1")],
    ["mat-en-deux", "Mat en deux coups", "Le premier coup prépare le mat. Quelle que soit la réponse, le second doit le donner.", problemes("mat2")],
    ["couloir", "Le mat du couloir", "Un roi enfermé derrière ses propres pions n'a aucune fuite : un échec sur la dernière rangée peut suffire.", problemes("couloir1", "couloir2")],
    ["enfilade", "L'enfilade", "Attaque une pièce forte : quand elle s'écarte, tu prends celle qui était cachée derrière.", problemes("enfilade")],
    ["decouverte", "L'attaque à la découverte", "En bougeant, une pièce ouvre la ligne d'une autre. L'adversaire doit alors répondre à deux menaces.", problemes("decouverte")],
    ["defendre", "Se défendre", "Demande-toi toujours ce que l'adversaire veut jouer. Tu peux fuir, bloquer, défendre ou prendre l'attaquant.", problemes("defense")],
  ]],
  ["La partie", [
    ["ouverture", "Bien commencer", "Au début, occupe le centre, sors tes cavaliers et tes fous, puis mets ton roi à l'abri.", ouvrir],
    ["combinaisons", "Trouver le meilleur coup", "Regarde d'abord les échecs, puis les prises, puis les menaces.", melange(problemes("tactique"), problemes("prise"), problemes("mat1"))],
    ["finales", "Gagner la finale", "Pousse le roi adverse vers le bord en lui retirant des cases. Attention au pat.", finale],
  ]],
  ["Les ouvertures", [
    ["ouv-italienne", "La partie italienne", "Les blancs sortent vite le cavalier et le fou, qui vise f7. Puis c3 et d3 soutiennent le centre.", ouverture("italienne")],
    ["ouv-espagnole", "La partie espagnole", "Le fou en b5 presse le cavalier qui défend e5. Les blancs roquent tôt et préparent d4.", ouverture("espagnole")],
    ["ouv-gambit", "Le gambit dame", "Les blancs offrent le pion c4 pour attirer le pion d5 loin du centre. En général, ils le regagnent.", ouverture("gambit")],
    ["ouv-londres", "Le système de Londres", "Les blancs sortent le fou en f4 avant de jouer e3. Le même plan marche contre presque tout.", ouverture("londres")],
    ["ouv-sicilienne", "La défense sicilienne", "Contre e4, les noirs répondent c5. Ils échangent un pion de côté contre un pion du centre.", ouverture("sicilienne")],
    ["ouv-francaise", "La défense française", "Les noirs jouent e6 puis d5. Leur position est solide, et ils attaquent ensuite le centre avec c5.", ouverture("francaise")],
    ["ouv-caro-kann", "La défense Caro-Kann", "Les noirs jouent c6 puis d5. Le fou de c8 peut sortir avant de jouer e6.", ouverture("carokann")],
    ["ouv-est-indienne", "La défense est-indienne", "Les noirs laissent le centre aux blancs, mettent leur roi à l'abri, puis attaquent ce centre.", ouverture("estindienne")],
    ["pieges", "Les pièges du début", "Méfie-toi d'une dame qui sort tôt et des pièces offertes. Avant de prendre, cherche la réponse de l'adversaire.", melange(pieges, problemes("defense"))],
  ]],
  ["Les finales", [
    ["mat-dame", "Mat avec la dame", "La dame enferme le roi au bord, puis ton roi vient la soutenir pour le mat.", problemes("matdame")],
    ["mat-tour", "Mat avec la tour", "Ton roi se place en face du roi noir. La tour donne alors échec sur le bord.", problemes("matour")],
    ["carre", "La règle du carré", "Imagine un carré qui va du pion jusqu'au bout. Si le roi noir peut y entrer, il rattrape le pion.", problemes("carre")],
    ["roi-et-pion", "Gagner avec un pion", "Mets ton roi devant ton pion. Quand les rois se font face, celui qui ne doit pas jouer a l'avantage.", roiEtPion],
    ["nulle-pion", "Sauver la nulle", "Reste devant le pion. Si le roi blanc avance, mets-toi en face de lui.", problemes("nulle")],
    ["finales-tours", "Les finales de tours", "Pour gagner, abrite ton roi avec ta tour. Pour tenir, barre la route au roi, puis donne des échecs de loin.", methodes],
  ]],
];

/** Les leçons plus courtes que les autres, car leurs exercices sont plus longs. */
const NOMBRE = { finales: 1, "mat-en-deux": 5, couloir: 6, "mat-dame": 5, "mat-tour": 5, "roi-et-pion": 6, "nulle-pion": 6, "finales-tours": 4, sacrifice: 5, "mat-en-trois": 4, "mat-deux-tours": 5, "mat-deux-fous": 5 };
export const UNITES = [...SECTIONS, ...sectionsPlus({ problemes, ouverture }), ...sectionsSuite({ problemes, ouverture }), ...sectionsAutres({ problemes, ouverture }), ...sectionsEncore({ problemes, ouverture }), ...sectionsExtra({ problemes, ouverture }), ...sectionsBis({ problemes, ouverture }), ...sectionsTer({ problemes, ouverture }), ...sectionsQuater({ problemes, ouverture }), ...sectionsQuinquies({ problemes, ouverture }), ...sectionsSexies({ problemes, ouverture, lignes: () => LIGNES })].flatMap(([section, unites]) => unites.map(([id, titre, explication, faire]) => ({
  id, titre, section, explication,
  exercices: (niveau, h, { problemes: tous }) => differents(NOMBRE[id] ?? (id.startsWith("ouv-") ? 6 : 8), (i) => faire(h, niveau, i, tous)),
})));
/** Des positions courtes pour le jeu contre la montre. */
export const eclair = (h, { problemes: tous }) => exerciceDe(tirer(h, tous.filter((x) => x.theme === "mat1" || x.theme === "prise")));
