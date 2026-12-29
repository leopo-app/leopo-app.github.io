// Pourquoi cette réponse ? Les explications des unités de maths-ter.js.
import { T } from "./outils.js";
import { arrondi } from "./maths-base.js";
import { lettre, rangDe, quartiles } from "./maths-ter.js";

const m = (n) => String(arrondi(n)), op = (a, signe, b, r) => `${m(a)} ${signe} ${m(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);
const nombres = (s) => s.split(", ").map(Number), point = (s) => s.slice(1, -1).replaceAll("−", "-").split(", ").map(Number);

/** Les lettres une à une, de la première à la dernière. */
const avancer = (de, k) => T("Avance d'une lettre à la fois : {l}.", { l: Array.from({ length: k + 1 }, (_, j) => lettre(rangDe(de) + j)).join(", ") });
const reculer = (de, k) => T("Recule d'une lettre à la fois : {l}.", { l: Array.from({ length: k + 1 }, (_, j) => lettre(rangDe(de) - j)).join(", ") });
const ecart = (a, b) => { const [x, y] = [rangDe(a) + 1, rangDe(b) + 1]; return [T("Donne son rang à chaque lettre : {a} est la numéro {x} et {b} la numéro {y}.", { a, x, b, y }), y > x ? moins(y, x) : `${y} + 26 − ${x} = ${y + 26 - x}`]; };
const TROIS = T("Dans un carré de 3 sur 3, le total vaut trois fois le nombre du centre.");
function distance(v) {
  const [x, y] = point(v.a), [u, w] = point(v.b), a = Math.abs(u - x), b = Math.abs(w - y);
  return [T("Écart à l'horizontale : {a}. Écart à la verticale : {b}.", { a, b }), ...grandCote(a, b)];
}
const grandCote = (a, b) => [T("C'est le grand côté d'un triangle rectangle."), `${a}² + ${b}² = ${a * a + b * b}`, `√${a * a + b * b} = ${Math.sqrt(a * a + b * b)}`];
const deplacement = (p, q) => { const [x, y] = point(p), [u, w] = point(q); return T("De {p} à {q}, le premier nombre change de {a} et le second de {b}.", { p, q, a: signe(u - x), b: signe(w - y) }); };
const signe = (n) => (n < 0 ? `−${-n}` : `+${n}`);
/** Une addition ou une soustraction, avec le bon signe devant un nombre négatif. */
const bouger = (x, d) => `${x < 0 ? `−${-x}` : x} ${d < 0 ? "−" : "+"} ${Math.abs(d)} = ${x + d < 0 ? `−${-(x + d)}` : x + d}`;
const glisser = (sx, sy) => (x, { p, a, b }) => [T("Vers la droite, le premier nombre augmente ; vers la gauche, il diminue. Vers le haut, le second augmente ; vers le bas, il diminue."), bouger(point(p)[0], sx * a), bouger(point(p)[1], sy * b)];
const difference = (a, b) => `${b < 0 ? `−${-b}` : b} ${a < 0 ? "+" : "−"} ${Math.abs(a)} = ${b - a}`;
const PART = T("Un tour complet fait 360°. Cherche quelle part du tour représente cet angle."), part = (t, a) => [PART, divise(360, a), divise(t, 360 / a)];
const TIERS = T("Une pyramide ou un cône remplit le tiers d'un prisme ou d'un cylindre de même base et de même hauteur."), pointe = (x, { s, t }) => [TIERS, fois(s, t), divise(s * t, 3)];
const DENTS = T("Les deux roues font passer le même nombre de dents."), EQUILIBRE = T("À l'équilibre, masse × distance donne le même résultat des deux côtés.");
const moitie = (l, haut) => { const x = nombres(l), n = (x.length - 1) / 2; return (haut ? x.slice(n + 1) : x.slice(0, n)).join(", "); };
const bas = (l) => T("Moitié du bas : {l}. Le premier quartile est au milieu : {q}.", { l: moitie(l), q: quartiles(nombres(l))[0] }), haut = (l) => T("Moitié du haut : {l}. Le troisième quartile est au milieu : {q}.", { l: moitie(l, true), q: quartiles(nombres(l))[1] });
const COUPE = T("Enlève le nombre du milieu : il reste deux moitiés.");

export const TER = {
  // Codes et carrés
  "Dans ce code, chaque lettre avance de {k} rangs dans l'alphabet. Après Z, on recommence à A. Comment s'écrit la lettre {x} ?": (ex, { k, x }) => [avancer(x, k)],
  "Dans ce code, chaque lettre avance de {k} rangs dans l'alphabet. Après Z, on recommence à A. Tu lis {x}. Quelle lettre est cachée ?": (ex, { k, x }) => [reculer(x, k)],
  "Dans un code, toutes les lettres avancent du même nombre de rangs. Après Z, on recommence à A. {a} s'écrit {b}. Comment s'écrit {c} ?": (x, { a, b, c }) => [...ecart(a, b), avancer(c, (rangDe(b) - rangDe(a) + 26) % 26)],
  "Dans un code, toutes les lettres avancent du même nombre de rangs. Après Z, on recommence à A. {a} s'écrit {b}. De combien de rangs avancent-elles ?": (x, { a, b }) => ecart(a, b),
  "Dans un carré magique, toutes les lignes ont le même total. Une ligne contient {l}. Une autre contient {x}. Quel nombre remplace □ ?": (ex, { l, x }) => { const t = nombres(l), s = t[0] + t[1] + t[2], r = x.split(", ").filter((n) => n !== "□").map(Number); return [T("Calcule d'abord le total d'une ligne."), `${t.join(" + ")} = ${s}`, `${s} − ${r[0]} − ${r[1]} = ${s - r[0] - r[1]}`]; },
  "Dans un carré magique de 3 sur 3, le nombre du centre est {c}. Quel est le total de chaque ligne ?": (x, { c }) => [TROIS, fois(3, c)],
  "Dans un carré magique de 3 sur 3, le total de chaque ligne est {s}. Quel nombre est au centre ?": (x, { s }) => [TROIS, divise(s, 3)],
  "Un carré magique de 3 sur 3 contient une fois chaque nombre de {a} à {b}. Quel est le total de chaque ligne ?": (x, { a }) => { const l = Array.from({ length: 9 }, (_, k) => a + k), s = 9 * (a + 4); return [T("Additionne tous les nombres, puis partage le total entre les trois lignes."), `${l.join(" + ")} = ${s}`, divise(s, 3)]; },
  // Se déplacer sur un plan
  "Quelle distance y a-t-il entre les points {a} et {b} ?": (x, v) => distance(v),
  "Ces deux points sont sur la même ligne droite, horizontale ou verticale : {a} et {b}. Quelle distance y a-t-il entre eux ?": (x, { a, b }) => { const [p, q] = [point(a), point(b)], k = p[0] === q[0] ? 1 : 0; return [T("Un seul des deux nombres change. Cherche de combien."), difference(p[k], q[k])]; },
  "Un bateau avance de {a} km vers l'est, puis de {b} km vers le nord. À combien de kilomètres est-il de son départ, en ligne droite ?": (x, { a, b }) => grandCote(a, b),
  "Un point est en {p}. Il glisse de {a} vers la droite et de {b} vers le haut. Où arrive-t-il ?": glisser(1, 1), "Un point est en {p}. Il glisse de {a} vers la droite et de {b} vers le bas. Où arrive-t-il ?": glisser(1, -1),
  "Un point est en {p}. Il glisse de {a} vers la gauche et de {b} vers le haut. Où arrive-t-il ?": glisser(-1, 1), "Un point est en {p}. Il glisse de {a} vers la gauche et de {b} vers le bas. Où arrive-t-il ?": glisser(-1, -1),
  "Un point glisse de {p} à {q}. Un autre point part de {r} et fait le même déplacement. Où arrive-t-il ?": (x, { p, q, r }) => { const [a, b, c] = [p, q, r].map(point); return [deplacement(p, q), bouger(c[0], b[0] - a[0]), bouger(c[1], b[1] - a[1])]; },
  "Une figure glisse sans tourner. Un de ses points va de {p} à {q}. De combien avance-t-elle vers la droite ?": (x, { p, q }) => [T("Regarde seulement le premier nombre."), difference(point(p)[0], point(q)[0])],
  "Une figure glisse sans tourner. Un de ses points va de {p} à {q}. De combien avance-t-elle vers le haut ?": (x, { p, q }) => [T("Regarde seulement le second nombre."), difference(point(p)[1], point(q)[1])],
  // Cercles et pointes
  "Le tour d'un cercle mesure {c} cm. Un arc correspond à un angle de {a}° au centre. Combien de centimètres mesure cet arc ?": (x, { c, a }) => part(c, a),
  "L'aire d'un disque est de {s} cm². Quelle est l'aire d'une part dont l'angle est de {a}°, en cm² ?": (x, { s, a }) => part(s, a),
  "Un arc correspond à un angle de {a}° au centre et mesure {l} cm. Combien de centimètres mesure le tour complet du cercle ?": (x, { a, l }) => [PART, divise(360, a), fois(l, 360 / a)],
  "Tu coupes une pizza ronde en {n} parts égales. Quel est l'angle de chaque part, en degrés ?": (x, { n }) => [T("Partage les 360° du tour complet."), divise(360, n)],
  "La base d'une pyramide a une aire de {s} cm². Sa hauteur est de {t} cm. Quel est son volume, en cm³ ?": pointe, "La base d'un cône a une aire de {s} cm². Sa hauteur est de {t} cm. Quel est son volume, en cm³ ?": pointe,
  "La base d'une pyramide est un carré de {c} cm de côté. Sa hauteur est de {t} cm. Quel est son volume, en cm³ ?": (x, { c, t }) => [T("Calcule d'abord l'aire de la base."), fois(c, c), `${c * c} × ${t} ÷ 3 = ${(c * c * t) / 3}`],
  "Un cylindre et un cône ont la même base et la même hauteur. Le volume du cylindre est de {v} cm³. Quel est celui du cône, en cm³ ?": (x, { v }) => [TIERS, divise(v, 3)],
  "Une pyramide a un volume de {v} cm³. L'aire de sa base est de {s} cm². Quelle est sa hauteur, en centimètres ?": (x, { v, s }) => [T("Fais le chemin inverse : multiplie le volume par 3, puis divise par l'aire de la base."), fois(v, 3), divise(v * 3, s)],
  // Des machines simples
  "Une roue de {a} dents entraîne une roue de {b} dents. La première fait {n} tours. Combien de tours fait la seconde ?": (x, { a, b, n }) => [DENTS, fois(a, n), divise(a * n, b)],
  "Une roue de {a} dents fait {n} tours. Pendant ce temps, la roue qu'elle entraîne en fait {k}. Combien de dents a cette seconde roue ?": (x, { a, n, k }) => [DENTS, fois(a, n), divise(a * n, k)],
  "Des roues dentées se suivent en ligne, et chacune entraîne la suivante. Dans quel sens tourne la roue numéro {n} ?": (x, { n }) => [T("Le sens change à chaque roue."), n % 2 ? T("Les roues impaires (1, 3, 5…) tournent dans le même sens que la première.") : T("Les roues paires (2, 4, 6…) tournent dans l'autre sens.")],
  "Un vélo a un plateau de {a} dents et un pignon de {b} dents. Combien de tours fait la roue arrière quand tu fais {n} tours de pédale ?": (x, { a, b, n }) => [T("À chaque tour de pédale, la chaîne passe sur toutes les dents du plateau. La roue arrière tourne avec le pignon."), divise(a, b), fois(n, a / b)],
  "Sur une balançoire à bascule, une personne de {a} kg est assise à {d} m du centre. À combien de mètres du centre une personne de {b} kg doit-elle s'asseoir, de l'autre côté, pour l'équilibre ?": (x, { a, d, b }) => [EQUILIBRE, fois(a, d), divise(a * d, b)],
  "Une balançoire à bascule est en équilibre. À gauche, il y a {a} kg à {d} m du centre. À droite, quelqu'un est assis à {e} m du centre. Combien de kilogrammes pèse cette personne ?": (x, { a, d, e }) => [EQUILIBRE, fois(a, d), divise(a * d, e)],
  "Une balançoire à bascule porte {a} kg à gauche, à {d} m du centre, et {b} kg à droite, à {f} m du centre. De quel côté descend-elle ?": (x, { a, d, b, f }) => [T("Multiplie chaque masse par sa distance au centre. Le côté du plus grand résultat descend."), fois(a, d), fois(b, f)],
  "Une route a une pente de {p} %. De combien de mètres monte-t-elle quand on avance de {d} m à l'horizontale ?": (x, { p, d }) => [T("La pente dit de combien on monte pour 100 m à l'horizontale."), `${d} × ${p} ÷ 100 = ${(d * p) / 100}`],
  "Une route monte de {m} m quand on avance de {d} m à l'horizontale. Quelle est sa pente, en % ?": (x, v) => [T("Divise la montée par la distance à l'horizontale, puis multiplie par 100."), `${v.m} ÷ ${v.d} × 100 = ${arrondi((v.m / v.d) * 100)}`],
  "Une rampe doit monter de {m} cm avec une pente de {p} %. Quelle longueur faut-il à l'horizontale, en centimètres ?": (x, v) => [T("Divise la montée par la pente, puis multiplie par 100."), `${v.m} ÷ ${v.p} × 100 = ${(v.m * 100) / v.p}`],
  // Décrire un groupe
  "Voici des nombres rangés : {l}. Quel est le premier quartile ?": (x, { l }) => [COUPE, bas(l)],
  "Voici des nombres rangés : {l}. Quel est le troisième quartile ?": (x, { l }) => [COUPE, haut(l)],
  "Voici des nombres rangés : {l}. Quel est l'écart entre le premier et le troisième quartile ?": (x, { l }) => { const [a, b] = quartiles(nombres(l)); return [bas(l), haut(l), moins(b, a)]; },
};
