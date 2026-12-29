// Les exercices ratés en échecs, maths et musique : on les retrouve à l'identique, et la liste se vide quand ils sont réussis.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as c from "../src/core.js";
import { MATIERES, leconsDe, tirerLecon, tirerEclair, tirerProbleme, retrouver } from "../src/matieres.js";
import { lireProblemes, problemeDuJour, rangDuJour } from "../src/cours-echecs.js";

const donnees = { problemes: lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8")) };
const garde = (refs) => c.lireSauvegarde(JSON.stringify(c.noterRates(c.etatInitial(), Object.fromEntries(refs.map((r) => [r, false]))))).rates;

for (const [matiere, m] of Object.entries(MATIERES)) test(`${matiere} : chaque exercice se retrouve à l'identique après une sauvegarde`, () => {
  const vues = new Set();
  let n = 0;
  for (const [i, u] of m.UNITES.entries()) for (const l of leconsDe(u)) {
    const exercices = tirerLecon(matiere, u, l.niveau, donnees, i % 2 ? undefined : 4294967295 - i);
    for (const x of i % 3 ? exercices.slice(-1) : exercices) {
      assert.ok(!vues.has(x.ref), x.ref); vues.add(x.ref);
      assert.deepEqual(garde([x.ref]), [x.ref]);
      assert.deepEqual(retrouver(x.ref, donnees), x);
      n++;
    }
  }
  assert.ok(n > 200, String(n));
  for (let g = 0; g < 200; g++) { const x = tirerEclair(matiere, donnees, g * 7919); assert.ok(x.genre && x.consigne, x.ref); assert.deepEqual(garde([x.ref]), [x.ref]); assert.deepEqual(retrouver(x.ref, donnees), x); }
});

test("les problèmes d'échecs se retrouvent par leur numéro, celui du jour aussi", () => {
  for (const n of donnees.problemes.keys()) assert.deepEqual(retrouver(`echecs:probleme:${n}`, donnees), tirerProbleme(n, donnees));
  for (let j = 1; j < 29; j++) { const jour = `2026-02-${String(j).padStart(2, "0")}`; const { ref, ...x } = tirerProbleme(rangDuJour(donnees.problemes, jour), donnees); assert.ok(ref); assert.deepEqual(x, problemeDuJour(donnees.problemes, jour)); }
});

test("une référence d'une autre version ne casse rien", () => {
  for (const ref of ["maths:unite-disparue:1:5:0", "echecs:probleme:99999", "maths:tables-1:1:5:99"]) { assert.deepEqual(garde([ref]), [ref]); assert.equal(retrouver(ref, donnees), undefined); }
});

test("un exercice raté va à la fin de la liste, un exercice réussi la quitte", () => {
  const [a, b, d, m] = ["echecs:probleme:1", "echecs:probleme:2", "echecs:probleme:3", "maths:eclair:4"];
  let e = c.noterRates(c.etatInitial(), { [a]: false, [b]: false, [d]: true, [m]: false });
  assert.deepEqual(c.ratesDe(e, "echecs"), [a, b]); assert.deepEqual(c.ratesDe(e, "maths"), [m]); assert.deepEqual(c.ratesDe(e, "musique"), []);
  e = c.noterRates(e, { [a]: false }); assert.deepEqual(c.ratesDe(e, "echecs"), [b, a]);
  e = c.noterRates(e, { [b]: true }); assert.deepEqual(e.rates, [a, m]);
  assert.deepEqual(c.noterRates(e, {}), e);
});

test("la liste garde les 50 plus récents de chaque matière", () => {
  let e = c.noterRates(c.etatInitial(), { "musique:eclair:1": false });
  for (let i = 0; i < 70; i++) e = c.noterRates(e, { [`echecs:probleme:${i}`]: false });
  assert.deepEqual(c.ratesDe(e, "echecs"), Array.from({ length: 50 }, (_, i) => `echecs:probleme:${i + 20}`));
  assert.deepEqual(c.ratesDe(e, "musique"), ["musique:eclair:1"]);
  assert.deepEqual(c.lireSauvegarde(JSON.stringify(e)), e);
});

test("une ancienne sauvegarde s'ouvre, une liste trafiquée est refusée", () => {
  const { rates, ...ancienne } = c.etatInitial();
  assert.deepEqual(rates, []); assert.deepEqual(c.lireSauvegarde(JSON.stringify(ancienne)).rates, []);
  for (const faux of [{}, null, "x", [1], ["maths"], ["pirate:eclair:1"], ["maths:probleme:1"], ["maths:<b>:1:1:1"], ["maths:eclair:1\n"], ["maths:tables-1:9:1:1"], Array(151).fill("maths:eclair:1")]) assert.throws(() => c.lireSauvegarde(JSON.stringify({ ...ancienne, rates: faux })), undefined, JSON.stringify(faux).slice(0, 60));
});
