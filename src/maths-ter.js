// Codes secrets, carrés magiques, distances, glissements, arcs, pyramides, engrenages, leviers, pentes et quartiles : la suite du cours de maths.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { arrondi, nombre } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") }, probleme = (question, r) => nombre(question, r, resous), dire = (consigne, r) => nombre(null, r, { consigne });

/* ---------- Codes et carrés ---------- */

const ALPHABET = Array.from({ length: 26 }, (_, k) => String.fromCharCode(65 + k));
export const lettre = (n) => ALPHABET[((n % 26) + 26) % 26], rangDe = (x) => ALPHABET.indexOf(x);
function cesar(h, niveau, i) {
  const k = entre(h, 2, [4, 6, 10, 15][niveau]), a = entre(h, 0, niveau ? 25 : 25 - k), c = entre(h, 0, 25);
  const choix = (consigne, r) => qcm(h, { consigne, bonne: lettre(r), leurres: melanger(h, [r - 1, r + 1, r + 2, r - 2].map(lettre)) });
  if (i % 4 === 0) return choix(T("Dans ce code, chaque lettre avance de {k} rangs dans l'alphabet. Après Z, on recommence à A. Comment s'écrit la lettre {x} ?", { k, x: lettre(a) }), a + k);
  if (i % 4 === 1) return choix(T("Dans ce code, chaque lettre avance de {k} rangs dans l'alphabet. Après Z, on recommence à A. Tu lis {x}. Quelle lettre est cachée ?", { k, x: lettre(a + k) }), a);
  if (i % 4 === 2) return c === a ? null : choix(T("Dans un code, toutes les lettres avancent du même nombre de rangs. Après Z, on recommence à A. {a} s'écrit {b}. Comment s'écrit {c} ?", { a: lettre(a), b: lettre(a + k), c: lettre(c) }), c + k);
  return dire(T("Dans un code, toutes les lettres avancent du même nombre de rangs. Après Z, on recommence à A. {a} s'écrit {b}. De combien de rangs avancent-elles ?", { a: lettre(a), b: lettre(a + k) }), k);
}
/** Le carré magique de base, multiplié, décalé, puis tourné ou retourné. */
function carre(h, niveau) {
  const m = entre(h, 1, 1 + niveau), d = entre(h, 0, 3 + niveau * 4); let c = [[2, 7, 6], [9, 5, 1], [4, 3, 8]].map((l) => l.map((x) => x * m + d));
  for (let k = entre(h, 0, 3); k > 0; k--) c = c[0].map((_, j) => c.map((l) => l[j]).reverse());
  return h() < 0.5 ? c : c.map((l) => [...l].reverse());
}
function magiques(h, niveau, i) {
  if (i % 4 === 0) { const [a, b] = melanger(h, carre(h, niveau)), k = entre(h, 0, 2); return dire(T("Dans un carré magique, toutes les lignes ont le même total. Une ligne contient {l}. Une autre contient {x}. Quel nombre remplace □ ?", { l: a.join(", "), x: b.map((n, j) => (j === k ? "□" : n)).join(", ") }), b[k]); }
  const c = entre(h, 5, 12 + niveau * 8);
  if (i % 4 === 1) return dire(T("Dans un carré magique de 3 sur 3, le nombre du centre est {c}. Quel est le total de chaque ligne ?", { c }), 3 * c);
  if (i % 4 === 2) return dire(T("Dans un carré magique de 3 sur 3, le total de chaque ligne est {s}. Quel nombre est au centre ?", { s: 3 * c }), c);
  const a = entre(h, 1, 4 + niveau * 5);
  return dire(T("Un carré magique de 3 sur 3 contient une fois chaque nombre de {a} à {b}. Quel est le total de chaque ligne ?", { a, b: a + 8 }), 3 * (a + 4));
}

/* ---------- Se déplacer sur un plan ---------- */

