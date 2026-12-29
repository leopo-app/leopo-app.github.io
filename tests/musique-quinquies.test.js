// Moitiés de gamme, gamme diminuée, fausses notes, doubles altérations, quintes, deux-cinq-un, tierce picarde, passages et broderies : tout est refait à partir des noms de notes, ou en comptant les demi-tons.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/musique.js";
import { SECTIONS_QUINQUIES } from "../src/musique-quinquies.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const exercices = (id) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: 60 }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 137 + niveau)); assert.equal(l.length, 8, id); return l; }).flat());
const DIESES = "do do♯ ré ré♯ mi fa fa♯ sol sol♯ la la♯ si".split(" "), BEMOLS = "do ré♭ ré mi♭ mi fa sol♭ sol la♭ la si♭ si".split(" "), LETTRES = "do ré mi fa sol la si".split(" ");
const nom = (x) => (x.bemols ? BEMOLS : DIESES)[x.note % 12], rang = (s) => Math.max(DIESES.indexOf(s), BEMOLS.indexOf(s)), lettre = (s) => LETTRES.indexOf(s.replace(/[♯♭]/, "")), de = (x) => nom(x.valeurs?.note ?? x);
const seul = (x, bon) => { const l = x.options.filter(bon); assert.equal(l.length, 1, JSON.stringify(x)); assert.deepEqual(l[0], x.options[x.bonne]); }, pas = (l) => l.slice(1).map((n, k) => n - l[k]).join("");
/** La note à k lettres et d demi-tons au-dessus, écrite avec la bonne lettre. */
const monter = (s, k, d) => { const n = [...DIESES, ...BEMOLS].find((x) => lettre(x) === (lettre(s) + k) % 7 && rang(x) === (rang(s) + d) % 12); assert.ok(n, `${s} ${k} ${d}`); return n; };
const touches = (x) => x.notes.map((n) => (x.bemols ? BEMOLS : DIESES)[n % 12]);

test("les deux moitiés d'une gamme majeure", () => {
  for (const x of exercices("moities")) {
    const g = de(x.consigne.valeurs.gamme), { cle } = x.consigne; assert.equal(x.consigne.valeurs.gamme.cle, "{note} majeur");
    if (x.genre === "clavier") { assert.equal(pas(x.notes), "221"); assert.equal(touches(x)[0], /seconde/.test(cle) ? monter(g, 4, 7) : g); assert.deepEqual(touches(x).map(lettre), [0, 1, 2, 3].map((k) => (lettre(touches(x)[0]) + k) % 7)); }
    else { assert.equal(x.options.length, 4); if (/^Par/.test(cle)) seul(x, (o) => nom(o) === monter(g, 4, 7)); else seul(x, (o) => monter(de(o), 4, 7) === g); }
  }
});

test("la gamme diminuée : un ton, un demi-ton, et ainsi de suite", () => {
  const huit = (n) => [0, 2, 3, 5, 6, 8, 9, 11].map((d) => (n + d) % 12).sort((a, b) => a - b).join(), vus = new Set();
  for (const x of exercices("diminuee")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.genre === "clavier") { assert.equal(x.notes.length, v.k); assert.ok("21212121".startsWith(pas(x.notes))); }
    else if (x.ecoute) { vus.add(x.attendu.cle); assert.equal(pas(x.ecoute), x.attendu.cle === "Majeure" ? "2212221" : "21212121"); }
    else if (/^Dans/.test(cle)) { const d = (rang(nom(v.b)) - rang(nom(v.a)) + 12) % 12; assert.ok(d === 1 || d === 2); assert.equal(x.options.length, 4); seul(x, (o) => (rang(nom(o)) - rang(nom(v.b)) + 12) % 12 === 3 - d); }
    else { assert.equal(x.options.length, 4); seul(x, (o) => huit(rang(de(o))) === huit(rang(nom(v.note)))); }
  }
  assert.equal(vus.size, 2);
});

