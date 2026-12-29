// Swing, rythmes croisés, canons, grands intervalles, notes communes, dominantes, clé d'ut et cuivres : tout est refait à partir des noms de notes, ou en comptant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/musique.js";
import { SECTIONS_QUATER } from "../src/musique-quater.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const exercices = (id) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: 60 }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 137 + niveau)); assert.equal(l.length, 8, id); return l; }).flat());
const DIESES = "do do♯ ré ré♯ mi fa fa♯ sol sol♯ la la♯ si".split(" "), BEMOLS = "do ré♭ ré mi♭ mi fa sol♭ sol la♭ la si♭ si".split(" "), LETTRES = "do ré mi fa sol la si".split(" ");
const nom = (x) => (x.bemols ? BEMOLS : DIESES)[x.note % 12], rang = (s) => Math.max(DIESES.indexOf(s), BEMOLS.indexOf(s)), lettre = (s) => LETTRES.indexOf(s.replace(/[♯♭]/, "")), de = (x) => nom(x.valeurs?.note ?? x);
const seul = (x, bon) => { const l = x.options.filter(bon); assert.equal(l.length, 1, JSON.stringify(x)); assert.deepEqual(l[0], x.options[x.bonne]); }, haut = (m) => Number(m.split("/")[0]);
/** Les instants où l'une des deux mains frappe, sur une grille fine. */
const coups = (a, b) => new Set([...Array.from({ length: a }, (_, k) => k * b), ...Array.from({ length: b }, (_, k) => k * a)]).size;
const premier = (bon) => { for (let n = 1; n < 1000; n++) if (bon(n)) return n; };

test("le swing : long puis court, sans changer le nombre de croches", () => {
  const vus = new Set();
  for (const x of exercices("swing")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.ecoute) {
      assert.equal(x.ecoute.length, 8); assert.equal(x.temps.length, 8); const [a, b] = x.temps, quoi = a > b ? "La première" : a < b ? "La seconde" : "Aucune : elles sont égales";
      x.temps.forEach((d, k) => assert.equal(d, k % 2 ? b : a)); assert.ok(Math.abs(a + b - 2.1) < 1e-9); if (a !== b) assert.ok(Math.abs(Math.max(a, b) / Math.min(a, b) - 2) < 1e-9);
      assert.equal(x.attendu.cle, /égales ou/.test(cle) ? (a === b ? "Égales" : (assert.ok(a > b), "Swinguées")) : quoi); vus.add(cle + x.attendu.cle);
    } else if (/mesures/.test(cle)) { let n = 0; for (let m = 0; m < v.n; m++) for (let t = 0; t < haut(v.m); t++) n += 2; assert.equal(x.reponse, n); } else assert.equal(x.reponse, v.n + v.n);
  }
  assert.equal(vus.size, 5);
});

test("les rythmes croisés, coup par coup", () => {
  const vus = new Set();
  for (const x of exercices("croises")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.ecoute) {
      const graves = x.ecoute.filter((n) => [n].flat().includes(55)).length / 2, aigues = x.ecoute.filter((n) => [n].flat().includes(76)).length / 2; assert.equal(x.temps.length, x.ecoute.length); assert.ok(Math.abs(x.temps.reduce((s, d) => s + d, 0) - 12) < 1e-9);
      for (const n of [55, 76]) { let t = 0; const quand = x.ecoute.flatMap((y, k) => { const ici = t; t += x.temps[k]; return [y].flat().includes(n) ? [ici] : []; }), pas = quand[1]; quand.forEach((y, k) => assert.ok(Math.abs(y - k * pas) < 1e-9, "notes égales")); }
      seul(x, (o) => o.valeurs.a === graves && o.valeurs.b === aigues); vus.add(graves + "/" + aigues);
    } else if (/coups entends-tu/.test(cle)) assert.equal(x.reponse, coups(v.a, v.b)); else assert.equal(x.reponse, premier((n) => n % v.a === 0 && n % v.b === 0));
  }
  assert.equal(vus.size, 3);
});

test("les canons, voix par voix", () => {
  const vus = new Set();
  for (const x of exercices("canons")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.ecoute) {
      const voix = [[], []]; x.ecoute.forEach((y, t) => (Array.isArray(y) ? y : t < 2 ? [y] : [null, y]).forEach((n, k) => n && voix[k].push([n, t]))); vus.add(x.attendu.cle);
      assert.ok(voix.every((l) => l.length === 6), JSON.stringify(x.ecoute)); voix[0].forEach(([n], k) => assert.equal(n, voix[1][k][0] + 12)); assert.equal(voix[1][0][1] - voix[0][0][1], /canon/.test(x.attendu.cle) ? 2 : 0);
    } else if (/numéro/.test(cle)) { let m = 1; for (let k = 1; k < v.k; k++) m += v.d; assert.equal(x.reponse, m); }
    else { let fin = 0; for (let k = 0; k < (v.k ?? 2); k++) fin = Math.max(fin, k * v.d + v.n); assert.equal(x.reponse, fin); }
  }
  assert.equal(vus.size, 2);
});