const moins = (n) => (n < 0 ? `−${-n}` : String(n)), lieu = (x, y) => `(${moins(x)}, ${moins(y)})`;
const TRIPLETS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
function distances(h, niveau, i) {
  let [a, b, c] = tirer(h, TRIPLETS.slice(0, 2 + niveau)); if (h() < 0.5) [a, b] = [b, a];
  const bas = niveau ? -6 : 0, x = entre(h, bas, 6), y = entre(h, bas, 6), [dx, dy] = [niveau && h() < 0.5 ? -a : a, niveau && h() < 0.5 ? -b : b];
  if (i % 3 === 0) return dire(T("Quelle distance y a-t-il entre les points {a} et {b} ?", { a: lieu(x, y), b: lieu(x + dx, y + dy) }), c);
  if (i % 3 === 1) { const d = entre(h, 2, 9), droit = h() < 0.5; return dire(T("Ces deux points sont sur la même ligne droite, horizontale ou verticale : {a} et {b}. Quelle distance y a-t-il entre eux ?", { a: lieu(x, y), b: droit ? lieu(x + d, y) : lieu(x, y + d) }), d); }
  return probleme(T("Un bateau avance de {a} km vers l'est, puis de {b} km vers le nord. À combien de kilomètres est-il de son départ, en ligne droite ?", { a, b }), c);
}
const GLISSE = [
  [T("Un point est en {p}. Il glisse de {a} vers la droite et de {b} vers le haut. Où arrive-t-il ?"), 1, 1], [T("Un point est en {p}. Il glisse de {a} vers la droite et de {b} vers le bas. Où arrive-t-il ?"), 1, -1],
  [T("Un point est en {p}. Il glisse de {a} vers la gauche et de {b} vers le haut. Où arrive-t-il ?"), -1, 1], [T("Un point est en {p}. Il glisse de {a} vers la gauche et de {b} vers le bas. Où arrive-t-il ?"), -1, -1],
];
function translations(h, niveau, i) {
  const borne = 3 + niveau * 2, hasard = () => entre(h, niveau ? -borne : 1, borne + 2), [x, y, u, v] = [hasard(), hasard(), hasard(), hasard()], a = entre(h, 1, borne), b = entre(h, 1, borne);
  const choix = (consigne, X, Y, dx, dy) => qcm(h, { consigne, bonne: lieu(X, Y), leurres: melanger(h, [lieu(X - 2 * dx, Y), lieu(X, Y - 2 * dy), lieu(X - dx + dy, Y - dy + dx), lieu(X + 1, Y), lieu(X, Y - 1)]) });
  if (i % 3 === 0) { const [cle, p, q] = tirer(h, GLISSE); return choix(T(cle.cle, { p: lieu(x, y), a, b }), x + p * a, y + q * b, p * a, q * b); }
  const dx = tirer(h, [-1, 1]) * a, dy = tirer(h, [-1, 1]) * b;
  if (i % 3 === 1) return choix(T("Un point glisse de {p} à {q}. Un autre point part de {r} et fait le même déplacement. Où arrive-t-il ?", { p: lieu(x, y), q: lieu(x + dx, y + dy), r: lieu(u, v) }), u + dx, v + dy, dx, dy);
  return h() < 0.5 ? dire(T("Une figure glisse sans tourner. Un de ses points va de {p} à {q}. De combien avance-t-elle vers la droite ?", { p: lieu(x, y), q: lieu(x + a, y + dy) }), a)
    : dire(T("Une figure glisse sans tourner. Un de ses points va de {p} à {q}. De combien avance-t-elle vers le haut ?", { p: lieu(x, y), q: lieu(x + dx, y + b) }), b);
}

/* ---------- Cercles et pointes ---------- */

