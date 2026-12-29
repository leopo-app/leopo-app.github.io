// Restes, puissances, énigmes, vie de tous les jours et tirages : chaque réponse est refaite par un autre chemin, en comptant ou en essayant les nombres.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_ENCORE } from "../src/maths-encore.js";
import { hasardDe } from "../src/outils.js";

const proche = (a, b) => Math.abs(a - b) < 1e-6, frac = (x) => x.f[0] / x.f[1];
const essai = (f, max = 20000) => { for (let k = 0; k <= max; k++) if (f(k)) return k; };
const HAUT = "⁰¹²³⁴⁵⁶⁷⁸⁹", lire = (s) => { const m = s.match(/^\(?(\d+)([⁰¹²³⁴-⁹]+)\)?([⁰¹²³⁴-⁹]*)$/), n = (t) => Number([...t].map((c) => HAUT.indexOf(c)).join("")); return BigInt(m[1]) ** BigInt(n(m[2]) * (m[3] ? n(m[3]) : 1)); };
const minutes = (s) => { assert.match(s, /^([01]?\d|2[0-3]):[0-5]\d$/); const [a, b] = s.split(":").map(Number); return a * 60 + b; }, tour = (a, h) => (minutes(a) + h * 60 + 2880) % 1440;
/** Les matchs comptés deux équipes à la fois ; l'élimination jouée jusqu'au bout. */
const paires = (n) => { let t = 0; for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) t++; return t; }, coupe = (n) => { let t = 0; while (n > 1) { n--; t++; } return t; };
/** Toutes les façons de tirer deux billes, une à une. */
function deux(a, b, remise, garde) { let bon = 0, tout = 0; for (let i = 0; i < a + b; i++) for (let j = 0; j < a + b; j++) { if (!remise && i === j) continue; if (garde && i !== 0) continue; tout++; bon += i < a && j < a; } return bon / tout; }

