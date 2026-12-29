// Critères de division, calculs malins, doublements, trajets, gains moyens, essence, mélanges et rencontres : la septième partie du cours de maths. Mêmes règles que maths.js.
import { T, entre, tirer, qcm } from "./outils.js";
import { arrondi, nombre } from "./maths-base.js";
import { puissance } from "./maths-encore.js";

const resous = { consigne: T("Résous le problème") }, probleme = (question, r) => nombre(question, r, resous), dire = (consigne, r) => nombre(null, r, { consigne });

/* ---------- Les chiffres d'un nombre ---------- */

export const sommeChiffres = (n) => [...String(n)].reduce((s, c) => s + Number(c), 0);
function divisibilite(h, niveau, i) {
  const n = entre(h, 100, niveau ? 9999 : 999);
  if (i % 4 === 0) {
    const k = tirer(h, niveau ? [3, 4, 6, 9] : [3, 9]), bons = n - (n % k) + k, faux = [];
    while (faux.length < 3) { const x = bons + entre(h, -60, 60); if (x % k && x > 99 && !faux.includes(x)) faux.push(x); }
    return qcm(h, { consigne: T("Quel nombre se divise exactement par {k} ?", { k }), bonne: bons, leurres: faux });
  }
  if (i % 4 === 1) { // un seul chiffre convient, sauf si 0 et 9 conviennent tous les deux
    const s = String(n), p = entre(h, 1, s.length - 1), reste = (sommeChiffres(n) - Number(s[p])) % 9;
    return reste ? dire(T("Quel chiffre remplace □ pour que {x} se divise exactement par 9 ?", { x: `${s.slice(0, p)}□${s.slice(p + 1)}` }), 9 - reste) : null;
  }
  if (i % 4 === 2) return dire(T("On divise {n} par 9. Quel est le reste ?", { n }), n % 9);
  const k = entre(h, 3, 9), m = entre(h, 20, 50 + niveau * 50);
  return dire(T("Combien de nombres de 1 à {n} se divisent exactement par {k} ?", { n: m, k }), Math.floor(m / k));
}
function dernierChiffre(h, niveau, i) {
  const a = entre(h, 12, 99 + niveau * 300), b = entre(h, 12, 99 + niveau * 100);
  if (i % 4 === 0) return a % 10 && b % 10 ? dire(T("Quel est le dernier chiffre de {a} × {b} ?", { a, b }), (a * b) % 10) : null;
  if (i % 4 === 1) { const p = tirer(h, [2, 3, 7, 8]), n = entre(h, 3, 6 + niveau * 3); return dire(T("Quel est le dernier chiffre de {x} ?", { x: puissance(p, n) }), Number(BigInt(p) ** BigInt(n) % 10n)); }
  if (i % 4 === 2) {
    const x = entre(h, 2, 9), y = entre(h, 2, 9), u = entre(h, 1, 2 + Math.min(1, niveau)), v = entre(h, 1, 2 + Math.min(1, niveau));
    return (x * y) % 10 ? dire(T("Combien de zéros y a-t-il à la fin du résultat de {a} × {b} ?", { a: x * 10 ** u, b: y * 10 ** v }), u + v) : null;
  }
  const c = entre(h, 12, 99 + niveau * 200);
  return dire(T("Quel est le dernier chiffre de {a} + {b} + {c} ?", { a, b, c }), (a + b + c) % 10);
}

/* ---------- Calculer plus vite ---------- */

