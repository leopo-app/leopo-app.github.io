// Neuvièmes, mode locrien, contretemps, anacrouse, liaisons, capodastre, violoncelle, ukulélé et ornements : tout est refait à partir des noms de notes, ou en comptant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/musique.js";
import { SECTIONS_TER } from "../src/musique-ter.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const exercices = (id) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: 60 }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 137 + niveau)); assert.equal(l.length, 8, id); return l; }).flat());
const DIESES = "do do♯ ré ré♯ mi fa fa♯ sol sol♯ la la♯ si".split(" "), BEMOLS = "do ré♭ ré mi♭ mi fa sol♭ sol la♭ la si♭ si".split(" "), LETTRES = "do ré mi fa sol la si".split(" ");
const nom = (x) => (x.bemols ? BEMOLS : DIESES)[x.note % 12], rang = (s) => Math.max(DIESES.indexOf(s), BEMOLS.indexOf(s)), lettre = (s) => LETTRES.indexOf(s.replace(/[♯♭]/, ""));
const seul = (x, bon) => { const l = x.options.filter(bon); assert.equal(l.length, 1, JSON.stringify(x)); assert.deepEqual(l[0], x.options[x.bonne]); };
const depuis = (l) => l.map((n) => n - l[0]).join(" "), haut = (m) => Number(m.split("/")[0]);

test("les neuvièmes : demi-tons et écriture", () => {
  const SORTES = { "Neuvième de dominante": "0 4 7 10 14", "Mineur neuvième": "0 3 7 10 14", "Majeur add9": "0 4 7 14" }, NOMS = { "{note} neuvième": "Neuvième de dominante", "{note} mineur neuvième": "Mineur neuvième", "{note} add9": "Majeur add9" }, vus = new Set();
  for (const x of exercices("neuviemes")) {
    const v = x.consigne.valeurs ?? {};
    if (v.accord) {
      const genre = NOMS[v.accord.cle]; assert.equal(depuis(x.notes), SORTES[genre]); assert.equal(nom(v.accord.valeurs.note), nom({ note: x.notes[0], bemols: x.bemols })); assert.equal(x.ensemble, x.notes.length);
      const lettres = x.notes.map((n) => lettre(nom({ note: n, bemols: x.bemols }))); assert.deepEqual(lettres.map((l) => (l - lettres[0] + 7) % 7), genre === "Majeur add9" ? [0, 2, 4, 1] : [0, 2, 4, 6, 1], JSON.stringify(x)); vus.add(genre);
    } else if (v.note) { seul(x, (o) => (rang(nom(o)) - rang(nom(v.note)) + 12) % 12 === 2); assert.equal((lettre(nom(x.attendu)) - lettre(nom(v.note)) + 7) % 7, 1); assert.equal(x.options.length, 4); }
    else { const l = x.visuel?.marques ?? x.ecoute.at(-1); assert.equal(depuis(l), SORTES[x.attendu.cle]); assert.equal(x.options.length, 3); }
  }
  assert.equal(vus.size, 3);
});

test("le mode locrien : la gamme majeure commencée sur sa septième note", () => {
  const majeure = [0, 2, 4, 5, 7, 9, 11], voulu = [...majeure, ...majeure.map((n) => n + 12)].slice(6, 14).map((n) => n - 11).join(" ");
  for (const x of exercices("locrien")) {
    const g = x.consigne.valeurs?.gamme;
    if (x.genre === "clavier") { assert.equal(depuis(x.notes), voulu); assert.equal(nom(g.valeurs.note), nom({ note: x.notes[0], bemols: true })); assert.equal(new Set(x.notes.slice(0, 7).map((n) => lettre(nom({ note: n, bemols: x.bemols })))).size, 7); }
    else if (x.ecoute) assert.equal(x.attendu.cle, depuis(x.ecoute) === voulu ? "Locrienne" : (assert.equal(depuis(x.ecoute), "0 2 3 5 7 8 10 12"), "Mineure"));
    else { const n = rang(nom(g.valeurs.note)), pas = voulu.split(" ").map(Number); if (/cinquième/.test(x.consigne.cle)) seul(x, (o) => (rang(nom(o)) - n + 12) % 12 === pas[4]); else { const l = x.visuel.notes, k = l.indexOf(null); assert.equal((rang(nom(x.attendu)) - n + 12) % 12, pas[k] % 12); assert.ok(l.every((y, i) => !y || (rang(nom(y)) - n + 12) % 12 === pas[i] % 12)); } }
  }
});

