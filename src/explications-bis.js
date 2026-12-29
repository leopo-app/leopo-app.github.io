// Pourquoi cette réponse ? Les explications des unités de maths-bis.js.
import { T } from "./outils.js";
import { arrondi } from "./maths-base.js";
import { INCONNU, REGLES, enF, hexa } from "./maths-bis.js";

const m = (n) => String(arrondi(n)), op = (a, signe, b, r) => `${m(a)} ${signe} ${m(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);
const nombres = (s) => s.match(/[\d□]+/g);

const CHIFFRES = T("A vaut 10, B vaut 11, C vaut 12, D vaut 13, E vaut 14 et F vaut 15."), seizaines = (n) => `${Math.floor(n / 16)} × 16 + ${n % 16} = ${n}`;
/** Le nombre entier retrouvé par l'opération inverse, puis le chiffre caché. */
function cache(ex, { x }) {
  const [a, b, c] = nombres(x), signe = x.match(/[+−×]/)[0], entier = signe === "+" ? c - b : signe === "×" ? c / b : a - c, trou = signe === "−" ? b : a;
  const calcul = signe === "+" ? moins(Number(c), Number(b)) : signe === "×" ? divise(Number(c), Number(b)) : moins(Number(a), Number(c));
  return [T("Fais l'opération inverse pour retrouver le nombre complet."), calcul, T("Le nombre complet est {n}. Compare-le avec {x}.", { n: entier, x: trou })];
}
const UNE_BILLE = T("Imagine le pire tirage : tu prends le plus de billes possible sans réussir."), HEURE = T("Un kWh, c'est 1000 W pendant une heure.");
function conclure(x, { regle, fait }) {
  const r = REGLES.find((y) => y[0].cle === regle.cle), k = r.findIndex((y) => y.cle === fait.cle);
  if (x.attendu.cle === INCONNU.cle) return [k === 2 ? T("La règle ne dit rien quand le début est faux.") : T("La suite peut arriver pour une autre raison : elle ne prouve pas le début.")];
  return [k === 1 ? T("Le début de la règle est vrai, donc la suite l'est aussi.") : T("Si le début était vrai, la suite le serait aussi. Elle est fausse, donc le début est faux.")];
}
const ordre = (x, { l }) => { // on remet les prénoms dans l'ordre d'arrivée
  const paires = l.map((p) => [p.valeurs.a, p.valeurs.b]), noms = [paires.map((p) => p[0]).find((a) => !paires.some((p) => p[1] === a))];
  for (let p; (p = paires.find(([a]) => a === noms.at(-1)));) noms.push(p[1]);
  return [T("Range tout le monde, du premier au dernier : {l}.", { l: noms.join(", ") })];
};
const EN_F = T("Multiplie par 9, divise par 5, puis ajoute 32."), versF = (n) => [`${n} × 9 ÷ 5 = ${(n * 9) / 5}`, plus((n * 9) / 5, 32)];
const SINUS = T("Le sinus, c'est le côté opposé divisé par l'hypoténuse."), RETENUE = (v, p) => `${v} × ${p} ÷ 100 = ${(v * p) / 100}`;

export const BIS = {
  // Codes et énigmes
  "Quel nombre s'écrit {x} en hexadécimal ?": (ex, { x }) => [...(/[A-F]/.test(x) ? [CHIFFRES] : []), T("Le chiffre de gauche compte les seizaines, celui de droite les unités."), seizaines(parseInt(x, 16))],
  "Comment s'écrit {n} en hexadécimal ?": (x, { n }) => [T("Cherche combien de fois 16 tient dans {n}, puis ce qui reste.", { n }), seizaines(n), ...(/[A-F]/.test(hexa(n)) ? [CHIFFRES] : [])],
  "En hexadécimal, combien vaut le chiffre {x} ?": () => [T("Après 9, on continue avec des lettres."), CHIFFRES],
  "Combien de nombres différents peux-tu écrire avec un seul chiffre hexadécimal ?": () => [T("Il y a dix chiffres de 0 à 9 et six lettres de A à F."), plus(10, 6)],
  "Combien de nombres différents peux-tu écrire avec {k} chiffres hexadécimaux, zéros compris ?": (x, { k }) => [T("Il y a 16 choix pour chaque chiffre."), `${Array(k).fill(16).join(" × ")} = ${16 ** k}`],
  "Quel chiffre remplace □ dans ce calcul : {x} ?": cache,
  "Le même chiffre remplace chaque □ : {x}. Lequel ?": (ex, { x }) => { const trois = x.split("+").length > 2, total = Number(x.split("= ")[1]); return [T("□□ vaut 11 fois □. Compte combien de fois □ apparaît en tout."), trois ? "11 + 11 + 1 = 23" : "11 + 1 = 12", divise(total, trois ? 23 : 12)]; },
  "{regle} {fait} Que peux-tu conclure ?": conclure,
  "{l} Qui arrive en premier ?": ordre, "{l} Qui arrive en dernier ?": ordre,
  "Cette phrase est fausse : « {x} » Qu'est-ce qui est vrai ?": (ex, { x }) => [x.cle.startsWith("Tous") ? T("Il suffit d'un seul absent pour que « tous » soit faux.") : T("Il suffit d'une seule lampe qui marche pour que « aucune » soit faux.")],
  "Un sac contient beaucoup de billes de {n} couleurs. Tu en prends sans regarder. Combien dois-tu en prendre, au minimum, pour être sûr d'en avoir {k} de la même couleur ?": (x, { n, k }) => [UNE_BILLE, fois(n, k - 1), T("Avec une bille de plus, c'est sûr."), plus(n * (k - 1), 1)],
  // Mesurer le monde
  "Une température est de {n} °C. Combien de degrés Fahrenheit cela fait-il ?": (x, { n }) => [EN_F, ...versF(n)],
  "Une température est de {n} °F. Combien de degrés Celsius cela fait-il ?": (x, { n }) => [T("Fais le chemin inverse : enlève 32, multiplie par 5, puis divise par 9."), moins(n, 32), `${n - 32} × 5 ÷ 9 = ${x.reponse}`],
  "La température monte de {n} °C. De combien de degrés Fahrenheit monte-t-elle ?": (x, { n }) => [T("Pour une différence, on n'ajoute pas 32 : multiplie par 9, puis divise par 5."), versF(n)[0]],
  "Quelle température est la plus chaude ?": (x) => { const [c, f] = x.options.map((o) => Number(o.split(" ")[0])); return [T("Passe tout en Fahrenheit : multiplie par 9, divise par 5, puis ajoute 32."), ...versF(c), T("Compare {a} °F et {b} °F.", { a: enF(c), b: f })]; },
  "Une ville de {k} km² a {n} habitants. Combien d'habitants y a-t-il par km² ?": (x, { k, n }) => [T("Partage les habitants entre tous les km²."), divise(n, k)],
  "Une région de {k} km² a {d} habitants par km². Combien d'habitants a-t-elle ?": (x, { k, d }) => [T("Chaque km² a le même nombre d'habitants en moyenne : multiplie."), fois(k, d)],
  "Un objet plein de {v} cm³ pèse {m} g. Combien de grammes pèse chaque cm³ ?": (x, { v, m: g }) => [T("Divise la masse par le volume."), divise(g, v)],
  "Un objet plein de {v} cm³ pèse {m} g. L'eau pèse 1 g par cm³. L'objet flotte-t-il ?": (x, { v, m: g }) => [T("{v} cm³ d'eau pèsent {v} g.", { v }), g < v ? T("L'objet est plus léger que la même quantité d'eau : il flotte.") : T("L'objet est plus lourd que la même quantité d'eau : il coule.")],
  // Au travail et à la maison
  "1 Go vaut 1000 Mo. Combien de photos de {p} Mo tiennent dans {g} Go ?": (x, { p, g }) => [T("Change d'abord les Go en Mo."), fois(g, 1000), divise(g * 1000, p)],
  "Tu télécharges un fichier de {n} Mo à {v} Mo par seconde. Combien de secondes faut-il ?": (x, { n, v }) => [T("Divise la taille du fichier par ce qui passe en une seconde."), divise(n, v)],
  "Un octet, c'est 8 bits. Une connexion transporte {n} mégabits par seconde. Combien de mégaoctets par seconde cela fait-il ?": (x, { n }) => [T("Il faut 8 bits pour faire un octet : divise par 8."), divise(n, 8)],
  "Une vidéo utilise {m} Mo par minute. Combien de minutes peux-tu regarder avec {d} Mo ?": (x, { m: a, d }) => [T("Cherche combien de fois une minute de vidéo tient dans le total."), divise(d, a)],
  "Un appareil de {p} W marche pendant {t} heures. 1 kWh, c'est 1000 W pendant une heure. Combien de kWh utilise-t-il ?": (x, { p, t }) => [T("Multiplie les watts par les heures, puis divise par 1000."), fois(p, t), divise(p * t, 1000)],
  "Un kWh coûte {c} $. Combien de dollars coûtent {n} kWh ?": (x, { c, n }) => [T("Multiplie le prix d'un kWh par le nombre de kWh."), fois(c, n)],
  "Tu remplaces une ampoule de {a} W par une ampoule de {b} W. Combien de kWh économises-tu en {t} heures ?": (x, { a, b, t }) => [HEURE, moins(a, b), fois(a - b, t), divise((a - b) * t, 1000)],
  "Un chauffage de {k} kW marche {t} heures par jour. Combien de kWh utilise-t-il en 30 jours ?": (x, { k, t }) => [T("Compte les kWh d'une journée, puis multiplie par 30."), fois(k, t), fois(k * t, 30)],
  "Tu gagnes {s} $ de l'heure. Après 40 heures par semaine, chaque heure est payée une fois et demie. Combien gagnes-tu pour une semaine de {n} heures ?": (x, { s, n }) => [T("Calcule les 40 premières heures, puis les heures en plus."), fois(40, s), `${n - 40} × ${s} × 1.5 = ${(n - 40) * s * 1.5}`, plus(40 * s, (n - 40) * s * 1.5)],
  "Tu gagnes {a} $ par an, en 12 paies égales. Combien de dollars vaut chaque paie ?": (x, { a }) => [T("Partage le total en 12 parts égales."), divise(a, 12)],
  "Ta paie est de {v} $. On retire {p} % pour les impôts. Combien te reste-t-il ?": (x, { v, p }) => [T("Calcule ce qu'on retire, puis enlève-le."), RETENUE(v, p), moins(v, (v * p) / 100)],
  "Tu reçois {b} $ par semaine, plus {p} % de tes ventes. Tu vends pour {v} $. Combien gagnes-tu ?": (x, { b, p, v }) => [T("Calcule la part des ventes, puis ajoute la somme fixe."), RETENUE(v, p), plus(b, (v * p) / 100)],
  // Triangles et carrés
  "Dans un triangle rectangle, le côté opposé à un angle mesure {a} cm et l'hypoténuse {c} cm. Quel est le sinus de cet angle ?": (x, { a, c }) => [SINUS, divise(a, c)],
  "Dans un triangle rectangle, le côté adjacent à un angle mesure {b} cm et l'hypoténuse {c} cm. Quel est le cosinus de cet angle ?": (x, { b, c }) => [T("Le cosinus, c'est le côté adjacent divisé par l'hypoténuse."), divise(b, c)],
  "Dans un triangle rectangle, le sinus d'un angle vaut {s} et l'hypoténuse mesure {c} cm. Combien de centimètres mesure le côté opposé à cet angle ?": (x, { s, c }) => [SINUS, T("Pour retrouver le côté opposé, multiplie l'hypoténuse par le sinus."), fois(c, s)],
  "Dans un triangle rectangle, le côté opposé à un angle mesure {a} cm et le côté adjacent {b} cm. Quelle est la tangente de cet angle ?": (x, { a, b }) => [T("La tangente, c'est le côté opposé divisé par le côté adjacent."), divise(a, b)],
  "Quel nombre remplace □ : {x} ?": (ex, { x }) => {
    const r = ex.reponse, n = Math.round(Math.sqrt(r));
    if (x.includes("□x")) return [T("Le terme du milieu, c'est le double du nombre."), fois(2, r / 2)];
    if (x.endsWith("□)²")) return [T("Le nombre cherché est la moitié du nombre devant x."), divise(r * 2, 2)];
    return [x.includes(")(") ? T("Les termes avec x s'annulent. Il reste x² moins le carré du nombre.") : T("Le dernier terme, c'est le carré du nombre."), fois(n, n)];
  },
};