const VALEURS = [
  [/voitures de/, (x, v) => essai((k) => k * v.k >= v.n)], [/^On met \{k\} muffins/, (x, v) => { let t = 0; for (let n = v.n; n >= v.k; n -= v.k) t++; return t; }], [/^On range/, (x, v) => { let n = v.n; while (n >= v.k) n -= v.k; return n; }],
  [/pouvoir le diviser/, (x, v) => { assert.ok(v.n % v.k); return essai((r) => (v.n + r) % v.k === 0); }],
  [/^Écris le résultat comme/, (x, v) => { const q = x.question, r = q[1] === "×" ? lire(q[0]) * lire(q[2]) : q[1] === "÷" ? lire(q[0]) / lire(q[2]) : lire(q[0]); return essai((n) => BigInt(v.b) ** BigInt(n) === r, 200); }],
  [/^Une clôture droite/, (x, v) => { let t = 0; for (let m = 0; m <= v.a; m += v.d) t++; assert.equal(v.a % v.d, 0); return t; }], [/^On coupe une corde/, (x, v) => { let t = 0; for (let m = 1; m < v.n; m++) t++; return t; }],
  [/étang/, (x, v) => { let t = 0; for (let m = 0; m < v.a; m += v.d) t++; assert.equal(v.a % v.d, 0); return t; }], [/lampadaires/, (x, v) => { let m = 0; for (let k = 2; k <= v.n; k++) m += v.d; return m; }],
  [/différence est \{d\}\. Quel est le plus grand/, (x, v) => essai((n) => n + (n - v.d) === v.s)], [/différence est \{d\}\. Quel est le plus petit/, (x, v) => essai((n) => n + (n + v.d) === v.s)],
  [/produit est \{p\}/, (x, v) => { const l = []; for (let a = 0; a <= v.s; a++) if (a * (v.s - a) === v.p) l.push(a); return Math.max(...l); }], [/qui se suivent/, (x, v) => essai((n) => n + (n + 1) + (n + 2) === v.s)],
  [/joue une fois contre/, (x, v) => paires(v.n)], [/joue deux fois contre/, (x, v) => paires(v.n) * 2], [/est éliminée/, (x, v) => coupe(v.n)], [/^Une victoire/, (x, v) => v.a + v.a + v.a + v.b],
  [/^Chaque arête d'un cube/, (x, v) => Array(6).fill(v.a ** 2).reduce((a, b) => a + b)], [/^Une boîte fermée/, (x, v) => [v.a * v.b, v.a * v.b, v.a * v.c, v.a * v.c, v.b * v.c, v.b * v.c].reduce((a, b) => a + b)],
  [/^Toutes les faces d'un cube/, (x, v) => essai((a) => a * a * 6 === v.s)], [/quatre murs/, (x, v) => v.a * v.c + v.b * v.c + v.a * v.c + v.b * v.c],
  [/Tu ajoutes \{p\}/, (x, v) => v.n * (1 + v.p / 100)], [/avant les taxes/, (x, v) => v.n / (100 / v.p)], [/partagent également/, (x, v) => (v.n + v.n * v.p / 100) / v.k], [/^Un manteau/, (x, v) => { const un = v.n - v.n * v.a / 100; return un - un * v.b / 100; }],
  [/heures d'écart/, (x, v) => { assert.ok(minutes(v.b) > minutes(v.a)); return (minutes(v.b) - minutes(v.a)) / 60; }],
  [/^Deux robinets/, (x, v) => essai((t) => t * v.a + t * v.b === v.n)], [/machines pareilles/, (x, v) => (v.n * v.b) / v.a], [/peignent une clôture/, (x, v) => essai((t) => t * v.b === v.a * v.t)], [/^Un sac de croquettes nourrit/, (x, v) => essai((t) => t * v.b === v.a * v.t)],
];
const JUGES = [
  [/^Quelle écriture est égale/, (o, x, v) => { const [a, b] = v.x.split(" × "); return lire(o) === lire(a) * lire(b); }],
  [/heures d'avance\. Quelle/, (o, x, v) => minutes(o) === tour(v.a, v.n)], [/heures de retard/, (o, x, v) => minutes(o) === tour(v.a, -v.n)], [/^Un avion/, (o, x, v) => minutes(o) === tour(v.a, v.n + v.k)],
  [/tu la gardes/, (o, x, v) => proche(frac(o), deux(v.a, v.b, false, true))], [/sans remettre/, (o, x, v) => proche(frac(o), deux(v.a, v.b, false))], [/tu la remets/, (o, x, v) => proche(frac(o), deux(v.a, v.b, true))],
  [/au moins une fois pile/, (o, x, v) => { let n = 0; for (let k = 0; k < 2 ** v.n; k++) n += k !== 0; return proche(frac(o), n / 2 ** v.n); }],
];

for (const [section, unites] of SECTIONS_ENCORE) test(`${section} : chaque réponse est juste, et la seule`, () => {
  let n = 0; const vues = new Set();
  for (const [id] of unites) for (let niveau = 0; niveau < 4; niveau++) for (let g = 0; g < 60; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 163 + niveau));
    assert.equal(l.length, 10, `${id} ${niveau} ${g}`);
    for (const x of l) {
      const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, texte = `${id} ${niveau} ${JSON.stringify(x)}`, juge = JUGES.find(([m]) => m.test(cle));
      vues.add(cle);
      if (juge) { assert.ok(x.options.length >= 3, texte); assert.deepEqual(x.options.map((o) => juge[1](o, x, v)), x.options.map((_, i) => i === x.bonne), texte); }
      else {
        const attendu = VALEURS.find(([m]) => m.test(cle))?.[1](x, v);
        assert.ok(attendu !== undefined && proche(attendu, x.reponse), `${attendu} ${texte}`);
        assert.match(String(x.reponse), /^\d+(\.\d{1,2})?$/, texte);
      }
      n++;
    }
  }
  assert.ok(n === unites.length * 2400, String(n));
  assert.equal(vues.size, unites.reduce((t, [id]) => t + (id === "regles-puissances" ? 2 : 4), 0)); // chaque sorte de question est sortie
});