test("contretemps, anacrouses et liaisons, en comptant", () => {
  const DUREE = { ronde: 4, blanche: 2, noire: 1, croche: 0.5, "blanche-pointee": 3, "noire-pointee": 1.5 }, vus = {};
  for (const id of ["contretemps", "anacrouse", "liaisons"]) for (const x of exercices(id)) {
    const { cle, valeurs: v } = x.consigne; vus[cle] = (vus[cle] ?? new Set()).add(x.attendu.cle ?? 1);
    if (/marque chaque temps/.test(cle)) { assert.equal(x.attendu.cle, x.ecoute.every((n) => Array.isArray(n) && n.length === 2) ? "Sur les temps" : (assert.ok(x.ecoute.every((n, i) => (i % 2 ? n < 65 : n > 70))), "Entre les temps")); assert.equal(x.temps.length, x.ecoute.length); }
    else if (/une seule croche par temps/.test(cle)) { let n = 0; for (let m = 0; m < v.n; m++) for (let t = 0; t < haut(v.m); t++) n++; assert.equal(x.reponse, n); }
    else if (/^Dans lequel/.test(cle)) { assert.equal(x.options.length, 3); seul(x, (o) => { let t = 0, oui = false; for (const f of o.filter((y) => y !== ",")) { const croche = /croche/.test(f.cle); if (!croche && t % 1) oui = true; t += croche ? 0.5 : 1; } return oui; }); }
    else if (/croches contient-elle/.test(cle)) assert.equal(x.reponse + v.k, haut(v.m) * 2);
    else if (/combien de temps contient-elle/i.test(cle)) { assert.equal(x.reponse + v.k, haut(v.m)); assert.ok(x.reponse > 0); }
    else if (/puis \{n\} mesures/.test(cle)) assert.equal(x.reponse, v.k + v.n * haut(v.m) + (haut(v.m) - v.k));
    else if (/À quel temps/.test(cle)) { const l = Array.from({ length: haut(v.m) }, (_, i) => i + 1).slice(-v.k); assert.equal(x.reponse, l[0]); }
    else if (/combien de temps dure/i.test(cle)) { assert.equal(x.attendu, x.visuel.figures.reduce((s, f) => s + DUREE[f], 0)); assert.equal(x.options.filter((o) => o === x.attendu).length, 1); }
    else if (/du milieu/.test(cle)) { assert.equal(x.attendu.cle, x.ecoute.length === 3 ? "Tenue" : "Jouée deux fois"); assert.equal(x.temps.reduce((a, b) => a + b), 8); }
    else if (/Les deux premières/.test(cle)) assert.equal(x.reponse, x.visuel.figures.length - 1);
    else { assert.equal(x.reponse + v.k, v.n); assert.ok(v.k < v.n); }
  }
  assert.equal(Object.keys(vus).length, 11); for (const [k, s] of Object.entries(vus)) if (/^Écoute/.test(k)) assert.equal(s.size, 2);
});

test("capodastre : l'explication finit sur l'accord entendu, écrit pareil", () => {
  for (const x of exercices("capodastre")) {
    const { b } = x.consigne.valeurs, [, pas] = expliquer(x, x.genre === "nombre" ? { donne: 0 } : { choisi: x.options[0] });
    assert.equal(nom(pas.valeurs.l.at(-1)), nom((b ?? x.attendu).valeurs.note));
  }
});

test("capodastre et cordes", () => {
  const de = (x) => rang(nom(x.valeurs?.note ?? x)), entre = (a, b) => (b - a + 12) % 12, violoncelle = ["do", "sol", "ré", "la"];
  for (const x of exercices("capodastre")) { const { c, a, b } = x.consigne.valeurs; if (a && b) assert.equal(entre(de(a), de(b)), x.reponse); else if (a) seul(x, (o) => entre(de(a), de(o)) === c); else seul(x, (o) => entre(de(o), de(b)) === c); if (x.options) assert.equal(x.options.length, 4); }
  for (const x of exercices("cordes-autres")) {
    const { cle, valeurs: { c, a, b, note } } = x.consigne;
    if (note) seul(x, (o) => nom(o) === violoncelle[violoncelle.indexOf(nom(note)) + 1]); else if (c) { seul(x, (o) => entre(de(a), de(o)) === c); assert.equal(x.options.length, 4); assert.ok((/Ukulélé/.test(cle) ? ["sol", "do", "mi", "la"] : violoncelle).includes(nom(a))); }
    else { assert.equal(x.reponse, 7 * (violoncelle.indexOf(nom(b)) - violoncelle.indexOf(nom(a)))); assert.equal(entre(de(a), de(b)), x.reponse % 12); }
  }
});

test("les ornements, d'après les notes entendues", () => {
  const quoi = (l) => (new Set(l).size === 1 ? "Trémolo" : new Set(l).size === 2 ? "Trille" : l.every((n, i) => !i || n === l[i - 1] + 1) ? "Glissando" : l[0] === l.at(-1) && Math.max(...l) > l[0] && Math.min(...l) < l[0] ? "Gruppetto" : "?");
  const DIT = { Trille: /alterne/, Trémolo: /répète/, Gruppetto: /tourne autour/, Glissando: /glisse/ }, vus = new Set();
  for (const x of exercices("ornements")) { const v = x.consigne.valeurs ?? {}; if (x.ecoute) { assert.equal(quoi(x.ecoute), x.attendu.cle); assert.equal(x.ecoute.length, x.temps.length); vus.add(x.attendu.cle); } else if (v.d) seul(x, (o) => DIT[o.cle].test(v.d.cle)); else if (v.nom) seul(x, (o) => DIT[v.nom.cle].test(o.cle)); else assert.equal(x.reponse, Array(v.n).fill(v.k).reduce((a, b) => a + b, 0)); }
  assert.equal(vus.size, 4);
});

test("chaque question a son explication, et les calculs tombent sur la réponse", () => {
  for (const [, unites] of SECTIONS_TER) for (const [id] of unites) for (const x of exercices(id)) {
    const l = expliquer(x, x.genre === "clavier" ? { joue: x.notes[0] + 1, voulu: x.notes[0], rang: 0 } : undefined); assert.ok(l?.length, x.consigne.cle);
    const calculs = l.filter((y) => typeof y === "string"); for (const c of calculs) { const [g, d] = c.split(" = "); assert.ok(Math.abs(Function(`return ${g.replaceAll("×", "*").replaceAll("−", "-")}`)() - Number(d)) < 1e-9, c); }
    if (calculs.length) assert.equal(Number(calculs.at(-1).split(" = ")[1]), x.attendu, JSON.stringify(x));
  }
});
