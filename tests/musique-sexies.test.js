// Rôles, sensible, cadence andalouse, pédale, basse d'Alberti, mouvements des voix, mélodies à l'envers et motifs : tout est refait à partir des noms de notes, ou en comptant les demi-tons.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/musique.js";
import { SECTIONS_SEXIES } from "../src/musique-sexies.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const exercices = (id) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: 60 }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 137 + niveau)); assert.equal(l.length, 8, id); return l; }).flat());
const DIESES = "do do♯ ré ré♯ mi fa fa♯ sol sol♯ la la♯ si".split(" "), BEMOLS = "do ré♭ ré mi♭ mi fa sol♭ sol la♭ la si♭ si".split(" "), LETTRES = "do ré mi fa sol la si".split(" ");
const nom = (x) => (x.bemols ? BEMOLS : DIESES)[x.note % 12], rang = (s) => Math.max(DIESES.indexOf(s), BEMOLS.indexOf(s)), lettre = (s) => LETTRES.indexOf(s.replace(/[♯♭]/, "")), de = (x) => nom(x.valeurs?.note ?? x);
const seul = (x, bon) => { const l = x.options.filter(bon); assert.equal(l.length, 1, JSON.stringify(x)); assert.deepEqual(l[0], x.options[x.bonne]); };
/** La note à k lettres et d demi-tons au-dessus, écrite avec la bonne lettre. */
const monter = (s, k, d) => { const n = [...DIESES, ...BEMOLS].find((x) => lettre(x) === (lettre(s) + k) % 7 && rang(x) === (rang(s) + d) % 12); assert.ok(n, `${s} ${k} ${d}`); return n; };
const touches = (x) => x.notes.map((n) => (x.bemols ? BEMOLS : DIESES)[n % 12]), lues = (l) => l.filter((y) => y !== ",").map((y) => (typeof y === "string" ? y : nom(y))), genre = (o) => o.cle.split(" ")[1];
const contenu = (a) => { const s = de(a), m = /mineur/.test(a.cle); return [s, monter(s, 2, m ? 3 : 4), monter(s, 4, 7)]; };
const blanche = (s, d) => { assert.ok(LETTRES.includes(s)); return LETTRES[(LETTRES.indexOf(s) + d + 14) % 7]; }, sens = (a, b) => Math.sign(b - a);

const ROLES = { Tonique: ["I", 0, 0], "Sous-dominante": ["IV", 3, 5], Dominante: ["V", 4, 7], Sensible: ["VII", 6, 11] };
test("les rôles des notes", () => {
  const vus = new Set();
  for (const x of exercices("roles")) {
    const { cle, valeurs: v } = x.consigne, r = v.role && ROLES[v.role.cle];
    if (!v.gamme) { assert.deepEqual(x.options, ["I", "IV", "V", "VII"]); assert.equal(x.attendu, r[0]); vus.add(r[0]); continue; }
    const g = de(v.gamme); assert.match(v.gamme.cle, /majeur/);
    if (x.genre === "clavier") assert.deepEqual(touches(x), [monter(g, r[1], r[2])]); else if (r) { assert.equal(x.options.length, 4); assert.equal(new Set(x.options.map(nom)).size, 4); seul(x, (o) => nom(o) === monter(g, r[1], r[2])); }
    else seul(x, (o) => monter(g, ...ROLES[o.cle].slice(1)) === nom(v.note));
    const notes = expliquer(x, x.genre === "clavier" ? { joue: 60, voulu: x.notes[0], rang: 0 } : undefined).at(-1); assert.deepEqual(lues(notes.valeurs.l), [0, 2, 4, 5, 7, 9, 11].map((d, k) => monter(g, k, d)));
  }
  assert.equal(vus.size, 4);
});

test("la note sensible", () => {
  const vus = new Set();
  for (const x of exercices("sensible")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.ecoute) { const l = x.ecoute.map((n) => n - x.ecoute[0]).join(); assert.equal(l, `0,2,4,5,7,9,11${x.attendu.cle === "Sur la tonique" ? ",12" : ""}`); vus.add(x.attendu.cle); continue; }
    if (x.genre === "clavier") { const g = de(v.gamme); assert.deepEqual(touches(x), [monter(g, 6, 11), g]); assert.equal(x.notes[1] - x.notes[0], 1); continue; }
    assert.equal(x.options.length, 4);
    if (!v.gamme) { seul(x, (o) => /majeur/.test(o.cle) && (rang(de(o)) + 11) % 12 === rang(nom(v.note))); assert.equal(monter(de(x.attendu), 6, 11), nom(v.note)); } else { const g = de(v.gamme); if (v.note) { assert.match(v.gamme.cle, /mineur/); assert.equal(nom(v.note), monter(g, 6, 10)); } seul(x, (o) => nom(o) === monter(g, 6, 11)); }
  }
  assert.equal(vus.size, 2);
});

