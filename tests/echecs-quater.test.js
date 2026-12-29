// Pièces sans défense, batteries, cases du centre, opposition éloignée, deux mats et quatre ouvertures : tout est recompté par le second moteur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, LIGNES, lireProblemes } from "../src/cours-echecs.js";
import { LIGNES_QUATER } from "../src/echecs-quater.js";
import { hasardDe } from "../src/outils.js";
import { bas, blanche, col, rang, lire, vise, quiVise, roi, enEchec, faire, permis, mat } from "./moteur-simple.js";

const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));
const exercices = (id, tours) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: tours }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 173 + niveau), { problemes }); assert.equal(l.length, 8, `${id} ${niveau} ${g}`); return l; }).flat());
const compter = (vus, x) => { vus[x] = (vus[x] ?? 0) + 1; }, paisible = (q) => !enEchec(q, "w") && !enEchec(q, "b");

const garde = (b, s, t) => quiVise({ ...b, [s]: t === "w" ? "p" : "P" }, s, t), camp = (x) => (/noir/.test(x.consigne.cle) ? "b" : "w"), siens = (b, t) => Object.keys(b).filter((s) => blanche(b[s]) === (t === "w"));

test("les pièces sans défense", () => {
  const vus = {};
  for (const x of exercices("sans-defense", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), t = camp(x), l = siens(q.b, t).filter((s) => bas(q.b[s]) !== "k" && !garde(q.b, s, t).length).sort(); assert.ok(paisible(q));
    if (x.cases) { assert.ok(l.length); assert.deepEqual(x.cases.map(e.nomCase).sort(), l, x.fen); compter(vus, t); } else { assert.equal(x.attendu, l.length); compter(vus, l.length); }
  }
  assert.equal(Object.keys(vus).length, 6, JSON.stringify(vus));
});

/** Deux pièces dont chacune défend l'autre à distance, sur une même ligne, forment une batterie. */
const couples = (b) => { const l = siens(b, "w").filter((s) => "BRQ".includes(b[s])); return l.flatMap((x, i) => l.slice(i + 1).map((y) => [x, y])).filter(([x, y]) => garde(b, x, "w").includes(y) && garde(b, y, "w").includes(x)); };
test("les batteries", () => {
  const vus = {};
  for (const x of exercices("batterie", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), l = couples(q.b).map((y) => y.sort().join()); assert.ok(paisible(q));
    if (x.cases) { assert.equal(l.length, 1, x.fen); assert.equal(x.cases.map(e.nomCase).sort().join(), l[0]); } else { assert.equal(x.attendu.cle === "Oui", l.includes(x.visuel.marques.map(e.nomCase).sort().join()), x.visuel.fen); compter(vus, x.attendu.cle); }
  }
  assert.ok(vus.Oui > 100 && vus.Non > 100, JSON.stringify(vus));
});

test("les cases du centre", () => {
  const vus = {};
  for (const x of exercices("centre", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), t = camp(x), l = ["d4", "d5", "e4", "e5"].filter((s) => garde(q.b, s, t).length); assert.ok(paisible(q));
    if (x.cases) assert.deepEqual(x.cases.map(e.nomCase).sort(), l, x.fen); else { assert.equal(x.attendu, l.length); compter(vus, t + l.length); }
  }
  assert.equal(Object.keys(vus).length, 10, JSON.stringify(vus));
});

test("l'opposition éloignée", () => {
  const vus = {}, loin = (a, b) => (a[0] === b[0] && [4, 6].includes(Math.abs(rang(a) - rang(b)))) || (a[1] === b[1] && [4, 6].includes(Math.abs(col(a) - col(b))));
  for (const x of exercices("opposition-loin", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), a = roi(q.b, "w"), b = roi(q.b, "b"); assert.ok(paisible(q));
    if (x.coups) { assert.ok(!loin(a, b)); const l = permis(q).filter((c) => loin(c.vers, b)); assert.equal(l.length, 1); assert.deepEqual(x.coups[0].map(e.nomCase), [l[0].de, l[0].vers]); }
    else if (typeof x.attendu === "number") { assert.ok(a[0] === b[0] || a[1] === b[1]); assert.equal(x.attendu, Math.abs(rang(a) - rang(b)) + Math.abs(col(a) - col(b)) - 1); compter(vus, x.attendu); }
    else { assert.equal(x.attendu.cle === "Oui", loin(a, b), x.visuel.fen); compter(vus, x.attendu.cle); if (!loin(a, b)) assert.ok((rang(a) - rang(b)) % 2 || (col(a) - col(b)) % 2, "une autre sorte d'opposition"); }
  }
  assert.equal(Object.keys(vus).length, 8, JSON.stringify(vus));
});

test("fou et pion, cavalier et pion : un seul mat, et un pion y sert", () => {
  const mats = (q) => permis(q).filter((c) => mat(faire(q, c))), nom = (c) => c.de + c.vers, sans = (q, s) => { const b = { ...q.b }; delete b[s]; return { ...q, b }; };
  for (const [theme, a, z] of [["foupion", "B", "P"], ["cavalierpion", "N", "P"]]) {
    const l = problemes.filter((x) => x.theme === theme); assert.equal(l.length, 40); assert.equal(new Set(l.map((x) => x.fen)).size, 40);
    for (const { fen, coups: [c] } of l) {
      const q = lire(fen), bon = c.map(e.nomCase).join(""), de = bon.slice(0, 2); assert.deepEqual(mats(q).map(nom), [bon], fen); assert.ok(a.includes(q.b[de]) && paisible(q), fen);
      assert.ok(Object.keys(q.b).some((s) => s !== de && z.includes(q.b[s]) && q.b[s] !== q.b[de] && !mats(sans(q, s)).some((m) => nom(m) === bon)), fen);
    }
  }
});

test("les quatre ouvertures : coups permis, un seul coup attendu, un seul nom par position", () => {
  const suite = (l, n) => l.split(" ").slice(0, n).join(" "); assert.equal(Object.keys(LIGNES_QUATER).length, 4);
  for (const [cle, [, camp, plis, l]] of Object.entries(LIGNES_QUATER)) {
    const attendus = new Map(); assert.equal(new Set(l.map((x) => suite(x, plis))).size, 1, cle);
    for (const ligne of l) {
      let q = lire(e.DEPART);
      ligne.split(" ").forEach((c, i) => {
        const de = c.slice(0, 2), vers = c.slice(2, 4), roque = bas(q.b[de] ?? "x") === "k" && Math.abs(c.charCodeAt(0) - c.charCodeAt(2)) === 2;
        assert.ok(roque ? !enEchec(q) && ["f", "g"].every((x) => !q.b[x + de[1]] && !quiVise(q.b, x + de[1], q.t === "w" ? "b" : "w").length) : permis(q).some((x) => x.de === de && x.vers === vers), `${cle} ${ligne} ${c}`);
        if (i >= plis && (i % 2 === 0) === (camp === 1)) { const k = suite(ligne, i); assert.equal(attendus.get(k) ?? c, c, `${cle} : deux suites pour ${k}`); attendus.set(k, c); }
        q = faire(q, { de, vers });
      });
    }
    for (const [autre, [, , n, m]] of Object.entries(LIGNES)) if (autre !== cle) assert.ok(m.every((x) => suite(x, n) !== suite(l[0], plis)), `${cle} et ${autre}`);
  }
});
