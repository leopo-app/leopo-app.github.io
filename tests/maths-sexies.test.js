// Nombres parfaits, décimaux sans fin, pair ou impair, motifs, estimations, triangles, enclos, paraboles, orage et moitiés : chaque réponse est refaite par un autre chemin, en essayant ou en comptant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_SEXIES } from "../src/maths-sexies.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const proche = (a, b) => Math.abs(a - b) < 1e-9, essai = (bon) => { for (let n = 0; n < 50000; n++) if (bon(n)) return n; };
/** Les diviseurs trouvés en rangeant n billes en rectangles. */
const rectangles = (n) => { const l = new Set(); for (let a = 1; a <= n; a++) for (let b = 1; a * b <= n; b++) if (a * b === n) l.add(a); return [...l]; };
const sansLui = (n) => rectangles(n).filter((d) => d < n).reduce((a, b) => a + b, 0);
/** Les chiffres d'une fraction, posés comme une division à la main. */
const chiffres = (a, b, k) => { let r = a % b, s = ""; for (let i = 0; i < k; i++) { r *= 10; s += Math.floor(r / b); r %= b; } return s; };
const regle = (n) => (Number.isInteger(n / 2) ? n / 2 : n + n + n + 1), jusquA1 = (n) => { const l = [n]; while (l.at(-1) !== 1) l.push(regle(l.at(-1))); return l; };
const guirlande = (v) => Array.from({ length: v.n }, (_, k) => { let p = k; while (p >= v.a + v.b) p -= v.a + v.b; return p < v.a ? "Rouge" : "Bleue"; });
const triangle = (a, b, c) => a + b > c && a + c > b && b + c > a, troisiemes = (v) => Array.from({ length: 100 }, (_, c) => c).filter((c) => triangle(v.a, v.b, c));
const terrains = (tour) => Array.from({ length: tour }, (_, a) => [a, tour / 2 - a]).filter(([a, b]) => a > 0 && b > 0), fin = (tour) => Array.from({ length: tour * 8 }, (_, k) => [k / 16, tour / 2 - k / 16]).filter(([a, b]) => a > 0 && b > 0);
const vaut = (s, x) => Function("x", `return ${s.replaceAll("−", "-").replaceAll("²", "**2").replace(/(\d)x/g, "$1*x")}`)(x), ENTIERS = Array.from({ length: 81 }, (_, k) => k - 40), plusBas = (s) => ENTIERS.reduce((a, b) => (vaut(s, b) < vaut(s, a) ? b : a));
const moitie = (m, k) => { let x = m; for (let i = 0; i < k; i++) x /= 2; return x; };

