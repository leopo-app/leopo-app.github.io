// Nombres parfaits, décimaux sans fin, règle du pair et de l'impair, motifs, estimations, triangles, enclos, paraboles, orage et moitiés : la suite du cours de maths.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { nombre } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") }, probleme = (question, r) => nombre(question, r, resous), dire = (consigne, r) => nombre(null, r, { consigne });

/* ---------- Des nombres étonnants ---------- */

export const diviseurs = (n) => Array.from({ length: n }, (_, k) => k + 1).filter((d) => n % d === 0);
/** La somme des diviseurs, sans le nombre lui-même. */
export const reste = (n) => diviseurs(n).slice(0, -1).reduce((a, b) => a + b, 0);
function parfaits(h, niveau, i) {
  const n = entre(h, 4, 24 + niveau * 12), l = diviseurs(n), s = reste(n);
  if (i % 4 === 0) return l.length < 4 ? null : probleme(T("Additionne tous les diviseurs de {n}, sauf {n} lui-même. Combien obtiens-tu ?", { n }), s);
  if (i % 4 === 1) { const k = tirer(h, l.slice(1, -1)); return l.length < 5 || k * k === n ? null : dire(T("Voici les diviseurs de {n} : {l}. Quel nombre remplace □ ?", { n, l: l.map((d) => (d === k ? "□" : d)).join(", ") }), k); }
  if (i % 4 === 2) { const p = tirer(h, [6, 28, 496].slice(0, 2 + (niveau > 1))); return qcm(h, { consigne: T("Un nombre est parfait s'il est égal à la somme de ses autres diviseurs. Lequel de ces nombres est parfait ?"), bonne: p, leurres: melanger(h, Array.from({ length: 12 }, () => (p > 99 ? 10 * entre(h, 20, 60) : entre(h, 5, 40))).filter((x) => reste(x) !== x)) }); }
  return s < n + 2 ? null : probleme(T("Additionne tous les diviseurs de {n}, sauf {n} lui-même. De combien le total dépasse-t-il {n} ?", { n }), s - n);
}
/** Des fractions dont les chiffres après la virgule tournent en rond : [écriture, groupe qui revient]. */
export const RONDES = [["2/11", "18"], ["5/11", "45"], ["7/11", "63"], ["5/37", "135"], ["8/37", "216"], ["1/7", "142857"], ["2/7", "285714"]];
function sansFin(h, niveau, i) {
  const c = entre(h, 2, 8), d = entre(h, 1, 6);
  if (i % 4 === 0) return dire(T("Le nombre 0,{c}{c}{c}… ne s'arrête jamais : le {c} revient toujours. On peut l'écrire □/9. Quel nombre remplace □ ?", { c }), c);
  if (i % 4 === 1) { const p = entre(h, 12, 98); return p % 11 ? dire(T("Le nombre 0,{p}{p}{p}… ne s'arrête jamais : {p} revient toujours. On peut l'écrire □/99. Quel nombre remplace □ ?", { p }), p) : null; }
  if (i % 4 === 2) return c + d > 8 ? null : dire(T("Additionne 0,{c}{c}{c}… et 0,{d}{d}{d}…, qui ne s'arrêtent jamais. Le total s'écrit □/9. Quel nombre remplace □ ?", { c, d }), c + d);
  const [f, g] = tirer(h, RONDES.slice(0, 5 + (niveau > 0 ? 2 : 0))), n = entre(h, g.length + 1, 12 + niveau * 12);
  return dire(T("Quand on écrit {f} avec une virgule, on trouve 0,{g}{g}… et le groupe {g} revient sans fin. Quel est le chiffre numéro {n} après la virgule ?", { f, g, n }), Number(g[(n - 1) % g.length]));
}
/** Pair : la moitié. Impair : trois fois, plus un. */
export const suivant = (n) => (n % 2 ? 3 * n + 1 : n / 2);
export const trajet = (n, k = Infinity) => { const l = [n]; while (l.length <= k && (l.at(-1) !== 1 || k < Infinity)) l.push(suivant(l.at(-1))); return l; };
function pairImpair(h, niveau, i) {
  const n = entre(h, 3, 12 + niveau * 8), l = trajet(n);
  if (i % 4 === 0) return probleme(T("Une règle : divise un nombre pair par 2 ; multiplie un nombre impair par 3, puis ajoute 1. Tu pars de {n}. Quel nombre obtiens-tu ?", { n }), suivant(n));
  if (i % 4 === 1) return l.length > 9 + niveau * 2 ? null : probleme(T("Une règle : divise un nombre pair par 2 ; multiplie un nombre impair par 3, puis ajoute 1. Tu pars de {n} et tu recommences jusqu'à 1. Combien d'étapes te faut-il ?", { n }), l.length - 1);
  if (i % 4 === 2) return l.length > 12 + niveau * 2 || Math.max(...l) === n ? null : probleme(T("Une règle : divise un nombre pair par 2 ; multiplie un nombre impair par 3, puis ajoute 1. Tu pars de {n} et tu recommences jusqu'à 1. Quel est le plus grand nombre du trajet ?", { n }), Math.max(...l));
  const k = entre(h, 2, 3 + niveau); return l.length <= k ? null : probleme(T("Une règle : divise un nombre pair par 2 ; multiplie un nombre impair par 3, puis ajoute 1. Tu pars de {n}. Quel nombre obtiens-tu après {k} étapes ?", { n, k }), l[k]);
}

