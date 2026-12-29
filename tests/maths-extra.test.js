// Chiffres, astuces, doublements, trajets, gains moyens, prix, essence, mélanges et rencontres : chaque réponse est refaite par un autre chemin, en comptant ou en simulant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_EXTRA } from "../src/maths-extra.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const proche = (a, b) => Math.abs(a - b) < 1e-6;
/** Le premier entier qui convient. */
const essai = (bon, de = 0) => { for (let n = de; n < 100000; n++) if (bon(n)) return n; };
const pas = (n, f) => { for (let k = 0; k < n; k++) f(k); };
const exposant = (x) => [Number(x[0]), Number([...x.slice(1)].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join(""))];
const trajets = (a, b) => (a && b ? trajets(a - 1, b) + trajets(a, b - 1) : 1), marches = (n) => (n < 2 ? 1 : marches(n - 1) + marches(n - 2));
const REFAIRE = [
  [/^Quel chiffre remplace/, (v) => { const l = [..."0123456789"].filter((c) => Number(v.x.replace("□", c)) % 9 === 0); assert.equal(l.length, 1); return Number(l[0]); }],
  [/^On divise \{n\} par 9/, (v) => v.n % 9], [/^Combien de nombres de 1/, (v) => Array.from({ length: v.n }, (_, k) => k + 1).filter((n) => n % v.k === 0).length],
  [/^Quel est le dernier chiffre de \{a\} ×/, (v) => Number(String(v.a * v.b).at(-1))], [/^Quel est le dernier chiffre de \{a\} \+/, (v) => Number(String(v.a + v.b + v.c).at(-1))],
  [/^Quel est le dernier chiffre de \{x\}/, (v) => { const [b, n] = exposant(v.x); let r = 1; pas(n, () => { r = (r * b) % 10; }); return r; }],
  [/^Combien de zéros/, (v) => String(v.a * v.b).match(/0*$/)[0].length],
  [/bactéries/, (v) => { let n = v.a; pas(v.n, () => { n += n; }); return n; }], [/nénuphars/, (v) => essai((j) => proche(2 ** (j - v.n), 0.5))],
  [/^Un réservoir contient/, (v) => { let n = v.a; pas(v.n, () => { n /= 2; }); return n; }], [/^Un placement/, (v) => { let [s, t] = [v.a, 0]; while (s < v.b) { s *= 2; t += v.d; } assert.equal(s, v.b); return t; }],
  [/quadrillage/, (v) => trajets(v.a, v.b)], [/chemins de la maison/, (v) => { let n = 0; pas(v.a, () => pas(v.b, () => n++)); return n; }],
  [/escalier/, (v) => marches(v.n)], [/routes entre deux villes/, (v) => { let n = 0; pas(v.n, (x) => pas(v.n, (y) => { n += x !== y; })); return n; }],
  [/^Une roue/, (v) => v.g / v.n], [/^Un billet/, (v) => (v.n * v.c - v.g) / v.n], [/^Tu lances un dé/, (v) => [1, 2, 3, 4, 5, 6].reduce((s, x) => s + x * v.k, 0) / 6],
  [/3 articles pour/, (v) => { let s = 0; pas(v.n, (k) => { if (k % 3 < 2) s += v.p; }); return s; }], [/moitié prix/, (v) => v.p + v.p / 2], [/^Un abonnement/, (v) => essai((n) => n * v.b > v.a)],
  [/lui faut-il pour/, (v) => (v.c / 100) * v.d], [/consomme-t-elle aux 100/, (v) => (v.l / v.d) * 100], [/dollars d'essence/, (v) => (v.c / 100) * v.d * v.p], [/^Il reste \{l\}/, (v) => essai((d) => proche((v.c / 100) * d, v.l))],
  [/^On mélange/, (v) => { const l = [...Array(v.a).fill(v.p), ...Array(v.b).fill(v.q)]; return l.reduce((x, y) => x + y) / l.length; }],
  [/^Il y a \{s\} g/, (v) => essai((p) => proche((v.n * p) / 100, v.s))], [/^Un sirop/, (v) => (v.n / 100) * v.p], [/^Une boisson/, (v) => ((v.a * v.p) / 100 / (v.a + v.b)) * 100],
  [/^Deux cyclistes/, (v) => essai((t) => v.a * t + v.b * t >= v.d)], [/^Léa a/, (v) => essai((t) => v.b * t >= v.d + v.a * t)], [/^Deux voitures/, (v) => v.t * v.a + v.t * v.b],
  [/^Tu fais/, (v) => (2 * v.d) / (v.d / v.a + v.d / v.b)],
];

for (const [section, unites] of SECTIONS_EXTRA) test(`${section} : chaque réponse est juste, et la seule`, () => {
  for (const [id] of unites) for (const niveau of [0, 1, 2, 3]) for (let g = 0; g < 60; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 211 + niveau));
    assert.equal(l.length, 10, id);
    for (const x of l) {
      const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, ou = `${id} ${niveau} ${JSON.stringify(x)}`;
      if (x.genre === "nombre") assert.ok(x.reponse >= 0 && proche(x.reponse * 100, Math.round(x.reponse * 100)) && x.reponse === x.attendu, ou);
      if (cle.startsWith("Calcule de tête")) { assert.equal(x.reponse, x.question[0] * x.question[2], ou); continue; }
      if (cle.startsWith("Quel nombre se divise")) { assert.deepEqual(x.options.filter((n) => n % v.k === 0), [x.attendu], ou); assert.equal(x.options.length, 4); continue; }
      if (cle.startsWith("Quel sac")) { const prix = x.options.map((o) => o.valeurs.p / o.valeurs.k); assert.ok(prix.every((p, i) => i === x.bonne || p > prix[x.bonne]), ou); continue; }
      if (cle.startsWith("Le jeu A donne")) { const d = v.a / v.n - v.b / v.m; assert.ok(d !== 0 && x.attendu.cle === (d > 0 ? "Le jeu A" : "Le jeu B"), ou); continue; }
      const f = REFAIRE.find(([m]) => m.test(cle)); assert.ok(f, cle); assert.ok(proche(f[1](v), x.reponse), ou);
      if (/^Quel est le dernier chiffre de \{x\}/.test(cle)) { // la liste citée donne bien la réponse
        const [b, n] = exposant(v.x), cite = expliquer(x)[0].valeurs.l.split(", ").map(Number); assert.equal(cite[(n - 1) % 4], x.reponse, ou); cite.forEach((c, k) => assert.equal(b ** (k + 1) % 10, c)); assert.equal(expliquer(x)[1].valeurs.n, n);
      } else if (cle.startsWith("Quel est le dernier")) assert.equal(expliquer(x).at(-1).valeurs.n, x.reponse, ou);
    }
  }
});
