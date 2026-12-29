// Codes, carrés magiques, distances, glissements, arcs, pyramides, engrenages, leviers, pentes et quartiles : chaque réponse est refaite par un autre chemin, en essayant ou en comptant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_TER } from "../src/maths-ter.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const proche = (a, b) => Math.abs(a - b) < 1e-6;
const essai = (bon, pas = 1) => { for (let n = 0; n < 200000; n++) if (bon(n * pas)) return n * pas; };
const suivante = (c) => (c === "Z" ? "A" : String.fromCharCode(c.charCodeAt(0) + 1)), avance = (c, k) => { for (let i = 0; i < k; i++) c = suivante(c); return c; };
const rangs = (a, b) => { let n = 0; while (a !== b) { a = suivante(a); n++; } return n; };
const point = (s) => { const l = s.match(/−?\d+/g).map((x) => Number(x.replace("−", "-"))); assert.equal(l.length, 2, s); return l; };
const loin = (v) => { const [a, b] = [point(v.a), point(v.b)]; return essai((d) => d * d === (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2); };
const milieu = (l) => l[Math.floor(l.length / 2)], moities = (v) => { const l = v.l.split(", ").map(Number); assert.ok(l.every((x, i) => !i || x > l[i - 1])); const m = milieu(l); return [milieu(l.filter((x) => x < m)), milieu(l.filter((x) => x > m))]; };
/** Tous les carrés magiques de 3 sur 3 qui contiennent ces lignes ont-ils le même total ? */
const REFAIRE = [
  [/De combien de rangs/, (v) => rangs(v.a, v.b)],
  [/toutes les lignes ont/, (v) => { const s = v.l.split(", ").reduce((a, b) => a + Number(b), 0); return essai((n) => v.x.replace("□", n).split(", ").reduce((a, b) => a + Number(b), 0) === s); }],
  [/le nombre du centre est/, (v) => v.c + v.c + v.c], [/le total de chaque ligne est/, (v) => essai((c) => 3 * c === v.s)], [/une fois chaque nombre/, (v) => { let s = 0, n = 0; for (let k = v.a; k <= v.b; k++) { s += k; n++; } assert.equal(n, 9); return s / 3; }],
  [/^Quelle distance y a/, loin], [/^Ces deux points/, loin], [/^Un bateau/, (v) => essai((d) => d * d === v.a * v.a + v.b * v.b)],
  [/vers la droite \?$/, (v) => point(v.q)[0] - point(v.p)[0]], [/vers le haut \?$/, (v) => point(v.q)[1] - point(v.p)[1]],
  [/^Le tour d'un cercle/, (v) => essai((l) => l * 360 === v.c * v.a)], [/^L'aire d'un disque/, (v) => essai((l) => l * 360 === v.s * v.a)], [/^Un arc/, (v) => essai((t) => t * v.a === v.l * 360)], [/pizza/, (v) => essai((a) => a * v.n === 360)],
  [/^La base d'une pyramide est un carré/, (v) => essai((x) => x * 3 === v.c * v.c * v.t)], [/^La base d'un/, (v) => essai((x) => x * 3 === v.s * v.t)], [/^Un cylindre/, (v) => essai((x) => x + x + x === v.v)], [/^Une pyramide a/, (v) => essai((t) => t * v.s === v.v * 3)],
  [/^Une roue.*entraîne une/, (v) => essai((t) => t * v.b === v.a * v.n)], [/^Une roue/, (v) => essai((d) => d * v.k === v.a * v.n)], [/^Un vélo/, (v) => essai((t) => t * v.b === v.a * v.n)],
  [/^Sur une balançoire/, (v) => essai((e) => proche(e * v.b, v.a * v.d), 0.1)], [/est en équilibre/, (v) => essai((k) => proche(k * v.e, v.a * v.d))],
  [/^Une route a/, (v) => (v.d / 100) * v.p], [/^Une route monte/, (v) => essai((p) => proche((v.d / 100) * p, v.m))], [/^Une rampe/, (v) => essai((l) => proche((l / 100) * v.p, v.m))],
  [/premier quartile \?$/, (v) => moities(v)[0]], [/quel est le troisième quartile \?$/i, (v) => moities(v)[1]], [/l'écart entre/, (v) => moities(v)[1] - moities(v)[0]],
];
/** Les réponses à choix : [question, la réponse est-elle celle-ci ?]. */
const CHOISIR = [
  [/Comment s'écrit la lettre/, (v, o) => o === avance(v.x, v.k)], [/Quelle lettre est cachée/, (v, o) => avance(o, v.k) === v.x], [/s'écrit \{b\}\. Comment/, (v, o) => rangs(v.c, o) === rangs(v.a, v.b)],
  [/^Un point est en/, (v, o, cle) => { const [x, y] = point(v.p), [u, w] = point(o); return (/droite/.test(cle) ? u - x : x - u) === v.a && (/haut/.test(cle) ? w - y : y - w) === v.b; }],
  [/^Un point glisse/, (v, o) => { const [p, q, r, s] = [v.p, v.q, v.r, o].map(point); return q[0] - p[0] === s[0] - r[0] && q[1] - p[1] === s[1] - r[1]; }],
  [/roue numéro/, (v, o) => { let meme = true; for (let k = 1; k < v.n; k++) meme = !meme; return (o.cle === "Dans l'autre sens") !== meme; }],
  [/De quel côté descend/, (v, o) => { const g = v.a * v.d, d = v.b * v.f; return o.cle === (proche(g, d) ? "Elle reste à l'horizontale" : g > d ? "À gauche" : "À droite"); }],
];

for (const [section, unites] of SECTIONS_TER) test(`${section} : chaque réponse est juste, et la seule`, () => {
  const vus = {};
  for (const [id] of unites) for (const niveau of [0, 1, 2, 3]) for (let g = 0; g < 60; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 211 + niveau));
    assert.equal(l.length, 10, `${id} ${niveau} ${g}`);
    for (const x of l) {
      const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, ou = `${id} ${niveau} ${JSON.stringify(x)}`;
      assert.ok(expliquer(x)?.length, ou); vus[cle] ??= new Set(); vus[cle].add(x.attendu.cle ?? 1);
      if (x.genre === "nombre") {
        const f = REFAIRE.find(([m]) => m.test(cle)); assert.ok(f, cle); assert.ok(proche(f[1](v), x.reponse) && x.reponse === x.attendu && x.reponse > 0 && Number.isInteger(Math.round(x.reponse * 1e6) / 1e5), `${ou} ${f[1](v)}`); continue;
      }
      const f = CHOISIR.find(([m]) => m.test(cle)); assert.ok(f, cle); assert.equal(new Set(x.options.map((o) => o.cle ?? o)).size, x.options.length, ou);
      assert.deepEqual(x.options.filter((o) => f[1](v, o, cle)), [x.attendu], ou); assert.deepEqual(x.options[x.bonne], x.attendu); assert.ok(x.options.length === (x.attendu.cle ? (/balançoire/.test(cle) ? 3 : 2) : 4), ou);
    }
  }
  for (const [cle, s] of Object.entries(vus)) if (/De quel côté/.test(cle)) assert.equal(s.size, 3); else if (/roue numéro/.test(cle)) assert.equal(s.size, 2);
  assert.ok(Object.keys(vus).length >= unites.length * 3, Object.keys(vus).join("\n"));
});
