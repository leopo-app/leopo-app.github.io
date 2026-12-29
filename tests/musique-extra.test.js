// Septièmes, triton, notes à deux noms, gammes et accords rares, vibrations, instruments, plans et durées : tout est refait à partir des noms de notes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/musique.js";
import { SECTIONS_EXTRA } from "../src/musique-extra.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const exercices = (id) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: 60 }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 137 + niveau)); assert.equal(l.length, 8, id); return l; }).flat());
const DIESES = "do do♯ ré ré♯ mi fa fa♯ sol sol♯ la la♯ si".split(" "), BEMOLS = "do ré♭ ré mi♭ mi fa sol♭ sol la♭ la si♭ si".split(" ");
const nom = (x) => (x.bemols ? BEMOLS : DIESES)[x.note % 12], rang = (s) => Math.max(DIESES.indexOf(s), BEMOLS.indexOf(s));
const seul = (x, bon) => { const l = x.options.filter(bon); assert.equal(l.length, 1, JSON.stringify(x)); assert.deepEqual(l[0], x.options[x.bonne]); };
/** Des lettres différentes, chacune une seule fois : une gamme ou un accord bien écrit. */
const lettres = (notes, bemols) => notes.map((n) => nom({ note: n, bemols }).replace(/[♯♭]/, ""));

test("septièmes et triton : les demi-tons et l'écriture", () => {
  for (const x of exercices("septiemes-intervalles")) {
    if (x.genre === "clavier") { const a = x.consigne.valeurs.note.note, m = /mineure/.test(x.consigne.cle); assert.equal(x.notes[0] - a, m ? 10 : 11); const l = "do ré mi fa sol la si".split(" "), [p, q] = lettres([a, x.notes[0]], x.bemols); assert.equal((l.indexOf(q) - l.indexOf(p) + 7) % 7, 6, JSON.stringify(x)); continue; }
    const [a, b] = x.visuel?.marques ?? x.ecoute.at(-1); assert.equal(x.attendu.cle, { 10: "Mineure", 11: "Majeure" }[b - a]);
  }
  for (const x of exercices("triton")) {
    if (x.genre === "clavier") { assert.equal(x.notes[0] - x.consigne.valeurs.note.note, 6); continue; }
    const [a, b] = x.visuel?.marques ?? x.ecoute.at(-1); assert.equal(x.attendu.cle, { 5: "Quarte", 6: "Triton", 7: "Quinte" }[b - a]); assert.ok(b <= 76);
  }
});

test("une touche, deux noms", () => {
  let oui = 0, non = 0;
  for (const x of exercices("deux-noms")) {
    const v = x.consigne.valeurs;
    if (x.genre === "clavier") assert.equal(x.notes[0] % 12, rang(nom(v.note)));
    else if (v.a) { const meme = rang(nom(v.a)) === rang(nom(v.b)); assert.match(nom(v.a), /♯/); assert.match(nom(v.b), /♭/); assert.equal(x.attendu.cle, meme ? "Oui" : "Non"); meme ? oui++ : non++; }
    else { assert.notEqual(nom(x.attendu), nom(v.note)); seul(x, (o) => rang(nom(o)) === rang(nom(v.note))); }
  }
  assert.ok(oui > 100 && non > 100);
});

test("la gamme mineure de cinq notes est la gamme mineure sans la deuxième ni la sixième note", () => {
  const de = (n) => [0, 2, 3, 5, 7, 8, 10].filter((_, k) => k !== 1 && k !== 5).map((p) => (n + p) % 12);
  for (const x of exercices("cinq-mineure")) {
    const g = x.consigne.valeurs?.gamme?.valeurs.note;
    if (x.genre === "clavier") { assert.deepEqual(x.notes.slice(0, 5).map((n) => n % 12), de(g.note)); assert.equal(x.notes[5], x.notes[0] + 12); assert.equal(new Set(lettres(x.notes.slice(0, 5), x.bemols)).size, 5); }
    else if (x.ecoute) assert.equal(x.attendu.cle, x.ecoute[1] - x.ecoute[0] === 3 ? "Mineure" : "Majeure");
    else if (/manque/.test(x.consigne.cle)) { const la = x.visuel.notes.filter(Boolean).map((n) => n.note % 12), manque = de(g.note).filter((n) => !la.includes(n)); assert.equal(manque.length, 1); seul(x, (o) => o.note % 12 === manque[0]); }
    else seul(x, (o) => !de(g.note).includes(o.note % 12));
  }
});

