// Fibonacci, triangles, motifs, fractions, logarithmes, facteurs, horloge, cubes, mesures et épargne : chaque réponse est refaite par un autre chemin, en essayant ou en comptant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_QUINQUIES } from "../src/maths-quinquies.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const proche = (a, b) => Math.abs(a - b) < 1e-9, essai = (bon) => { for (let n = 0; n < 50000; n++) if (bon(n)) return n; };
const partie = (s) => { const [a, b = 1] = s.split("/").map(Number); return a / b; };
/** Tous les escaliers, un par un. */
const marches = (n) => (n < 0 ? 0 : n === 0 ? 1 : marches(n - 1) + marches(n - 2));
const boules = (n) => { let t = 0; for (let r = 1; r <= n; r++) for (let k = 0; k < r; k++) t++; return t; };
/** Les segments d'une rangée de n figures à c côtés : les côtés partagés ne sont posés qu'une fois. */
const segments = (n, c) => { let t = 0; for (let k = 0; k < n; k++) t += k ? c - 1 : c; return t; };
const places = (n) => { let t = 0; for (let k = 0; k < n; k++) for (const [x, y] of [[k - 1, 0], [k + 1, 0], [k, 1], [k, -1]]) if (y || x < 0 || x >= n) t++; return t; };
const BAS = { "₂": 2, "₃": 3, "₅": 5, "₁₀": 10 }, logarithme = (s) => { const [, b, x] = s.match(/^log(₁₀|[₂₃₅]) (\d+)$/); return essai((n) => BAS[b] ** n === Number(x)); };
const evalue = (s, x, boite) => Function("x", `return ${s.replaceAll("□", boite).replaceAll("−", "-").replaceAll("²", "**2").replace(/(\d)x/g, "$1*x").replace(/([\dx])\(/g, "$1*(").replaceAll(")(", ")*(")}`)(x);
const egales = (e, boite) => { const [g, d] = e.split(" = "); return [-7, -2, 0, 1, 3, 11].every((x) => evalue(g, x, boite) === evalue(d, x, boite)); };
const tour = (d) => { let r = d; while (r > 360) r -= 360; return r > 180 ? 360 - r : r; };
/** Les petits cubes ayant exactement k faces au bord. */
const peints = (n, k) => { let t = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) if ([a, b, c].reduce((s, x) => s + (x === 0) + (x === n - 1), 0) === k) t++; return t; };