test("les fausses notes", () => {
  const vus = new Set();
  for (const x of exercices("fausse-note")) {
    const { cle, valeurs: v } = x.consigne, l = x.ecoute;
    if (/gamme/.test(cle)) { const g = de(v.gamme), juste = [0, 2, 4, 5, 7, 9, 11, 12], faux = l.flatMap((n, k) => (n - l[0] === juste[k] ? [] : [k])); assert.equal(l[0] % 12, rang(g)); assert.equal(faux.length, 1); assert.equal(new Set(l).size, 8); assert.equal(Math.abs(l[faux[0]] - l[0] - juste[faux[0]]), 1); assert.equal(x.options.length, 4); seul(x, (o) => nom(o) === monter(g, faux[0], juste[faux[0]])); const dit = expliquer(x)[0]; assert.equal(/haute/.test(dit.cle), l[faux[0]] - l[0] > juste[faux[0]]); continue; }
    assert.equal(l.length, 2 * v.n); assert.equal(x.temps.length, l.length); const autres = Array.from({ length: v.n }, (_, k) => k).filter((k) => l[k] !== l[k + v.n]);
    if (/numéro/.test(cle)) { assert.equal(autres.length, 1); assert.equal(x.attendu, autres[0] + 1); assert.equal(x.options.length, v.n); } else { assert.ok(autres.length < 2); assert.equal(x.attendu.cle, autres.length ? "Non" : "Oui"); vus.add(x.attendu.cle); }
  }
  assert.equal(vus.size, 2);
});

test("les doubles altérations : même lettre, deux demi-tons", () => {
  const son = (o) => (rang(de(o)) + (/double dièse/.test(o.cle) ? 2 : /double bémol/.test(o.cle) ? 10 : 0)) % 12, vus = new Set();
  for (const x of exercices("doubles-alterations")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.genre === "clavier") { assert.equal(x.notes.length, 1); assert.equal(x.notes[0] % 12, son(v.x)); assert.ok(x.notes[0] >= 60); vus.add(v.x.cle); continue; }
    assert.equal(x.options.length, 4);
    if (v.x) seul(x, (o) => rang(nom(o)) === son(v.x)); else if (/^Quel autre/.test(cle)) seul(x, (o) => son(o) === rang(nom(v.note)));
    else { const d = /monte/.test(cle) ? 1 : 11; assert.match(nom(v.note), d === 1 ? /♯/ : /♭/); seul(x, (o) => son(o) === (rang(nom(v.note)) + d) % 12 && lettre(de(o)) === lettre(nom(v.note))); }
  }
  assert.equal(vus.size, 2);
});

const contenu = (a) => { const s = de(a), m = /mineur/.test(a.cle); return [s, monter(s, 2, m ? 3 : 4), monter(s, 4, 7)]; };
test("les accords de quinte", () => {
  const vus = new Set();
  for (const x of exercices("accords-quinte")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.genre === "clavier") { assert.equal(x.notes[1] - x.notes[0], 7); assert.equal(x.notes.length, 2); assert.equal(touches(x)[0], nom(v.note)); }
    else if (x.ecoute) { const p = pas(x.ecoute[0]); assert.equal({ 7: "Accord de quinte", 43: "Accord majeur", 34: "Accord mineur" }[p], x.attendu.cle); vus.add(p); }
    else if (/ajoutes/.test(cle)) { assert.equal(x.options.length, 4); seul(x, (o) => nom(o) === monter(nom(v.note), 4, 7)); } else { assert.equal(x.options.length, 3); assert.deepEqual(x.options.map(nom), contenu(v.accord)); assert.equal(nom(x.attendu), contenu(v.accord)[1]); }
  }
  assert.equal(vus.size, 3);
});