const ASTUCE = { consigne: T("Calcule de tête, avec une astuce") };
function malin(h, niveau, i) {
  if (i % 4 === 0) { const m = entre(h, 2, 4 + niveau * 2) * 10, d = entre(h, 1, 2 + niveau); return nombre([m - d, "×", m + d], m * m - d * d, ASTUCE); }
  if (i % 4 === 1) { const a = entre(h, 3, 25 + niveau * 20); return nombre([a, "×", tirer(h, niveau ? [99, 101] : [99])], 0, ASTUCE); }
  if (i % 4 === 2) return nombre([entre(h, 2, 12 + niveau * 8) * 4, "×", 25], 0, ASTUCE);
  const a = entre(h, 1, 5 + niveau) * 10 + 5;
  return nombre([a, "×", a], a * a, ASTUCE);
}
const calculMalin = (h, niveau, i) => { const x = malin(h, niveau, i), r = x.question[0] * x.question[2]; return { ...x, reponse: r, attendu: r }; };
function doublements(h, niveau, i) {
  const n = entre(h, 2, 4 + niveau), a = entre(h, 2, 6 + niveau * 2);
  if (i % 4 === 0) return probleme(T("Il y a {a} bactéries. Leur nombre double toutes les heures. Combien y en a-t-il après {n} heures ?", { a: a * 5, n }), a * 5 * 2 ** n);
  if (i % 4 === 1) { const j = entre(h, 8, 20 + niveau * 10); return probleme(T("Des nénuphars couvrent deux fois plus de surface chaque jour. Le jour {n}, tout l'étang est couvert. Quel jour la moitié de l'étang était-elle couverte ?", { n: j }), j - 1); }
  if (i % 4 === 2) return probleme(T("Un réservoir contient {a} L d'eau. Chaque heure, il en perd la moitié. Combien de litres reste-t-il après {n} heures ?", { a: a * 2 ** n, n }), a);
  const d = entre(h, 3, 8 + niveau), s = a * 100;
  return probleme(T("Un placement de {a} $ double tous les {d} ans. Dans combien d'années vaudra-t-il {b} $ ?", { a: s, d, b: s * 2 ** n }), d * n);
}
/** Le nombre de façons de choisir k places parmi n. */
const choix = (n, k) => { let r = 1; for (let j = 1; j <= k; j++) r = (r * (n - k + j)) / j; return r; };
function trajets(h, niveau, i) {
  const a = entre(h, 2, 4 + niveau), b = entre(h, 1, niveau > 1 ? 3 : 2);
  if (i % 4 === 0) return b <= a ? probleme(T("Dans une ville en quadrillage, tu dois avancer de {a} rues vers l'est et de {b} vers le nord. Combien de trajets sans détour y a-t-il ?", { a, b }), choix(a + b, b)) : null;
  if (i % 4 === 1) return probleme(T("Il y a {a} chemins de la maison au parc et {b} du parc à l'école. De combien de façons peux-tu aller de la maison à l'école en passant par le parc ?", { a, b: b + 1 }), a * (b + 1));
  if (i % 4 === 2) { const n = entre(h, 3, 6 + niveau); let [x, y] = [1, 1]; for (let k = 1; k < n; k++) [x, y] = [y, x + y]; return probleme(T("Tu montes un escalier de {n} marches. À chaque pas, tu montes une ou deux marches. De combien de façons peux-tu arriver en haut ?", { n }), y); }
  const n = entre(h, 3, 8 + niveau * 2);
  return probleme(T("Il y a {n} routes entre deux villes. Tu fais l'aller par une route et le retour par une autre. De combien de façons peux-tu le faire ?", { n }), n * (n - 1));
}

/* ---------- Décider avec des nombres ---------- */

