// Pourquoi cette réponse ? Les explications des unités de maths-quinquies.js.
import { T } from "./outils.js";
import { arrondi } from "./maths-base.js";
import { additive, triangle } from "./maths-quinquies.js";

const m = (n) => String(arrondi(n)), op = (a, signe, b, r) => `${m(a)} ${signe} ${m(b)} = ${m(r)}`;
const plus = (a, b) => op(a, "+", b, a + b), moins = (a, b) => op(a, "−", b, a - b), fois = (a, b) => op(a, "×", b, a * b), divise = (a, b) => op(a, "÷", b, a / b);
const rangees = (n) => `${n} × ${n + 1} ÷ 2 = ${triangle(n)}`, exposants = (b, n) => `${Array(n).fill(b).join(" × ")} = ${b ** n}`;
const DEUX = T("Additionne les deux nombres précédents."), CARRES = T("Le premier carré demande 4 allumettes, chaque carré suivant seulement 3."), BOUTS = T("Chaque table donne 2 places, une de chaque côté. Il y a en plus une place à chaque bout.");
const TOUR = T("Un tour complet fait 360° : 30° d'un nombre au suivant."), GRANDE = T("La grande aiguille fait 360° en 60 minutes, donc 6° par minute."), RETOURNER = T("Diviser par une fraction, c'est multiplier par la fraction retournée.");
const interieur = (n) => T("Sur chaque arête, enlève les deux cubes des coins : il en reste {k}.", { k: n - 2 }), PIED = T("Un pied fait 12 pouces.");
/** L'autre côté de l'angle, s'il dépasse un demi-tour. */
const angle = (d) => (d > 180 ? [T("C'est plus d'un demi-tour. Le plus petit angle est de l'autre côté."), moins(360, d)] : []);

