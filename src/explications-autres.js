// Pourquoi cette réponse ? Les explications des unités de maths-autres.js.
import { T } from "./outils.js";
import { arrondi } from "./maths-base.js";
import { JOURS } from "./maths-autres.js";

const m = (n) => String(arrondi(n)), op = (a, signe, b, r) => `${m(a)} ${signe} ${m(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);

const KILO = T("1 kg = 1000 g."), TONNE = T("1 t = 1000 kg."), LITRE = T("1 L = 1000 mL."), CENTI = T("1 L = 100 cL.");
const MEME = T("Écris tout dans la même unité, puis compare.");
/** « 1.25 kg » → « 1.25 kg → 1250 g ». */
const convertir = (petite) => (o) => { const [n, unite] = o.split(" "); return unite === petite ? o : `${o} → ${m(n * 1000)} ${petite}`; };
const PART = T("Divise par le nombre du bas, puis multiplie par celui du haut.");
const partDe = (n, [a, b]) => [divise(n, b), fois(n / b, a)];
const CENT = T("Pour passer en pourcentage, multiplie par 100."), DIVISE = T("Une fraction est une division : le haut divisé par le bas.");
const TRIANGLES = T("On peut couper la figure en triangles : il y en a deux de moins que de côtés."), FONT180 = T("Les angles de chaque triangle font 180 degrés.");

/* ---------- Solides ---------- */

const CUBE = T("Un cube est un prisme dont la base a 4 côtés.");
const deSolide = ({ cle, valeurs }) => ({ pointe: cle.startsWith("Pyramide"), n: valeurs?.n ?? 4, debut: cle === "Cube" ? [CUBE] : [] });
const faces = ({ pointe, n }) => (pointe ? [T("Une pyramide a une base, plus un triangle pour chaque côté de la base."), plus(n, 1)] : [T("Un prisme a deux bases, plus une face pour chaque côté de la base."), plus(n, 2)]);
const aretes = ({ pointe, n }) => (pointe ? [T("Compte les arêtes de la base, puis celles qui montent vers la pointe."), fois(n, 2)] : [T("Compte les arêtes du bas, celles du haut et celles qui les relient."), fois(n, 3)]);
const sommets = ({ pointe, n }) => (pointe ? [T("Compte les sommets de la base, plus la pointe."), plus(n, 1)] : [T("Compte les sommets des deux bases."), fois(n, 2)]);
const solide = (compter) => (x, v) => { const s = deSolide(v.solide); return [...s.debut, ...compter(s)]; };

/** « 4n − 1 » au rang 2 → « 4 × 2 − 1 = 7 ». */
const appliquer = (r, n) => { const [, d, signe, c] = r.match(/^(\d*)n(?: ([+−]) (\d+))?$/), k = Number(d || 1); return `${k} × ${n}${c ? ` ${signe} ${c}` : ""} = ${k * n + (c ? (signe === "−" ? -1 : 1) * c : 0)}`; };
const UNE_DE_MOINS = T("Le premier nombre est au rang 1 : on avance donc une fois de moins que le rang.");

export const AUTRES = {
  // Mesurer
  "Combien de grammes font {n} kg ?": (x, { n }) => [KILO, fois(n, 1000)],
  "Combien de kilogrammes font {n} t ?": (x, { n }) => [TONNE, fois(n, 1000)],
  "Combien de kilogrammes font {n} g ?": (x, { n }) => [KILO, divise(n, 1000)],
  "Qu'est-ce qui est le plus lourd ?": (x) => [MEME, KILO, ...x.options.map(convertir("g"))],
  "Un panier vide pèse {a} g. On y met {b} kg de pommes. Combien de grammes pèse-t-il maintenant ?": (x, { a, b }) => [T("Change d'abord les kilogrammes en grammes."), fois(b, 1000), plus(b * 1000, a)],
  "Combien de millilitres font {n} L ?": (x, { n }) => [LITRE, fois(n, 1000)],
  "Combien de centilitres font {n} L ?": (x, { n }) => [CENTI, fois(n, 100)],
  "Combien de litres font {n} mL ?": (x, { n }) => [LITRE, divise(n, 1000)],
  "Quelle quantité est la plus grande ?": (x) => [MEME, LITRE, ...x.options.map(convertir("mL"))],
  "Combien de verres de {v} mL peux-tu remplir avec {n} L de jus ?": (x, { v, n }) => [T("Change d'abord les litres en millilitres."), fois(n, 1000), divise(n * 1000, v)],
  "Aujourd'hui, on est {jour}. Quel jour sera-t-on dans {n} jours ?": (x, { jour, n }) => {
    const reste = n % 7, j = JOURS.findIndex((y) => y.cle === jour.cle), suite = Array.from({ length: reste + 1 }, (_, k) => JOURS[(j + k) % 7]);
    return [...(n > 7 ? [T("Tous les 7 jours, le même jour revient. Enlève les semaines entières."), moins(n, n - reste)] : []), T("Compte à partir du lendemain : {l}.", { l: suite.flatMap((y, k) => (k ? ["→", y] : [y])) })];
  },
  "Combien de jours a ce mois : {mois} ?": () => [T("Avril, juin, septembre et novembre ont 30 jours. Février en a 28 ou 29. Tous les autres en ont 31.")],
  "Combien de jours font {n} semaines et {k} jours ?": (x, { n, k }) => [T("Une semaine a 7 jours."), fois(n, 7), plus(n * 7, k)],
  "Un voyage commence le {a} et finit le {b} du même mois. En comptant ces deux jours, combien de jours dure-t-il ?": (x, { a, b }) => [T("Fais la différence, puis ajoute 1 : le premier jour compte aussi."), moins(b, a), plus(b - a, 1)],
  "L'année {n} a-t-elle un 29 février ?": (x, { n }) => (n % 100 ? [T("Il y a un 29 février quand l'année se divise exactement par 4."), divise(n, 4)] : [T("Une année qui finit par 00 doit se diviser exactement par 400."), divise(n, 400)]),
  // Fractions
  "Combien font {f} de {n} ?": (x, v) => [PART, ...partDe(v.n, v.f.f)],
  "Un sac contient {n} billes. {f} des billes sont bleues. Combien de billes bleues y a-t-il ?": (x, v) => [PART, ...partDe(v.n, v.f.f)],
  "Tu as {n} $ et tu en dépenses {f}. Combien te reste-t-il ?": (x, v) => [T("Calcule d'abord ce que tu dépenses."), ...partDe(v.n, v.f.f), moins(v.n, (v.n / v.f.f[1]) * v.f.f[0])],
  "On prend {f} d'un nombre et on obtient {r}. Quel est ce nombre ?": (x, { f: { f: [a, b] }, r }) => [T("Cherche une seule part, puis multiplie par le nombre du bas."), divise(r, a), fois(r / a, b)],
  "Écris cette fraction en nombre décimal": ({ question: [{ f: [a, b] }] }) => [DIVISE, divise(a, b)],
  "Quelle fraction est égale à {n} ?": (x) => [DIVISE, ...x.options.map(({ f: [a, b] }) => `${a} ÷ ${b} ${proche(a / b)} ${m(a / b)}`)],
  "Écris cette fraction en pourcentage, sans le signe %": ({ question: [{ f: [a, b] }] }) => [DIVISE, divise(a, b), CENT, fois(a / b, 100)],
  "Écris {n} en pourcentage, sans le signe %": (x, { n }) => [CENT, fois(n, 100)],
  // Formes et solides
  "Une figure a {n} côtés. Combien de degrés font tous ses angles ensemble ?": (x, { n }) => [TRIANGLES, moins(n, 2), FONT180, fois(n - 2, 180)],
  "Une figure a {n} côtés égaux et {n} angles égaux. Combien de degrés mesure un angle ?": (x, { n }) => [TRIANGLES, moins(n, 2), FONT180, fois(n - 2, 180), T("Partage ce total entre les angles."), divise((n - 2) * 180, n)],
  "Combien de diagonales a une figure de {n} côtés ?": (x, { n }) => [T("De chaque sommet part une diagonale vers tous les autres, sauf lui-même et ses deux voisins."), moins(n, 3), T("Chaque diagonale est comptée deux fois, une par bout : divise par 2."), `${n} × ${n - 3} ÷ 2 = ${(n * (n - 3)) / 2}`],
  "On trace toutes les diagonales qui partent d'un seul sommet d'une figure de {n} côtés. En combien de triangles est-elle coupée ?": (x, { n }) => [T("Pour 4 côtés, il y a 2 triangles. Chaque côté de plus ajoute un triangle."), moins(n, 2)],
  "Combien de faces a ce solide : {solide} ?": solide(faces), "Combien d'arêtes a ce solide : {solide} ?": solide(aretes), "Combien de sommets a ce solide : {solide} ?": solide(sommets),
  "Quel solide a {f} faces et {s} sommets ?": (x) => { const s = deSolide(x.attendu); return [...s.debut, ...faces(s), ...sommets(s)]; },
  "Un jardin de {a} m sur {b} m contient une piscine de {c} m sur {d} m. Combien de mètres carrés reste-t-il ?": (x, v) => [T("Calcule les deux aires, puis enlève la petite de la grande."), fois(v.a, v.b), fois(v.c, v.d), moins(v.a * v.b, v.c * v.d)],
  "On colle un carré de {a} cm de côté à un rectangle de {b} cm sur {c} cm. Combien de centimètres carrés mesure la figure ?": (x, v) => [T("Calcule les deux aires, puis additionne-les."), fois(v.a, v.a), fois(v.b, v.c), plus(v.a * v.a, v.b * v.c)],
  "Un trapèze a deux côtés parallèles de {a} cm et {b} cm. Sa hauteur est de {c} cm. Combien de centimètres carrés mesure-t-il ?": (x, v) => [T("Additionne les deux côtés parallèles, multiplie par la hauteur, puis divise par 2."), plus(v.a, v.b), fois(v.a + v.b, v.c), divise((v.a + v.b) * v.c, 2)],
  "Un mur mesure {a} cm sur {b} cm. Combien de carreaux carrés de {c} cm de côté faut-il pour le couvrir ?": (x, v) => [T("Compte les carreaux d'une rangée, puis le nombre de rangées."), divise(v.a, v.c), divise(v.b, v.c), fois(v.a / v.c, v.b / v.c)],
  // Raisonner
  "Léa a {d} ans de plus que Tom. À eux deux, ils ont {s} ans. Quel âge a Tom ?": (x, { d, s }) => [T("Enlève l'écart : il reste deux fois l'âge de Tom."), moins(s, d), divise(s - d, 2)],
  "Tom a {k} fois l'âge de Léa. À eux deux, ils ont {s} ans. Quel âge a Léa ?": (x, { k, s }) => [T("Compte en parts : une pour Léa et {k} pour Tom.", { k }), plus(k, 1), divise(s, k + 1)],
  "Léa a {a} ans et son père a {b} ans. Dans combien d'années aura-t-il le double de l'âge de Léa ?": (x, { a, b }) => [T("L'écart entre leurs âges ne change jamais."), moins(b, a), T("Le père aura le double quand l'âge de Léa sera égal à cet écart."), moins(b - a, a)],
  "Dans {n} ans, Léa aura {k} fois son âge d'aujourd'hui. Quel âge a-t-elle ?": (x, { n, k }) => [T("Elle a déjà une fois son âge : les années à venir ajoutent le reste."), moins(k, 1), divise(n, k - 1)],
  "Une suite commence à {a} et avance de {d} chaque fois. Quel nombre est au rang {n} ?": (x, { a, d, n }) => [UNE_DE_MOINS, moins(n, 1), fois(n - 1, d), plus(a, (n - 1) * d)],
  "Une suite commence à {a} et avance de {d} chaque fois. À quel rang trouve-t-on {x} ?": (x, v) => [T("Cherche combien de fois on a avancé, puis ajoute 1 pour le premier rang."), moins(v.x, v.a), divise(v.x - v.a, v.d), plus((v.x - v.a) / v.d, 1)],
  "Une suite commence à {a} et double chaque fois. Quel nombre est au rang {n} ?": (x, { a, n }) => [T("Le premier nombre est au rang 1 : on double donc une fois de moins que le rang."), `${[a, ...Array(n - 1).fill(2)].join(" × ")} = ${a * 2 ** (n - 1)}`],
  "Quelle règle donne cette suite, si n est le rang ?": (x) => [T("Remplace n par 1, puis par 2, et compare avec la suite."), T("La bonne règle : {l}.", { l: x.attendu }), appliquer(x.attendu, 1), appliquer(x.attendu, 2)],
};
/** Le signe à écrire : « = » si le nombre arrondi est exact, « ≈ » sinon. */
function proche(x) { return arrondi(x) === x ? "=" : "≈"; }
