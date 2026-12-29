// Règles des échecs et petit joueur automatique. Logique pure, testable avec Node.
// Une case est un nombre de 0 (a8) à 63 (h1). Une pièce est un nombre : positif pour les blancs, négatif pour les noirs.

export const PION = 1, CAVALIER = 2, FOU = 3, TOUR = 4, DAME = 5, ROI = 6;
const FEN = " PNBRQK";
/** Valeur habituelle des pièces, dans l'ordre pion, cavalier, fou, tour, dame. */
export const POINTS = [0, 1, 3, 3, 5, 9, 0];
export const DEPART = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export const nomCase = (n) => "abcdefgh"[n % 8] + (8 - (n >> 3));
export const numeroCase = (nom) => "abcdefgh".indexOf(nom[0]) + 8 * (8 - Number(nom[1]));

export function lireFen(fen) {
  const [plateau, trait, roques, passant, demi, numero] = fen.split(" ");
  const cases = new Int8Array(64);
  let i = 0;
  for (const s of plateau) {
    if (s === "/") continue;
    if (/\d/.test(s)) i += Number(s);
    else cases[i++] = FEN.indexOf(s.toUpperCase()) * (s === s.toUpperCase() ? 1 : -1);
  }
  let droits = 0;
  for (const s of roques ?? "-") droits |= { K: 1, Q: 2, k: 4, q: 8 }[s] ?? 0;
  return { cases, trait: trait === "b" ? -1 : 1, droits, passant: passant && passant !== "-" ? numeroCase(passant) : -1, demi: Number(demi ?? 0), numero: Number(numero ?? 1) };
}

export function ecrireFen(p) {
  const rangs = [];
  for (let r = 0; r < 8; r++) {
    let texte = "", vides = 0;
    for (let c = 0; c < 8; c++) {
      const x = p.cases[r * 8 + c];
      if (!x) { vides++; continue; }
      texte += (vides || "") + (x > 0 ? FEN[x] : FEN[-x].toLowerCase());
      vides = 0;
    }
    rangs.push(texte + (vides || ""));
  }
  const roques = [..."KQkq"].filter((_, i) => p.droits & (1 << i)).join("") || "-";
  return `${rangs.join("/")} ${p.trait > 0 ? "w" : "b"} ${roques} ${p.passant < 0 ? "-" : nomCase(p.passant)} ${p.demi} ${p.numero}`;
}

/* ---------- Déplacements ---------- */

const DIRECTIONS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
const SAUTS = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const suivre = (n, [dr, dc], loin) => {
  const l = [];
  for (let r = (n >> 3) + dr, c = (n % 8) + dc, k = 0; r >= 0 && r < 8 && c >= 0 && c < 8 && k < loin; r += dr, c += dc, k++) l.push(r * 8 + c);
  return l;
};
const parCase = (f) => Array.from({ length: 64 }, (_, n) => f(n));
const RAYONS = parCase((n) => DIRECTIONS.map((d) => suivre(n, d, 8)));
const PAS_CAVALIER = parCase((n) => SAUTS.flatMap((d) => suivre(n, d, 1)));
const PAS_ROI = parCase((n) => DIRECTIONS.flatMap((d) => suivre(n, d, 1)));

/** La case est-elle attaquée par ce camp ? */
export function attaquee(cases, n, camp) {
  const c = n % 8, r = (n >> 3) + camp; // un pion blanc attaque vers le haut, il est donc un rang plus bas
  if (r >= 0 && r < 8 && ((c > 0 && cases[r * 8 + c - 1] === camp * PION) || (c < 7 && cases[r * 8 + c + 1] === camp * PION))) return true;
  for (const m of PAS_CAVALIER[n]) if (cases[m] === camp * CAVALIER) return true;
  for (const m of PAS_ROI[n]) if (cases[m] === camp * ROI) return true;
  for (let d = 0; d < 8; d++)
    for (const m of RAYONS[n][d]) {
      const x = cases[m] * camp;
      if (!x) continue;
      if (x === DAME || x === (d < 4 ? TOUR : FOU)) return true;
      break;
    }
  return false;
}

export const caseRoi = (p, camp = p.trait) => p.cases.indexOf(camp * ROI);
export const enEchec = (p, camp = p.trait) => { const n = caseRoi(p, camp); return n >= 0 && attaquee(p.cases, n, -camp); };

