// Bloquer un échec, cases gardées par les pions, tours reliées, pièces encore au départ, deux mats et quatre ouvertures, revérifiés par le second moteur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, LIGNES, lireProblemes } from "../src/cours-echecs.js";
import { LIGNES_SEXIES } from "../src/echecs-sexies.js";
import { hasardDe } from "../src/outils.js";
import { bas, col, rang, lire, vise, quiVise, roi, enEchec, faire, permis, mat } from "./moteur-simple.js";

const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));
const exercices = (id, tours) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: tours }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 173 + niveau), { problemes }); assert.equal(l.length, 8, `${id} ${niveau} ${g}`); return l; }).flat());
const compter = (vus, x) => { vus[x] = (vus[x] ?? 0) + 1; }, paisible = (q) => !enEchec(q, "w") && !enEchec(q, "b"), nommees = (l) => l.map(e.nomCase).sort();

test("bloquer un échec", () => {
  const vus = {};
  for (const x of exercices("bloquer", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), k = roi(q.b, "w"), de = quiVise(q.b, k, "b"); assert.equal(de.length, 1); assert.ok(!enEchec(q, "b") && q.t === "w");
    // Un coup permis d'une autre pièce qui ne prend pas l'attaquant ne peut que bloquer.
    const l = [...new Set(permis(q).filter((c) => c.de !== k && c.vers !== de[0] && !(bas(q.b[c.de]) === "p" && c.vers === q.ep)).map((c) => c.vers))].sort();
    if (x.cases) { assert.ok(l.length); assert.deepEqual(nommees(x.cases), l, x.fen); compter(vus, "cases"); } else { assert.equal(x.attendu.cle, l.length ? "Oui" : "Non", x.visuel.fen); compter(vus, x.attendu.cle); }
  }
  assert.equal(Object.keys(vus).length, 3, JSON.stringify(vus)); assert.ok(vus.Oui > 80 && vus.Non > 80, JSON.stringify(vus));
});

test("les cases gardées par les pions", () => {
  const vus = {};
  for (const x of exercices("garde-pions", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), t = /pions? noirs?/.test(x.consigne.cle) ? "b" : "w", p = t === "b" ? "p" : "P"; assert.ok(paisible(q));
    if (x.cases) { const l = [...new Set(Object.keys(q.b).filter((s) => q.b[s] === p).flatMap((s) => vise(q.b, s)))].filter((s) => !q.b[s]).sort(); assert.deepEqual(nommees(x.cases), l, x.fen); compter(vus, t); continue; }
    // On pose vraiment une pièce et on cherche les prises permises d'un pion.
    const s = e.nomCase(x.visuel.marques[0]); assert.ok(!q.b[s] && rang(s) > 1 && rang(s) < 8);
    const r = permis({ b: { ...q.b, [s]: t === "b" ? "N" : "n" }, t, ep: null }).some((c) => c.vers === s && q.b[c.de] === p); assert.equal(x.attendu.cle, r ? "Oui" : "Non", x.visuel.fen + s); compter(vus, t + x.attendu.cle);
  }
  assert.equal(Object.keys(vus).length, 6, JSON.stringify(vus));
});

test("les tours reliées", () => {
  const vus = {};
  for (const x of exercices("tours-reliees", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), l = Object.keys(q.b).filter((s) => q.b[s] === "R"), [a, b] = l; assert.equal(l.length, 2); assert.ok(paisible(q)); if (x.visuel) assert.deepEqual(nommees(x.visuel.marques), [...l].sort());
    const ligne = a[0] === b[0] || a[1] === b[1], entre = ligne ? Object.keys(q.b).filter((s) => { if (l.includes(s)) return false; const d = (y, z) => Math.abs(col(y) - col(z)) + Math.abs(rang(y) - rang(z)); return (a[0] === b[0] ? s[0] === a[0] : s[1] === a[1]) && d(a, s) + d(s, b) === d(a, b); }).sort() : null;
    if (x.cases) { assert.ok(entre?.length); assert.deepEqual(nommees(x.cases), entre, x.fen); compter(vus, "cases"); }
    else if (/^Combien/.test(x.consigne.cle)) { assert.equal(x.attendu, entre.length, x.visuel.fen); compter(vus, entre.length); }
    else { const r = vise(q.b, a).includes(b); assert.equal(r, entre?.length === 0); assert.equal(x.attendu.cle, r ? "Oui" : "Non", x.visuel.fen); compter(vus, x.attendu.cle); if (!r) compter(vus, ligne ? "séparées" : "ailleurs"); }
  }
  assert.equal(Object.keys(vus).length, 9, JSON.stringify(vus));
});

