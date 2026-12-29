// Pourquoi cette réponse ? Les explications des unités de maths-suite.js.
import { T } from "./outils.js";
import { arrondi } from "./maths-base.js";
import { PAS_ARRONDI, morceaux } from "./maths-suite.js";

const m = (n) => String(arrondi(n));
const op = (a, signe, b, r) => `${m(a)} ${signe} ${m(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);
const produit = (a, n) => `${Array(n).fill(a).join(" × ")} = ${a ** n}`;

function arrondir(x, { n }) {
  const pas = PAS_ARRONDI[x.consigne.cle], bas = arrondi(Math.floor(arrondi(n / pas)) * pas), haut = arrondi(bas + pas);
  return [T("{n} est entre {a} et {b}.", { n, a: bas, b: haut }), T("Écart avec {a} : {d}. Écart avec {b} : {e}.", { a: bas, b: haut, d: arrondi(n - bas), e: arrondi(haut - n) }), T("Le plus proche est {n}.", { n: x.reponse })];
}
const grandeur = (n) => { const p = 10 ** (String(n).length - 1); return Math.round(n / p) * p; };

const SIGNES = T("I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000.");
const SOUSTRAIRE = T("Un signe plus petit placé avant un plus grand se soustrait. Par exemple, IV = 4 et XC = 90.");
const REGROUPE = (n) => (morceaux(n).some(([, s]) => s.length > 1) ? [SOUSTRAIRE] : []);
/** « XIV → X + IV », puis « 10 + 4 = 14 ». */
const decomposer = (n) => { const l = morceaux(n); return l.length > 1 ? [`${l.map((x) => x[1]).join("")} → ${l.map((x) => x[1]).join(" + ")}`, `${l.map((x) => x[0]).join(" + ")} = ${n}`] : [`${l[0][1]} → ${n}`]; };
const VALEURS = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const lireRomain = (s) => [...s].reduce((t, c, i) => t + (VALEURS[c] < (VALEURS[s[i + 1]] ?? 0) ? -1 : 1) * VALEURS[c], 0);

const PLACES = T("De droite à gauche, les places valent 1, 2, 4, 8, 16… Additionne les valeurs des places où il y a un 1.");
const enPuissances = (n) => { const l = [...n.toString(2)].reverse().map((c, i) => (c === "1" ? 2 ** i : 0)).filter(Boolean).reverse(); return l.length > 1 ? `${l.join(" + ")} = ${n}` : null; };
const interet = (n, p) => `${m(n)} × ${p} ÷ 100 = ${m((n * p) / 100)}`;
const DEUX_FOIS = T("Ceux qui font les deux sports sont comptés deux fois.");
/** « f(x) = 3x − 2 » → [3, −2] ; « f(x) = x² + 5 » → [null, 5]. */
const lireFonction = (s) => { const [, a, signe, b] = s.match(/= (.+) ([+−]) (\d+)$/); return [a === "x²" ? null : parseInt(a, 10), (signe === "−" ? -1 : 1) * Number(b)]; };
const remplacer = (s, x) => { const [a, b] = lireFonction(s); return `${a === null ? `${x} × ${x}` : `${a} × ${x}`} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${(a === null ? x * x : a * x) + b}`; };
/** Les deux solutions, lues dans l'équation écrite avec des parenthèses ou non. */
function solutions([q]) {
  const l = q.match(/\d+/g).map(Number);
  if (q[0] === "(") return { p: l[0], q: l[1], lignes: [T("Un produit vaut zéro si l'une des parenthèses vaut zéro."), T("x vaut donc {a} ou {b}.", { a: l[0], b: l[1] })] };
  const [s, r] = l; let a = 1;
  while (a * (s - a) !== r) a++;
  return { p: a, q: s - a, lignes: [T("Cherche deux nombres dont la somme est {s} et le produit {p}.", { s, p: r }), plus(a, s - a), fois(a, s - a)] };
}
const FACTEUR = T("Cherche par combien les longueurs sont multipliées.");

export const SUITE = {
  ...Object.fromEntries(Object.keys(PAS_ARRONDI).map((cle) => [cle, arrondir])),
  "Quel est le meilleur ordre de grandeur ?": ({ question: [a, , b] }) => [T("Arrondis chaque nombre, puis calcule."), `${a} → ${grandeur(a)}`, `${b} → ${grandeur(b)}`, fois(grandeur(a), grandeur(b))],
  "Quel est ce nombre, écrit en chiffres romains ?": (x) => [SIGNES, ...REGROUPE(x.reponse), ...decomposer(x.reponse)],
  "Comment s'écrit {n} en chiffres romains ?": (x, { n }) => [SIGNES, ...REGROUPE(n), ...decomposer(n)],
  "Quel est le total ? Réponds avec nos chiffres": ({ question: [a, , b] }) => { const [x, y] = [lireRomain(a), lireRomain(b)]; return [SIGNES, `${a} → ${x}`, `${b} → ${y}`, plus(x, y)]; },
  "Combien vaut ce nombre écrit en binaire ?": (x) => [PLACES, enPuissances(x.reponse)],
  "Comment s'écrit {n} en binaire ?": (x, { n }) => [PLACES, enPuissances(n), `${n} → ${x.attendu}`],
  "Quel nombre binaire vient juste après celui-ci ?": (x) => { const n = parseInt(x.question[0], 2); return [T("Ajoute 1 à droite. Comme il n'y a pas de 2, 1 + 1 s'écrit 10 : on garde 0 et on retient 1."), `${x.question[0]} → ${n}`, `${x.attendu} → ${n + 1}`]; },
  "Un article coûte {a} $. Tu paies avec {b} $. Combien te rend-on ?": (x, v) => [T("Enlève le prix de la somme donnée."), moins(v.b, Number(v.a))],
  "{n} stylos identiques coûtent {p} $ en tout. Combien coûte un stylo ?": (x, v) => [T("Partage le prix total entre les stylos."), divise(Number(v.p), v.n)],
  "Tu achètes {n} jus à {a} $ chacun et un sandwich à {b} $. Combien paies-tu en tout ?": (x, v) => [T("Calcule d'abord le prix des jus, puis ajoute le sandwich."), fois(v.n, Number(v.a)), plus(v.n * v.a, Number(v.b))],
  "Quel paquet de pommes est le moins cher par pomme ?": (x) => [T("Cherche le prix d'une seule pomme dans chaque paquet."), ...x.options.map(({ valeurs: { n, p } }) => divise(p, n)), T("Le prix le plus bas est {n} $.", { n: x.attendu.valeurs.p / x.attendu.valeurs.n })],
  "Tu places {n} $ à {p} % par an. Combien d'intérêts reçois-tu au bout d'un an ?": (x, v) => [T("Calcule le pourcentage de la somme placée."), interet(v.n, v.p)],
  "Tu places {n} $ à {p} % par an et tu retires les intérêts chaque année. Combien d'intérêts reçois-tu en {t} ans ?": (x, v) => [T("Trouve les intérêts d'un an, puis multiplie par le nombre d'années."), interet(v.n, v.p), fois((v.n * v.p) / 100, v.t)],
  "Tu places {n} $ à {p} % par an. Les intérêts s'ajoutent à la somme chaque année. Combien as-tu au bout de deux ans ?": (x, v) => { const un = v.n + (v.n * v.p) / 100; return [T("La deuxième année, les intérêts se calculent sur la nouvelle somme."), interet(v.n, v.p), plus(v.n, (v.n * v.p) / 100), interet(un, v.p), plus(un, (un * v.p) / 100)]; },
  "Dans une classe, {a} élèves font du foot, {b} font du tennis et {c} font les deux. Combien d'élèves font au moins un de ces sports ?": (x, v) => [DEUX_FOIS, plus(v.a, v.b), moins(v.a + v.b, v.c)],
  "Dans une classe de {n} élèves, {a} font du foot, {b} font du tennis et {c} font les deux. Combien d'élèves ne font aucun de ces sports ?": (x, v) => [DEUX_FOIS, plus(v.a, v.b), moins(v.a + v.b, v.c), T("Enlève ce nombre du total de la classe."), moins(v.n, v.a + v.b - v.c)],
  "Dans une classe de {n} élèves, {a} font du foot, {b} font du tennis et {d} ne font aucun des deux. Combien d'élèves font les deux ?": (x, v) => [T("Cherche d'abord combien d'élèves font au moins un sport."), moins(v.n, v.d), plus(v.a, v.b), T("Ce qui dépasse, ce sont les élèves comptés deux fois."), moins(v.a + v.b, v.n - v.d)],
  "Si {f}, combien vaut f({x}) ?": (x, v) => [T("Remplace x par {n}.", { n: v.x }), remplacer(v.f, v.x)],
  "Si {f}, pour quel nombre x a-t-on f(x) = {y} ?": (x, v) => { const [a, b] = lireFonction(v.f); return [T("Fais le chemin à l'envers : défais l'addition ou la soustraction, puis divise."), b < 0 ? plus(v.y, -b) : moins(v.y, b), divise(v.y - b, a)]; },
  "Quelle fonction donne f({a}) = {b} et f({c}) = {d} ?": (x, v) => [T("Essaie les deux nombres dans la fonction."), x.attendu, remplacer(x.attendu, v.a), remplacer(x.attendu, v.c)],
  "Quelle est la plus grande solution de cette équation ?": (x) => [...solutions(x.question).lignes, T("Le plus grand des deux est {n}.", { n: x.reponse })],
  "Quelles sont les deux solutions de cette équation ?": (x) => solutions(x.question).lignes,
  "Combien font tous les nombres de 1 à {n}, additionnés ?": (x, { n }) => [T("Associe le plus petit et le plus grand, et ainsi de suite. Chaque paire fait {n}.", { n: n + 1 }), T("Il faut deux nombres pour une paire : multiplie par {n}, puis divise par 2.", { n }), `${n} × ${n + 1} ÷ 2 = ${(n * (n + 1)) / 2}`],
  "Quelle est la somme de ces nombres impairs ? Il y en a {n}": (x, { n }) => [T("En partant de 1, la somme des nombres impairs est toujours un carré : 1 + 3 = 4, 1 + 3 + 5 = 9."), fois(n, n)],
  "Tu plies une feuille en deux {n} fois de suite. Combien de couches de papier y a-t-il ?": (x, { n }) => [T("Chaque pli double le nombre de couches."), produit(2, n)],
  "À l'étape 1, 3 personnes reçoivent un message. Chacune l'envoie à 3 nouvelles personnes à l'étape 2, et ainsi de suite. Combien de nouvelles personnes le reçoivent à l'étape {n} ?": (x, { n }) => [T("À chaque étape, le nombre est multiplié par 3."), produit(3, n)],
  "Un poteau de {a} m a une ombre de {b} m. Au même moment, l'ombre d'un arbre mesure {c} m. Combien de mètres mesure l'arbre ?": (x, v) => [T("Cherche combien de fois l'ombre de l'arbre est plus longue."), divise(v.c, v.b), fois(v.a, v.c / v.b)],
  "Deux triangles ont la même forme. Les côtés du premier mesurent {a}, {b} et {c} cm. Le plus petit côté du second mesure {d} cm. Combien de centimètres mesure son plus grand côté ?": (x, v) => [FACTEUR, divise(v.d, v.a), fois(v.c, v.d / v.a)],
  "Une photo fait {a} cm de large et {b} cm de haut. On l'agrandit pour qu'elle fasse {c} cm de large. Combien de centimètres fait-elle de haut ?": (x, v) => [FACTEUR, divise(v.c, v.a), fois(v.b, v.c / v.a)],
  "On multiplie par {k} les côtés d'un carré. Par combien son aire est-elle multipliée ?": (x, { k }) => [T("La largeur et la hauteur sont toutes les deux multipliées par {k}.", { k }), fois(k, k)],
};