/** Les coups sans vérifier si le roi reste attaqué. */
function pseudoCoups(p, prisesSeules = false) {
  const { cases, trait } = p, l = [];
  const ajouter = (de, vers, plus) => l.push({ de, vers, piece: cases[de], prise: cases[vers], promotion: 0, ...plus });
  for (let de = 0; de < 64; de++) {
    const genre = cases[de] * trait;
    if (genre <= 0) continue;
    if (genre === PION) {
      const c = de % 8, avance = -8 * trait, fin = trait > 0 ? 0 : 7;
      const pousser = (vers, plus) => {
        if (vers >> 3 === fin) for (const x of [DAME, CAVALIER, TOUR, FOU]) ajouter(de, vers, { promotion: x });
        else ajouter(de, vers, plus);
      };
      const un = de + avance;
      if (un >= 0 && un < 64 && !cases[un] && (!prisesSeules || un >> 3 === fin)) {
        pousser(un);
        if (!prisesSeules && de >> 3 === (trait > 0 ? 6 : 1) && !cases[un + avance]) ajouter(de, un + avance, { double: true });
      }
      for (const dc of [-1, 1]) {
        if (c + dc < 0 || c + dc > 7) continue;
        const vers = un + dc;
        if (cases[vers] * trait < 0) pousser(vers);
        else if (vers === p.passant && !cases[vers]) ajouter(de, vers, { prise: -trait * PION, enPassant: true });
      }
    } else if (genre === CAVALIER || genre === ROI) {
      for (const vers of (genre === ROI ? PAS_ROI : PAS_CAVALIER)[de]) {
        const x = cases[vers] * trait;
        if (x < 0 || (!x && !prisesSeules)) ajouter(de, vers);
      }
      if (genre === ROI && !prisesSeules && de === (trait > 0 ? 60 : 4)) {
        const [petit, grand] = trait > 0 ? [1, 2] : [4, 8];
        const libre = (...n) => n.every((k) => !cases[de + k]);
        const sur = (...n) => n.every((k) => !attaquee(cases, de + k, -trait));
        if (p.droits & petit && cases[de + 3] === trait * TOUR && libre(1, 2) && sur(0, 1, 2)) ajouter(de, de + 2, { roque: "petit" });
        if (p.droits & grand && cases[de - 4] === trait * TOUR && libre(-1, -2, -3) && sur(0, -1, -2)) ajouter(de, de - 2, { roque: "grand" });
      }
    } else {
      for (let d = genre === FOU ? 4 : 0; d < (genre === TOUR ? 4 : 8); d++)
        for (const vers of RAYONS[de][d]) {
          const x = cases[vers] * trait;
          if (x > 0) break;
          if (x < 0 || !prisesSeules) ajouter(de, vers);
          if (x < 0) break;
        }
    }
  }
  return l;
}

/** Ce que perd chaque case en droits de roque quand on y part ou qu'on y arrive. */
const PERTES = { 60: 3, 63: 1, 56: 2, 4: 12, 7: 4, 0: 8 };

/** Joue un coup et renvoie la nouvelle position, sans toucher à l'ancienne. */
export function jouer(p, coup) {
  const cases = p.cases.slice(), { de, vers, piece } = coup;
  cases[vers] = coup.promotion ? p.trait * coup.promotion : piece;
  cases[de] = 0;
  if (coup.enPassant) cases[vers + 8 * p.trait] = 0;
  if (coup.roque) {
    const [avant, apres] = coup.roque === "petit" ? [de + 3, de + 1] : [de - 4, de - 1];
    cases[apres] = cases[avant];
    cases[avant] = 0;
  }
  return {
    cases, trait: -p.trait,
    droits: p.droits & ~((PERTES[de] ?? 0) | (PERTES[vers] ?? 0)),
    passant: coup.double ? (de + vers) / 2 : -1,
    demi: Math.abs(piece) === PION || coup.prise ? 0 : p.demi + 1,
    numero: p.numero + (p.trait < 0 ? 1 : 0),
  };
}

const legal = (p, coup) => !enEchec(jouer(p, coup), p.trait);
export const coupsLegaux = (p) => pseudoCoups(p).filter((c) => legal(p, c));

const materielFaible = (p) => {
  const reste = [...p.cases].map(Math.abs).filter((x) => x && x !== ROI);
  return reste.length === 0 || (reste.length === 1 && (reste[0] === CAVALIER || reste[0] === FOU));
};
/** Deux positions sont « la même » si les pièces, le trait, les roques et la prise en passant sont identiques. */
export const clePosition = (p) => ecrireFen(p).split(" ").slice(0, 4).join(" ");

