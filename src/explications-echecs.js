// Pourquoi ce coup est mauvais ? Tout est calculé par les règles : la réponse de l'adversaire, ce qu'on perd, puis ce que faisait le bon coup.
import * as e from "./echecs.js";
import { T } from "./outils.js";
import { UNITES, LIGNES, coupDe, distances } from "./cours-echecs.js";
import { groupes, visent } from "./echecs-plus.js";
import { colonnes, foncee, pointsDe } from "./echecs-suite.js";
import { coupsDe, surCouleur } from "./echecs-autres.js";
import { echange, soutenu, chasseurs } from "./echecs-encore.js";
import { ailes, chemin, echecs } from "./echecs-extra.js";
import { arrieres, cheminLigne, gardesDe, gardiens, sorties, soutiens, voisinsDe } from "./echecs-quinquies.js";
import { auDepart, blocage, gardeesParPions, separees } from "./echecs-sexies.js";
import { CENTRE, dedans, enBatterie, libres, ligneDe, tenues } from "./echecs-quater.js";
import { coupsJusquAuBout, devant, gardees, genants } from "./echecs-ter.js";
import { apres, cheminRoi, clouees, surs } from "./echecs-bis.js";

const { PION, CAVALIER, FOU, TOUR, DAME, ROI, POINTS, nomCase, jouer, coupsLegaux, enEchec, matsEn } = e;
const NOMS = [null, T("pion"), T("cavalier"), T("fou"), T("tour"), T("dame"), T("roi")];
const genre = (x) => Math.abs(x);
/** Un coup, écrit avec les lettres des pièces de la langue de l'élève. */
const ecrit = (p, coup) => ({ coup, fen: e.ecrireFen(p) });
const enListe = (l) => l.flatMap((x, i) => (i < l.length - 1 ? [x, ","] : [x]));
const piecesEn = (p, l) => enListe(l.map((n) => [NOMS[genre(p.cases[n])], `(${nomCase(n)})`]));
const casesEn = (l) => l.map(nomCase).sort().join(", ");
const regle = (id) => T(UNITES.find((u) => u.id === id).explication);
const REGLES = [null, "pion", "cavalier", "fou", "tour", "dame", "roi"];
/** La même position, comme si l'adversaire passait son tour. */
const passer = (p) => ({ ...p, trait: -p.trait, passant: -1 });

/* ---------- Ce qu'un coup gagne ou perd ---------- */

/** Les points gagnés par une prise, une fois finis tous les échanges sur la case. */
export function gain(p, c) {
  const q = jouer(p, c), pris = POINTS[genre(c.prise)] + (c.promotion ? POINTS[c.promotion] - 1 : 0);
  const reprises = coupsLegaux(q).filter((x) => x.vers === c.vers && (!x.promotion || x.promotion === DAME)).sort((a, b) => (POINTS[genre(a.piece)] || 99) - (POINTS[genre(b.piece)] || 99));
  return reprises.length ? pris - Math.max(0, gain(q, reprises[0])) : pris;
}
const reprise = (p, c) => coupsLegaux(jouer(p, c)).some((x) => x.vers === c.vers);
/** La prise qui rapporte le plus, s'il y en a une bonne. */
function meilleurePrise(p) {
  let mieux = null;
  for (const c of coupsLegaux(p)) if (c.prise) { const g = gain(p, c); if (g > (mieux?.g ?? 0)) mieux = { c, g }; }
  return mieux;
}
/** Les cases des pièces d'un camp qui attaquent une case. Les autres pièces du camp ne font que barrer la route. */
export const attaquants = (cases, n, camp) => [...cases.keys()].filter((s) => cases[s] * camp > 0 && e.attaquee(cases.map((x, k) => (k !== s && x * camp > 0 ? -camp * PION : x)), n, camp));

const PERDUS = [null, T("L'adversaire peut prendre ton pion : {coup}."), T("L'adversaire peut prendre ton cavalier : {coup}."), T("L'adversaire peut prendre ton fou : {coup}."), T("L'adversaire peut prendre ta tour : {coup}."), T("L'adversaire peut prendre ta dame : {coup}.")];
const PRIS = [null, T("{coup} prend un pion."), T("{coup} prend un cavalier."), T("{coup} prend un fou."), T("{coup} prend une tour."), T("{coup} prend une dame.")];

const acquis = (c) => POINTS[genre(c.prise)] + (c.promotion ? POINTS[c.promotion] - 1 : 0);
/** Ce que l'adversaire peut gagner juste après ce coup, moins ce que le coup a rapporté. Un mat ou un pat compte plus que tout. */
export function perte(p, c) {
  const q = jouer(p, c);
  if (e.situation(q) === "pat" || matsEn(q, 1).length) return 100;
  return Math.max(0, (meilleurePrise(q)?.g ?? 0) - acquis(c));
}
/** Le défaut immédiat d'un coup : pat, mat ou pièce perdue. Rien si le bon coup laisse autant à prendre. */
export function defauts(p, c, mieux) {
  const q = jouer(p, c), n = perte(p, c);
  if (!n || n <= perte(p, mieux)) return [];
  if (e.situation(q) === "pat") return [T("Ce coup fait pat : l'adversaire n'est pas en échec, mais il ne peut plus rien jouer. La partie est nulle.")];
  const mat = matsEn(q, 1)[0], r = meilleurePrise(q)?.c;
  if (mat) return [T("L'adversaire répond {coup} : c'est échec et mat.", { coup: ecrit(q, mat) })];
  return [T(PERDUS[genre(r.prise)].cle, { coup: ecrit(q, r) }), ...(reprise(q, r) ? [T("Même si tu reprends, tu perds plus que lui.")] : [])];
}

/** Les pièces adverses que cette pièce menace vraiment, roi compris. */
function menaces(q, camp, de) {
  const moi = { ...q, trait: camp, passant: -1 }, roi = e.caseRoi(q, -camp);
  const l = coupsLegaux(moi).filter((c) => c.de === de && c.prise && c.vers !== roi && gain(moi, c) > 0).map((c) => c.vers);
  return [...new Set([...(attaquants(q.cases, roi, camp).includes(de) ? [roi] : []), ...l])];
}

/** Ce que gagne le bon coup. « suite » : montrer aussi la réponse la plus probable et ce qu'on joue après. */
export function merites(p, m, { suite: voirSuite = true } = {}) {
  const q = jouer(p, m), camp = p.trait, coup = ecrit(p, m);
  if (e.situation(q) === "mat") return [T("{coup} : c'est échec et mat.", { coup })];
  const l = [], menace = !enEchec(p) && matsEn(passer(p), 1)[0];
  if (menace && !matsEn(q, 1).length) l.push(T("L'adversaire menaçait {menace} : échec et mat. {coup} l'en empêche.", { menace: ecrit(passer(p), menace), coup }));
  const roi = e.caseRoi(q, -camp), directes = menaces(q, camp, m.vers), gagne = m.prise && gain(p, m) > 0;
  if (gagne) l.push(T(PRIS[genre(m.prise)].cle, { coup }), reprise(p, m) ? T("Même si l'adversaire reprend, tu gagnes des points.") : T("L'adversaire ne peut pas reprendre."));
  if (!voirSuite || (gagne && directes.length < 2)) return l;
  if (directes.length > 1) l.push(T("Depuis {case}, ta pièce attaque à la fois : {l}.", { case: nomCase(m.vers), l: piecesEn(q, directes) }));
  else for (const s of q.cases.keys()) {
    if (q.cases[s] * camp <= 0 || s === m.vers || genre(q.cases[s]) < FOU || genre(q.cases[s]) === ROI) continue;
    const avant = { ...p, passant: -1 }, neuves = menaces(q, camp, s).filter((n) => (n === roi ? !attaquants(p.cases, n, camp).includes(s) : !enEchec(avant) && !coupsLegaux(avant).some((c) => c.de === s && c.vers === n)));
    if (neuves.length) { l.push(T("En bougeant, ta pièce ouvre la ligne de celle en {case}, qui attaque : {l}.", { case: nomCase(s), l: piecesEn(q, neuves) })); break; }
  }
  const r = gagne ? null : e.chercher(q, { profondeur: 2 })[0]?.coup;
  if (r) {
    const suite = jouer(q, r), mat = matsEn(suite, 1)[0], prise = meilleurePrise(suite), valeurs = { r: ecrit(q, r) };
    if (mat) l.push(T("Si l'adversaire répond {r}, tu joues {s} : échec et mat.", { ...valeurs, s: ecrit(suite, mat) }));
    else if (prise && prise.g + POINTS[genre(m.prise)] > POINTS[genre(r.prise)] + (r.promotion ? 8 : 0)) l.push(T("Si l'adversaire répond {r}, tu joues {s} et tu gagnes des points.", { ...valeurs, s: ecrit(suite, prise.c) }));
  }
  return l;
}
/** Un coup faible et celui qu'il fallait jouer. */
function comparer(p, c, mieux) {
  const mal = defauts(p, c, mieux), bien = merites(p, mieux);
  // Le mat vient d'être montré : inutile de l'écrire deux fois.
  if (mal[0]?.cle.startsWith("L'adversaire répond") && bien[0]?.valeurs.menace) bien[0] = T("{coup} empêche ce mat.", { coup: ecrit(p, mieux) });
  return [...mal, ...bien];
}

