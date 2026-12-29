// Altérations, reprises, mesures, danses, sixtes ajoutées, gammes rares, cordes, harmoniques et blues : tout est refait à partir des noms de notes, ou en comptant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/musique.js";
import { SECTIONS_BIS } from "../src/musique-bis.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const exercices = (id) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: 60 }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 137 + niveau)); assert.equal(l.length, 8, id); return l; }).flat());
const DIESES = "do do♯ ré ré♯ mi fa fa♯ sol sol♯ la la♯ si".split(" "), BEMOLS = "do ré♭ ré mi♭ mi fa sol♭ sol la♭ la si♭ si".split(" "), LETTRES = "do ré mi fa sol la si".split(" ");
const nom = (x) => (x.bemols ? BEMOLS : DIESES)[x.note % 12], rang = (s) => Math.max(DIESES.indexOf(s), BEMOLS.indexOf(s)), lettre = (s) => s.replace(/[♯♭]/, "");
const seul = (x, bon) => { const l = x.options.filter(bon); assert.equal(l.length, 1, JSON.stringify(x)); assert.deepEqual(l[0], x.options[x.bonne]); };
const compter = (vus, k) => { vus[k] = (vus[k] ?? 0) + 1; };

test("les signes : ce qu'on lit et ce qu'on joue", () => {
  const vus = {};
  for (const x of exercices("alterations")) {
    const { cle, valeurs: v } = x.consigne; compter(vus, x.attendu.cle ?? cle.slice(0, 80) + /bécarre/.test(cle));
    if (v.signe) { assert.match(x.attendu.cle, { "♯": /monte/, "♭": /descend/, "♮": /annule/ }[v.signe]); continue; }
    const lu = nom(v.a), reste = /même mesure/.test(cle) && !/bécarre/.test(cle); assert.match(lu, /[♯♭]/); assert.equal(x.options.length, 4, JSON.stringify(x));
    assert.equal(nom(x.attendu), reste ? lu : lettre(lu), JSON.stringify(x)); assert.equal(new Set(x.options.map((o) => o.note % 12)).size, 4, JSON.stringify(x));
  }
  assert.equal(Object.keys(vus).length, 6, JSON.stringify(vus));
});

test("les reprises, mesure par mesure", () => {
  const jouees = { "Seule la partie A est reprise.": "AAB", "Seule la partie B est reprise.": "ABB", "Chaque partie est reprise.": "AABB" }, vus = {};
  for (const x of exercices("reprises")) {
    const { cle, valeurs: v } = x.consigne; let n = 0; const passer = (k) => { for (let m = 0; m < k; m++) n++; };
    if (v.signe) { assert.equal(x.attendu.replaceAll(" – ", ""), jouees[v.signe.cle] ?? "ABA"); compter(vus, x.attendu); assert.equal(x.options.length, 4); continue; }
    if (v.f) { assert.ok(v.f < v.n); passer(v.n); passer(v.f); } else if (v.k) { passer(v.n); passer(v.k); passer(v.n); passer(v.k); } else { assert.match(cle, /reprise/); passer(v.n); passer(v.n); }
    assert.equal(x.reponse, n, cle);
  }
  assert.equal(Object.keys(vus).length, 4);
});

test("grouper les croches", () => {
  for (const x of exercices("mesures-irregulieres")) {
    const { cle, valeurs: v } = x.consigne, haut = Number(v.m?.split("/")[0]);
    if (x.ecoute) { // chaque groupe part de la note la plus aiguë
      const haute = Math.max(...x.ecoute), l = []; for (const n of x.ecoute) if (n === haute) l.push(1); else l[l.length - 1]++;
      assert.deepEqual([...x.attendu.split(" + "), ...x.attendu.split(" + ")].map(Number), l); assert.equal(x.ecoute.length, haut * 2); assert.equal(x.temps.length, x.ecoute.length);
    } else if (v.x) assert.equal(v.x.replace("□", x.reponse).split(" + ").reduce((s, n) => s + Number(n), 0), haut);
    else if (v.n) seul(x, (o) => o.endsWith("/8") && Number(o.split("/")[0]) === 3 * v.n);
    else assert.equal(x.reponse * 3, haut, cle);
  }
});

test("danses : deux ou trois temps", () => {
  const TEMPS = { Valse: 3, Menuet: 3, Mazurka: 3, Marche: 2, Polka: 2 };
  for (const x of exercices("danses")) {
    const v = x.consigne.valeurs ?? {};
    if (x.ecoute) { const haute = Math.max(...x.ecoute), l = x.ecoute.flatMap((n, i) => (n === haute ? [i] : [])); assert.ok(l.slice(1).every((i, k) => i - l[k] === x.attendu) && l.length === 4); assert.ok(x.options.includes(x.attendu)); }
    else if (v.m) assert.equal(x.reponse, v.m * TEMPS[v.nom.cle]); else if (v.nom) assert.equal(x.attendu, TEMPS[v.nom.cle]); else seul(x, (o) => TEMPS[o.cle] === v.n);
  }
});

