// Mesurer, fractions, solides et raisonnement : chaque réponse est refaite par un autre chemin, en comptant ou en essayant les nombres.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_AUTRES } from "../src/maths-autres.js";
import { hasardDe } from "../src/outils.js";

const proche = (a, b) => Math.abs(a - b) < 1e-6;
const essai = (f, max = 5000) => { for (let k = 0; k <= max; k++) if (f(k)) return k; };
const frac = (x) => x.f[0] / x.f[1];
/** « 1.25 kg » ou « 1250 g », ramené à la petite unité. */
const petite = (s) => { const [n, u] = s.split(" "); return Number(n) * { kg: 1000, L: 1000, g: 1, mL: 1 }[u]; };
const SEMAINE = "lundi mardi mercredi jeudi vendredi samedi dimanche".split(" "), ANNEE = "janvier février mars avril mai juin juillet août septembre octobre novembre décembre".split(" ");
/** Un solide construit point par point : ses arêtes sont comptées une à une. */
function solide(x) {
  const n = x.valeurs?.n ?? 4, pointe = /^Pyramide/.test(x.cle), points = [...Array(n).keys()].map((k) => `b${k}`), aretes = new Set(), faces = [points.slice()];
  if (pointe) points.push("p"); else { const haut = [...Array(n).keys()].map((k) => `h${k}`); points.push(...haut); faces.push(haut); }
  for (let k = 0; k < n; k++) { const s = (k + 1) % n; faces.push(pointe ? [`b${k}`, `b${s}`, "p"] : [`b${k}`, `b${s}`, `h${s}`, `h${k}`]); }
  for (const f of faces) f.forEach((p, i) => aretes.add([p, f[(i + 1) % f.length]].sort().join()));
  assert.equal(points.length - aretes.size + faces.length, 2); // Euler
  return { f: faces.length, a: aretes.size, s: points.length };
}
/** Une surface comptée carré par carré. */
const carres = (a, b, dedans = () => true) => { let t = 0; for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) t += dedans(x, y); return t; };
const suite = (a, pas, n) => { let x = a; for (let k = 1; k < n; k++) x = pas(x); return x; };