/* ---------- Les buts des exercices ---------- */

/** Une suite possible, coup par coup, jusqu'au mat en n coups au plus. L'adversaire joue d'abord. */
function jusquAuMat(p, n) {
  const l = [];
  while (e.situation(p) !== "mat") {
    const r = coupsLegaux(p).find((x) => n < 2 || !matsEn(jouer(p, x), n - 1).length) ?? coupsLegaux(p)[0], q = jouer(p, r), m = matsEn(q, 1)[0] ?? matsEn(q, n)[0];
    l.push(ecrit(p, r), ecrit(q, m));
    p = jouer(q, m);
    n--;
  }
  return enListe(l);
}
function mat(p, c, mieux, reste) {
  const q = jouer(p, c), l = [], coup = ecrit(p, mieux);
  if (e.situation(q) === "pat") l.push(...defauts(p, c, mieux));
  else if (reste > 1) {
    const r = coupsLegaux(q).find((x) => !matsEn(jouer(q, x), reste - 1).length);
    if (r) l.push(reste > 2 ? T("Si l'adversaire répond {coup}, tu ne peux plus faire mat à temps.", { coup: ecrit(q, r) }) : T("Si l'adversaire répond {coup}, tu ne peux plus faire mat au coup suivant.", { coup: ecrit(q, r) }));
  } else if (!enEchec(q)) l.push(T("Ton coup ne met pas le roi en échec."));
  else {
    const reponses = coupsLegaux(q), prise = reponses.find((x) => x.prise && attaquants(q.cases, e.caseRoi(q), -q.trait).includes(x.enPassant ? x.vers + 8 * -q.trait : x.vers)), fuite = reponses.find((x) => genre(x.piece) === ROI);
    if (prise) l.push(T("L'adversaire peut prendre la pièce qui donne échec : {coup}.", { coup: ecrit(q, prise) }));
    else if (fuite) l.push(T("Le roi peut encore s'échapper : {coup}.", { coup: ecrit(q, fuite) }));
    else l.push(T("L'adversaire peut bloquer l'échec : {coup}.", { coup: ecrit(q, reponses[0]) }));
  }
  const apres = jouer(p, mieux), r = coupsLegaux(apres)[0];
  if (!r) return [...l, T("Après {coup}, le roi est attaqué et rien ne peut le sauver.", { coup })];
  const suite = jouer(apres, r);
  if (reste > 2) return [...l, T("Après {coup}, le mat arrive en deux coups au plus, quelle que soit la réponse.", { coup }), T("La suite peut être : {l}.", { l: jusquAuMat(apres, reste - 1) })];
  return [...l, T("Après {coup}, tu peux faire mat quelle que soit la réponse.", { coup }), T("Par exemple : {r}, puis {s}.", { r: ecrit(apres, r), s: ecrit(suite, matsEn(suite, reste - 1)[0]) })];
}

const seuls = (p) => [...p.cases].filter(Boolean).length === 3 && [...p.cases].some((x) => genre(x) === PION);
/** Roi et pion contre roi : les rois face à face, la route du pion, la garde du pion. */
function finaleDePion(p, c, mieux) {
  const q = jouer(p, mieux), [b, n] = [e.caseRoi(q, 1), e.caseRoi(q, -1)], pion = q.cases.indexOf(PION);
  const l = defauts(p, c, mieux);
  if (!l.length) l.push(p.trait > 0 ? T("Ton coup laisse échapper la victoire : l'adversaire peut maintenant tenir la nulle.") : T("Ton coup laisse passer les blancs : ils peuvent maintenant gagner."));
  const coup = ecrit(p, mieux);
  if (b - n === 16) l.push(p.trait > 0 ? T("Après {coup}, les rois se font face et c'est au roi noir de jouer : il doit reculer ou s'écarter.", { coup }) : T("Après {coup}, les rois se font face : le roi blanc ne peut pas avancer.", { coup }));
  else if (mieux.prise) l.push(T(PRIS[genre(mieux.prise)].cle, { coup }));
  else if (p.trait > 0 && genre(mieux.piece) === ROI && b >> 3 < pion >> 3) l.push(T("Après {coup}, ton roi est devant ton pion et lui ouvre la route.", { coup }));
  else if (p.trait < 0 && n % 8 === pion % 8 && n < pion) l.push(T("Après {coup}, ton roi barre la route du pion.", { coup }));
  else if (p.trait < 0 && Math.max(Math.abs((n >> 3) - (pion >> 3)), Math.abs((n % 8) - (pion % 8))) === 1) l.push(T("Après {coup}, ton roi attaque le pion.", { coup }));
  else if (p.trait > 0 && genre(mieux.piece) === PION && Math.max(n >> 3, Math.abs((n % 8) - (pion % 8))) > (pion >> 3) + 1) l.push(T("Après {coup}, le roi noir est trop loin pour rattraper le pion.", { coup }));
  else l.push(regle(p.trait > 0 ? "roi-et-pion" : "nulle-pion"));
  return l;
}

function donnerEchec(p, c, mieux) {
  const q = jouer(p, mieux), de = attaquants(q.cases, e.caseRoi(q), p.trait);
  return [T("Après ton coup, aucune de tes pièces n'attaque le roi."), de.includes(mieux.vers) ? T("En {case}, ta pièce attaque le roi.", { case: nomCase(mieux.vers) }) : T("Après {coup}, ta pièce en {case} attaque le roi.", { coup: ecrit(p, mieux), case: nomCase(de[0]) })];
}
const BUTS = {
  prise: (p, c, m) => [T("Ce coup ne prend rien."), T("Ta pièce en {a} peut prendre celle en {b}.", { a: nomCase(m.de), b: nomCase(m.vers) }), regle(REGLES[genre(m.piece)])],
  echec: donnerEchec,
  roque: (p, c, m) => [m.roque === "petit" ? T("Le petit roque se fait vers la tour la plus proche du roi.") : T("Le grand roque se fait vers la tour la plus éloignée du roi."), T("Choisis ton roi en {a} et avance-le de deux cases, jusqu'en {b}. La tour suit toute seule.", { a: nomCase(m.de), b: nomCase(m.vers) })],
  promotion: (p, c, m) => (c.promotion ? [T("La dame est la pièce la plus forte : elle vaut 9 points.")] : [T("Ton pion en {a} peut atteindre la dernière rangée : avance-le en {b}.", { a: nomCase(m.de), b: nomCase(m.vers) })]),
  enPassant: (p, c, m) => [T("Ton pion va en {case}, la case que le pion noir a sautée. Le pion noir est alors pris.", { case: nomCase(m.vers) }), T("Il faut le faire tout de suite : au coup suivant, ce ne sera plus permis.")],
};
function unCoup(ex, { p, coup: c, mieux, reste }) {
  if (ex.but === "mat") return mat(p, c, mieux, reste);
  if (BUTS[ex.but]) return BUTS[ex.but](p, c, mieux);
  if (seuls(p)) return finaleDePion(p, c, mieux);
  const l = [...(defauts(p, c, mieux).length ? [] : [T("Ton coup laisse passer une meilleure occasion.")]), ...comparer(p, c, mieux)];
  return l.length > 1 ? l : [...l, T("Un seul coup est vraiment bon ici : {coup}.", { coup: ecrit(p, mieux) })];
}