test("accords avec sixte et gammes rares : demi-tons et écriture", () => {
  const SORTES = { "Majeur sixte": "0 4 7 9", "Mineur sixte": "0 3 7 9", "Septième sus4": "0 5 7 10" }, NOMS = { "{note} sixte": "Majeur sixte", "{note} mineur sixte": "Mineur sixte", "{note} septième sus4": "Septième sus4" };
  const depuis = (l) => l.map((n) => n - l[0]).join(" "), DEGRES = { "Majeur sixte": [0, 2, 4, 5], "Mineur sixte": [0, 2, 4, 5], "Septième sus4": [0, 3, 4, 6] };
  for (const x of exercices("accords-sixte")) {
    const a = x.consigne.valeurs?.accord;
    if (x.genre === "clavier") { const s = NOMS[a.cle], l = x.notes.map((n) => LETTRES.indexOf(lettre(nom({ note: n, bemols: x.bemols })))); assert.equal(depuis(x.notes), SORTES[s]); assert.deepEqual(l.map((n) => (n - l[0] + 7) % 7), DEGRES[s], JSON.stringify(x)); }
    else if (a) assert.equal(x.attendu, Number(SORTES[NOMS[a.cle]].split(" ").at(-1)));
    else assert.equal(depuis(x.visuel?.marques ?? x.ecoute.at(-1)), SORTES[x.attendu.cle]);
  }
  const PAS = { "{note} mineur hongrois": [0, 2, 3, 6, 7, 8, 11], "{note} double harmonique": [0, 1, 4, 5, 7, 8, 11] };
  for (const x of exercices("gammes-rares")) {
    if (x.ecoute) { assert.equal(x.attendu.cle, x.ecoute[1] - x.ecoute[0] === 1 ? "Double harmonique" : "Mineure hongroise"); assert.equal(x.ecoute.flatMap((n, i) => (i && n - x.ecoute[i - 1] === 3 ? [1] : [])).length, 2); continue; }
    const g = x.consigne.valeurs.gamme, l = PAS[g.cle].map((p) => (g.valeurs.note.note + p) % 12);
    if (x.genre === "clavier") { assert.deepEqual(x.notes.slice(0, 7).map((n) => n % 12), l); assert.equal(new Set(x.notes.slice(0, 7).map((n) => lettre(nom({ note: n, bemols: x.bemols })))).size, 7, JSON.stringify(x)); assert.equal(x.notes[7] - x.notes[0], 12); }
    else if (/manque/.test(x.consigne.cle)) { const la = x.visuel.notes.filter(Boolean).map((n) => n.note % 12), m = l.filter((n) => !la.includes(n)); assert.equal(m.length, 1); seul(x, (o) => o.note % 12 === m[0]); }
    else seul(x, (o) => !l.includes(o.note % 12));
  }
});

test("les cordes, case par case", () => {
  const G = "mi la ré sol si mi".split(" "), V = "sol ré la mi".split(" "), monter = (n, k) => DIESES[(DIESES.indexOf(n) + k) % 12];
  for (const x of exercices("cordes")) {
    const { cle, valeurs: v } = x.consigne;
    if (v.b) { const [a, b] = [nom(v.a), nom(v.b)]; assert.ok(G.some((n, i) => n === a && G[i + 1] === b)); assert.equal(monter(a, x.reponse), b); assert.ok(x.reponse < 6); }
    else if (v.a) { seul(x, (o) => nom(o) === monter(nom(v.a), v.c)); assert.equal(nom(expliquer(x)[1].valeurs.l.filter((n) => n.note).at(-1)), nom(x.attendu)); }
    else if (v.d) { assert.equal(v.c + x.reponse, v.d); }
    else { const l = /^Violon/.test(cle) ? V : G.slice(1); seul(x, (o) => nom(o) === l[l.indexOf(nom(v.note)) + 1]); }
  }
});

test("les harmoniques : le nombre de vibrations et la distance entendue", () => {
  const DISTANCE = { "Une octave": 12, "Une octave et une quinte": 19, "Deux octaves": 24, "Deux octaves et une tierce majeure": 28, "Deux octaves et une quinte": 31 };
  for (const x of exercices("harmoniques")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.options) assert.equal(DISTANCE[x.attendu.cle], Math.round(12 * Math.log2(v.k)), cle); else if (/entière/.test(cle)) assert.equal(x.reponse * v.k, v.n); else assert.equal(x.reponse / v.k, v.n);
  }
});

test("le blues de 12 mesures, note par note", () => {
  const GRILLE = "1111441154 11".replace(" ", ""), QUI = { I: "1", IV: "4", V: "5" }, vus = {};
  for (const x of exercices("blues-douze")) {
    const v = x.consigne.valeurs;
    if (v.k) assert.equal(x.reponse, 12 * v.k); else if (v.d) assert.equal(x.reponse, [...GRILLE].filter((c) => c === QUI[v.d]).length);
    else if (v.note) { const degre = Number(GRILLE[v.n - 1]), base = LETTRES[(LETTRES.indexOf(nom(v.note)) + degre - 1) % 7]; assert.equal(lettre(nom(x.attendu.valeurs.note)), base, JSON.stringify(x)); assert.equal((x.attendu.valeurs.note.note - v.note.note + 24) % 12, { 1: 0, 4: 5, 5: 7 }[degre]); assert.equal(x.options.length, 3); }
    else assert.equal(QUI[x.attendu], GRILLE[v.n - 1]);
    if (v.n) compter(vus, v.n);
  }
  assert.equal(Object.keys(vus).length, 12);
});

test("toutes les unités ajoutées sont dans le cours", () => { for (const [, l] of SECTIONS_BIS) for (const [id] of l) assert.ok(UNITES.some((u) => u.id === id), id); });