/* ---------- Prévoir et estimer ---------- */

const LAMPES = [T("Rouge"), T("Bleue")], FEUX = [T("Vert"), T("Jaune"), T("Rouge")];
function motifsRepetes(h, niveau, i) {
  const a = entre(h, 2, 3 + niveau), b = entre(h, 2, 3 + niveau), m = a + b, q = entre(h, 2, 5 + niveau * 4), r = entre(h, 1, m - 1);
  if (i % 4 === 0) { const n = m * q + r; return qcm(h, { consigne: T("Une guirlande répète toujours {a} lampes rouges, puis {b} lampes bleues. De quelle couleur est la lampe numéro {n} ?", { a, b, n }), bonne: LAMPES[Number(r > a)], leurres: LAMPES, ordre: true }); }
  if (i % 4 === 1) { const s = entre(h, 0, a); return probleme(T("Une guirlande répète toujours {a} lampes rouges, puis {b} lampes bleues. Combien de lampes rouges y a-t-il parmi les {n} premières ?", { a, b, n: m * q + s }), a * q + s); }
  if (i % 4 === 2) return probleme(T("Une guirlande de {n} lampes répète toujours le même motif de {m} lampes. Combien de lampes viennent après le dernier motif complet ?", { n: m * q + r, m }), r);
  const v = 5 * entre(h, 4, 7), j = 5, o = 5 * entre(h, 4, 7), t = v + j + o, dans = tirer(h, [[1, v - 1], [v + 1, v + j - 1], [v + j + 1, t - 1]].map(([x, y]) => entre(h, x, y)));
  return qcm(h, { consigne: T("Un feu reste vert {v} s, puis jaune {j} s, puis rouge {o} s, et il recommence. Il vient de passer au vert. Quelle est sa couleur dans {n} s ?", { v, j, o, n: t * entre(h, 1, 2 + niveau) + dans }), bonne: FEUX[dans < v ? 0 : dans < v + j ? 1 : 2], leurres: FEUX, ordre: true });
}
function estimer(h, niveau, i) {
  const k = entre(h, 2, 6 + niveau), r = entre(h, 3, 6 + niveau * 2);
  if (i % 4 === 0) { const m = 5 * entre(h, 4, 10 + niveau * 2); return probleme(T("Dans un lac, tu marques {m} poissons, puis tu les relâches. Plus tard, tu pêches {n} poissons : {k} sont marqués. Combien de poissons y a-t-il environ dans le lac ?", { m, n: k * r, k }), m * r); }
  if (i % 4 === 1) { const n = 10 * entre(h, 2, 5), q = entre(h, 3, 9 + niveau * 6), o = entre(h, 5, n - 5); return probleme(T("On interroge {n} personnes : {k} préfèrent le train. Le village compte {t} habitants. Combien préfèrent le train, environ ?", { n, k: o, t: n * q }), o * q); }
  if (i % 4 === 2) { const l = entre(h, 3, 5), p = entre(h, 7, 12), t = entre(h, 20, 40); return probleme(T("Tu comptes {k} mots dans {n} lignes. La page a {t} lignes. Combien de mots contient-elle, environ ?", { k: p * l, n: l, t }), p * t); }
  const a = entre(h, 4, 10), d = entre(h, 2, 4), t = 100 * entre(h, 2, 9 + niveau * 3); return probleme(T("Sur une photo, tu comptes {k} personnes dans un carré de {a} m². La place mesure {t} m². Combien de personnes y a-t-il environ sur la place ?", { k: a * d, a, t }), d * t);
}

/* ---------- Des figures et des courbes ---------- */

