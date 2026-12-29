// Valeurs absolues, factorielles, Pascal, parallèles, angles dans un cercle, carrelage, forfaits, moyennes, écarts et réseaux : chaque réponse est refaite par un autre chemin, en essayant ou en comptant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_QUATER } from "../src/maths-quater.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const proche = (a, b) => Math.abs(a - b) < 1e-6, essai = (bon) => { for (let n = 0; n < 50000; n++) if (bon(n)) return n; };
const lu = (s) => Number(String(s).replace("−", "-")), liste = (s) => s.split(", ").map(Number), somme = (l) => l.reduce((a, b) => a + b, 0);
/** Tous les ordres possibles de n objets, comptés un par un. */
const ordres = (n, pris = 0) => (pris === (1 << n) - 1 ? 1 : somme(Array.from({ length: n }, (_, k) => (pris & (1 << k) ? 0 : ordres(n, pris | (1 << k))))));
const memo = {}, compte = (n) => (memo[n] ??= n > 7 ? n * compte(n - 1) : ordres(n));
/** Les façons de choisir k objets parmi n, en essayant tous les groupes. */
const groupes = (n, k) => { let r = 0; for (let g = 0; g < 1 << n; g++) if ([...g.toString(2)].filter((x) => x === "1").length === k) r++; return r; };
const ecart = (l) => { const m = somme(l) / l.length; return somme(l.map((x) => (x > m ? x - m : m - x))) / l.length; };
const routes = (s) => s.split(", ").map((r) => { assert.match(r, /^[A-G]–[A-G]$/); return [r[0], r[2]]; });
/** Le nombre de routes d'une ville à l'autre : on essaie tous les voyages, de plus en plus longs. */
const trajet = ({ l, x, y }) => { const r = routes(l); let ici = new Set([x]), n = 0; while (!ici.has(y)) { n++; ici = new Set(r.flatMap(([a, b]) => [...(ici.has(a) ? [b] : []), ...(ici.has(b) ? [a] : [])])); assert.ok(n < 20); } return n; };
/** Existe-t-il un voyage qui prend chaque route une fois ? On les essaie tous. */
const voyage = (r) => { const aller = (ici, reste) => !reste.length || reste.some(([a, b], i) => { const suite = reste.filter((_, j) => j !== i); return (a === ici && aller(b, suite)) || (b === ici && aller(a, suite)); }); return [...new Set(r.flat())].some((x) => aller(x, r)); };
const REFAIRE = [
  [/^Combien vaut cette valeur/, ({ e }) => { const [a, b = 0] = e.slice(1, -1).split(" − ").map(lu); return essai((d) => a + d === b || b + d === a); }],
  [/^Quelle distance/, (v) => essai((d) => lu(v.a) + d === lu(v.b) || lu(v.b) + d === lu(v.a))],
  [/^Combien de nombres entiers/, (v) => { let r = 0; for (let x = -500; x <= 500; x++) if (Math.max(x, -x) < v.n) r++; return r; }],
  [/^Deux nombres sont à la même/, (v) => essai((x) => x > v.a && x - v.a === v.n)],
  [/^Combien vaut \{n\}!/, (v) => compte(v.n)], [/^De combien de façons/, (v) => compte(v.n)], [/^\{n\}! = /, (v) => { assert.equal(v.a, compte(v.n)); return compte(v.m); }], [/^Combien vaut \{a\}!/, (v) => essai((x) => x * compte(v.b) === compte(v.a))], [/en file/, (v) => compte(v.n - 1)],
  [/Voici la suivante/, (v) => { const l = liste(v.l), n = l.length, k = v.x.split(", ").indexOf("□"); assert.deepEqual(l, l.map((_, j) => groupes(n - 1, j))); v.x.split(", ").forEach((x, j) => x === "□" || assert.equal(Number(x), groupes(n, j))); return groupes(n, k); }],
  [/côte à côte/, (v) => { for (let n = 1; n < 12; n++) for (let k = 0; k < n; k++) if (groupes(n, k) === v.a && groupes(n, k + 1) === v.b) return groupes(n + 1, k + 1); }], [/total de cette ligne/, (v) => somme(liste(v.l))], [/^Tu choisis/, (v) => groupes(v.n, v.k)],
  [/au même endroit|angle opposé/, (v) => v.a], [/L'un mesure|angle voisin/, (v) => essai((x) => x + v.a === 180)], [/petit triangle/, (v) => essai((x) => x + v.s + v.g === 180)],
  [/^Un angle a sa pointe au centre/, (v) => essai((x) => x + x === v.a)], [/^Un angle a sa pointe sur/, (v) => v.a + v.a], [/diamètre/, (v) => { const x = essai((y) => y + v.a + 90 === 180); assert.ok(x < 90 && x > 0); return x; }], [/^Deux angles ont leur/, (v) => v.a],
  [/pots/, (v) => essai((x) => x * v.c >= v.a * v.b)], [/carreaux/, (v) => { assert.ok(v.a % v.c === 0 && v.b % v.c === 0); return essai((x) => x * v.c * v.c === v.a * v.b); }], [/bordure/, (v) => v.a + v.b + v.a + v.b - v.d], [/fenêtre/, (v) => essai((x) => x + v.s === v.a * v.b)],
  [/Combien de dollars/, (v) => { let p = v.a; for (let k = 0; k < v.n; k++) p += v.b; return p; }], [/^Un taxi/, (v) => essai((n) => v.a + n * v.b === v.t)], [/gym/, (v) => essai((n) => v.a + n * v.b === n * v.c)],
  [/^Ton examen/, (v) => { assert.equal(v.p + v.q, 100); return (v.a * v.p) / 100 + (v.b * v.q) / 100; }], [/devoirs/, (v) => { const l = [...Array(v.k).fill(v.a), v.b]; assert.ok(l.every((x) => x > 30 && x <= 100)); return somme(l) / l.length; }], [/âge moyen/, (v) => somme([...Array(v.n).fill(v.a), ...Array(v.m).fill(v.b)]) / (v.n + v.m)],
  [/^La moyenne de ces/, (v) => { assert.equal(somme(liste(v.l)) / liste(v.l).length, v.m); return ecart(liste(v.l)); }], [/^Voici des nombres/, (v) => { assert.ok(liste(v.l).every((x) => x > 0)); return ecart(liste(v.l)); }],
  [/touchent la ville/, (v) => routes(v.l).filter((r) => r.includes(v.x)).length], [/^Voici les routes/, trajet], [/villes n'ont encore/, (v) => { let vues = 1, r = 0; while (vues < v.n) { vues++; r++; } return r; }],
];
const CHOISIR = [
  [/vélo/, (v, o) => { const a = v.a + v.b * v.n, b = v.c * v.n; assert.notEqual(a, b); return (o.cle === "Le vélo A") === a < b; }],
  [/^Ces listes/, (v, o, x) => { const l = x.options.map((y) => ecart(liste(y))); assert.equal(new Set(l).size, 4); assert.equal(somme(liste(o)) / 4, v.m); return ecart(liste(o)) === Math.min(...l); }],
  [/voyage/, (v, o) => { const r = routes(v.l); assert.equal(new Set(r.map((y) => [...y].sort().join(""))).size, r.length); return (o.cle === "Oui") === voyage(r); }],
];

for (const [section, unites] of SECTIONS_QUATER) test(`${section} : chaque réponse est juste, et la seule`, () => {
  const vus = {};
  for (const [id] of unites) for (const niveau of [0, 1, 2, 3]) for (let g = 0; g < 40; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 211 + niveau));
    assert.equal(l.length, 10, `${id} ${niveau} ${g}`);
    for (const x of l) {
      const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, ou = `${id} ${niveau} ${JSON.stringify(x)}`;
      assert.ok(expliquer(x)?.length, ou); vus[cle] ??= new Set(); vus[cle].add(x.attendu.cle ?? 1);
      if (x.genre === "nombre") { const f = REFAIRE.find(([m]) => m.test(cle)); assert.ok(f, cle); const r = f[1](v); assert.ok(proche(r, x.reponse) && x.reponse === x.attendu && x.reponse > 0 && Number.isInteger(x.reponse), `${ou} ${r}`); continue; }
      const f = CHOISIR.find(([m]) => m.test(cle)); assert.ok(f, cle); assert.equal(new Set(x.options.map((o) => o.cle ?? o)).size, x.options.length, ou);
      assert.deepEqual(x.options.filter((o) => f[1](v, o, x)), [x.attendu], ou); assert.deepEqual(x.options[x.bonne], x.attendu); assert.equal(x.options.length, x.attendu.cle ? 2 : 4, ou);
    }
  }
  for (const [cle, s] of Object.entries(vus)) if (/vélo|voyage/.test(cle)) assert.equal(s.size, 2);
  assert.ok(Object.keys(vus).length >= unites.length * 3, Object.keys(vus).join("\n"));
});