const REFAIRE = [
  [/vient ensuite/, (v) => { const l = v.l.split(", ").map(Number); assert.equal(l[2], l[0] + l[1]); return l[3] + l[4]; }], [/chaque nombre est la somme.*remplace/, (v) => essai((n) => { const l = v.l.replace("□", n).split(", ").map(Number); return l.every((x, k) => k < 2 || x === l[k - 1] + l[k - 2]); })],
  [/escalier/, (v) => marches(v.n)], [/numéro/, (v) => marches(v.n - 1)],
  [/^Des boules/, (v) => boules(v.n)], [/rangée de plus \?/, (v) => { assert.equal(boules(v.n), v.t); return boules(v.n + 1); }], [/^Tu ranges/, (v) => essai((n) => boules(n) === v.t)], [/ce carré/, (v) => { assert.equal(v.a, v.b + 1); const r = boules(v.a) + boules(v.b); assert.ok(Number.isInteger(Math.sqrt(r))); return r; }],
  [/pour \{n\} carrés/, (v) => segments(v.n, 4)], [/pour \{n\} triangles/, (v) => segments(v.n, 3)], [/Combien de carrés/, (v) => essai((n) => segments(n, 4) === v.t)], [/^Quatre personnes/, (v) => places(v.n)], [/rang de tables/, (v) => essai((n) => n > 0 && places(n) === v.t)],
  [/verre|recette/, (v) => essai((n) => proche(n * partie(v.f), v.n))], [/cette division/, (v) => { const [a, b] = v.e.split(" ÷ ").map(partie); return essai((n) => proche(n * b, a)); }],
  [/quelle puissance/, (v) => essai((n) => v.b ** n === v.x)], [/ce logarithme/, (v) => logarithme(v.e)], [/bactéries/, (v) => { let n = 1, t = 0; while (n < v.x) { n += n; t++; } assert.equal(n, v.x); return t; }], [/^On sait/, (v) => { for (const y of [v.p, v.q]) { const [g, d] = y.split(" = "); assert.equal(logarithme(g), Number(d)); } return logarithme(v.r); }],
  [/remplace(nt)? (□|les deux)/, (v) => essai((n) => n > 0 && egales(v.e, n))],
  [/est sur le 12/, (v) => tour(v.h * 30)], [/grande.*tourne-t-elle/, (v) => { let d = 0; for (let k = 0; k < v.n; k++) d += 360 / 60; return d; }], [/petite.*tourne-t-elle/, (v) => { let d = 0; for (let k = 0; k < v.n; k++) d += 360 / 12; return d; }], [/a tourné de/, (v) => essai((n) => n * 6 === v.a)],
  [/est sur le 6/, (v) => { assert.equal(v.b, v.a + 1); return tour(Math.abs((v.a + 0.5) * 30 - 180)); }],
  [/trois faces/, (v) => peints(v.n, 3)], [/deux faces/, (v) => peints(v.n, 2)], [/une seule face/, (v) => peints(v.n, 1)], [/aucune face/, (v) => peints(v.n, 0)],
  [/^Un mur/, (v) => { assert.ok(v.b < 12); let p = v.b; for (let k = 0; k < v.a; k++) p += 12; return p; }], [/^Une planche/, (v) => { const r = essai((n) => n + 12 * v.a === v.n); assert.ok(r < 12); return r; }], [/verges/, (v) => v.n + v.n + v.n], [/onces/, (v) => v.n * 4 * 4], [/écran/, (v) => (v.n * 25) / 10],
  [/^Un vélo/, (v) => essai((n) => n * v.a >= v.b)], [/^Tu as déjà/, (v) => { let t = v.c; for (let k = 0; k < v.n; k++) t += v.a; return t; }], [/^Tu gagnes/, (v) => { assert.ok(v.a > v.b); return v.a * v.n - v.b * v.n; }], [/^Dans \{n\} mois/, (v) => essai((n) => n * v.n === v.b)], [/cafés/, (v) => { let t = 0; for (let s = 0; s < v.n; s++) for (let c = 0; c < v.k; c++) t += v.a; return t; }],
];

for (const [section, unites] of SECTIONS_QUINQUIES) test(`${section} : chaque réponse est juste, et la seule`, () => {
  const vus = new Set();
  for (const [id] of unites) for (const niveau of [0, 1, 2, 3]) for (let g = 0; g < 40; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 211 + niveau));
    assert.equal(l.length, 10, `${id} ${niveau} ${g}`);
    for (const x of l) {
      const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, ou = `${id} ${niveau} ${JSON.stringify(x)}`;
      const dit = expliquer(x); assert.ok(dit?.length, ou); vus.add(cle);
      for (const c of dit.filter((y) => typeof y === "string")) { const valeurs = c.split(" = ").map((y) => Function(`return ${y.replaceAll("×", "*").replaceAll("−", "-").replaceAll("÷", "/")}`)()); assert.ok(valeurs.length > 1 && valeurs.every((y) => proche(y, valeurs[0])), c); }
      if (x.genre === "nombre") { const f = REFAIRE.find(([m]) => m.test(cle)); assert.ok(f, cle); const r = f[1](v); assert.ok(proche(r, x.reponse) && x.reponse === x.attendu && x.reponse > 0 && Number.isInteger(x.reponse), `${ou} ${r}`); continue; }
      assert.match(cle, /^Quelle multiplication/); assert.equal(x.options.length, 4); assert.equal(new Set(x.options).size, 4);
      assert.deepEqual(x.options.filter((o) => egales(`${v.e} = ${o}`)), [x.attendu], ou); assert.equal(x.options[x.bonne], x.attendu); assert.ok(!/ [−+] 0/.test(v.e + x.options.join()), ou);
    }
  }
  assert.ok(vus.size >= unites.length * 3, [...vus].join("\n"));
});
