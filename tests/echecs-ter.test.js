// Fourchettes de pion, défenseurs surchargés, fou gêné, courses de pions, deux mats et quatre ouvertures : tout est recompté par le second moteur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, LIGNES, lireProblemes } from "../src/cours-echecs.js";
import { LIGNES_TER } from "../src/echecs-ter.js";
import { hasardDe } from "../src/outils.js";
import { bas, blanche, col, rang, lire, vise, quiVise, roi, enEchec, faire, permis, mat } from "./moteur-simple.js";

const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));
const exercices = (id, tours) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: tours }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 173 + niveau), { problemes }); assert.equal(l.length, 8, `${id} ${niveau} ${g}`); return l; }).flat());
const compter = (vus, x) => { vus[x] = (vus[x] ?? 0) + 1; }, paisible = (q) => !enEchec(q, "w") && !enEchec(q, "b");
const foncee = (s) => (col(s) + rang(s)) % 2 === 1;

test("la fourchette de pion : une seule case, et deux vraies pièces", () => {
  const vus = {};
  for (const x of exercices("fourchette-pion", 25)) {
    const q = lire(x.fen), l = permis(q).filter((c) => q.b[c.de] === "P" && !c.promo).map((c) => ({ c, prises: vise(faire(q, c).b, c.vers).filter((s) => q.b[s] && !blanche(q.b[s])) })).filter((y) => y.prises.length === 2);
    assert.ok(paisible(q)); assert.equal(l.length, 1, x.fen); assert.equal(q.b[l[0].c.vers], undefined); assert.ok(l[0].prises.every((s) => q.b[s] !== "p"), x.fen); assert.deepEqual(x.cases.map(e.nomCase), [l[0].c.vers]); compter(vus, l[0].c.vers);
  }
  assert.ok(Object.keys(vus).length > 15);
});

test("le défenseur surchargé", () => {
  const vus = {};
  for (const x of exercices("surcharge", 12)) {
    const { b } = lire(x.fen), seul = {}; assert.ok(paisible(lire(x.fen)));
    for (const s of Object.keys(b)) if (!blanche(b[s]) && b[s] !== "k") { const l = quiVise({ ...b, [s]: "P" }, s, "b"); if (l.length === 1) (seul[l[0]] ??= []).push(s); }
    const bons = Object.keys(seul).filter((s) => seul[s].length > 1); assert.deepEqual(x.cases.map(e.nomCase), bons, x.fen); assert.equal(seul[bons[0]].length, 2); assert.ok("nbrq".includes(b[bons[0]])); compter(vus, b[bons[0]]);
  }
  assert.ok(Object.keys(vus).length >= 3, JSON.stringify(vus));
});

test("les pions sur la couleur du fou", () => {
  for (const x of exercices("fou-gene", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), { b } = q, fou = Object.keys(b).filter((s) => b[s] === "B"), l = Object.keys(b).filter((s) => b[s] === "P" && foncee(s) === foncee(fou[0]));
    assert.ok(paisible(q)); assert.equal(fou.length, 1); assert.ok(l.length); if (x.cases) assert.deepEqual(x.cases.map(e.nomCase).sort(), l.sort()); else { assert.equal(x.attendu, l.length); assert.equal(x.options.filter((o) => o === l.length).length, 1); }
  }
});

test("la course des pions, coup par coup", () => {
  const vus = {};
  for (const x of exercices("course-pions", 25)) {
    const q = lire(x.visuel.fen), arrive = {}; assert.ok(paisible(q));
    for (const [t, p, bout] of [["w", "P", "8"], ["b", "p", "1"]]) { // le pion avance aussi loin que possible à chaque coup
      let z = { ...q, t, ep: null }, n = 0, s = Object.keys(q.b).find((y) => q.b[y] === p);
      while (s[1] !== bout) { const l = permis(z).filter((c) => c.de === s && c.vers[0] === s[0]); assert.ok(l.length, x.visuel.fen); const c = l.sort((a, b) => Math.abs(b.vers[1] - s[1]) - Math.abs(a.vers[1] - s[1]))[0]; z = { ...faire(z, c), t, ep: null }; s = c.vers; n++; }
      arrive[t] = n;
    }
    if (typeof x.attendu === "number") { assert.equal(x.attendu, arrive.w); assert.ok(x.options.includes(arrive.w)); continue; }
    let tour = q.t; const reste = { ...arrive }; while (true) { if (--reste[tour] === 0) break; tour = tour === "w" ? "b" : "w"; }
    assert.equal(/^Les blancs/.test(x.consigne.cle), q.t === "w"); assert.equal(x.attendu.cle, tour === "w" ? "Le pion blanc" : "Le pion noir", x.visuel.fen); compter(vus, q.t + tour + (arrive.w === arrive.b));
  }
  assert.equal(Object.keys(vus).length, 6, JSON.stringify(vus));
});

test("tour et pion, fou et cavalier : un seul mat, et les deux pièces y servent", () => {
  const mats = (q) => permis(q).filter((c) => mat(faire(q, c))), nom = (c) => c.de + c.vers, sans = (q, s) => { const b = { ...q.b }; delete b[s]; return { ...q, b }; };
  for (const [theme, a, z] of [["tourpion", "R", "P"], ["foucavalier", "NB", "NB"]]) {
    const l = problemes.filter((x) => x.theme === theme); assert.equal(l.length, 40); assert.equal(new Set(l.map((x) => x.fen)).size, 40);
    for (const { fen, coups: [c] } of l) {
      const q = lire(fen), bon = c.map(e.nomCase).join(""), de = bon.slice(0, 2); assert.deepEqual(mats(q).map(nom), [bon], fen); assert.ok(a.includes(q.b[de]) && paisible(q), fen);
      assert.ok(Object.keys(q.b).some((s) => s !== de && z.includes(q.b[s]) && q.b[s] !== q.b[de] && !mats(sans(q, s)).some((m) => nom(m) === bon)), fen);
    }
  }
});

test("les quatre ouvertures : coups permis, un seul coup attendu, un seul nom par position", () => {
  const suite = (l, n) => l.split(" ").slice(0, n).join(" "); assert.equal(Object.keys(LIGNES_TER).length, 4);
  for (const [cle, [, camp, plis, l]] of Object.entries(LIGNES_TER)) {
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