const JEUX = [T("Le jeu A"), T("Le jeu B")];
function gainMoyen(h, niveau, i) {
  const n = entre(h, 3, 8 + niveau * 2), k = entre(h, 2, 6 + niveau);
  if (i % 4 === 0) return probleme(T("Une roue a {n} cases de même taille. Une seule donne {g} $, les autres ne donnent rien. Combien de dollars gagnes-tu en moyenne par tour ?", { n, g: n * k }), k);
  if (i % 4 === 1) return probleme(T("Un billet coûte {c} $. Un billet sur {n} rapporte {g} $, les autres rien. Combien de dollars perds-tu en moyenne par billet ?", { c: k + entre(h, 1, 4), n: n * 10, g: n * 10 * k }), 0);
  if (i % 4 === 2) return probleme(T("Tu lances un dé à six faces et tu gagnes {k} $ par point. Combien de dollars gagnes-tu en moyenne par lancer ?", { k }), 3.5 * k);
  const m = entre(h, 2, 8 + niveau), q = entre(h, 2, 6 + niveau);
  return q === k || m === n ? null : qcm(h, { consigne: T("Le jeu A donne {a} $ une fois sur {n}. Le jeu B donne {b} $ une fois sur {m}. Lequel donne le plus en moyenne ?", { a: n * k, n, b: m * q, m }), bonne: JEUX[Number(q > k)], leurres: JEUX, ordre: true });
}
const gains = (h, niveau, i) => { const x = gainMoyen(h, niveau, i), v = x?.question?.valeurs; if (v?.c) x.reponse = x.attendu = v.c - v.g / v.n; return x; };
function essence(h, niveau, i) {
  const c = entre(h, 5, 9 + niveau), k = entre(h, 2, 6 + niveau * 2), d = niveau ? k * 50 : k * 100;
  if (i % 4 === 0) return probleme(T("Une voiture consomme {c} L d'essence aux 100 km. Combien de litres lui faut-il pour {d} km ?", { c, d }), (c * d) / 100);
  if (i % 4 === 1) return probleme(T("Une voiture parcourt {d} km avec {l} L d'essence. Combien de litres consomme-t-elle aux 100 km ?", { d, l: arrondi((c * d) / 100) }), c);
  if (i % 4 === 2) { const p = tirer(h, niveau ? [1.5, 2, 1.8] : [2]); return probleme(T("Une voiture consomme {c} L d'essence aux 100 km. Un litre coûte {p} $. Combien de dollars d'essence faut-il pour {d} km ?", { c, p, d: k * 100 }), c * k * p); }
  return probleme(T("Il reste {l} L d'essence dans le réservoir. La voiture consomme {c} L aux 100 km. Combien de kilomètres peut-elle encore faire ?", { l: c * k, c }), k * 100);
}
function melanges(h, niveau, i) {
  const a = entre(h, 1, 4 + niveau), b = entre(h, 1, 4 + niveau), p = entre(h, 2, 6 + niveau), q = p + entre(h, 1, 6 + niveau);
  if (i % 4 === 0) { const r = (a * p + b * q) / (a + b); return Number.isInteger(r * 2) ? probleme(T("On mélange {a} kg de noix à {p} $ le kilo et {b} kg à {q} $ le kilo. Combien de dollars vaut un kilo du mélange ?", { a, p, b, q }), r) : null; }
  const t = tirer(h, [5, 10, 20, 25, 30, 40]), n = entre(h, 1, 4 + niveau) * 100;
  if (i % 4 === 1) { const u = tirer(h, [2, 3, 4, 5, 10, 20]); return probleme(T("Il y a {s} g de sel dans {n} g d'eau salée. Quel est le pourcentage de sel ?", { s: (n * u) / 100, n }), u); }
  if (i % 4 === 2) return probleme(T("Un sirop contient {p} % de sucre. Combien de grammes de sucre y a-t-il dans {n} g de sirop ?", { p: t, n }), (n * t) / 100);
  const r = (a * t * 2) / (a + b);
  return Number.isInteger(r) ? probleme(T("Une boisson contient {p} % de jus. On ajoute {b} L d'eau à {a} L de cette boisson. Quel est le nouveau pourcentage de jus ?", { p: t * 2, b, a }), r) : null;
}
function rencontres(h, niveau, i) {
  const a = entre(h, 2, 5 + niveau) * 5, b = a + entre(h, 1, 3 + niveau) * 5, t = entre(h, 2, 4 + niveau);
  if (i % 4 === 0) return probleme(T("Deux cyclistes sont à {d} km l'un de l'autre. Ils roulent l'un vers l'autre, à {a} km/h et à {b} km/h. Dans combien d'heures se croisent-ils ?", { d: (a + b) * t, a, b }), t);
  if (i % 4 === 1) return probleme(T("Léa a {d} km d'avance et roule à {a} km/h. Tom la suit à {b} km/h. En combien d'heures la rattrape-t-il ?", { d: (b - a) * t, a, b }), t);
  if (i % 4 === 2) return probleme(T("Deux voitures partent du même endroit, l'une vers le nord à {a} km/h, l'autre vers le sud à {b} km/h. Combien de kilomètres les séparent après {t} heures ?", { a: a * 2, b: b * 2, t }), (a + b) * 2 * t);
  const [x, y, r] = tirer(h, [[10, 15, 12], [20, 30, 24], [30, 60, 40], [40, 60, 48], [60, 90, 72], [6, 12, 8], [12, 24, 16]]), d = ((x * y) / (y - x)) * entre(h, 1, 2);
  return Number.isInteger(d / x) && Number.isInteger(d / y) ? probleme(T("Tu fais {d} km à {a} km/h, puis tu reviens par la même route à {b} km/h. Quelle est ta vitesse moyenne sur tout le trajet, en km/h ?", { d, a: x, b: y }), r) : null;
}
function meilleurPrix(h, niveau, i) {
  const p = entre(h, 2, 9 + niveau * 3);
  if (i % 4 === 0) {
    const l = []; while (l.length < 3) { const u = entre(h, 2, 9 + niveau), k = entre(h, 2, 6 + niveau); if (l.every((x) => x.u !== u && x.k !== k)) l.push({ u, k }); }
    const [bonne, ...leurres] = l.sort((x, y) => x.u - y.u).map(({ u, k }) => T("{k} kg pour {p} $", { k, p: u * k }));
    return qcm(h, { consigne: T("Quel sac de riz coûte le moins cher au kilo ?"), bonne, leurres });
  }
  if (i % 4 === 1) { const n = entre(h, 1, 3 + niveau) * 3; return probleme(T("Un magasin offre 3 articles pour le prix de 2. Un article coûte {p} $. Combien paies-tu pour {n} articles ?", { p, n }), (n / 3) * 2 * p); }
  if (i % 4 === 2) return probleme(T("Le deuxième article est à moitié prix. Un article coûte {p} $. Combien paies-tu pour deux articles ?", { p: p * 2 }), p * 3);
  const q = entre(h, 3, 8 + niveau * 2);
  return probleme(T("Un abonnement illimité à la piscine coûte {a} $ par mois. Une entrée seule coûte {b} $. À partir de combien d'entrées par mois l'abonnement coûte-t-il moins cher ?", { a: p * q, b: p }), q + 1);
}

