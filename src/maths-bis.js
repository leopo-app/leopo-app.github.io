// Hexadécimal, chiffres cachés, logique, températures, données, énergie, salaire, densité, trigonométrie et identités : la huitième partie du cours de maths. Mêmes règles que maths.js.
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { arrondi, nombre } from "./maths-base.js";

const resous = { consigne: T("Résous le problème") }, probleme = (question, r) => nombre(question, r, resous), dire = (consigne, r) => nombre(null, r, { consigne });
const OUI_NON = [T("Oui"), T("Non")];

/* ---------- Codes et énigmes ---------- */

export const hexa = (n) => n.toString(16).toUpperCase();
const LETTRES = [..."ABCDEF"];
function hexadecimal(h, niveau, i) {
  const n = entre(h, 17, niveau > 1 ? 255 : 16 * (4 + niveau * 3) - 1);
  if (i % 4 === 0) return dire(T("Quel nombre s'écrit {x} en hexadécimal ?", { x: hexa(n) }), n);
  if (i % 4 === 1) return qcm(h, { consigne: T("Comment s'écrit {n} en hexadécimal ?", { n }), bonne: hexa(n), leurres: [n + 16, n - 1, n + 1, n > 32 ? n - 16 : n + 32].map(hexa) });
  if (i % 4 === 2) return dire(T("En hexadécimal, combien vaut le chiffre {x} ?", { x: tirer(h, LETTRES) }), 0);
  const k = entre(h, 1, 3);
  return dire(T(k === 1 ? "Combien de nombres différents peux-tu écrire avec un seul chiffre hexadécimal ?" : "Combien de nombres différents peux-tu écrire avec {k} chiffres hexadécimaux, zéros compris ?", { k }), 16 ** k);
}
const hexadecimaux = (h, niveau, i) => { const x = hexadecimal(h, niveau, i), v = x.consigne.valeurs?.x; if (i % 4 === 2) x.reponse = x.attendu = parseInt(v, 16); return x; };
function chiffresCaches(h, niveau, i) {
  const cacher = (n) => { const s = String(n), p = entre(h, 0, s.length - 1); return [`${s.slice(0, p)}□${s.slice(p + 1)}`, Number(s[p])]; }, a = entre(h, 12, 49 + niveau * 16), b = entre(h, 12, 49 + niveau * 16);
  if (i % 4 === 3) { const d = entre(h, 2, 9), trois = niveau > 1 && h() < 0.5; return dire(T("Le même chiffre remplace chaque □ : {x}. Lequel ?", { x: trois ? `□□ + □□ + □ = ${23 * d}` : `□□ + □ = ${12 * d}` }), d); }
  const [x, r] = cacher(a), k = entre(h, 2, 4 + niveau);
  return dire(T("Quel chiffre remplace □ dans ce calcul : {x} ?", { x: i % 4 === 0 ? `${x} + ${b} = ${a + b}` : i % 4 === 1 ? `${a + b} − ${x} = ${b}` : `${x} × ${k} = ${a * k}` }), r);
}
/** Des règles « si… alors… » : [la règle, le début, son contraire, la suite, son contraire]. */
export const REGLES = [
  [T("S'il pleut, Tom prend son parapluie."), T("Il pleut."), T("Il ne pleut pas."), T("Tom prend son parapluie."), T("Tom ne prend pas son parapluie.")],
  [T("Si le magasin est ouvert, la lumière est allumée."), T("Le magasin est ouvert."), T("Le magasin est fermé."), T("La lumière est allumée."), T("La lumière est éteinte.")],
  [T("Si le train est en retard, Léa rate son cours."), T("Le train est en retard."), T("Le train est à l'heure."), T("Léa rate son cours."), T("Léa ne rate pas son cours.")],
  [T("Si le chat a faim, il miaule."), T("Le chat a faim."), T("Le chat n'a pas faim."), T("Le chat miaule."), T("Le chat ne miaule pas.")],
];
const CONTRAIRES = [
  [T("Tous les élèves sont là."), T("Au moins un élève n'est pas là."), [T("Aucun élève n'est là."), T("Un seul élève est là.")]],
  [T("Aucune lampe ne marche."), T("Au moins une lampe marche."), [T("Toutes les lampes marchent."), T("Une seule lampe ne marche pas.")]],
];
export const INCONNU = T("On ne peut pas savoir");
function logique(h, niveau, i) {
  if (i % 10 === 9) { const [dit, bonne, leurres] = tirer(h, CONTRAIRES); return qcm(h, { consigne: T("Cette phrase est fausse : « {x} » Qu'est-ce qui est vrai ?", { x: dit }), bonne, leurres }); }
  if (i % 3 === 0) {
    const [si, p, nonP, q, nonQ] = tirer(h, REGLES), k = entre(h, 0, 3), [fait, a, b] = [[p, q, nonQ], [nonQ, nonP, p], [nonP, nonQ, q], [q, p, nonP]][k];
    return qcm(h, { consigne: T("{regle} {fait} Que peux-tu conclure ?", { regle: si, fait }), bonne: k < 2 ? a : INCONNU, leurres: [a, b, INCONNU] });
  }
  if (i % 3 === 1) {
    const noms = melanger(h, ["Léa", "Tom", "Zoé", "Marc", "Anna"]).slice(0, 3 + Math.min(1, niveau)), indices = melanger(h, noms.slice(1).map((b, k) => [noms[k], b])), premier = h() < 0.5;
    const phrases = indices.map(([a, b]) => T("{a} arrive avant {b}.", { a, b })), valeurs = { l: phrases };
    return qcm(h, { consigne: premier ? T("{l} Qui arrive en premier ?", valeurs) : T("{l} Qui arrive en dernier ?", valeurs), bonne: premier ? noms[0] : noms.at(-1), leurres: noms });
  }
  const n = entre(h, 2, 5 + niveau), k = niveau ? entre(h, 2, 4) : 2;
  return probleme(T("Un sac contient beaucoup de billes de {n} couleurs. Tu en prends sans regarder. Combien dois-tu en prendre, au minimum, pour être sûr d'en avoir {k} de la même couleur ?", { n, k }), (k - 1) * n + 1);
}