/* ---------- Le début de partie ---------- */

const prisParPion = (n, camp) => [n - 8 * camp - 1, n - 8 * camp + 1].filter((x) => x >= 0 && x < 64 && Math.abs((x % 8) - (n % 8)) === 1);
/** Ce qu'un coup faible abîme dans l'ouverture. */
function faiblesse(p, c) {
  const f = genre(c.piece), droits = p.trait > 0 ? 3 : 12, colonne = c.de % 8;
  if (f === ROI && !c.roque && p.droits & droits) return T("Ton roi a bougé : tu ne pourras plus roquer.");
  if (f === TOUR && p.droits & droits && (p.droits & droits) !== (jouer(p, c).droits & droits)) return T("Cette tour a bougé : tu ne pourras plus roquer de ce côté.");
  if (f === CAVALIER && (c.vers % 8 === 0 || c.vers % 8 === 7)) return T("Au bord, un cavalier contrôle moins de cases qu'au centre.");
  if (f === DAME && p.numero < 6 && !c.prise && (p.trait > 0 ? c.vers < 48 : c.vers > 15)) return T("Ta dame sort tôt : l'adversaire pourra l'attaquer en sortant ses pièces.");
  if (f === PION && (colonne === 0 || colonne === 7)) return T("Ce pion du bord n'aide pas à occuper le centre.");
  if (f === PION && colonne > 4 && !c.prise && !prisParPion(c.vers, p.trait).some((n) => CENTRE.includes(n))) return T("Ce pion protège ton roi : l'avancer l'affaiblit.");
  return null;
}
/** Le principe que suit le bon coup. */
function principe(p, m) {
  const q = jouer(p, m), f = genre(m.piece), camp = p.trait, coup = ecrit(p, m), l = [];
  if (m.roque) return [T("{coup} met ton roi à l'abri et fait entrer la tour en jeu.", { coup })];
  if (m.prise && gain(p, m) === 0) return [T("{coup} est un échange : chacun prend autant de points.", { coup })];
  const attaque = (x, n) => coupsLegaux(x).some((c) => c.prise && (c.enPassant ? c.vers + 8 * x.trait : c.vers) === n && gain(x, c) > 0);
  if (f !== PION && !enEchec(p) && attaque(passer(p), m.de) && !attaque(q, m.vers)) l.push(T("Ta pièce en {case} était attaquée : elle se met à l'abri.", { case: nomCase(m.de) }));
  else if ((f === CAVALIER || f === FOU) && m.de >> 3 === (camp > 0 ? 7 : 0)) l.push(T("{coup} fait entrer une nouvelle pièce en jeu.", { coup }));
  else if (f === TOUR && (m.vers % 8 === 3 || m.vers % 8 === 4)) l.push(T("{coup} place ta tour sur une colonne du centre.", { coup }));
  else if (f === PION) {
    const vise = prisParPion(m.vers, camp).filter((n) => CENTRE.includes(n)), diagonale = (x) => coupsLegaux(x).filter((c) => genre(c.piece) === FOU).length;
    if (CENTRE.includes(m.vers)) l.push(T("{coup} place un pion au centre.", { coup }));
    else if (vise.length) l.push(T("{coup} surveille le centre : {l}.", { coup, l: casesEn(vise) }));
    if (l.length && !enEchec(p) && !enEchec(passer(q)) && diagonale(passer(q)) > diagonale(p)) l.push(T("Ce pion ouvre aussi la route à un fou."));
  }
  const vues = f === PION ? [] : menaces(q, camp, m.vers);
  if (vues.length) l.push(T("Depuis {case}, ta pièce attaque : {l}.", { case: nomCase(m.vers), l: piecesEn(q, vues) }));
  return l;
}
/** Pour la relecture d'une partie : au début, faute de menace, on rappelle le principe suivi par le bon coup. */
export function relire(p, c, mieux) {
  const l = comparer(p, c, mieux);
  return p.numero < 10 && !merites(p, mieux).length ? [...l, ...principe(p, mieux)] : l;
}
function debut(p, c, mieux, id) {
  const mal = defauts(p, c, mieux), faible = mal.length ? null : faiblesse(p, c);
  const raisons = [() => merites(p, mieux, { suite: false }), () => principe(p, mieux), () => merites(p, mieux), () => [regle(id)]];
  let bien = [];
  for (const f of raisons) if (!bien.length) bien = f();
  return [...mal, ...(faible ? [faible] : []), ...(mal.length || faible ? [] : [T("Ton coup est peut-être jouable, mais il ne fait pas partie de la suite à apprendre.")]), ...bien];
}
function uneLigne(ex, { p, coup, mieux }) {
  if (ex.fen === e.DEPART) return debut(p, coup, mieux, UNITES.find((u) => u.titre === ex.consigne.valeurs?.nom.cle)?.id ?? "pieges");
  const mal = defauts(p, coup, mieux);
  return [...(mal.length ? mal : [T("Ton coup est peut-être jouable, mais il ne fait pas partie de la suite à apprendre.")]), regle("finales-tours")];
}

/* ---------- Cases à toucher et chemins ---------- */