const ANGLES = [90, 180, 60, 120, 45, 30, 72, 36];
function arcs(h, niveau, i) {
  const a = tirer(h, ANGLES.slice(0, 2 + niveau * 2)), k = entre(h, 2, 6 + niveau * 3), tour = (360 / (a > 180 ? 1 : pgcdTour(a))) * k, part = (tour * a) / 360;
  if (i % 4 === 0) return dire(T("Le tour d'un cercle mesure {c} cm. Un arc correspond à un angle de {a}° au centre. Combien de centimètres mesure cet arc ?", { c: tour, a }), part);
  if (i % 4 === 1) return dire(T("L'aire d'un disque est de {s} cm². Quelle est l'aire d'une part dont l'angle est de {a}°, en cm² ?", { s: tour, a }), part);
  if (i % 4 === 2) return dire(T("Un arc correspond à un angle de {a}° au centre et mesure {l} cm. Combien de centimètres mesure le tour complet du cercle ?", { a, l: part }), tour);
  const n = tirer(h, [4, 6, 8, 5, 10, 12, 9, 3].slice(0, 4 + niveau + 1));
  return probleme(T("Tu coupes une pizza ronde en {n} parts égales. Quel est l'angle de chaque part, en degrés ?", { n }), 360 / n);
}
/** Le plus grand angle qui divise à la fois a et 360 : le tour choisi donne alors un arc entier. */
function pgcdTour(a) { let [x, y] = [360, a]; while (y) [x, y] = [y, x % y]; return x; }
function pyramides(h, niveau, i) {
  const s = entre(h, 2, 6 + niveau * 4) * 3, t = entre(h, 2, 6 + niveau * 2);
  if (i % 4 === 0) return dire(h() < 0.5 ? T("La base d'une pyramide a une aire de {s} cm². Sa hauteur est de {t} cm. Quel est son volume, en cm³ ?", { s, t }) : T("La base d'un cône a une aire de {s} cm². Sa hauteur est de {t} cm. Quel est son volume, en cm³ ?", { s, t }), (s * t) / 3);
  if (i % 4 === 1) { const c = entre(h, 2, 4 + niveau * 2); return dire(T("La base d'une pyramide est un carré de {c} cm de côté. Sa hauteur est de {t} cm. Quel est son volume, en cm³ ?", { c, t: 3 * entre(h, 1, 3 + niveau) }), 0); }
  if (i % 4 === 2) return dire(T("Un cylindre et un cône ont la même base et la même hauteur. Le volume du cylindre est de {v} cm³. Quel est celui du cône, en cm³ ?", { v: s * t }), (s * t) / 3);
  return dire(T("Une pyramide a un volume de {v} cm³. L'aire de sa base est de {s} cm². Quelle est sa hauteur, en centimètres ?", { v: (s * t) / 3, s }), t);
}
const pyramidesJustes = (h, niveau, i) => { const x = pyramides(h, niveau, i), v = x.consigne.valeurs; if (v.c) x.reponse = x.attendu = (v.c * v.c * v.t) / 3; return x; };

/* ---------- Des machines simples ---------- */

function engrenages(h, niveau, i) {
  const b = tirer(h, [10, 12, 15, 20].slice(0, 2 + niveau)), a = b * entre(h, 2, 4), n = entre(h, 2, 5 + niveau * 3), r = a / b;
  if (i % 4 === 0) return h() < 0.5 ? probleme(T("Une roue de {a} dents entraîne une roue de {b} dents. La première fait {n} tours. Combien de tours fait la seconde ?", { a, b, n }), n * r) : probleme(T("Une roue de {a} dents entraîne une roue de {b} dents. La première fait {n} tours. Combien de tours fait la seconde ?", { a: b, b: a, n: n * r }), n);
  if (i % 4 === 1) return probleme(T("Une roue de {a} dents fait {n} tours. Pendant ce temps, la roue qu'elle entraîne en fait {k}. Combien de dents a cette seconde roue ?", { a, n, k: n * r }), b);
  if (i % 4 === 2) { const k = entre(h, 3, 6 + niveau * 3), meme = k % 2 === 1; return qcm(h, { consigne: T("Des roues dentées se suivent en ligne, et chacune entraîne la suivante. Dans quel sens tourne la roue numéro {n} ?", { n: k }), bonne: SENS[meme ? 0 : 1], leurres: SENS, ordre: true }); }
  const [x, y] = tirer(h, [[48, 12], [36, 12], [48, 16], [32, 16], [44, 11], [39, 13]].slice(0, 3 + niveau));
  return probleme(T("Un vélo a un plateau de {a} dents et un pignon de {b} dents. Combien de tours fait la roue arrière quand tu fais {n} tours de pédale ?", { a: x, b: y, n: n * 2 }), (n * 2 * x) / y);
}
export const SENS = [T("Dans le même sens que la première"), T("Dans l'autre sens")];
const PENCHE = [T("À gauche"), T("À droite"), T("Elle reste à l'horizontale")];
function leviers(h, niveau, i) {
  const a = entre(h, 4, 8 + niveau * 2) * 5, d = tirer(h, niveau ? [1, 1.2, 1.5, 1.8, 2, 2.4] : [1, 2, 3]), b = entre(h, 4, 8 + niveau * 2) * 5, e = arrondi((a * d) / b);
  if (i % 3 === 2) {
    const f = h() < 0.3 ? e : tirer(h, niveau ? [1, 1.5, 2, 2.5] : [1, 2, 3]); if (a === b || !Number.isInteger(f * 10) || f > 3) return null;
    const ecart = Math.sign(arrondi(a * d - b * f));
    return qcm(h, { consigne: T("Une balançoire à bascule porte {a} kg à gauche, à {d} m du centre, et {b} kg à droite, à {f} m du centre. De quel côté descend-elle ?", { a, d, b, f }), bonne: PENCHE[ecart > 0 ? 0 : ecart ? 1 : 2], leurres: PENCHE, ordre: true });
  }
  if (a === b || !Number.isInteger(arrondi(e * 10)) || e > 3 || e < 0.5) return null;
  if (i % 3 === 0) return probleme(T("Sur une balançoire à bascule, une personne de {a} kg est assise à {d} m du centre. À combien de mètres du centre une personne de {b} kg doit-elle s'asseoir, de l'autre côté, pour l'équilibre ?", { a, d, b }), e);
  return probleme(T("Une balançoire à bascule est en équilibre. À gauche, il y a {a} kg à {d} m du centre. À droite, quelqu'un est assis à {e} m du centre. Combien de kilogrammes pèse cette personne ?", { a, d, e }), b);
}
function pentes(h, niveau, i) {
  const p = tirer(h, niveau ? [4, 5, 6, 8, 10, 12, 15] : [5, 10, 20]), d = entre(h, 1, 5 + niveau * 3) * 100;
  if (i % 3 === 0) return probleme(T("Une route a une pente de {p} %. De combien de mètres monte-t-elle quand on avance de {d} m à l'horizontale ?", { p, d }), (d * p) / 100);
  if (i % 3 === 1) return probleme(T("Une route monte de {m} m quand on avance de {d} m à l'horizontale. Quelle est sa pente, en % ?", { m: (d * p) / 100, d }), p);
  const m = entre(h, 1, 3 + niveau) * p;
  return probleme(T("Une rampe doit monter de {m} cm avec une pente de {p} %. Quelle longueur faut-il à l'horizontale, en centimètres ?", { m, p }), (m * 100) / p);
}