/* ---------- Mesurer le monde ---------- */

export const enF = (c) => (c * 9) / 5 + 32;
function temperatures(h, niveau, i) {
  const c = entre(h, niveau ? -3 : 0, 8 + niveau * 4) * 5;
  if (i % 4 === 0) return probleme(T("Une température est de {n} °C. Combien de degrés Fahrenheit cela fait-il ?", { n: c }), enF(c));
  if (i % 4 === 1) return c < 0 ? null : probleme(T("Une température est de {n} °F. Combien de degrés Celsius cela fait-il ?", { n: enF(c) }), c);
  if (i % 4 === 2) { const n = entre(h, 1, 5 + niveau * 2) * 5; return probleme(T("La température monte de {n} °C. De combien de degrés Fahrenheit monte-t-elle ?", { n }), (n * 9) / 5); }
  const f = enF(c) + tirer(h, [-1, 1]) * entre(h, 2, 12), a = `${c} °C`, b = `${f} °F`;
  return qcm(h, { consigne: T("Quelle température est la plus chaude ?"), bonne: enF(c) > f ? a : b, leurres: [a, b], ordre: true });
}
function densites(h, niveau, i) {
  const d = entre(h, 2, 9 + niveau * 5) * 10, k = entre(h, 2, 9 + niveau * 8);
  if (i % 4 === 0) return probleme(T("Une ville de {k} km² a {n} habitants. Combien d'habitants y a-t-il par km² ?", { k, n: d * k }), d);
  if (i % 4 === 1) return probleme(T("Une région de {k} km² a {d} habitants par km². Combien d'habitants a-t-elle ?", { k, d }), d * k);
  const v = entre(h, 2, 10 + niveau * 5) * 10;
  if (i % 4 === 2) { const r = tirer(h, niveau ? [0.5, 0.8, 1.5, 2.5, 3, 8] : [2, 3, 5, 8]); return probleme(T("Un objet plein de {v} cm³ pèse {m} g. Combien de grammes pèse chaque cm³ ?", { v, m: arrondi(v * r) }), r); }
  const flotte = h() < 0.5, m = flotte ? entre(h, Math.ceil(v * 0.4), v - 4) : entre(h, v + 4, v * 2);
  return qcm(h, { consigne: T("Un objet plein de {v} cm³ pèse {m} g. L'eau pèse 1 g par cm³. L'objet flotte-t-il ?", { v, m }), bonne: OUI_NON[Number(!flotte)], leurres: OUI_NON, ordre: true });
}

/* ---------- Au travail et à la maison ---------- */