const REFAIRE = [
  [/Combien obtiens-tu \?$/, (v) => sansLui(v.n)], [/^Voici les diviseurs/, (v) => { const l = v.l.split(", "), d = rectangles(v.n); assert.equal(l.length, d.length); const m = d.filter((x) => !l.includes(String(x))); assert.equal(m.length, 1); return m[0]; }], [/dépasse-t-il/, (v) => sansLui(v.n) - v.n],
  [/^Le nombre 0,\{c\}/, (v) => essai((n) => chiffres(n, 9, 6) === String(v.c).repeat(6))], [/^Le nombre 0,\{p\}/, (v) => essai((n) => chiffres(n, 99, 8) === String(v.p).repeat(4))], [/^Additionne 0,/, (v) => { const t = Number(`0.${String(v.c).repeat(15)}`) + Number(`0.${String(v.d).repeat(15)}`); return essai((n) => Math.abs(n / 9 - t) < 1e-9); }],
  [/^Quand on écrit/, (v) => { const [a, b] = v.f.split("/").map(Number), l = chiffres(a, b, v.n); assert.equal(chiffres(a, b, 3 * v.g.length), v.g.repeat(3)); return Number(l.at(-1)); }],
  [/^Une règle.*Quel nombre obtiens-tu \?$/, (v) => regle(v.n)], [/étapes te faut-il/, (v) => jusquA1(v.n).length - 1], [/plus grand nombre du trajet/, (v) => Math.max(...jusquA1(v.n))], [/après \{k\} étapes/, (v) => { let n = v.n; for (let i = 0; i < v.k; i++) n = regle(n); return n; }],
  [/lampes rouges y a-t-il/, (v) => guirlande(v).filter((x) => x === "Rouge").length], [/dernier motif complet/, (v) => { let n = v.n; while (n >= v.m) n -= v.m; return n; }],
  [/^Dans un lac/, (v) => essai((n) => n * v.k === v.m * v.n)], [/^On interroge/, (v) => { assert.ok(v.k < v.n); return essai((n) => n * v.n === v.k * v.t); }], [/^Tu comptes/, (v) => essai((n) => n * v.n === v.k * v.t)], [/^Sur une photo/, (v) => essai((n) => n * v.a === v.k * v.t)],
  [/plus grande longueur/, (v) => Math.max(...troisiemes(v))], [/plus petite longueur/, (v) => Math.min(...troisiemes(v))], [/Combien de longueurs/, (v) => troisiemes(v).length], [/deux côtés égaux/, (v) => { const l = [v.c, v.d].filter((x) => triangle(x, v.c, v.d)); assert.equal(l.length, 1); return l[0]; }],
  [/nombre entier de mètres/, (v) => Math.max(...terrains(v.p).map(([a, b]) => a * b))], [/fais le tour d'un terrain/, (v) => Math.max(...fin(v.p).map(([a, b]) => a * b))], [/clôture te faut-il/, (v) => { const l = Array.from({ length: v.a * 4 }, (_, k) => (k + 1) / 4); return Math.min(...l.map((x) => 2 * (x + v.a / x))); }], [/long mur/, (v) => Math.max(...Array.from({ length: v.p * 4 }, (_, k) => k / 8).map((x) => x * (v.p - 2 * x)))], [/^Un rectangle mesure/, (v) => ((v.a + v.b) / 2) ** 2 - v.a * v.b],
  [/quand x = \{x\} \?$/, (v) => vaut(v.e, v.x)], [/plus petite valeur possible/, (v) => Math.min(...ENTIERS.map((x) => vaut(v.e, x)))], [/plus petit résultat/, (v) => plusBas(v.e)],
  [/est-elle au plus bas/, (v) => essai((n) => (n - v.a) ** 2 === (n - v.b) ** 2)], [/autre valeur de x/, (v) => essai((n) => n !== v.a && (n - v.m) ** 2 === (v.a - v.m) ** 2)],
  [/À combien de mètres est l'orage/, (v) => { let d = 0; for (let k = 0; k < v.n; k++) d += 340; return d; }], [/Combien de secondes/, (v) => essai((n) => n * 340 === v.d)], [/falaise/, (v) => essai((n) => 2 * n === 340 * v.n)], [/rapproché/, (v) => 340 * v.a - 340 * v.b],
  [/en reste-t-il après/, (v) => moitie(v.m, v.t / v.u)], [/Après combien d'heures/, (v) => { let m = v.m, t = 0; while (m > v.r) { m /= 2; t += v.u; } assert.equal(m, v.r); return t; }], [/au départ \?$/, (v) => essai((n) => moitie(n, v.t / v.u) === v.r)], [/rebond/, (v) => moitie(v.m, v.k)],
];

for (const [section, unites] of SECTIONS_SEXIES) test(`${section} : chaque réponse est juste, et la seule`, () => {
  const vus = new Set();
  for (const [id] of unites) for (const niveau of [0, 1, 2, 3]) for (let g = 0; g < 40; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 211 + niveau));
    assert.equal(l.length, 10, `${id} ${niveau} ${g}`);
    for (const x of l) {
      const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, ou = `${id} ${niveau} ${JSON.stringify(x)}`;
      const dit = expliquer(x); assert.ok(dit?.length, ou); vus.add(cle);
      for (const c of dit.filter((y) => typeof y === "string" && !y.includes(">"))) { const valeurs = c.split(" = ").map((y) => Function(`return ${y.replaceAll("×", "*").replaceAll("−", "-").replaceAll("÷", "/")}`)()); assert.ok(valeurs.length > 1 && valeurs.every((y) => proche(y, valeurs[0])), c); }
      if (x.genre === "nombre") { const f = REFAIRE.find(([m]) => m.test(cle)); assert.ok(f, cle); const r = f[1](v); assert.ok(proche(r, x.reponse) && x.reponse === x.attendu && x.reponse > 0 && Number.isInteger(x.reponse), `${ou} ${r}`); continue; }
      const textes = x.options.map((o) => o.cle ?? o); assert.equal(new Set(textes).size, textes.length); assert.deepEqual(x.options[x.bonne], x.attendu);
      if (/parfait/.test(cle)) { assert.equal(x.options.length, 4); assert.deepEqual(x.options.filter((n) => sansLui(n) === n), [x.attendu], ou); }
      else if (/longueurs/.test(cle)) { assert.equal(x.options.length, 4, ou); assert.deepEqual(x.options.filter((o) => triangle(...o.split(" – ").map(Number))), [x.attendu], ou); }
      else if (/guirlande/.test(cle)) assert.equal(x.attendu.cle, guirlande(v).at(-1), ou);
      else { assert.match(cle, /^Un feu/); const tour = [...Array(v.v).fill("Vert"), ...Array(v.j).fill("Jaune"), ...Array(v.o).fill("Rouge")]; assert.equal(x.attendu.cle, tour[v.n % tour.length], ou); assert.equal(tour[(v.n % tour.length) - 1], x.attendu.cle, "à la limite"); }
    }
  }
  assert.ok(vus.size >= unites.length * 4, [...vus].join("\n"));
});
