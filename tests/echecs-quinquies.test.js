// Pions arriérés, trous, cases sûres, chemins de la tour et du fou, deux mats et quatre ouvertures, revérifiés par le second moteur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, LIGNES, lireProblemes } from "../src/cours-echecs.js";
import { LIGNES_QUINQUIES } from "../src/echecs-quinquies.js";
import { hasardDe } from "../src/outils.js";
import { bas, blanche, col, rang, lire, vise, quiVise, roi, enEchec, faire, permis, mat } from "./moteur-simple.js";

const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));
const exercices = (id, tours) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: tours }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 173 + niveau), { problemes }); assert.equal(l.length, 8, `${id} ${niveau} ${g}`); return l; }).flat());
const compter = (vus, x) => { vus[x] = (vus[x] ?? 0) + 1; }, paisible = (q) => !enEchec(q, "w") && !enEchec(q, "b");

const pionsDe = (b, t) => Object.keys(b).filter((s) => b[s] === (t === "w" ? "P" : "p")), camp = (x) => (/noirs/.test(x.consigne.cle) ? "b" : "w");
/** Un pion arriéré : on fait avancer ses voisins (jamais reculer), et aucun ne peut plus le défendre. */
const arriere = (b, s) => { const t = blanche(b[s]) ? "w" : "b", d = t === "w" ? 1 : -1, amis = pionsDe(b, t).filter((m) => Math.abs(col(m) - col(s)) === 1), devant = s[0] + (rang(s) + d); return amis.length > 0 && amis.every((m) => (rang(m) - rang(s)) * d > 0) && quiVise(b, devant, t === "w" ? "b" : "w").some((m) => bas(b[m]) === "p"); };
test("les pions arriérés", () => {
  const vus = {};
  for (const x of exercices("pions-arrieres", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), t = camp(x);
    if (x.cases) { const l = pionsDe(q.b, t).filter((s) => arriere(q.b, s)).sort(); assert.ok(l.length); assert.deepEqual(x.cases.map(e.nomCase).sort(), l, x.fen); compter(vus, t); } else { const s = e.nomCase(x.visuel.marques[0]); assert.equal(bas(q.b[s]), "p"); assert.equal(x.attendu.cle === "Oui", arriere(q.b, s), x.visuel.fen + s); compter(vus, x.attendu.cle); }
  }
  assert.equal(Object.keys(vus).length, 4, JSON.stringify(vus)); assert.ok(vus.Oui > 80 && vus.Non > 80, JSON.stringify(vus));
});

/** Un trou : même en plaçant chaque pion sur toutes les cases qu'il peut encore atteindre tout droit, aucun ne vise la case. */
const trou = (b, t, s) => !pionsDe(b, t).some((m) => [0, 1, 2, 3, 4, 5].some((k) => { const r = rang(m) + (t === "w" ? k : -k); return r > 1 && r < 8 && vise({ [m[0] + r]: b[m] }, m[0] + r).includes(s); }));
test("les trous", () => {
  const vus = {};
  for (const x of exercices("trous", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), t = camp(x), r = t === "w" ? 3 : 6;
    if (x.cases) { const l = [..."abcdefgh"].map((c) => c + r).filter((s) => trou(q.b, t, s)); assert.ok(l.length); assert.deepEqual(x.cases.map(e.nomCase).sort(), l, x.fen); compter(vus, t); } else { const s = e.nomCase(x.visuel.marques[0]); assert.equal(rang(s), r); assert.equal(x.attendu.cle === "Oui", trou(q.b, t, s), x.visuel.fen + s); compter(vus, t + x.attendu.cle); }
  }
  assert.equal(Object.keys(vus).length, 6, JSON.stringify(vus));
});

test("les cases sûres", () => {
  const vus = {};
  for (const x of exercices("cases-sures", 25)) {
    const q = lire(x.fen ?? x.visuel.fen), s = x.cases ? x.consigne.valeurs.case : e.nomCase(x.visuel.marques[0]); assert.ok(paisible(q) && "NBRQ".includes(q.b[s]));
    const l = permis(q).filter((c) => c.de === s).filter((c) => { const p = faire(q, c); return !permis(p).some((y) => y.vers === c.vers); }).map((c) => c.vers).sort();
    if (x.cases) assert.deepEqual(x.cases.map(e.nomCase).sort(), l, x.fen); else { assert.equal(x.attendu, l.length, x.visuel.fen); compter(vus, l.length); }
  }
  assert.equal(Object.keys(vus).length, 6, JSON.stringify(vus));
});

test("les chemins de la tour et du fou", () => {
  const vus = {};
  for (const x of exercices("chemins-lignes", 25)) {
    const { b } = lire(x.visuel.fen), s = Object.keys(b).find((y) => "RB".includes(b[y])), but = e.nomCase(x.visuel.marques[0]), sans = { ...b }; delete sans[s]; assert.ok(!b[but]); assert.equal(/tour/.test(x.consigne.cle), b[s] === "R");
    let ici = new Set([s]), n = 0; while (!ici.has(but)) { ici = new Set([...ici, ...[...ici].flatMap((y) => vise({ ...sans, [y]: b[s] }, y).filter((z) => !sans[z]))]); assert.ok(++n < 9); }
    assert.equal(x.attendu, n, x.visuel.fen); compter(vus, b[s] + n);
  }
  assert.equal(Object.keys(vus).length, 8, JSON.stringify(vus));
});

test("mat à la découverte et mat grâce à un clouage : un seul mat, et il est bien de cette sorte", () => {
  const mats = (q) => permis(q).filter((c) => mat(faire(q, c)));
  for (const theme of ["matdecouvert", "matcloue"]) {
    const l = problemes.filter((x) => x.theme === theme); assert.equal(l.length, 40); assert.equal(new Set(l.map((x) => x.fen)).size, 40);
    for (const { fen, coups: [c] } of l) {
      const q = lire(fen), [de, vers] = c.map(e.nomCase); assert.ok(paisible(q), fen); assert.deepEqual(mats(q).map((m) => m.de + m.vers), [de + vers], fen);
      const p = faire(q, { de, vers }), k = roi(p.b, "b"), qui = quiVise(p.b, k, "w"); assert.equal(qui.length, 1, fen);
      if (theme === "matdecouvert") { assert.notEqual(qui[0], vers, fen); assert.ok(q.b[qui[0]] === p.b[qui[0]] && !quiVise(q.b, k, "w").length, fen); }
      else { assert.equal(qui[0], vers, fen); assert.ok(quiVise(p.b, vers, "b").some((s) => { if (s === k) return false; const b = { ...p.b }; delete b[s]; return quiVise(b, k, "w").length > 1; }), fen); }
    }
  }
});

test("les quatre ouvertures : coups permis, un seul coup attendu, un seul nom par position", () => {
  const suite = (l, n) => l.split(" ").slice(0, n).join(" "); assert.equal(Object.keys(LIGNES_QUINQUIES).length, 4);
  for (const [cle, [, camp, plis, l]] of Object.entries(LIGNES_QUINQUIES)) {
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