function donnees(h, niveau, i) {
  const g = entre(h, 1, 5 + niveau * 3), p = tirer(h, niveau ? [2, 4, 5, 8, 10] : [2, 5, 10]);
  if (i % 4 === 0) return probleme(T("1 Go vaut 1000 Mo. Combien de photos de {p} Mo tiennent dans {g} Go ?", { p, g }), (g * 1000) / p);
  if (i % 4 === 1) { const v = tirer(h, niveau ? [5, 10, 20, 25, 50] : [10, 20, 50]), t = entre(h, 3, 20 + niveau * 10); return probleme(T("Tu télécharges un fichier de {n} Mo à {v} Mo par seconde. Combien de secondes faut-il ?", { n: v * t, v }), t); }
  if (i % 4 === 2) { const v = entre(h, 1, 6 + niveau * 6); return probleme(T("Un octet, c'est 8 bits. Une connexion transporte {n} mégabits par seconde. Combien de mégaoctets par seconde cela fait-il ?", { n: v * 8 }), v); }
  const m = entre(h, 2, 6 + niveau * 3), d = tirer(h, [100, 200, 250, 500]);
  return probleme(T("Une vidéo utilise {m} Mo par minute. Combien de minutes peux-tu regarder avec {d} Mo ?", { m: tirer(h, [2, 5, 10]) * (m > 5 ? 2 : 1), d }), 0);
}
const donneesJustes = (h, niveau, i) => { const x = donnees(h, niveau, i), v = x.question.valeurs; if (v.m) { const r = v.d / v.m; if (!Number.isInteger(r)) return null; x.reponse = x.attendu = r; } return x; };
function energie(h, niveau, i) {
  const p = tirer(h, niveau ? [50, 100, 200, 500, 1500, 2000] : [100, 500, 1000, 2000]), t = entre(h, 2, 10 + niveau * 5), e = (p * t) / 1000;
  if (i % 4 === 0) return probleme(T("Un appareil de {p} W marche pendant {t} heures. 1 kWh, c'est 1000 W pendant une heure. Combien de kWh utilise-t-il ?", { p, t }), e);
  const c = tirer(h, niveau ? [0.1, 0.2, 0.15] : [0.1, 0.2]), n = entre(h, 2, 12 + niveau * 6) * 10;
  if (i % 4 === 1) return probleme(T("Un kWh coûte {c} $. Combien de dollars coûtent {n} kWh ?", { c, n }), arrondi(c * n));
  const vieux = tirer(h, [60, 75, 100]), neuf = tirer(h, [10, 15, 20]);
  if (i % 4 === 2) { const s = tirer(h, [100, 200, 1000]); return probleme(T("Tu remplaces une ampoule de {a} W par une ampoule de {b} W. Combien de kWh économises-tu en {t} heures ?", { a: vieux, b: neuf, t: s }), ((vieux - neuf) * s) / 1000); }
  const k = entre(h, 2, 6 + niveau);
  return probleme(T("Un chauffage de {k} kW marche {t} heures par jour. Combien de kWh utilise-t-il en 30 jours ?", { k, t }), k * t * 30);
}
function salaires(h, niveau, i) {
  const s = entre(h, 8, 14 + niveau * 4) * 2;
  if (i % 4 === 0) { const x = entre(h, 1, 6 + niveau * 2); return probleme(T("Tu gagnes {s} $ de l'heure. Après 40 heures par semaine, chaque heure est payée une fois et demie. Combien gagnes-tu pour une semaine de {n} heures ?", { s, n: 40 + x }), 40 * s + 1.5 * s * x); }
  if (i % 4 === 1) { const m = entre(h, 15, 30 + niveau * 15) * 100; return probleme(T("Tu gagnes {a} $ par an, en 12 paies égales. Combien de dollars vaut chaque paie ?", { a: m * 12 }), m); }
  const p = tirer(h, niveau ? [5, 10, 15, 20, 25] : [10, 20]), v = entre(h, 4, 15 + niveau * 10) * 100;
  if (i % 4 === 2) return probleme(T("Ta paie est de {v} $. On retire {p} % pour les impôts. Combien te reste-t-il ?", { v, p }), v - (v * p) / 100);
  const b = entre(h, 2, 8) * 100, c = tirer(h, [2, 5, 10]);
  return probleme(T("Tu reçois {b} $ par semaine, plus {p} % de tes ventes. Tu vends pour {v} $. Combien gagnes-tu ?", { b, p: c, v }), b + (v * c) / 100);
}

/* ---------- Triangles et carrés ---------- */