/* ---------- Décrire un groupe ---------- */

/** Le nombre du milieu de chaque moitié, sans compter le milieu de toute la liste. */
export const quartiles = (l) => { const n = (l.length - 1) / 2, m = (n - 1) / 2; return [l[m], l[n + 1 + m]]; };
function quartiler(h, niveau, i) {
  const n = niveau > 1 ? 11 : 7, l = []; let x = entre(h, 1, 10 + niveau * 10);
  for (let k = 0; k < n; k++) { l.push(x); x += entre(h, 1, 3 + niveau * 2); }
  const [a, b] = quartiles(l), v = { l: l.join(", ") };
  if (i % 3 === 0) return dire(T("Voici des nombres rangés : {l}. Quel est le premier quartile ?", v), a);
  if (i % 3 === 1) return dire(T("Voici des nombres rangés : {l}. Quel est le troisième quartile ?", v), b);
  return dire(T("Voici des nombres rangés : {l}. Quel est l'écart entre le premier et le troisième quartile ?", v), b - a);
}

export const SECTIONS_TER = [
  ["Codes et carrés", [
    ["cesar", "Les codes secrets", "Pour coder, chaque lettre avance du même nombre de rangs. Pour décoder, on recule d'autant.", cesar],
    ["magiques", "Les carrés magiques", "Chaque ligne, chaque colonne et chaque diagonale a le même total. Dans un carré de 3 sur 3, ce total vaut trois fois le nombre du centre.", magiques],
  ]],
  ["Se déplacer sur un plan", [
    ["distance-points", "La distance entre deux points", "Compte l'écart à l'horizontale et l'écart à la verticale : ce sont les deux petits côtés d'un triangle rectangle. La distance est le grand côté.", distances],
    ["translations", "Faire glisser une figure", "Vers la droite, le premier nombre augmente. Vers le haut, c'est le second. Tous les points d'une figure glissent de la même façon.", translations],
  ]],
  ["Cercles et pointes", [
    ["arcs", "Les parts de cercle", "Un tour complet fait 360°. Une part de 90° est donc un quart du cercle, de son tour comme de son aire.", arcs],
    ["pyramides", "Pyramides et cônes", "Multiplie l'aire de la base par la hauteur, puis divise par 3.", pyramidesJustes],
  ]],
  ["Des machines simples", [
    ["engrenages", "Les engrenages", "Deux roues qui se touchent font passer le même nombre de dents. La plus petite tourne donc plus vite, et dans l'autre sens.", engrenages],
    ["leviers", "La balançoire à bascule", "Multiplie chaque masse par sa distance au centre. Si les deux résultats sont égaux, c'est l'équilibre.", leviers],
    ["pentes", "La pente d'une route", "Une pente de 8 % monte de 8 m quand on avance de 100 m à l'horizontale.", pentes],
  ]],
  ["Décrire un groupe", [
    ["quartiles", "Les quartiles", "La médiane coupe la liste en deux moitiés. Le premier quartile est au milieu de la moitié du bas, le troisième au milieu de celle du haut.", quartiler],
  ]],
];