/** "mat", "pat", "echec", "nulle" ou "normal". L'historique est la liste des clés des positions déjà vues, celle-ci comprise. */
export function situation(p, historique = []) {
  const echec = enEchec(p);
  if (!coupsLegaux(p).length) return echec ? "mat" : "pat";
  if (materielFaible(p) || p.demi >= 100 || historique.filter((x) => x === clePosition(p)).length >= 3) return "nulle";
  return echec ? "echec" : "normal";
}

/** Le coup écrit comme dans un livre. « lettres » donne celles des pièces, de cavalier à roi. */
export function noter(p, coup, lettres = "NBRQK") {
  const apres = jouer(p, coup), genre = Math.abs(coup.piece);
  const fin = enEchec(apres) ? (coupsLegaux(apres).length ? "+" : "#") : "";
  if (coup.roque) return (coup.roque === "petit" ? "O-O" : "O-O-O") + fin;
  const lettre = genre === PION ? "" : lettres[genre - 2];
  const jumeaux = genre === PION ? [] : coupsLegaux(p).filter((c) => c.piece === coup.piece && c.vers === coup.vers && c.de !== coup.de);
  const [colonne, rang] = nomCase(coup.de);
  let precision = "";
  if (jumeaux.length) precision = jumeaux.every((c) => c.de % 8 !== coup.de % 8) ? colonne : jumeaux.every((c) => c.de >> 3 !== coup.de >> 3) ? rang : colonne + rang;
  if (genre === PION && coup.prise) precision = colonne;
  return `${lettre}${precision}${coup.prise ? "x" : ""}${nomCase(coup.vers)}${coup.promotion ? `=${lettres[coup.promotion - 2]}` : ""}${fin}`;
}

/** Tous les premiers coups qui forcent le mat en n coups au plus. */
export function matsEn(p, n) {
  return coupsLegaux(p).filter((c) => {
    const q = jouer(p, c), reponses = coupsLegaux(q);
    if (!reponses.length) return enEchec(q);
    return n > 1 && reponses.every((r) => matsEn(jouer(q, r), n - 1).length > 0);
  });
}

/* ---------- Évaluation et recherche ---------- */

const VALEURS = [0, 100, 320, 330, 500, 900, 0];
const MAT = 100000;

/** Un bonus simple de placement : occuper le centre, avancer les pions, garder le roi à l'abri. */
const PLACES = [PION, CAVALIER, FOU, TOUR, DAME, ROI].reduce((t, genre) => {
  t[genre] = parCase((n) => {
    const r = n >> 3, c = n % 8;
    const centre = 3.5 - Math.max(Math.abs(r - 3.5), Math.abs(c - 3.5)); // 0 au bord, 3 au centre
    if (genre === PION) return r === 0 || r === 7 ? 0 : (6 - r) * 6 + (c > 1 && c < 6 && r < 5 && r > 2 ? 14 : 0) + (r === 1 ? 40 : 0) - (r === 6 && (c === 3 || c === 4) ? 16 : 0);
    if (genre === CAVALIER) return centre * 14 - 26;
    if (genre === FOU) return centre * 8 - 8 - (r === 7 ? 8 : 0);
    if (genre === TOUR) return r === 1 ? 18 : r === 7 && c > 2 && c < 5 ? 8 : 0;
    if (genre === DAME) return centre * 3 - 3;
    return r === 7 ? (c < 3 || c > 5 ? 26 : 0) : -18 * (7 - r);
  });
  return t;
}, []);

/** L'avantage du camp qui doit jouer, en centièmes de pion. */
export function evaluer(p) {
  let total = 0, lourdes = 0;
  const rois = [0, 0];
  for (let n = 0; n < 64; n++) {
    const x = p.cases[n];
    if (!x) continue;
    const genre = x > 0 ? x : -x;
    if (genre === ROI) { rois[x > 0 ? 0 : 1] = n; continue; }
    if (genre !== PION) lourdes += VALEURS[genre];
    total += x > 0 ? VALEURS[genre] + PLACES[genre][n] : -VALEURS[genre] - PLACES[genre][n ^ 56];
  }
  const [b, w] = [rois[1], rois[0]];
  if (lourdes > 2600) total += PLACES[ROI][w] - PLACES[ROI][b ^ 56];
  else {
    // En finale, le roi est actif, et le camp qui gagne repousse l'autre roi vers le bord.
    const bord = (n) => Math.max(Math.abs((n >> 3) - 3.5), Math.abs((n % 8) - 3.5));
    const ecart = Math.max(Math.abs((w >> 3) - (b >> 3)), Math.abs((w % 8) - (b % 8)));
    total += (bord(b) - bord(w)) * 12;
    if (Math.abs(total) > 300) total += Math.sign(total) * ((total > 0 ? bord(b) : bord(w)) * 12 - ecart * 8);
  }
  return total * p.trait;
}