const TRIPLETS = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [7, 24, 25], [24, 7, 25]];
function trigonometrie(h, niveau, i) {
  const [a, b, c] = tirer(h, TRIPLETS.slice(0, niveau > 1 ? 6 : 4)), k = entre(h, 1, 2 + niveau);
  if (i % 4 === 0) return dire(T("Dans un triangle rectangle, le côté opposé à un angle mesure {a} cm et l'hypoténuse {c} cm. Quel est le sinus de cet angle ?", { a: a * k, c: c * k }), a / c);
  if (i % 4 === 1) return dire(T("Dans un triangle rectangle, le côté adjacent à un angle mesure {b} cm et l'hypoténuse {c} cm. Quel est le cosinus de cet angle ?", { b: b * k, c: c * k }), b / c);
  if (i % 4 === 2) { const s = tirer(h, niveau ? [0.2, 0.3, 0.4, 0.6, 0.7, 0.8] : [0.5, 0.6, 0.8]), l = entre(h, 1, 4 + niveau * 2) * 10; return dire(T("Dans un triangle rectangle, le sinus d'un angle vaut {s} et l'hypoténuse mesure {c} cm. Combien de centimètres mesure le côté opposé à cet angle ?", { s, c: l }), arrondi(s * l)); }
  const t = tirer(h, [0.5, 1.5, 2, 2.5, 3]), l = entre(h, 1, 4 + niveau * 2) * 4;
  return dire(T("Dans un triangle rectangle, le côté opposé à un angle mesure {a} cm et le côté adjacent {b} cm. Quelle est la tangente de cet angle ?", { a: t * l, b: l }), t);
}
function identites(h, niveau, i) {
  const a = entre(h, 2, 6 + niveau * 2), signe = h() < 0.5 ? "+" : "−", trouve = (x, r) => dire(T("Quel nombre remplace □ : {x} ?", { x }), r);
  if (i % 4 === 0) return trouve(`(x ${signe} ${a})² = x² ${signe} □x + ${a * a}`, 2 * a);
  if (i % 4 === 1) return trouve(`(x + ${a})(x − ${a}) = x² − □`, a * a);
  if (i % 4 === 2) return trouve(`x² ${signe} ${2 * a}x + ${a * a} = (x ${signe} □)²`, a);
  return trouve(`(x ${signe} ${a})² = x² ${signe} ${2 * a}x + □`, a * a);
}

export const SECTIONS_BIS = [
  ["Codes et énigmes", [
    ["hexadecimal", "L'hexadécimal", "On compte avec 16 chiffres : 0 à 9, puis A à F. Le chiffre de gauche compte les seizaines : 2F, c'est 2 × 16 + 15.", hexadecimaux],
    ["chiffres-caches", "Les chiffres cachés", "Fais l'opération inverse pour retrouver le nombre complet, puis regarde le chiffre qui manque.", chiffresCaches],
    ["logique", "Raisonner sans se tromper", "« S'il pleut, je prends mon parapluie » ne dit rien des jours sans pluie : je peux le prendre quand même.", logique],
  ]],
  ["Mesurer le monde", [
    ["temperatures", "Celsius et Fahrenheit", "Pour passer de Celsius à Fahrenheit, multiplie par 9, divise par 5, puis ajoute 32. L'eau gèle à 0 °C, soit 32 °F.", temperatures],
    ["densites", "La densité", "Une densité dit combien il y a de choses dans un même espace : des habitants par km², des grammes par cm³.", densites],
  ]],
  ["Au travail et à la maison", [
    ["donnees", "Fichiers et téléchargements", "La taille d'un fichier se compte en octets. 1 Mo vaut un million d'octets, et 1 Go vaut 1000 Mo.", donneesJustes],
    ["energie", "L'électricité", "Un kilowattheure (kWh), c'est l'énergie qu'utilise un appareil de 1000 W pendant une heure.", energie],
    ["salaires", "La paie", "Calcule d'abord la partie normale, puis ajoute les heures supplémentaires ou enlève les retenues.", salaires],
  ]],
  ["Triangles et carrés", [
    ["trigonometrie", "Sinus, cosinus, tangente", "Dans un triangle rectangle : sinus = opposé ÷ hypoténuse, cosinus = adjacent ÷ hypoténuse, tangente = opposé ÷ adjacent.", trigonometrie],
    ["identites", "Les carrés avec x", "(x + 3)², c'est x² + 6x + 9 : le double de 3, puis le carré de 3.", identites],
  ]],
];