const lireCase = (n) => T("La lettre donne la colonne : {c}. Le chiffre donne la rangée : {r}.", { c: nomCase(n)[0], r: nomCase(n)[1] });
function clouee(p, [n], { enTrop = [] } = {}) {
  const roi = e.caseRoi(p, -1), sans = (k) => p.cases.map((x, i) => (i === k ? 0 : x)), t = enTrop[0];
  return [...(p.cases[t] < 0 && t !== roi ? [T("La pièce en {case} peut partir sans mettre son roi en échec.", { case: nomCase(t) })] : []),
    T("Si la pièce en {a} s'en va, ta pièce en {b} attaque le roi.", { a: nomCase(n), b: nomCase(attaquants(sans(n), roi, 1)[0]) })];
}
const PIONS = [[/passés$/, "pions-passes"], [/isolés$/, "pions-isoles"], [/doublés$/, "pions-doubles"]];
const COLONNES = "abcdefgh";
function desPions(id, { oublis = [], enTrop = [] } = {}) {
  return [...(oublis.length ? [T("Pions oubliés : {l}.", { l: casesEn(oublis) })] : []), ...(enTrop.length ? [T("Cases en trop : {l}.", { l: casesEn(enTrop) })] : []), regle(id)];
}
function desCases(ex, erreur) {
  const structure = PIONS.find(([motif]) => motif.test(ex.consigne.cle));
  if (structure) return desPions(structure[1], erreur);
  const p = e.lireFen(ex.fen), { oublis = [], enTrop = [] } = erreur ?? {}; // plus de quatre oublis : l'échiquier les montre déjà en vert
  if (![...p.cases].some(Boolean)) return [...(enTrop.length ? [T("Tu as touché {case}.", { case: nomCase(enTrop[0]) })] : []), lireCase(ex.cases[0])];
  if (ex.cases.length === 1 && ex.consigne.cle === "Touche la pièce noire clouée") return clouee(p, ex.cases, erreur);
  const de = coupsLegaux(p).find((c) => c.vers === ex.cases[0]).de, f = genre(p.cases[de]);
  const occupee = enTrop.find((n) => p.cases[n] > 0 && n !== de), attaquee = f === ROI ? enTrop.find((n) => !p.cases[n] && e.attaquee(p.cases.map((x, i) => (i === de ? 0 : x)), n, -1)) : undefined, prise = oublis.find((n) => p.cases[n] < 0);
  return [
    ...(oublis.length && oublis.length < 5 ? [T("Cases oubliées : {l}.", { l: casesEn(oublis) })] : []), ...(enTrop.length ? [T("Cases en trop : {l}.", { l: casesEn(enTrop) })] : []),
    ...(occupee === undefined ? [] : [T("En {case}, il y a déjà une de tes pièces.", { case: nomCase(occupee) })]), ...(attaquee === undefined ? [] : [T("En {case}, ton roi serait en échec.", { case: nomCase(attaquee) })]),
    ...(prise === undefined ? [] : [T("En {case}, tu peux prendre la pièce noire.", { case: nomCase(prise) })]), regle(REGLES[f]),
  ];
}
function versLEtoile(ex, erreur) {
  const p = e.lireFen(ex.fen), n = erreur && distances(erreur.p, erreur.de).get(ex.etoile);
  return [...(n ? [T("Tu es en {case}. Coups encore nécessaires pour atteindre l'étoile : {n}.", { case: nomCase(erreur.de), n })] : []), regle(REGLES[genre(p.cases[ex.depart])])];
}

/* ---------- Questions à choix ---------- */

const position = (ex) => e.lireFen(ex.visuel.fen);
function situation(ex) {
  const p = position(ex), s = e.situation(p), l = coupsLegaux(p), de = enEchec(p) ? nomCase(attaquants(p.cases, e.caseRoi(p), 1)[0]) : "";
  return [de ? T("Le roi noir est attaqué par la pièce en {case}.", { case: de }) : T("Aucune pièce n'attaque le roi noir."),
    s === "mat" ? T("Il ne peut ni fuir, ni bloquer, ni prendre l'attaquant.") : s === "pat" ? T("Mais les noirs n'ont aucun coup permis : la partie est nulle.") : T("Les noirs peuvent encore jouer : {coup}.", { coup: ecrit(p, l[0]) })];
}
function roquer(ex) {
  const p = position(ex), petit = /petit/.test(ex.consigne.cle), [chemin, traverse] = petit ? [[61, 62], [61, 62]] : [[59, 58, 57], [59, 58]];
  const bloque = chemin.find((n) => p.cases[n]), attaque = traverse.find((n) => e.attaquee(p.cases, n, -1));
  if (bloque !== undefined) return [T("Le chemin n'est pas libre : il y a une pièce en {case}.", { case: nomCase(bloque) })];
  if (attaque !== undefined) return [T("Le roi passerait par {case}, une case attaquée.", { case: nomCase(attaque) })];
  return [T("Le chemin est libre, et le roi ne passe par aucune case attaquée.")];
}
const points = (l) => l.map((x) => POINTS[genre(x)]), somme = (l) => l.reduce((a, b) => a + b, 0);
const addition = (l) => (l.length > 1 ? `${l.join(" + ")} = ${somme(l)}` : String(l[0]));
const valeurs = (l) => enListe([...new Set(l.map(genre))].map((x) => [NOMS[x], `(${POINTS[x]})`]));