test("les trois accords rares : demi-tons et une lettre sur deux", () => {
  const FORME = { "Demi-diminué": "3,3,4", "Septième diminuée": "3,3,3", "Mineur septième majeure": "3,4,4", "{note} demi-diminué": "3,3,4", "{note} septième diminuée": "3,3,3", "{note} mineur septième majeure": "3,4,4" };
  const ecarts = (l) => l.slice(1).map((n, k) => n - l[k]).join(), sept = "do ré mi fa sol la si".split(" "), vus = new Set();
  for (const x of exercices("septiemes-rares")) {
    const a = x.consigne.valeurs?.accord;
    if (x.genre === "clavier") { assert.equal(ecarts(x.notes), FORME[a.cle]); const l = lettres(x.notes, x.bemols).map((s) => sept.indexOf(s)); l.slice(1).forEach((s, k) => assert.equal((s - l[k] + 7) % 7, 2, JSON.stringify(x))); }
    else if (a) assert.equal(x.attendu, FORME[a.cle].split(",").reduce((s, n) => s + Number(n), 0));
    else assert.equal(ecarts(x.visuel?.marques ?? x.ecoute.at(-1)), FORME[x.attendu.cle]);
    vus.add(a?.cle ?? x.attendu.cle);
  }
  assert.equal(vus.size, 6);
});

test("vibrations : douze demi-tons doublent la vitesse", () => {
  for (const x of exercices("frequences")) {
    const { n, k = 1 } = x.consigne.valeurs, vite = (demiTons) => Math.round(n * 2 ** (demiTons / 12));
    assert.equal(x.reponse, /corde/.test(x.consigne.cle) || /plus bas/.test(x.consigne.cle) ? vite(-12) : vite(12 * k), JSON.stringify(x)); assert.equal(n % 1, 0);
    const fin = expliquer(x).at(-1); assert.ok(String(typeof fin === "string" ? fin : fin.valeurs.l).endsWith(` ${x.reponse}`));
  }
});

test("les instruments qui transposent : la note du nom est celle qu'on entend en jouant do", () => {
  const vus = new Set();
  for (const x of exercices("transpositeurs")) {
    const { nom: i, note } = x.consigne.valeurs, base = rang(i.cle.match(/en (\S+)$/)[1]), veut = /on veut/.test(x.consigne.cle), lue = note ?? { note: 60 }; vus.add(i.cle);
    seul(x, (o) => (veut ? (o.note + base) % 12 === rang(nom(note)) : o.note % 12 === (rang(nom(lue)) + base) % 12));
    const [a, b] = expliquer(x); assert.equal(rang(nom(a.valeurs.note)), base); assert.equal((144 - b.valeurs.n) % 12, base);
  }
  assert.equal(vus.size, 4);
});

test("les plans : lettres, parties et petites phrases", () => {
  const NOMS = { "A – B": "Deux parties, la première ne revient pas", "A – B – A": "Le début revient une seule fois", "A – B – A – C – A": "Rondo", "A – A′ – A″ – A‴": "Thème et variations" }, vus = new Set();
  for (const x of exercices("formes")) {
    if (x.genre === "nombre") { const l = x.consigne.valeurs.plan.split(" – "); assert.equal(x.reponse, l.filter((y) => y === "A").length); l.slice(1).forEach((y, k) => assert.notEqual(y, l[k])); }
    else if (x.ecoute) { const [a, b, c] = [0, 3, 6].map((k) => x.ecoute.slice(k, k + 3).join()), lettre = new Map(); assert.equal(x.attendu, [a, b, c].map((m) => { if (!lettre.has(m)) lettre.set(m, "ABC"[lettre.size]); return lettre.get(m); }).join(" – ")); assert.equal(x.temps.length, 9); vus.add(x.attendu); }
    else if (x.consigne.valeurs.plan) assert.equal(NOMS[x.consigne.valeurs.plan], x.attendu.cle); else assert.equal(NOMS[x.attendu], x.consigne.valeurs.nom.cle);
  }
  assert.equal(vus.size, 4);
});

test("la durée d'un morceau, battement par battement", () => {
  for (const x of exercices("duree-morceau")) {
    const { m, k, b, t } = x.consigne.valeurs, cle = x.consigne.cle;
    if (/nombre total/.test(cle)) assert.equal(x.reponse, m * k); else if (/^Un morceau dure/.test(cle)) assert.equal(x.reponse / b, t); else if (/secondes/.test(cle)) assert.ok(Math.abs((x.reponse * b) / 60 - k) < 1e-9); else assert.equal((x.reponse * b) / k, m);
    assert.ok(expliquer(x).at(-1).endsWith(` = ${x.reponse}`));
  }
});
test("toutes les unités ajoutées sont dans le cours", () => { for (const [, l] of SECTIONS_EXTRA) for (const [id] of l) assert.ok(UNITES.some((u) => u.id === id), id); });