export const QUINQUIES = {
  // Des suites célèbres
  "Dans cette suite, chaque nombre est la somme des deux précédents : {l}. Quel nombre vient ensuite ?": (x, { l }) => { const [a, b] = l.split(", ").map(Number).slice(-2); return [DEUX, plus(a, b)]; },
  "Dans cette suite, chaque nombre est la somme des deux précédents : {l}. Quel nombre remplace □ ?": (x, { l }) => { const t = l.split(", "), k = t.indexOf("□"), n = (j) => Number(t[j]); return k > 1 ? [DEUX, plus(n(k - 2), n(k - 1))] : k ? [T("Prends le nombre suivant et enlève le nombre précédent."), moins(n(2), n(0))] : [T("Prends le troisième nombre et enlève le deuxième."), moins(n(2), n(1))]; },
  "Tu montes un escalier de {n} marches. À chaque pas, tu montes une ou deux marches. De combien de façons peux-tu arriver en haut ?": (x, { n }) => { const l = additive(1, 2, n); return [T("Pour arriver en haut, ton dernier pas monte une marche ou deux. Additionne donc les façons d'arriver aux deux marches d'avant."), T("Pour 1 marche, 2 marches, et ainsi de suite : {l}.", { l: l.join(", ") }), plus(l.at(-3), l.at(-2))]; },
  "La suite de Fibonacci commence par 1, 1, 2, 3, 5. Chaque nombre est la somme des deux précédents. Quel est le nombre numéro {n} ?": (x, { n }) => { const l = additive(1, 1, n); return [T("Continue la suite : {l}.", { l: l.join(", ") }), plus(l.at(-3), l.at(-2))]; },
  "Des boules forment un triangle : 1 dans la première rangée, 2 dans la deuxième, 3 dans la troisième, et ainsi de suite. Il y a {n} rangées. Combien de boules y a-t-il en tout ?": (x, { n }) => [T("Multiplie le nombre de rangées par le nombre suivant, puis divise par 2."), rangees(n)],
  "Un triangle de boules a {n} rangées et {t} boules en tout. Chaque rangée a une boule de plus que la précédente. Combien de boules y aura-t-il en tout avec une rangée de plus ?": (x, { n, t }) => [T("La nouvelle rangée a {k} boules.", { k: n + 1 }), plus(t, n + 1)],
  "Tu ranges {t} boules en triangle : 1 dans la première rangée, 2 dans la deuxième, 3 dans la troisième, et ainsi de suite. Combien de rangées obtiens-tu ?": (x, { t }) => [T("Ajoute une rangée à la fois, jusqu'à {t} boules.", { t }), `${Array.from({ length: x.reponse }, (_, k) => k + 1).join(" + ")} = ${t}`, T("Compte les rangées : {n}.", { n: x.reponse })],
  "Un triangle de {a} rangées et un triangle de {b} rangées forment ensemble un carré de boules. Combien de boules a ce carré ?": (x, { a, b }) => [T("Les deux triangles ont {a} et {b} boules.", { a: triangle(a), b: triangle(b) }), plus(triangle(a), triangle(b)), T("C'est un carré de {n} boules de côté.", { n: a }), fois(a, a)],
  "Tu alignes des carrés faits d'allumettes. Deux carrés voisins partagent une allumette. Combien d'allumettes te faut-il pour {n} carrés ?": (x, { n }) => [CARRES, `4 + ${n - 1} × 3 = ${x.reponse}`],
  "Tu alignes des triangles faits d'allumettes. Deux triangles voisins partagent une allumette. Combien d'allumettes te faut-il pour {n} triangles ?": (x, { n }) => [T("Le premier triangle demande 3 allumettes, chaque triangle suivant seulement 2."), `3 + ${n - 1} × 2 = ${x.reponse}`],
  "Tu alignes des carrés faits d'allumettes. Deux carrés voisins partagent une allumette. Tu utilises {t} allumettes. Combien de carrés obtiens-tu ?": (x, { t }) => [CARRES, T("Mets de côté la première allumette. Chaque carré en utilise alors 3."), moins(t, 1), divise(t - 1, 3)],
  "Quatre personnes peuvent s'asseoir à une table carrée, une de chaque côté. Tu colles {n} tables pour en faire une seule, toute droite. Combien de personnes peuvent s'y asseoir ?": (x, { n }) => [BOUTS, `${n} × 2 + 2 = ${x.reponse}`],
  "Un seul rang de tables carrées, collées les unes aux autres, a {t} places : une par côté libre. Combien de tables y a-t-il ?": (x, { t }) => [BOUTS, moins(t, 2), divise(t - 2, 2)],
  // Défaire un calcul
  "Un verre contient {f} L. Combien de verres remplis-tu avec {n} L ?": (x, { f, n }) => { const d = Number(f.split("/")[1]); return [T("Avec un litre, tu remplis {d} verres.", { d }), fois(n, d)]; },
  "Une recette demande {f} de tasse de farine. Tu as {n} tasses de farine. Combien de fois peux-tu faire la recette ?": (x, { f, n }) => { const [a, b] = f.split("/"); return [T("Cherche combien de fois {f} tient dans {n}.", { f, n }), RETOURNER, a === "1" ? fois(n, b) : `${n} × ${b} ÷ ${a} = ${x.reponse}`]; },
  "Combien vaut cette division : {e} ?": (x, { e }) => { const [n, f] = e.split(" ÷ "), [a, b] = f.split("/"), [c, d] = n.split("/"); return [RETOURNER, d ? `${n} × ${b}/${a} = ${c * b}/${d * a} = ${x.reponse}` : `${n} × ${b}/${a} = ${n * b}/${a} = ${x.reponse}`]; },
  "À quelle puissance faut-il élever {b} pour obtenir {x} ?": (ex, { b }) => [exposants(b, ex.reponse), T("Nombre de {b} dans cette multiplication : {n}.", { b, n: ex.reponse })],
  "Combien vaut ce logarithme : {e} ?": (ex, { e }) => { const x = Number(e.split(" ")[1]), b = Math.round(x ** (1 / ex.reponse)); return [T("On cherche combien de {b} il faut multiplier pour obtenir {x}.", { b, x }), exposants(b, ex.reponse), T("Nombre de {b} dans cette multiplication : {n}.", { b, n: ex.reponse })]; },
  "Le nombre de bactéries double chaque heure. Au départ, il y en a une seule. Au bout de combien d'heures y en a-t-il {x} ?": (ex) => [T("Heure après heure : {l}.", { l: Array.from({ length: ex.reponse }, (_, k) => 2 ** (k + 1)).join(", ") }), T("Compte les heures : {n}.", { n: ex.reponse })],
  "On sait que {p} et que {q}. Combien vaut {r} ?": (x, { p, q, r }) => { const lu = (s) => Number(s.split(" ")[1]), [a, b] = [p, q].map((s) => Number(s.split(" = ")[1])); return [fois(lu(p), lu(q)), T("Quand on multiplie les nombres, on additionne leurs logarithmes."), plus(a, b)]; },
  "Quelle multiplication donne ce résultat : {e} ?": (x) => { const [a, b] = [...x.attendu.matchAll(/([−+]) (\d+)/g)].map(([, s, n]) => (s === "−" ? -n : Number(n))), ecrit = (n) => (n < 0 ? `−${-n}` : String(n)); return [T("Cherche deux nombres : leur somme est {s} et leur produit est {p}.", { s: ecrit(a + b), p: ecrit(a * b) }), T("Ce sont {a} et {b}.", { a: ecrit(a), b: ecrit(b) })]; },
  "Complète cette multiplication : {e}. Quel nombre remplace □ ?": (x, { e }) => { const p = Number(e.split(" = ")[0].split(" ").at(-1)), a = p / x.reponse; return [T("Les deux nombres multipliés donnent {p}.", { p }), divise(p, a)]; },
  "On écrit le nombre commun devant la parenthèse : {e}. Quel nombre remplace □ ?": (x, { e }) => { const [k, t] = [parseInt(e), Number(e.split(" = ")[0].split(" + ")[1])]; return [T("Le nombre devant multiplie tout ce qui est dans la parenthèse. Divise donc par {k}.", { k }), divise(t, k)]; },
  "Le même nombre remplace les deux □ : {e}. Lequel ?": (x) => [T("Les termes en x s'annulent. Il reste le carré du nombre cherché."), `${x.reponse} × ${x.reponse} = ${x.reponse ** 2}`],
  // Des formes et des angles
  "La grande aiguille d'une horloge est sur le 12 et la petite sur le {h}. Combien de degrés mesure le plus petit angle entre les deux ?": (x, { h }) => [TOUR, fois(h, 30), ...angle(h * 30)],
  "De combien de degrés la grande aiguille d'une horloge tourne-t-elle en {n} minutes ?": (x, { n }) => [GRANDE, fois(n, 6)],
  "De combien de degrés la petite aiguille d'une horloge tourne-t-elle en {n} heures ?": (x, { n }) => [T("En une heure, la petite aiguille avance d'un nombre au suivant, donc de 30°."), fois(n, 30)],
  "La grande aiguille d'une horloge a tourné de {a}°. Combien de minutes ont passé ?": (x, { a }) => [GRANDE, divise(a, 6)],
  "La grande aiguille d'une horloge est sur le 6. La petite est juste au milieu, entre le {a} et le {b}. Combien de degrés mesure le plus petit angle entre les deux ?": (x, { a }) => { const k = a < 6 ? 5 - a : a - 6; return [TOUR, k === 1 ? T("Entre les deux aiguilles, il y a 30°, plus la moitié de 30°.") : k ? T("Entre les deux aiguilles, il y a {k} fois 30°, plus la moitié de 30°.", { k }) : T("Entre les deux aiguilles, il y a la moitié de 30°."), k ? `${k > 1 ? `${k} × ` : ""}30 + 15 = ${x.reponse}` : divise(30, 2)]; },
  "Tu peins un grand cube, puis tu le coupes en petits cubes égaux, {n} par arête. Combien de petits cubes ont exactement trois faces peintes ?": () => [T("Ce sont les petits cubes des coins. Un cube a toujours 8 coins.")],
  "Tu peins un grand cube, puis tu le coupes en petits cubes égaux, {n} par arête. Combien de petits cubes ont exactement deux faces peintes ?": (x, { n }) => [interieur(n), T("Un cube a 12 arêtes."), fois(12, n - 2)],
  "Tu peins un grand cube, puis tu le coupes en petits cubes égaux, {n} par arête. Combien de petits cubes ont une seule face peinte ?": (x, { n }) => [interieur(n), T("Au milieu de chaque face, il y a donc un carré de {k} sur {k}. Un cube a 6 faces.", { k: n - 2 }), `6 × ${n - 2} × ${n - 2} = ${x.reponse}`],
  "Tu peins un grand cube, puis tu le coupes en petits cubes égaux, {n} par arête. Combien de petits cubes n'ont aucune face peinte ?": (x, { n }) => [T("Enlève la couche peinte : il reste un cube de {k} petits cubes de côté.", { k: n - 2 }), `${n - 2} × ${n - 2} × ${n - 2} = ${x.reponse}`],
  // Mesurer et économiser
  "Un mur mesure {a} pieds et {b} pouces. Combien de pouces cela fait-il en tout ?": (x, { a, b }) => [PIED, fois(a, 12), plus(a * 12, b)],
  "Une planche mesure {n} pouces. Tu la mesures en pieds. Combien de pouces reste-t-il après {a} pieds ?": (x, { n, a }) => [PIED, fois(a, 12), moins(n, a * 12)],
  "Combien de pieds y a-t-il dans {n} verges ?": (x, { n }) => [T("Une verge fait 3 pieds."), fois(n, 3)],
  "Un sac pèse {n} livres. Combien d'onces cela fait-il ?": (x, { n }) => [T("Une livre fait 16 onces."), fois(n, 16)],
  "Un pouce fait environ 2,5 cm. La diagonale d'un écran mesure {n} pouces. Combien de centimètres cela fait-il environ ?": (x, { n }) => [T("Deux pouces font 5 cm. Compte donc les groupes de deux pouces."), divise(n, 2), fois(n / 2, 5)],
  "Un vélo coûte {b} $. Tu mets {a} $ de côté chaque semaine. Combien de semaines te faut-il pour l'acheter ?": (x, { a, b }) => (b % a ? [T("Une semaine plus tôt, il te manque encore de l'argent."), fois(a, x.reponse - 1), T("Avec une semaine de plus, tu en as assez."), fois(a, x.reponse)] : [T("Divise le prix par ce que tu mets de côté chaque semaine."), divise(b, a)]),
  "Tu as déjà {c} $. Tu ajoutes {a} $ chaque semaine. Combien de dollars auras-tu dans {n} semaines ?": (x, { c, a, n }) => [T("Calcule d'abord ce que tu ajoutes."), fois(a, n), plus(a * n, c)],
  "Tu gagnes {a} $ par mois et tu en dépenses {b}. Combien de dollars peux-tu économiser en {n} mois ?": (x, { a, b, n }) => [T("Cherche d'abord ce qui reste chaque mois."), moins(a, b), fois(a - b, n)],
  "Dans {n} mois, tu veux avoir {b} $. Tu pars de zéro. Combien de dollars dois-tu mettre de côté chaque mois ?": (x, { n, b }) => [T("Partage la somme entre les mois."), divise(b, n)],
  "Tu achètes {k} cafés par semaine, à {a} $ chacun. Combien de dollars dépenses-tu en {n} semaines ?": (x, { k, a, n }) => [T("Calcule d'abord le prix d'une semaine."), fois(k, a), fois(k * a, n)],
};