function carre(ex) {
  const p = position(ex), pion = p.cases.indexOf(PION), but = pion % 8, roi = e.caseRoi(p, -1);
  const coups = (pion >> 3) - (pion >> 3 === 6 ? 1 : 0), pas = Math.max(roi >> 3, Math.abs((roi % 8) - but));
  return [T("Coups du pion pour arriver au bout : {n}.", { n: coups }), T("Coups du roi noir pour arriver en {case} : {n}.", { case: nomCase(but), n: pas }), pas > coups ? T("Le roi arrive trop tard.") : ex.bonne ? T("Le roi noir est assez près, mais le roi blanc peut venir aider son pion.") : T("Le roi arrive à temps pour prendre la nouvelle dame.")];
}
function nomOuverture(ex) {
  const cle = e.clePosition(position(ex));
  for (const [nom, , , suites] of Object.values(LIGNES)) if (nom === ex.attendu.cle) for (const suite of suites) {
    let p = e.lireFen(e.DEPART);
    const l = [];
    for (const [i, x] of suite.split(" ").entries()) {
      const c = coupDe(p, x);
      l.push(...(i % 2 ? [] : [`${i / 2 + 1}.`]), ecrit(p, c));
      p = jouer(p, c);
      if (e.clePosition(p) === cle) return [T("Voici les coups joués : {l}", { l }), regle(UNITES.find((u) => u.titre === nom).id)];
    }
  }
  return [];
}
const attaquantsDe = (camp, oui, non) => (ex) => { const p = position(ex), l = visent(p, ex.visuel.marques[0], camp); return [l.length ? T(oui.cle, { l: piecesEn(p, l) }) : non, T("Une pièce cachée derrière une autre ne compte pas.")]; };
/** Comment un coup s'écrit, morceau par morceau. */
function ecriture(p, c) {
  const f = genre(c.piece);
  const premier = f !== PION ? T("La première lettre donne la pièce : {piece}.", { piece: NOMS[f] }) : c.prise ? T("Un pion n'a pas de lettre. Quand il prend, on écrit sa colonne de départ : {c}.", { c: nomCase(c.de)[0] }) : T("Un pion n'a pas de lettre : on écrit seulement sa case d'arrivée.");
  return [premier, T("La case d'arrivée est {case}.", { case: nomCase(c.vers) }), ...(c.prise ? [T("Le x veut dire que la pièce en prend une autre.")] : []), ...(enEchec(jouer(p, c)) ? [T("Le + veut dire que le roi est en échec.")] : [])];
}
const TEINTES = [T("La case {case} est claire."), T("La case {case} est foncée.")], teinte = (n) => T(TEINTES[Number(foncee(n))].cle, { case: nomCase(n) });
const COMPTER = T("Additionne le numéro de la colonne (a = 1, b = 2…) et celui de la rangée : si le total est pair, la case est foncée.");
const total = (p, camp) => (camp > 0 ? T("Points des blancs : {n}.", { n: pointsDe(p, 1) }) : T("Points des noirs : {n}.", { n: pointsDe(p, -1) }));
const lettresDe = (l) => l.map((c) => COLONNES[c]).join(", ");
/** La pièce à trouver, et pourquoi la première case touchée par erreur ne convenait pas. */
function enDanger(ex, { enTrop = [] } = {}) {
  const p = e.lireFen(ex.fen), n = ex.cases[0], camp = Math.sign(p.cases[n]), t = enTrop.find((k) => p.cases[k] * camp > 0 && genre(p.cases[k]) !== ROI);
  const erreur = t === undefined ? [] : visent(p, t, -camp).length ? [T("La pièce en {case} est défendue par : {l}.", { case: nomCase(t), l: piecesEn(p, visent(p, t, camp)) })] : [T("La pièce en {case} n'est pas attaquée.", { case: nomCase(t) })];
  return [...erreur, T("La pièce en {case} est attaquée par : {l}.", { case: nomCase(n), l: piecesEn(p, visent(p, n, -camp)) }), T("Aucune pièce de son camp ne la défend.")];
}
const FACE = T("Il faut une seule case entre les deux rois, sur la même colonne ou la même rangée.");
const placeDesRois = (p) => T("Roi blanc : {a}. Roi noir : {b}.", { a: nomCase(e.caseRoi(p, 1)), b: nomCase(e.caseRoi(p, -1)) });
const aOpposition = () => [T("Celui qui doit jouer est obligé de s'écarter. L'autre camp a donc l'opposition.")];
/** Les prises l'une après l'autre, puis les points de chaque camp. */
function resultat(ex) {
  const p = position(ex), [de, vers] = ex.visuel.fleche, { coups } = echange(p, coupsLegaux(p).find((c) => c.de === de && c.vers === vers)), camp = (k) => somme(coups.filter((_, i) => i % 2 === k).map((x) => POINTS[genre(x.c.prise)]));
  return [T("Voici les prises : {l}.", { l: enListe(coups.map((x) => ecrit(x.p, x.c))) }), ...(coups.length < 2 ? [T("L'adversaire n'a aucune bonne reprise.")] : []), T("Tu prends : {n}.", { n: camp(0) }), T("Tu perds : {n}.", { n: camp(1) })];
}
/** Pourquoi une case est, ou n'est pas, un avant-poste. */
function raisonPoste(p, n) {
  const [pion] = chasseurs(p, n);
  if (!soutenu(p, n, 1)) return T("Aucun pion blanc ne défend la case {case}.", { case: nomCase(n) });
  return pion !== undefined ? T("Le pion noir en {b} peut attaquer la case {case}, tout de suite ou en avançant.", { b: nomCase(pion), case: nomCase(n) }) : T("Un pion blanc défend la case {case}, et aucun pion noir ne peut l'attaquer en avançant.", { case: nomCase(n) });
}
function lesPostes(ex, { oublis = [], enTrop = [] } = {}) {
  const p = e.lireFen(ex.fen), t = enTrop.find((n) => (n >> 3 === 2 || n >> 3 === 3) && !p.cases[n]);
  return [...(oublis.length ? [T("Cases oubliées : {l}.", { l: casesEn(oublis) })] : []), ...(enTrop.length ? [T("Cases en trop : {l}.", { l: casesEn(enTrop) })] : []), t === undefined ? raisonPoste(p, ex.cases[0]) : raisonPoste(p, t)];
}
function matOuPat(ex) {
  const p = position(ex), [de, vers] = ex.visuel.fleche, c = coupsLegaux(p).find((x) => x.de === de && x.vers === vers), q = jouer(p, c), s = e.situation(q), coup = ecrit(p, c);
  if (s === "mat") return [T("Après {coup}, le roi noir est en échec et aucun coup ne le sauve.", { coup })];
  if (s === "pat") return [T("Après {coup}, le roi noir n'est pas en échec, mais les noirs n'ont aucun coup permis.", { coup })];
  return [T("Après {coup}, les noirs peuvent encore jouer : {r}.", { coup, r: ecrit(q, coupsLegaux(q)[0]) })];
}
const coupsEn = (p, l) => enListe(l.map((c) => ecrit(p, c)));
function parLaFleche(ex) {
  const p = position(ex), [de, vers] = ex.visuel.fleche, c = coupsLegaux(p).find((x) => x.de === de && x.vers === vers), q = jouer(p, c), l = visent(q, e.caseRoi(q, -1), 1), coup = ecrit(p, c);
  return [l.length ? T("Après {coup}, le roi noir est attaqué par : {l}.", { coup, l: piecesEn(q, l) }) : T("Après {coup}, aucune pièce blanche n'attaque le roi noir.", { coup })];
}
/** La pièce qui donne échec à ton roi. */
const donneur = (p) => T("Ton roi est attaqué par : {l}.", { l: piecesEn(p, visent(p, e.caseRoi(p, 1), -1)) });
function reprendre(ex) {
  const p = position(ex), n = ex.visuel.marques[0], l = coupsLegaux(p).filter((c) => c.vers === n);
  return [donneur(p), l.length ? T("Tu peux la prendre : {l}.", { l: coupsEn(p, l) }) : T("Aucun coup permis ne prend cette pièce.")];
}
const compteDes = (p, k) => { const [a, b] = [ailes(p, 1)[k], ailes(p, -1)[k]]; return k ? T("De e à h : pions blancs {a}, pions noirs {b}.", { a, b }) : T("De a à d : pions blancs {a}, pions noirs {b}.", { a, b }); };
const enChemin = (a, b) => T("Un chemin possible : {l}.", { l: chemin(a, b).map(nomCase).join(" → ") });
const desChaines = (ex, erreur) => desPions("chaines", erreur);
const toutesClouees = (camp) => (ex) => { const p = e.lireFen(ex.fen); return [T("Pièces clouées : {l}.", { l: piecesEn(p, clouees(p, camp)) }), T("Une pièce est clouée si, sans elle, son roi serait en échec.")]; };
const routeDuRoi = (ex) => [T("Un chemin possible : {l}.", { l: cheminRoi(position(ex), ex.visuel.marques[0]).map(nomCase).join(" → ") }), regle("chemins-roi")];
/** Les coups de chaque pion jusqu'au bout. */
const besoin = (p, camp) => { const n = p.cases.indexOf(camp * PION), k = coupsJusquAuBout(n, camp); return camp > 0 ? T("Le pion blanc arrive au bout en {n} coups.", { n: k }) : T("Le pion noir arrive au bout en {n} coups.", { n: k }); };
const depart = (p, camps) => (camps.some((c) => coupsJusquAuBout(p.cases.indexOf(c * PION), c) === 5 && (p.cases.indexOf(c * PION) >> 3) === (c > 0 ? 6 : 1)) ? [T("Depuis sa case de départ, un pion peut avancer de deux cases d'un coup.")] : []);
const desCourses = (ex) => { const p = position(ex), x = coupsJusquAuBout(p.cases.indexOf(PION), 1), y = coupsJusquAuBout(p.cases.indexOf(-PION), -1); return [...depart(p, [1, -1]), besoin(p, 1), besoin(p, -1), ...(x === y ? [T("Les deux nombres sont égaux : celui qui joue en premier arrive en premier.")] : [])]; };
const couleurFou = (p) => { const fou = p.cases.indexOf(FOU), v = { case: nomCase(fou), l: casesEn(genants(p)) }; return foncee(fou) ? T("Ton fou en {case} va sur les cases foncées. Tes pions sur ces cases : {l}.", v) : T("Ton fou en {case} va sur les cases claires. Tes pions sur ces cases : {l}.", v); };
const sansAide = (camp) => (ex) => { const p = ex.fen ? e.lireFen(ex.fen) : position(ex), l = libres(p, camp); return [l.length ? T("Sans défense : {l}.", { l: piecesEn(p, l) }) : T("Ici, chaque pièce est défendue."), T("Une pièce est défendue si une autre pièce de son camp pourrait reprendre sur sa case.")]; };
const AVANCENT = { 1: T("Sur une colonne ou une rangée, seules les tours et les dames avancent."), 2: T("Sur une diagonale, seuls les fous et les dames avancent.") };
function desBatteries(ex) {
  const p = ex.fen ? e.lireFen(ex.fen) : position(ex), [a, b] = ex.cases ?? ex.visuel.marques, l = piecesEn(p, [a, b]);
  if (enBatterie(p, a, b)) return [T("Ces deux pièces forment une batterie : {l}.", { l }), AVANCENT[ligneDe(a, b)]];
  const mur = dedans(a, b).filter((n) => p.cases[n]); return mur.length ? [T("Entre les deux, il y a : {l}.", { l: piecesEn(p, mur) })] : [AVANCENT[ligneDe(a, b)], T("Ici, il y a : {l}.", { l })];
}
/** Pour chaque case du centre, qui la contrôle. */
const auCentre = (camp) => (ex) => { const p = ex.fen ? e.lireFen(ex.fen) : position(ex), l = tenues(p, camp); return [...l.map((n) => T("La case {case} est contrôlée par : {l}.", { case: nomCase(n), l: piecesEn(p, visent(p, n, camp)) })), ...(l.length < CENTRE.length ? [T("Cases du centre non contrôlées : {l}.", { l: casesEn(CENTRE.filter((n) => !l.includes(n))) })] : [])]; };
const LOIN = T("Il faut trois ou cinq cases entre les deux rois, sur la même colonne ou la même rangée.");
const entreRois = (p) => { const [a, b] = [e.caseRoi(p, 1), e.caseRoi(p, -1)]; return ligneDe(a, b) === 1 ? T("Cases entre les deux rois : {n}.", { n: dedans(a, b).length }) : T("Les deux rois ne sont ni sur la même colonne, ni sur la même rangée."); };
const lesArrieres = (camp) => (ex) => { const p = e.lireFen(ex.fen); return [T("Pions arriérés : {l}.", { l: casesEn(arrieres(p, camp)) }), regle("pions-arrieres")]; };
function arriereOuNon(ex) {
  const p = position(ex), n = ex.visuel.marques[0], [v, s, g] = [voisinsDe(p, n), soutiens(p, n), gardiens(p, n)], devantLui = nomCase(n - 8 * Math.sign(p.cases[n]));
  if (!v.length) return [T("Il n'y a aucun pion de son camp sur les colonnes voisines : c'est un pion isolé.")];
  if (s.length) return [T("Il n'est pas derrière tous ses voisins. Pions à côté ou derrière lui, sur les colonnes voisines : {l}.", { l: casesEn(s) })];
  return [T("Sur les colonnes voisines, il n'y a que des pions plus avancés que lui : {l}.", { l: casesEn(v) }), g.length ? T("L'adversaire contrôle la case {case}, devant lui, avec : {l}.", { case: devantLui, l: casesEn(g) }) : T("Aucun pion adverse ne contrôle la case {case}, devant lui.", { case: devantLui })];
}
const lesTrous = (camp) => (ex) => [T("Pions encore sur leur rangée de départ : {l}.", { l: casesEn(gardesDe(ex.fen ? e.lireFen(ex.fen) : position(ex), camp)) }), T("Chacun défend les cases en diagonale devant lui. Les autres cases de cette rangée sont des trous.")];
const lesSorties = (ex) => { const p = ex.fen ? e.lireFen(ex.fen) : position(ex), [s, d] = sorties(p, ex.fen ? e.numeroCase(ex.consigne.valeurs.case) : ex.visuel.marques[0]); return [s.length ? T("Cases sûres : {l}.", { l: casesEn(s) }) : T("Aucune case n'est sûre."), T("Cases où elle pourrait être prise : {l}.", { l: casesEn(d) })]; };
const leDetour = (x) => (ex) => { const p = position(ex); return [T("Un chemin possible : {l}.", { l: cheminLigne(p, p.cases.indexOf(x), ex.visuel.marques[0]).map(nomCase).join(" → ") }), T("Une tour ou un fou ne saute jamais par-dessus une autre pièce.")]; };
const deBlocage = (ex) => {
  const p = ex.fen ? e.lireFen(ex.fen) : position(ex), [de, route, l] = blocage(p);
  if (genre(p.cases[de]) === CAVALIER) return [donneur(p), T("Un cavalier saute par-dessus les pièces : on ne peut pas bloquer son échec.")];
  if (!route.length) return [donneur(p), T("Il n'y a aucune case entre cette pièce et ton roi : on ne peut pas bloquer.")];
  return [donneur(p), T("Cases entre cette pièce et ton roi : {l}.", { l: casesEn(route) }), l.length ? T("Coups qui bloquent l'échec : {l}.", { l: coupsEn(p, l) }) : T("Aucune autre de tes pièces ne peut s'y placer.")];
};
const EN_BIAIS = T("Un pion attaque en diagonale, une case devant lui."), parLesPions = (camp) => (ex) => { const p = ex.fen ? e.lireFen(ex.fen) : position(ex), l = casesEn(gardeesParPions(p, camp)); return [EN_BIAIS, camp > 0 ? T("Cases vides attaquées par les pions blancs : {l}.", { l }) : T("Cases vides attaquées par les pions noirs : {l}.", { l })]; };
const entreTours = (ex) => { const p = ex.fen ? e.lireFen(ex.fen) : position(ex), l = separees(p); return [l === null ? T("Tes deux tours ne sont ni sur la même colonne, ni sur la même rangée.") : l.length ? T("Entre tes deux tours, il y a : {l}.", { l: piecesEn(p, l) }) : T("Tes deux tours sont sur la même ligne et rien ne les sépare : elles sont reliées.")]; };
const restees = (p, camp) => { const l = auDepart(p, camp); return l.length ? T((camp > 0 ? RESTENT[0] : RESTENT[1]).cle, { l: piecesEn(p, l) }) : camp > 0 ? T("Aucun cavalier ni fou blanc n'est encore sur sa case de départ.") : T("Aucun cavalier ni fou noir n'est encore sur sa case de départ."); };
const RESTENT = [T("Encore au départ chez les blancs : {l}."), T("Encore au départ chez les noirs : {l}.")], PLACES = [T("Au départ, les cavaliers blancs sont en b1 et g1, les fous blancs en c1 et f1."), T("Au départ, les cavaliers noirs sont en b8 et g8, les fous noirs en c8 et f8.")];
const deSortie = (camp) => (ex) => [PLACES[camp > 0 ? 0 : 1], restees(ex.fen ? e.lireFen(ex.fen) : position(ex), camp)];
const QUESTIONS = {
  "Ton roi est en échec. Touche toutes les cases où une autre de tes pièces peut se placer pour bloquer l'échec": deBlocage, "Ton roi est en échec. Une autre de tes pièces peut-elle bloquer cet échec ?": deBlocage,
  "Touche toutes les cases vides que les pions noirs attaquent": parLesPions(-1), "Touche toutes les cases vides que les pions blancs attaquent": parLesPions(1), "Si tu mets une pièce blanche sur la case marquée, un pion noir peut-il la prendre ?": parLesPions(-1), "Si tu mets une pièce noire sur la case marquée, un pion blanc peut-il la prendre ?": parLesPions(1),
  "Tes deux tours se protègent-elles l'une l'autre ?": entreTours, "Combien de pièces, pions compris, y a-t-il entre tes deux tours ?": entreTours, "Touche tout ce qui empêche tes deux tours de se protéger": entreTours,
  "Touche tous les cavaliers et les fous blancs encore sur leur case de départ": deSortie(1), "Touche tous les cavaliers et les fous noirs encore sur leur case de départ": deSortie(-1), "Combien de cavaliers et de fous blancs sont encore sur leur case de départ ?": deSortie(1), "Combien de cavaliers et de fous noirs sont encore sur leur case de départ ?": deSortie(-1),
  "Quel camp a le moins de cavaliers et de fous encore sur leur case de départ ?": (ex) => [restees(position(ex), 1), restees(position(ex), -1)],
  "Touche tous les pions blancs arriérés": lesArrieres(1), "Touche tous les pions noirs arriérés": lesArrieres(-1), "Le pion marqué est-il un pion arriéré ?": arriereOuNon,
  "Touche tous les trous de la rangée 3 chez les blancs": lesTrous(1), "Touche tous les trous de la rangée 6 chez les noirs": lesTrous(-1), "La case marquée est-elle un trou chez les blancs ?": lesTrous(1), "La case marquée est-elle un trou chez les noirs ?": lesTrous(-1),
  "Touche toutes les cases où ta pièce de {case} peut aller sans pouvoir être prise juste après": lesSorties, "Sur combien de cases la pièce marquée peut-elle aller sans pouvoir être prise juste après ?": lesSorties,
  "Les pions ne bougent pas. En combien de coups, au minimum, ta tour peut-elle aller sur la case marquée ?": leDetour(TOUR), "Les pions ne bougent pas. En combien de coups, au minimum, ton fou peut-il aller sur la case marquée ?": leDetour(FOU),
  "À part le roi, touche toutes les pièces blanches que rien ne défend, pions compris": sansAide(1), "À part le roi, touche toutes les pièces noires que rien ne défend, pions compris": sansAide(-1), "À part le roi, combien de pièces blanches, pions compris, ne sont défendues par rien ?": sansAide(1),
  "Touche les deux pièces blanches qui forment une batterie": desBatteries, "Les deux pièces marquées forment-elles une batterie ?": desBatteries,
  "Touche toutes les cases du centre (d4, e4, d5 et e5) que les blancs contrôlent": auCentre(1), "Touche toutes les cases du centre (d4, e4, d5 et e5) que les noirs contrôlent": auCentre(-1),
  "Combien de cases du centre les blancs contrôlent-ils ?": auCentre(1), "Combien de cases du centre les noirs contrôlent-ils ?": auCentre(-1),
  "Combien de cases y a-t-il entre les deux rois ?": (ex) => { const p = position(ex); return [placeDesRois(p), T("Ne compte pas les cases des rois : {l}.", { l: dedans(e.caseRoi(p, 1), e.caseRoi(p, -1)).map(nomCase).join(", ") })]; },
  "Les deux rois sont-ils en opposition éloignée ?": (ex) => [LOIN, entreRois(position(ex))],
  "Mets ton roi en opposition éloignée avec le roi noir": (ex) => [LOIN, placeDesRois(e.lireFen(ex.fen)), T("Ton roi doit aller en {case}.", { case: nomCase(ex.coups[0][1]) })],
  "Touche la case où un pion blanc peut avancer pour attaquer deux pièces noires à la fois": (ex) => { const p = e.lireFen(ex.fen), n = ex.cases[0]; return [T("En {case}, ton pion attaque : {l}.", { case: nomCase(n), l: piecesEn(p, devant(n)) }), T("Un pion attaque en diagonale, une case devant lui.")]; },
  "Touche la pièce noire qui défend, toute seule, deux autres pièces ou pions": (ex) => { const p = e.lireFen(ex.fen), n = ex.cases[0]; return [T("La pièce en {case} est seule à défendre : {l}.", { case: nomCase(n), l: piecesEn(p, gardees(p).get(n)) }), regle("surcharge")]; },
  "Touche tous les pions blancs qui sont sur la même couleur que ton fou": (ex) => [couleurFou(e.lireFen(ex.fen)), regle("fou-gene")], "Combien de pions blancs sont sur la même couleur que ton fou ?": (ex) => [couleurFou(position(ex)), regle("fou-gene")],
  "Rien n'arrête ton pion. En combien de coups arrive-t-il au bout ?": (ex) => { const p = position(ex); return [...depart(p, [1]), besoin(p, 1)]; },
  "Les blancs jouent. Chaque camp avance seulement son pion. Lequel arrive au bout le premier ?": desCourses, "Les noirs jouent. Chaque camp avance seulement son pion. Lequel arrive au bout le premier ?": desCourses,
  "Touche toutes les pièces noires clouées devant leur roi": toutesClouees(-1), "Touche toutes les pièces blanches clouées devant leur roi": toutesClouees(1),
  "Touche toutes les cases où ta dame donne échec sans pouvoir être prise": (ex) => [T("Cases sans danger pour ta dame : {l}.", { l: casesEn(surs(e.lireFen(ex.fen))) }), regle("echecs-surs")],
  "Imagine ces coups : {l}. Ton roi est-il en échec à la fin ?": (ex) => { const p = apres(ex.consigne.valeurs.l); return [e.enEchec(p, 1) ? donneur(p) : T("À la fin, aucune pièce noire n'attaque ton roi.")]; },
  "Imagine ces coups : {l}. Qui a le plus de points à la fin ?": (ex) => { const p = apres(ex.consigne.valeurs.l); return [T("Compte les points après le dernier coup."), total(p, 1), total(p, -1)]; },
  "En combien de coups, au minimum, ton roi peut-il aller sur la case marquée ?": routeDuRoi,
  "La pièce noire ne bouge pas. En combien de coups, au minimum, ton roi peut-il aller sur la case marquée ?": routeDuRoi,
  "Combien de coups blancs différents mettent le roi noir en échec ?": (ex) => { const p = position(ex), l = echecs(p); return [l.length ? T("Coups qui donnent échec : {l}.", { l: coupsEn(p, l) }) : T("Aucun coup blanc ne donne échec ici."), regle("compter-echecs")]; },
  "Le coup de la flèche met-il le roi noir en échec ?": parLaFleche,
  "Ton roi est en échec. Touche la pièce noire qui l'attaque": (ex) => [donneur(e.lireFen(ex.fen))],
  "Ton roi est en échec. Peux-tu prendre la pièce qui l'attaque ?": reprendre,
  "Ton roi est en échec. Combien de coups permis as-tu ?": (ex) => { const p = position(ex); return [donneur(p), T("Tes coups permis : {l}.", { l: coupsEn(p, coupsLegaux(p)) }), regle("repondre-echec")]; },
  "Compare les pions sur chaque moitié de l'échiquier. Où les blancs en ont-ils plus que les noirs ?": (ex) => { const p = position(ex); return [compteDes(p, 0), compteDes(p, 1)]; },
  "En combien de coups, au minimum, ton cavalier peut-il aller sur la case marquée ?": (ex) => [enChemin(position(ex).cases.indexOf(CAVALIER), ex.visuel.marques[0]), regle("chemins-cavalier")],
  "Quelle case ton cavalier peut-il atteindre en deux coups exactement ?": (ex) => [enChemin(position(ex).cases.indexOf(CAVALIER), e.numeroCase(ex.attendu)), T("Après deux coups, le cavalier revient sur la couleur de départ.")],
  "Tu prends la pièce au bout de la flèche. Ensuite, chacun reprend sur cette case tant qu'il y gagne. Quel est le résultat ?": resultat,
  "Touche tous les pions blancs défendus par un autre pion": desChaines, "Touche tous les pions noirs défendus par un autre pion": desChaines,
  "Touche tous les pions blancs qu'aucun autre pion ne défend": desChaines, "Touche tous les pions noirs qu'aucun autre pion ne défend": desChaines,
  "La case marquée est-elle un avant-poste pour ton cavalier ?": (ex) => [raisonPoste(position(ex), ex.visuel.marques[0])],
  "Touche tous les avant-postes de ton cavalier, sur les rangées 5 et 6": lesPostes,
  "C'est aux noirs de jouer. Sur combien de cases leur roi peut-il aller ?": (ex) => { const p = position(ex), l = coupsDe(p, ex.visuel.marques[0]).map((c) => c.vers); return [l.length ? T("Cases possibles : {l}.", { l: casesEn(l) }) : T("Toutes les cases autour du roi sont attaquées ou occupées par ses propres pièces."), regle("fuites")]; },
  "Les blancs jouent le coup de la flèche. Que se passe-t-il ?": matOuPat,
  "Sur combien de cases la pièce marquée peut-elle aller ?": (ex) => { const p = position(ex), n = ex.visuel.marques[0]; return [T("Cases possibles : {l}.", { l: casesEn(coupsDe(p, n).map((c) => c.vers)) }), regle(REGLES[genre(p.cases[n])])]; },
  "Combien de pièces noires, pions compris, la pièce marquée peut-elle prendre ?": (ex) => { const p = position(ex), n = ex.visuel.marques[0], l = coupsDe(p, n).filter((c) => c.prise).map((c) => c.vers); return [l.length ? T("Pièces à prendre : {l}.", { l: piecesEn(p, l) }) : T("Aucune pièce noire n'est à sa portée."), regle(REGLES[genre(p.cases[n])])]; },
  "Touche la pièce blanche attaquée que rien ne défend": enDanger,
  "Touche la pièce noire que tu peux prendre et que rien ne défend": enDanger,
  "Les deux rois sont-ils en opposition ?": (ex) => [FACE, placeDesRois(position(ex))],
  "Mets ton roi en opposition avec le roi noir": (ex) => { const p = e.lireFen(ex.fen); return [FACE, placeDesRois(p), T("Ton roi doit aller en {case}.", { case: nomCase(ex.coups[0][1]) })]; },
  "Les rois sont en opposition et les noirs doivent jouer. Quel camp a l'opposition ?": aOpposition,
  "Les rois sont en opposition et les blancs doivent jouer. Quel camp a l'opposition ?": aOpposition,
  "Les deux fous avancent-ils sur la même couleur ?": (ex) => { const p = position(ex); return [teinte(p.cases.indexOf(FOU)), teinte(p.cases.indexOf(-FOU)), T("Un fou garde toujours la couleur de sa case.")]; },
  "Combien de pions noirs sont sur la couleur de ton fou ?": (ex) => { const p = position(ex), n = p.cases.indexOf(FOU), l = surCouleur(p, n); return [teinte(n), l.length ? T("Pions noirs sur cette couleur : {l}.", { l: casesEn(l) }) : T("Aucun pion noir n'est sur cette couleur.")]; },
  "Comment s'écrit le coup de la flèche ?": (ex) => ecriture(position(ex), ex.attendu.coup),
  "Joue ce coup : {coup}": (ex) => { const { coup } = ex.consigne.valeurs.coup; return [...ecriture(e.lireFen(ex.fen), coup), T("La pièce part de {case}.", { case: nomCase(coup.de) })]; },
  "Sans échiquier, de quelle couleur est la case {case} ?": (ex) => [COMPTER, teinte(e.numeroCase(ex.consigne.valeurs.case))],
  "Un cavalier est en {case}. Sur quelle couleur sera-t-il après un coup ?": (ex) => [COMPTER, teinte(e.numeroCase(ex.consigne.valeurs.case)), T("Le cavalier change de couleur à chaque coup.")],
  "Un fou est seul sur l'échiquier, en {a}. Peut-il atteindre {b}, en autant de coups qu'il veut ?": ({ consigne: { valeurs: { a, b } } }) => [teinte(e.numeroCase(a)), teinte(e.numeroCase(b)), T("Un fou reste toujours sur la même couleur, et il peut en atteindre toutes les cases.")],
  "Combien de points d'avance ont les blancs ?": (ex) => { const p = position(ex); return [total(p, 1), total(p, -1), T("Différence : {n}.", { n: ex.attendu })]; },
  "Compte les points des pièces. Qui a l'avantage ?": (ex) => { const p = position(ex); return [total(p, 1), total(p, -1)]; },
  "Combien de colonnes ouvertes y a-t-il ?": (ex) => { const l = colonnes(position(ex)).ouvertes; return [T("Une colonne ouverte n'a aucun pion, ni blanc ni noir."), l.length ? T("Colonnes ouvertes : {l}.", { l: lettresDe(l) }) : T("Ici, chaque colonne a au moins un pion.")]; },
  "Combien de colonnes ont un pion noir, mais aucun pion blanc ?": (ex) => { const l = colonnes(position(ex)).demi; return [l.length ? T("Colonnes avec un pion noir et sans pion blanc : {l}.", { l: lettresDe(l) }) : T("Chaque colonne qui a un pion noir a aussi un pion blanc."), T("On appelle demi-ouverte une colonne avec un pion noir et sans pion blanc : une tour blanche peut y attaquer ce pion.")]; },
  "Place ta tour sur la colonne ouverte": (ex) => [T("Une colonne ouverte n'a aucun pion, ni blanc ni noir."), T("Colonnes ouvertes : {l}.", { l: lettresDe(colonnes(e.lireFen(ex.fen)).ouvertes) }), T("Ta tour peut y aller en un coup : {coup}.", { coup: ecrit(e.lireFen(ex.fen), coupsLegaux(e.lireFen(ex.fen)).find((c) => c.de === ex.coups[0][0] && c.vers === ex.coups[0][1])) })],
  "Combien de pièces blanches, pions compris, attaquent la case marquée ?": attaquantsDe(1, T("Pièces qui attaquent cette case : {l}."), T("Aucune pièce blanche n'attaque cette case.")),
  "Les noirs défendent-ils la case marquée ?": attaquantsDe(-1, T("Pièces noires qui défendent cette case : {l}."), T("Aucune autre pièce noire ne défend cette case.")),
  "Combien de groupes de pions ont les blancs ?": (ex) => [T("Un groupe réunit les pions placés sur des colonnes qui se touchent."), T("Colonnes de chaque groupe : {l}.", { l: groupes(position(ex), 1).map((g) => g.map((c) => COLONNES[c]).join("-")).join(", ") })],
  "Quelle est cette case ?": (ex) => [lireCase(ex.visuel.marques[0])],
  "Les noirs doivent jouer. Que se passe-t-il ?": situation,
  "Les blancs peuvent-ils faire le petit roque ?": roquer,
  "Les blancs peuvent-ils faire le grand roque ?": roquer,
  "La flèche montre le dernier coup noir. Peux-tu prendre ce pion en passant ?": ({ visuel: { fleche: [de, vers] } }) => (vers - de === 16 ? [T("Le pion noir vient d'avancer de deux cases et se trouve juste à côté du tien.")] : [T("Le pion noir n'a avancé que d'une case. La prise en passant demande une avance de deux cases.")]),
  "Combien de points valent ces pièces ?": ({ visuel: { listes: [l] } }) => [T("Valeur des pièces : {l}.", { l: valeurs(l) }), ...(l.length > 1 ? [addition(points(l))] : [])],
  "Tu donnes les pièces de gauche et tu prends celles de droite. Est-ce un bon échange ?": ({ visuel: { listes: [a, b] } }) => [T("Tu donnes : {n}.", { n: addition(points(a)) }), T("Tu prends : {n}.", { n: addition(points(b)) })],
  "Quel est le meilleur coup dans cette ouverture ?": (ex, erreur) => debut(position(ex), (erreur?.choisi ?? ex.options.find((x) => x !== ex.options[ex.bonne])).coup, ex.attendu.coup, "ouverture"),
  "Les blancs jouent. Le roi noir peut-il rattraper le pion ?": carre,
  "Comment s'appelle cette ouverture ?": nomOuverture,
};
const FINS = {
  pat: () => [T("Le roi noir n'est pas en échec, mais il n'a plus de case. Avant de jouer, laisse-lui une case ou donne échec.")],
  coups: () => [T("Les 40 coups sont passés."), regle("finales")],
  nulle: ({ p }) => [T("Il ne reste plus assez de pièces pour faire mat : {l}.", { l: enListe([...p.cases].filter(Boolean).map((x) => NOMS[genre(x)])) }), T("Avant chaque coup, vérifie que le roi noir ne peut pas prendre ta pièce.")],
};

/** Les lignes à montrer après une erreur aux échecs. « erreur » : la position, le coup joué et le meilleur, ou les cases touchées. */
export function expliquerEchecs(ex, erreur) {
  if (QUESTIONS[ex.consigne.cle]) return QUESTIONS[ex.consigne.cle](ex, erreur);
  if (ex.genre === "ech-cases") return desCases(ex, erreur);
  if (ex.genre === "ech-etoile") return versLEtoile(ex, erreur);
  if (!erreur) return [];
  return { "ech-coup": unCoup, "ech-ligne": uneLigne, "ech-finale": (_, x) => FINS[x.fin](x) }[ex.genre]?.(ex, erreur) ?? [];
}