test("la cadence andalouse", () => {
  const cadence = (s) => [`${s} mineur`, `${monter(s, 6, 10)} majeur`, `${monter(s, 5, 8)} majeur`, `${monter(s, 4, 7)} majeur`], dit = (o) => `${de(o)} ${genre(o)}`, vus = new Set();
  for (const x of exercices("andalouse")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.ecoute) { const b = x.ecoute.map((l) => l[0]), d = b.slice(1).every((n, k) => n < b[k]); assert.equal(x.attendu.cle, d ? "Oui" : "Non"); if (d) assert.deepEqual(b.map((n) => n - b[0]), [0, -2, -4, -5]); for (const [a, c, f] of x.ecoute) assert.ok(f - a === 7 && [3, 4].includes(c - a)); vus.add(x.attendu.cle); continue; }
    if (x.genre === "clavier") { assert.deepEqual(touches(x), cadence(de(v.a)).map((s) => s.split(" ")[0])); assert.ok(x.notes.every((n, k) => !k || n < x.notes[k - 1])); continue; }
    assert.equal(x.options.length, 4); assert.equal(new Set(x.options.map(dit)).size, 4);
    if (v.a) seul(x, (o) => dit(o) === cadence(de(v.a))[3]); else { const l = v.l.filter((y) => y !== ","), k = l.indexOf("□"), c = cadence(de(l[0])); assert.ok(k > 0 && l.length === 4); l.forEach((y, j) => { if (j !== k) assert.equal(dit(y), c[j]); }); seul(x, (o) => dit(o) === c[k]); }
  }
  assert.equal(vus.size, 2);
});

test("la note pédale", () => {
  const vus = new Set();
  for (const x of exercices("pedale")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.ecoute) { const b = x.ecoute.map((l) => Math.min(...l)); assert.equal(x.attendu.cle, new Set(b).size === 1 ? "Oui" : "Non"); vus.add(x.attendu.cle); }
    else if (x.genre === "clavier") { assert.deepEqual(touches(x), lues(v.l)); assert.equal(x.notes[0], x.notes[2]); assert.ok(x.notes[1] > x.notes[0] && x.notes[3] > x.notes[0]); }
    else if (v.gamme) { const g = de(v.gamme); assert.equal(x.options.length, 4); seul(x, (o) => nom(o) === (/dominante/.test(cle) ? monter(g, 4, 7) : g)); vus.add(/dominante/.test(cle)); }
    else { assert.equal(x.options.length, 3); assert.deepEqual(x.options, v.l.filter((y) => y !== ",")); seul(x, (o) => !contenu(o).includes(nom(v.note))); }
  }
  assert.equal(vus.size, 4);
});

test("la basse d'Alberti", () => {
  const motif = (a) => { const [b, m, h] = contenu(a); return [b, h, m, h]; }, vus = new Set();
  for (const x of exercices("alberti")) {
    const { valeurs: v } = x.consigne;
    if (x.genre === "clavier") { assert.deepEqual(touches(x), motif(v.accord)); const [a, c, b, d] = x.notes; assert.ok(a < b && b < c && c === d); }
    else if (x.genre === "nombre") { const croches = Number(v.m.split("/")[0]) * 2 * v.n; assert.match(v.m, /\/4$/); assert.equal(x.reponse, croches / 4); assert.ok(Number.isInteger(x.reponse)); }
    else if (x.ecoute) { const l = x.ecoute.slice(0, 4); assert.deepEqual(x.ecoute.slice(4), l); assert.equal(x.temps.length, 8); const monte = l.every((n, k) => !k || n > l[k - 1]); if (!monte) assert.ok(l[1] === l[3] && l[0] < l[2] && l[2] < l[1]); assert.equal(x.attendu.cle, monte ? "Un arpège qui monte" : "Une basse d'Alberti"); vus.add(monte); }
    else { assert.equal(x.options.length, 3); assert.equal(nom(x.attendu), motif(v.accord)[v.k - 1]); }
  }
  assert.equal(vus.size, 2);
});