test("les cavaliers et les fous encore au départ", () => {
  const DEPART = lire(e.DEPART).b, vus = {}, encore = (b, t) => Object.keys(DEPART).filter((s) => (t === "w" ? "NB" : "nb").includes(DEPART[s]) && b[s] === DEPART[s]).sort();
  for (const x of exercices("sortir-pieces", 25)) {
    const { b } = lire(x.fen ?? x.visuel.fen), t = /noirs/.test(x.consigne.cle) ? "b" : "w";
    if (x.cases) { assert.ok(x.cases.length); assert.deepEqual(nommees(x.cases), encore(b, t), x.fen); compter(vus, t); }
    else if (/^Combien/.test(x.consigne.cle)) { assert.equal(x.attendu, encore(b, t).length, x.visuel.fen); compter(vus, x.attendu); }
    else { const [w, n] = [encore(b, "w").length, encore(b, "b").length]; assert.equal(x.attendu.cle, w < n ? "Les blancs" : n < w ? "Les noirs" : "Personne : il y a égalité", x.visuel.fen); compter(vus, x.attendu.cle); }
  }
  for (const k of ["w", "b", "0", "1", "2", "3", "4", "Les blancs", "Les noirs", "Personne : il y a égalité"]) assert.ok(vus[k], `${k} ${JSON.stringify(vus)}`);
});

test("mat en prenant et mat sur une diagonale : un seul mat, et il est bien de cette sorte", () => {
  const mats = (q) => permis(q).filter((c) => mat(faire(q, c)));
  for (const theme of ["matprise", "matdiagonale"]) {
    const l = problemes.filter((x) => x.theme === theme); assert.equal(l.length, 40); assert.equal(new Set(l.map((x) => x.fen)).size, 40);
    for (const { fen, coups: [c] } of l) {
      const q = lire(fen), [de, vers] = c.map(e.nomCase); assert.ok(paisible(q), fen); assert.deepEqual(mats(q).map((m) => m.de + m.vers), [de + vers], fen);
      if (theme === "matprise") { assert.ok(q.b[vers] && q.b[vers] === bas(q.b[vers]), fen); continue; }
      const p = faire(q, { de, vers }), k = roi(p.b, "b"); assert.deepEqual(quiVise(p.b, k, "w"), [vers], fen); assert.ok("BQ".includes(p.b[vers])); assert.equal(Math.abs(col(k) - col(vers)), Math.abs(rang(k) - rang(vers)), fen); assert.ok(Math.abs(col(k) - col(vers)) > 2, fen);
    }
  }
});

test("les quatre ouvertures : coups permis, un seul coup attendu, un seul nom par position", () => {
  const suite = (l, n) => l.split(" ").slice(0, n).join(" "); assert.equal(Object.keys(LIGNES_SEXIES).length, 4);
  for (const [cle, [, camp, plis, l]] of Object.entries(LIGNES_SEXIES)) {
    const attendus = new Map(); assert.equal(new Set(l.map((x) => suite(x, plis))).size, 1, cle);
    for (const ligne of l) {
      let q = lire(e.DEPART);
      ligne.split(" ").forEach((c, i) => {
        const de = c.slice(0, 2), vers = c.slice(2, 4), roque = bas(q.b[de] ?? "x") === "k" && Math.abs(c.charCodeAt(0) - c.charCodeAt(2)) === 2, grand = vers[0] === "c";
        assert.ok(roque ? !enEchec(q) && (grand ? ["b", "c", "d"] : ["f", "g"]).every((x) => !q.b[x + de[1]]) && (grand ? ["c", "d"] : ["f", "g"]).every((x) => !quiVise(q.b, x + de[1], q.t === "w" ? "b" : "w").length) : permis(q).some((x) => x.de === de && x.vers === vers), `${cle} ${ligne} ${c}`);
        if (i >= plis && (i % 2 === 0) === (camp === 1)) { const k = suite(ligne, i); assert.equal(attendus.get(k) ?? c, c, `${cle} : deux suites pour ${k}`); attendus.set(k, c); }
        q = faire(q, { de, vers });
      });
    }
    for (const [autre, [, , n, m]] of Object.entries(LIGNES)) if (autre !== cle) assert.ok(m.every((x) => suite(x, n) !== suite(l[0], plis)), `${cle} et ${autre}`);
  }
});