test("les intervalles plus grands que l'octave", () => {
  const NUMERO = { Seconde: 2, Tierce: 3, Quarte: 4, Quinte: 5, Sixte: 6, Septième: 7, Neuvième: 9, Dixième: 10, Onzième: 11, Douzième: 12, Treizième: 13 }, vus = new Set();
  for (const x of exercices("composes")) {
    const { cle, valeurs: v } = x.consigne;
    if (x.genre === "nombre") { assert.equal(x.reponse + 12, v.n); continue; } vus.add(v.nom.cle);
    if (/^Enlève/.test(cle)) seul(x, (o) => NUMERO[o.cle] + 7 === NUMERO[v.nom.cle]); else if (/^Ajoute/.test(cle)) seul(x, (o) => NUMERO[o.cle] - 7 === NUMERO[v.nom.cle]);
    else { let k = lettre(nom(v.note)); for (let n = 1; n < NUMERO[v.nom.cle]; n++) k = (k + 1) % 7; seul(x, (o) => nom(o) === LETTRES[k]); }
    assert.equal(x.options.length, 4);
  }
  assert.equal(vus.size, 10);
});

test("les notes communes à deux accords", () => {
  const contenu = (a) => { const l = lettre(de(a)), r = [0, 2, 4].map((d) => LETTRES[(l + d) % 7]), tierce = (rang(r[1]) - rang(r[0]) + 12) % 12; assert.equal(tierce, /mineur/.test(a.cle) ? 3 : 4); assert.equal((rang(r[2]) - rang(r[0]) + 12) % 12, 7); return r; }, vus = new Set();
  for (const x of exercices("communes")) {
    const { a, b } = x.consigne.valeurs, l = contenu(a).filter((n) => contenu(b).includes(n));
    if (x.genre === "clavier") { assert.deepEqual(x.notes.map((n) => DIESES[n % 12]).sort(), l.sort()); assert.equal(x.notes.length, 2); assert.equal(x.ensemble, 2); } else if (/^Combien/.test(x.consigne.cle)) { assert.equal(x.attendu, l.length); vus.add(l.length); } else { assert.equal(l.length, 1); seul(x, (o) => nom(o) === l[0]); }
  }
  assert.deepEqual([...vus].sort(), [0, 1, 2]);
});

test("les dominantes : une quinte juste au-dessus, écrite avec la bonne lettre", () => {
  const quinte = (a, b) => (rang(b) - rang(a) + 12) % 12 === 7 && (lettre(b) - lettre(a) + 7) % 7 === 4;
  for (const x of exercices("dominantes")) {
    const { a, b, gamme, d } = x.consigne.valeurs; assert.equal(x.options.length, 4); assert.equal(new Set(x.options.map(de)).size, 4);
    if (a) { seul(x, (o) => quinte(de(a), de(o))); } else if (b) seul(x, (o) => quinte(de(o), de(b)));
    else { const k = { II: 1, III: 2, IV: 3, V: 4, VI: 5 }[d], pas = [0, 2, 4, 5, 7, 9][k], base = [...DIESES, ...BEMOLS].find((n) => lettre(n) === (lettre(de(gamme)) + k) % 7 && rang(n) === (rang(de(gamme)) + pas) % 12); assert.ok(base); seul(x, (o) => quinte(base, de(o))); }
  }
});

test("la clé d'ut, en montant d'une place à la fois", () => {
  const place = (k, n) => { let l = 0, p = k; while (p < n) { l++; p += 0.5; } while (p > n) { l--; p -= 0.5; } return LETTRES[((l % 7) + 7) % 7]; };
  for (const x of exercices("cle-ut")) { const { k, n, a, b, note } = x.consigne.valeurs; assert.ok(k === 3 || k === 4); if (note) { assert.deepEqual([1, 2, 3, 4, 5].filter((y) => place(k, y) === nom(note)), [x.reponse]); assert.notEqual(x.reponse, k); } else { assert.equal(x.options.length, 4); seul(x, (o) => nom(o) === place(k, a ? (a + b) / 2 : n)); } }
});

test("trompette et trombone", () => {
  const baisse = (p) => p.split(" + ").reduce((s, x) => s + [0, 2, 1, 3][x], 0);
  for (const x of exercices("cuivres")) {
    const { cle, valeurs: v } = x.consigne;
    if (/^Trombone/.test(cle)) { assert.equal(x.reponse, v.b - v.a); assert.ok(v.a > 0 && v.b < 8 && x.reponse > 1); } else if (v.a) { seul(x, (o) => (rang(nom(v.a)) - rang(nom(o)) + 12) % 12 === baisse(v.p)); assert.equal(x.options.length, 4); assert.ok(["do", "mi", "sol"].includes(nom(v.a))); assert.equal(nom(expliquer(x, { choisi: x.options[0] }).at(-1).valeurs.l.at(-1)), nom(x.attendu)); }
    else if (v.p) assert.equal(x.reponse, baisse(v.p)); else seul(x, (o) => baisse(o) === v.n);
  }
});

test("chaque question a son explication, et les calculs tombent juste", () => {
  for (const [, unites] of SECTIONS_QUATER) for (const [id] of unites) for (const x of exercices(id)) {
    const l = expliquer(x, x.genre === "clavier" ? { joue: x.notes[0] + 1, voulu: x.notes[0], rang: 0 } : undefined); assert.ok(l?.length, x.consigne.cle);
    const calculs = l.filter((y) => typeof y === "string"); for (const c of calculs) { const [g, d] = c.split(" = "); assert.ok(Math.abs(Function(`return ${g.replaceAll("×", "*").replaceAll("−", "-").replaceAll("÷", "/")}`)() - Number(d)) < 1e-9, c); }
    if (calculs.length && x.genre === "nombre" && !/parts égales|motif/.test(x.consigne.cle)) assert.equal(Number(calculs.at(-1).split(" = ")[1]), x.attendu, JSON.stringify(x));
  }
});