export const SECTIONS_EXTRA = [
  ["Les chiffres d'un nombre", [
    ["divisibilite", "Diviser sans calculer", "Additionne les chiffres : si le total se divise exactement par 9, le nombre aussi. La même règle marche avec 3.", divisibilite],
    ["dernier-chiffre", "Le dernier chiffre", "Pour trouver le dernier chiffre d'une somme ou d'un produit, les derniers chiffres suffisent.", dernierChiffre],
  ]],
  ["Calculer plus vite", [
    ["calcul-malin", "Des astuces de calcul", "19 × 21, c'est 20 × 20 − 1. Pour multiplier par 99, multiplie par 100, puis enlève une fois le nombre.", calculMalin],
    ["doublements", "Doubler et doubler encore", "Un nombre qui double à chaque étape grandit très vite : 1, 2, 4, 8, 16, 32…", doublements],
    ["trajets", "Compter les trajets", "Pour chaque choix de départ, compte les choix suivants, puis multiplie. Parfois, il vaut mieux additionner les cas.", trajets],
  ]],
  ["Décider avec des nombres", [
    ["gain-moyen", "Le gain moyen", "Un jeu qui donne 10 $ une fois sur 5 donne en moyenne 2 $ par partie : 10 ÷ 5.", gains],
    ["meilleur-prix", "Le meilleur prix", "Pour comparer deux paquets, ramène-les à la même quantité : le prix d'un kilo, par exemple.", meilleurPrix],
  ]],
  ["Sur la route et en cuisine", [
    ["essence", "La consommation d'essence", "8 L aux 100 km, c'est 8 L pour chaque centaine de kilomètres.", essence],
    ["melanges", "Les mélanges", "Compte d'abord ce que chaque partie apporte, puis partage entre toute la quantité.", melanges],
    ["rencontres", "Se croiser et se rattraper", "L'un vers l'autre, les vitesses s'additionnent. L'un derrière l'autre, elles se soustraient.", rencontres],
  ]],
];