const VALEURS = [
  [/kilogrammes font \{n\} t/, (x, v) => v.n * 1000], [/grammes font \{n\} kg/, (x, v) => v.n * 1000], [/kilogrammes font \{n\} g/, (x, v) => v.n / 1000], [/^Un panier/, (x, v) => v.a + petite(`${v.b} kg`)],
  [/centilitres/, (x, v) => v.n * 100], [/millilitres/, (x, v) => v.n * 1000], [/^Combien de litres/, (x, v) => v.n / 1000], [/^Combien de verres/, (x, v) => essai((k) => proche(k * v.v, v.n * 1000))],
  [/semaines et/, (x, v) => Array(v.n).fill(7).reduce((a, b) => a + b, v.k)], [/^Un voyage/, (x, v) => { let t = 0; for (let j = v.a; j <= v.b; j++) t++; assert.ok(v.a > 1 && v.b < 31); return t; }],
  [/^Combien font \{f\} de/, (x, v) => essai((r) => r * v.f.f[1] === v.n * v.f.f[0])], [/^Un sac/, (x, v) => essai((r) => r * v.f.f[1] === v.n * v.f.f[0])],
  [/tu en dépenses/, (x, v) => essai((r) => proche(r, v.n - v.n * frac(v.f)))], [/d'un nombre et on obtient/, (x, v) => essai((n) => n && n * v.f.f[0] === v.r * v.f.f[1])],
  [/fraction en nombre décimal/, (x) => frac(x.question[0])], [/fraction en pourcentage/, (x) => frac(x.question[0]) * 100], [/^Écris \{n\} en pourcentage/, (x, v) => v.n * 100],
  // Autour d'une figure, on tourne en tout de 360 degrés.
  [/tous ses angles ensemble/, (x, v) => 180 * v.n - 360], [/mesure un angle/, (x, v) => 180 - 360 / v.n], [/^Combien de diagonales/, (x, v) => { let t = 0; for (let a = 0; a < v.n; a++) for (let b = a + 2; b < v.n; b++) t += !(a === 0 && b === v.n - 1); return t; }],
  [/combien de triangles/, (x, v) => { let t = 0; for (let k = 1; k + 1 < v.n; k++) t++; return t; }],
  [/^Combien de faces/, (x, v) => solide(v.solide).f], [/^Combien d'arêtes/, (x, v) => solide(v.solide).a], [/^Combien de sommets/, (x, v) => solide(v.solide).s],
  [/^Un jardin/, (x, v) => { assert.ok(v.c < v.a && v.d < v.b); return carres(v.a, v.b, (i, j) => !(i < v.c && j < v.d)); }], [/^On colle/, (x, v) => carres(v.a, v.a) + carres(v.b, v.c)],
  [/^Un trapèze/, (x, v) => { assert.ok(v.a > v.b); return v.b * v.c + ((v.a - v.b) * v.c) / 2; }], [/^Un mur/, (x, v) => { let t = 0; for (let i = 0; i < v.a; i += v.c) for (let j = 0; j < v.b; j += v.c) t++; assert.ok(v.a % v.c === 0 && v.b % v.c === 0); return t; }],
  [/de plus que Tom/, (x, v) => essai((t) => t + (t + v.d) === v.s)], [/^Tom a \{k\} fois/, (x, v) => essai((l) => l + l * v.k === v.s)], [/et son père/, (x, v) => essai((n) => v.b + n === 2 * (v.a + n))], [/^Dans \{n\} ans/, (x, v) => essai((a) => a && a + v.n === a * v.k)],
  [/avance de \{d\} chaque fois\. Quel nombre/, (x, v) => suite(v.a, (y) => y + v.d, v.n)], [/À quel rang/, (x, v) => essai((n) => n && suite(v.a, (y) => y + v.d, n) === v.x, 200)], [/double chaque fois/, (x, v) => suite(v.a, (y) => y + y, v.n)],
];
const JUGES = [
  [/le plus lourd|quantité est la plus grande/, (o, x) => x.options.every((y) => y === o || petite(o) > petite(y))],
  [/^Aujourd'hui/, (o, x, v) => { let j = SEMAINE.indexOf(v.jour.cle); for (let k = 0; k < v.n; k++) j = j === 6 ? 0 : j + 1; return SEMAINE[j] === o.cle; }],
  [/^Combien de jours a ce mois/, (o, x, v) => o === new Date(Date.UTC(2023, ANNEE.indexOf(v.mois.cle) + 1, 0)).getUTCDate()], [/29 février/, (o, x, v) => (o.cle === "Oui") === (new Date(Date.UTC(v.n, 1, 29)).getUTCMonth() === 1)],
  [/^Quelle fraction est égale/, (o, x, v) => proche(frac(o), v.n)], [/^Quel solide/, (o, x, v) => solide(o).f === v.f && solide(o).s === v.s],
  [/^Quelle règle/, (o, x) => { const m = o.match(/^(\d*)n(?: ([+−]) (\d+))?$/), r = (n) => (m[1] ? Number(m[1]) : 1) * n + (m[2] === "−" ? -1 : 1) * Number(m[3] ?? 0); return x.question.filter((y) => typeof y === "number").every((y, i) => r(i + 1) === y); }],
];

for (const [section, unites] of SECTIONS_AUTRES) test(`${section} : chaque réponse est juste, et la seule`, () => {
  let n = 0;
  for (const [id] of unites) for (let niveau = 0; niveau < 4; niveau++) for (let g = 0; g < 60; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 163 + niveau));
    assert.equal(l.length, 10, `${id} ${niveau} ${g}`);
    for (const x of l) {
      const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, texte = `${id} ${niveau} ${JSON.stringify(x)}`, juge = JUGES.find(([m]) => m.test(cle));
      if (juge) { assert.ok(x.options.length >= (/29 février/.test(cle) ? 2 : 3), texte); assert.deepEqual(x.options.map((o) => juge[1](o, x, v)), x.options.map((_, i) => i === x.bonne), texte); }
      else {
        const attendu = VALEURS.find(([m]) => m.test(cle))?.[1](x, v, cle);
        assert.ok(attendu !== undefined && proche(attendu, x.reponse), `${attendu} ${texte}`);
        assert.match(String(x.reponse), /^\d+(\.\d{1,2})?$/, texte);
      }
      n++;
    }
  }
  assert.ok(n >= 4800, String(n));
});