test("deux, cinq, un", () => {
  const vus = new Set(), genre = (o) => o.cle.split(" ")[1];
  for (const x of exercices("deux-cinq-un")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.ecoute) { const [a, b, c] = x.ecoute.map((l) => l.map((n) => n % 12)), fin = pas(x.ecoute[2]) === "43" && b.includes((c[0] + 7) % 12) && b.includes((c[0] + 11) % 12) && a.includes((c[0] + 2) % 12) && a.includes((c[0] + 5) % 12); assert.equal(x.attendu.cle, fin ? "Oui" : "Non"); vus.add(x.attendu.cle); continue; }
    const g = v.gamme ? de(v.gamme) : null;
    if (x.genre === "clavier") { assert.deepEqual(touches(x), [monter(g, 1, 2), monter(g, 4, 7), g]); continue; }
    assert.equal(x.options.length, 4);
    if (/premier/.test(cle)) seul(x, (o) => genre(o) === "mineur" && de(o) === monter(g, 1, 2)); else if (/avant la fin/.test(cle)) seul(x, (o) => genre(o) === "majeur" && de(o) === monter(g, 4, 7)); else { assert.equal(genre(v.a), "mineur"); seul(x, (o) => genre(o) === "majeur" && monter(de(o), 1, 2) === de(v.a) && monter(de(o), 4, 7) === de(v.b)); }
  }
  assert.equal(vus.size, 2);
});

test("la tierce picarde", () => {
  const vus = new Set();
  for (const x of exercices("picarde")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.ecoute) { assert.equal(x.ecoute.length, 4); assert.equal(pas(x.ecoute[0]), "34"); assert.equal(x.ecoute[3][0], x.ecoute[0][0]); assert.equal(pas(x.ecoute[3]), x.attendu.cle === "Majeur" ? "43" : "34"); vus.add(x.attendu.cle); continue; }
    const g = de(v.gamme), fin = [g, monter(g, 2, 4), monter(g, 4, 7)]; assert.match(v.gamme.cle, /mineur/); const dit = expliquer(x, x.genre === "clavier" ? { joue: 60, voulu: x.notes[0], rang: 0 } : undefined).find((l) => l.valeurs?.gamme); assert.deepEqual([nom(dit.valeurs.a), nom(dit.valeurs.b)], [monter(g, 2, 3), fin[1]]);
    if (x.genre === "clavier") assert.deepEqual(touches(x), fin); else { assert.equal(x.options.length, 4); if (v.note) { assert.equal(nom(v.note), monter(g, 2, 3)); seul(x, (o) => nom(o) === fin[1]); } else seul(x, (o) => /majeur/.test(o.cle) && de(o) === g); }
  }
  assert.equal(vus.size, 2);
});

test("les notes de passage et les broderies", () => {
  const vus = new Set(), sorte = (l) => (l[0] === l[2] ? "Une broderie" : "Une note de passage"), marche = (l) => { const [a, b, c] = l.map((s) => lettre(typeof s === "string" ? s : DIESES[s % 12])); return [1, 6].includes((b - a + 7) % 7) && [1, 6].includes((c - b + 7) % 7); };
  for (const x of exercices("passages")) {
    const { valeurs: v } = x.consigne;
    if (x.ecoute || x.genre === "clavier") { const l = x.ecoute ?? x.notes; assert.equal(l.length, 3); assert.ok(l.every((n) => !DIESES[n % 12].includes("♯")) && marche(l)); if (x.ecoute) { assert.equal(x.attendu.cle, sorte(l)); vus.add(sorte(l)); } else { assert.notEqual(l[0], l[2]); assert.deepEqual([nom(v.a), nom(v.b)], [DIESES[l[0] % 12], DIESES[l[2] % 12]]); } continue; }
    const l = v.l.filter((n) => n !== ",").map(nom), accord = contenu(v.accord); assert.ok(marche(l)); assert.deepEqual(l.map((s) => accord.includes(s)), [true, false, true]);
    if (x.attendu.cle) assert.equal(x.attendu.cle, sorte(l)); else { assert.equal(x.options.length, 4); seul(x, (o) => !accord.includes(nom(o))); assert.equal(nom(x.attendu), l[1]); }
  }
  assert.equal(vus.size, 2);
});

test("chaque question a son explication", () => {
  const vues = new Set();
  for (const [, unites] of SECTIONS_QUINQUIES) for (const [id] of unites) for (const x of exercices(id)) { const l = expliquer(x, x.genre === "clavier" ? { joue: x.notes[0] + 1, voulu: x.notes[0], rang: 0 } : undefined); assert.ok(l?.length && l.every(Boolean), x.consigne.cle); if (x.genre === "clavier") assert.ok(l.length > 1); vues.add(x.consigne.cle); }
  assert.ok(vues.size >= 30, String(vues.size));
});