const ferme = ([a, b, c]) => a + b > c;
function troisCotes(h, niveau, i) {
  const a = entre(h, 3, 8 + niveau * 3), b = entre(h, 3, 8 + niveau * 3);
  if (i % 5 === 0) return probleme(T("Deux côtés d'un triangle mesurent {a} cm et {b} cm. Le troisième mesure un nombre entier de centimètres. Quelle est sa plus grande longueur possible, en cm ?", { a, b }), a + b - 1);
  if (a === b) return null;
  if (i % 5 === 1) return probleme(T("Deux côtés d'un triangle mesurent {a} cm et {b} cm. Le troisième mesure un nombre entier de centimètres. Quelle est sa plus petite longueur possible, en cm ?", { a, b }), Math.abs(a - b) + 1);
  if (i % 5 === 2) return probleme(T("Deux côtés d'un triangle mesurent {a} cm et {b} cm. Le troisième mesure un nombre entier de centimètres. Combien de longueurs sont possibles ?", { a, b }), 2 * Math.min(a, b) - 1);
  if (i % 5 === 3) {
    const trois = () => [entre(h, 2, 7 + niveau * 2), entre(h, 2, 7 + niveau * 2), entre(h, 5, 12 + niveau * 3)].sort((x, y) => x - y), l = Array.from({ length: 30 }, trois), bon = l.find(ferme);
    return bon && qcm(h, { consigne: T("Avec quelles longueurs, en centimètres, peut-on construire un triangle ?"), bonne: bon.join(" – "), leurres: l.filter((x) => !ferme(x)).map((x) => x.join(" – ")) });
  }
  const c = entre(h, 2, 6 + niveau), d = 2 * c + entre(h, 0, 5); return probleme(T("Un triangle a deux côtés égaux. L'un de ses côtés mesure {c} cm, un autre {d} cm. Combien de centimètres mesure le troisième ?", { c, d }), d);
}
function enclos(h, niveau, i) {
  const s = entre(h, 3, 9 + niveau * 2);
  if (i % 5 === 0) return probleme(T("Avec {p} m de clôture, tu fais le tour d'un terrain rectangulaire. Quelle est sa plus grande aire possible, en m² ?", { p: 4 * s }), s * s);
  if (i % 5 === 1) return probleme(T("Un terrain rectangulaire a une aire de {a} m². Pour en faire le tour, combien de mètres de clôture te faut-il au minimum ?", { a: s * s }), 4 * s);
  if (i % 5 === 2) return probleme(T("Avec {p} m de clôture, tu fais le tour d'un terrain rectangulaire. Chaque côté mesure un nombre entier de mètres. Quelle est sa plus grande aire possible, en m² ?", { p: 4 * s + 2 }), s * (s + 1));
  if (i % 5 === 3) return probleme(T("Un terrain rectangulaire touche un long mur : ce côté n'a pas besoin de clôture. Tu as {p} m de clôture pour les trois autres. Quelle est la plus grande aire possible, en m² ?", { p: 4 * s }), 2 * s * s);
  const e = entre(h, 1, Math.min(4, s - 2)); return probleme(T("Un rectangle mesure {a} m sur {b} m. Un carré a le même périmètre. De combien de mètres carrés l'aire du carré est-elle plus grande ?", { a: s + e, b: s - e }), e * e);
}
function paraboles(h, niveau, i) {
  const a = entre(h, 2, 6 + niveau), b = entre(h, 1, 9 + niveau), x = entre(h, 2, 5 + niveau), e = `(x − ${a})² + ${b}`;
  if (i % 5 === 0) { const c = entre(h, 1, 5), y = x * x - c * x + b; return y < 1 || c < 2 ? null : dire(T("Combien vaut {e} quand x = {x} ?", { e: `x² − ${c}x + ${b}`, x }), y); }
  if (i % 5 === 1) return dire(T("Quelle est la plus petite valeur possible de {e} ?", { e }), b);
  if (i % 5 === 2) return dire(T("Pour quelle valeur de x ce calcul donne-t-il le plus petit résultat : {e} ?", { e }), a);
  const d = entre(h, 1, a - 1);
  if (i % 5 === 3) return probleme(T("Une parabole en forme de U passe à la même hauteur quand x = {a} et quand x = {b}. Pour quelle valeur de x est-elle au plus bas ?", { a: a - d, b: a + d }), a);
  return probleme(T("Une parabole en forme de U est au plus bas quand x = {m}. Elle passe à une certaine hauteur quand x = {a}. Pour quelle autre valeur de x repasse-t-elle à cette hauteur ?", { m: a, a: a - d }), a + d);
}

/* ---------- Dans la nature ---------- */