test("les mouvements de deux voix", () => {
  const vus = {};
  for (const x of exercices("mouvements")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.ecoute) {
      const [g, a] = [0, 1].map((k) => x.ecoute.map((y) => y[k])), pas = [0, 1].map((k) => [sens(g[k], g[k + 1]), sens(a[k], a[k + 1])]); assert.ok(g.every((n, k) => n < a[k]));
      const sorte = pas.every(([p, q]) => p * q < 0) ? "Mouvement contraire" : pas.every(([p, q]) => p * q === 0 && p !== q) ? "Mouvement oblique" : pas.every(([p, q], k) => p === q && p && g[k + 1] - g[k] === a[k + 1] - a[k]) ? "Mouvement parallèle" : "?"; assert.equal(x.attendu.cle, sorte); vus[sorte] = 1;
    } else if (x.genre === "clavier") { const l = lues(v.l), r = touches(x); assert.equal(r[0], nom(v.a)); l.forEach((s, k) => { if (k) { const d = (LETTRES.indexOf(s) - LETTRES.indexOf(l[k - 1]) + 10) % 7 - 3; assert.equal(r[k], blanche(r[k - 1], -d)); assert.equal(sens(x.notes[k - 1], x.notes[k]), -Math.sign(d)); } }); }
    else if (v?.a) { assert.equal(x.options.length, 4); seul(x, (o) => nom(o) === blanche(nom(v.a), /contraire/.test(cle) ? -1 : 1)); }
    else { assert.equal(x.attendu.cle, /descend/.test(cle) ? "Mouvement contraire" : /garde sa note/.test(cle) ? "Mouvement oblique" : "Mouvement parallèle"); assert.equal(x.options.length, 3); }
  }
  assert.equal(Object.keys(vus).length, 3);
});

test("la mélodie à l'envers", () => {
  const vus = new Set();
  for (const x of exercices("envers")) {
    const { valeurs: v } = x.consigne;
    if (x.genre === "clavier") assert.deepEqual(touches(x), lues(v.l).reverse());
    else if (x.ecoute) { const l = x.ecoute; assert.equal(l.length, 2 * v.n); const oui = l.every((n, k) => n === l[l.length - 1 - k]); assert.equal(x.attendu.cle, oui ? "Oui" : "Non"); vus.add(oui); }
    else { assert.equal(x.options.length, 4); assert.equal(new Set(x.options.map(nom)).size, 4); const l = lues(v.l); if (v.k) seul(x, (o) => nom(o) === l[l.length - v.k]); else { const k = l.indexOf("□"); assert.ok(l.every((s, j) => j === k || j === l.length - 1 - k || s === l[l.length - 1 - j])); seul(x, (o) => nom(o) === l[l.length - 1 - k]); assert.notEqual(k, (l.length - 1) / 2); } }
  }
  assert.equal(vus.size, 2);
});

test("le motif qui se déplace", () => {
  const vus = new Set();
  for (const x of exercices("marche")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.genre === "clavier") { const d = /plus haut/.test(cle) ? 1 : -1; assert.deepEqual(touches(x), lues(v.l).map((s) => blanche(s, d))); vus.add(d); continue; }
    if (x.ecoute) { const s = [sens(x.ecoute[0], x.ecoute[3]), sens(x.ecoute[3], x.ecoute[6])]; assert.equal(s[0], s[1]); assert.equal(x.attendu.cle, { 1: "Il monte", "-1": "Il descend", 0: "Il reste à la même hauteur" }[s[0]]); vus.add(x.attendu.cle); continue; }
    assert.equal(x.options.length, 4, JSON.stringify(x)); assert.equal(new Set(x.options.map(nom)).size, 4);
    if (v.k) seul(x, (o) => nom(o) === blanche(nom(v.a), v.k - 1)); else { const l = lues(v.l); seul(x, (o) => nom(o) === blanche(nom(v.a), LETTRES.indexOf(l[2]) - LETTRES.indexOf(l[0]) + 7)); }
  }
  assert.equal(vus.size, 5);
});

test("chaque question a son explication", () => {
  const vues = new Set();
  for (const [, unites] of SECTIONS_SEXIES) for (const [id] of unites) for (const x of exercices(id)) {
    const l = expliquer(x, x.genre === "clavier" ? { joue: x.notes[0] + 1, voulu: x.notes[0], rang: 0 } : undefined); assert.ok(l?.length && l.every(Boolean), x.consigne.cle); if (x.genre === "clavier") assert.ok(l.length > 1); vues.add(x.consigne.cle);
    const { valeurs: v } = x.consigne;
    if (/^À l'envers|À l'envers :/.test(l.at(-1).cle)) assert.deepEqual(lues(l.at(-1).valeurs.l), lues(v.l).reverse());
    if (/avec la même forme/.test(x.consigne.cle)) assert.deepEqual([lues(l.at(-1).valeurs.l)[0], lues(l.at(-1).valeurs.l)[2]], [nom(v.a), nom(x.attendu)]);
    if (/fois numéro/.test(x.consigne.cle)) assert.equal(lues(l.at(-1).valeurs.l).at(-1), nom(x.attendu));
    if (/d'une fois à l'autre/.test(x.consigne.cle)) assert.deepEqual(lues(l[0].valeurs.l).map(rang), [0, 3, 6].map((k) => x.ecoute[k] % 12));
    for (const y of l) if (y.cle?.startsWith("Un demi-ton sous")) assert.equal((rang(nom(y.valeurs.a)) - rang(nom(y.valeurs.b)) + 12) % 12, 1);
  }
  assert.ok(vues.size >= 34, String(vues.size));
});