const interet = (c) => (c.prise ? 10 * VALEURS[Math.abs(c.prise)] - VALEURS[Math.abs(c.piece)] / 10 + 1000 : 0) + (c.promotion ? VALEURS[c.promotion] : 0);
const trier = (l) => l.sort((a, b) => interet(b) - interet(a));

class Temps extends Error {}

/** À la fin d'une recherche, on suit les prises jusqu'au calme pour ne pas compter une pièce déjà perdue. */
function calmer(p, alpha, beta, etat, reste) {
  if (++etat.noeuds % 2048 === 0 && etat.fin && Date.now() > etat.fin) throw new Temps();
  const echec = reste > 4 && enEchec(p);
  if (!echec) {
    const note = evaluer(p);
    if (note >= beta || !reste) return note;
    if (note > alpha) alpha = note;
  }
  let legaux = 0;
  for (const c of trier(pseudoCoups(p, !echec))) {
    const q = jouer(p, c);
    if (enEchec(q, p.trait)) continue;
    legaux++;
    const note = -calmer(q, -beta, -alpha, etat, reste - 1);
    if (note >= beta) return note;
    if (note > alpha) alpha = note;
  }
  return echec && !legaux ? -MAT + etat.prof : alpha;
}

function explorer(p, profondeur, alpha, beta, etat, ply) {
  if (++etat.noeuds % 2048 === 0 && etat.fin && Date.now() > etat.fin) throw new Temps();
  if (p.demi >= 100) return 0;
  const echec = enEchec(p);
  if (profondeur <= 0 && !echec) { etat.prof = ply; return calmer(p, alpha, beta, etat, 6); }
  let legaux = 0, meilleur = -Infinity;
  for (const c of trier(pseudoCoups(p))) {
    const q = jouer(p, c);
    if (enEchec(q, p.trait)) continue;
    legaux++;
    const note = -explorer(q, Math.max(0, profondeur - 1), -beta, -alpha, etat, ply + 1);
    if (note > meilleur) meilleur = note;
    if (note > alpha) alpha = note;
    if (alpha >= beta) break;
    if (ply > 14) break;
  }
  return legaux ? meilleur : echec ? -MAT + ply : 0;
}

/**
 * Note chaque coup légal, du meilleur au moins bon : [{ coup, note }]. La recherche s'approfondit jusqu'à
 * « profondeur » ou jusqu'au bout du temps. « exact » donne une vraie note à chaque coup, pas seulement au meilleur.
 */
export function chercher(p, { profondeur = 3, temps = 0, exact = false } = {}) {
  let notes = trier(coupsLegaux(p)).map((coup) => ({ coup, note: 0 }));
  const etat = { noeuds: 0, prof: 0, fin: temps ? Date.now() + temps : 0 };
  for (let d = 1; d <= profondeur; d++) {
    try {
      let alpha = -Infinity;
      const tour = notes.map(({ coup }) => {
        const note = -explorer(jouer(p, coup), d - 1, -Infinity, exact ? Infinity : -alpha, etat, 1);
        if (note > alpha) alpha = note;
        return { coup, note };
      });
      notes = tour.sort((a, b) => b.note - a.note);
      if (notes[0]?.note > MAT - 50) break;
    } catch (e) {
      if (!(e instanceof Temps)) throw e;
      break;
    }
  }
  return notes;
}

/** Les cinq niveaux de l'ordinateur : profondeur, temps accordé, et chance de jouer au hasard ou de se contenter d'un bon coup. */
export const NIVEAUX = [
  { profondeur: 1, hasard: 0.45, marge: 160 },
  { profondeur: 1, hasard: 0.12, marge: 80 },
  { profondeur: 2, hasard: 0, marge: 50 },
  { profondeur: 3, hasard: 0, marge: 20, temps: 1500 },
  { profondeur: 5, hasard: 0, marge: 0, temps: 2500 },
];

export function coupDuRobot(p, niveau, hasard = Math.random) {
  const { profondeur, temps, hasard: distrait, marge } = NIVEAUX[niveau];
  const notes = chercher(p, { profondeur, temps, exact: marge > 0 });
  if (!notes.length) return null;
  if (hasard() < distrait) return notes[Math.floor(hasard() * notes.length)].coup;
  const bons = notes.filter((x) => x.note >= notes[0].note - marge);
  return bons[Math.floor(hasard() * bons.length)].coup;
}