function orage(h, niveau, i) {
  const n = entre(h, 2, 8 + niveau * 2);
  if (i % 4 === 0) return probleme(T("Le son parcourt environ 340 m par seconde. Tu entends le tonnerre {n} s après l'éclair. À combien de mètres est l'orage, environ ?", { n }), 340 * n);
  if (i % 4 === 1) return probleme(T("Le son parcourt environ 340 m par seconde. L'orage est à {d} m. Combien de secondes passent entre l'éclair et le tonnerre, environ ?", { d: 340 * n }), n);
  if (i % 4 === 2) { const k = entre(h, 1, 3 + niveau * 2); return probleme(T("Le son parcourt environ 340 m par seconde. Tu cries vers une falaise et l'écho revient {n} s plus tard. À combien de mètres est la falaise, environ ?", { n: 2 * k }), 340 * k); }
  const b = entre(h, 2, 5 + niveau), a = b + entre(h, 2, 4 + niveau); return probleme(T("Le son parcourt environ 340 m par seconde. Entre l'éclair et le tonnerre, tu comptes {a} s. Un peu plus tard, tu comptes {b} s. De combien de mètres l'orage s'est-il rapproché, environ ?", { a, b }), 340 * (a - b));
}
function moities(h, niveau, i) {
  const k = entre(h, 2, 3 + Math.min(2, niveau)), r = entre(h, 2, 6 + niveau * 2), u = entre(h, 2, 6 + niveau), m = r * 2 ** k;
  if (i % 4 === 0) return probleme(T("Une substance perd la moitié de sa masse toutes les {u} heures. Au départ, il y en a {m} g. Combien de grammes en reste-t-il après {t} heures ?", { u, m, t: u * k }), r);
  if (i % 4 === 1) return probleme(T("Une substance perd la moitié de sa masse toutes les {u} heures. Au départ, il y en a {m} g. Après combien d'heures en reste-t-il {r} g ?", { u, m, r }), u * k);
  if (i % 4 === 2) return probleme(T("Une substance perd la moitié de sa masse toutes les {u} heures. Après {t} heures, il en reste {r} g. Combien de grammes y en avait-il au départ ?", { u, t: u * k, r }), m);
  return probleme(T("À chaque rebond, une balle remonte à la moitié de sa hauteur. Tu la lâches de {m} cm. À combien de centimètres monte-t-elle au rebond numéro {k} ?", { m, k }), r);
}

export const SECTIONS_SEXIES = [
  ["Des nombres étonnants", [
    ["parfaits", "Les nombres parfaits", "Les diviseurs de 6 sont 1, 2, 3 et 6. Sans le 6, leur somme fait 1 + 2 + 3 = 6 : c'est un nombre parfait. Le suivant est 28.", parfaits],
    ["sans-fin", "Les décimaux sans fin", "1 ÷ 9 = 0,111… et le 1 revient toujours. Donc 0,222… = 2/9 et 0,777… = 7/9. Avec deux chiffres qui reviennent, on divise par 99.", sansFin],
    ["pair-impair", "Pair ou impair ?", "Divise un nombre pair par 2. Multiplie un nombre impair par 3, puis ajoute 1. En recommençant, on semble toujours arriver à 1, mais personne n'a su le prouver.", pairImpair],
  ]],
  ["Prévoir et estimer", [
    ["motifs-repetes", "Les motifs qui se répètent", "Pour savoir où tu en es, enlève tous les motifs complets. Ce qui reste te donne la place dans le motif.", motifsRepetes],
    ["estimer", "Estimer sans tout compter", "Compte une petite partie, puis agrandis. S'il y a 20 mots dans 2 lignes, il y en a environ 100 dans 10 lignes.", estimer],
  ]],
  ["Des figures et des courbes", [
    ["trois-cotes", "Fermer un triangle", "Pour fermer un triangle, le plus grand côté doit être plus court que les deux autres mis bout à bout.", troisCotes],
    ["enclos", "Le plus grand enclos", "Avec la même longueur de clôture, le carré est le rectangle qui a la plus grande aire.", enclos],
    ["paraboles", "Les paraboles", "La courbe de y = x² a la forme d'un U : c'est une parabole. Elle est symétrique, et son point le plus bas est au milieu.", paraboles],
  ]],
  ["Dans la nature", [
    ["orage", "L'éclair et l'écho", "On voit l'éclair tout de suite, mais le son parcourt environ 340 m par seconde. Un écho, lui, fait l'aller et le retour.", orage],
    ["demi-vies", "Moitié après moitié", "Après une moitié, on divise par 2. Après deux moitiés, par 4. Après trois moitiés, par 8.", moities],
  ]],
];
