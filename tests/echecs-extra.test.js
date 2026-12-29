// Échecs donnés et parés, majorités, chemins du cavalier, mats avec un pion et quatre ouvertures : tout est recompté par le second moteur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, LIGNES, lireProblemes } from "../src/cours-echecs.js";
import { LIGNES_EXTRA } from "../src/echecs-extra.js";
import { hasardDe } from "../src/outils.js";
import { bas, blanche, lire, vise, quiVise, roi, enEchec, faire, permis, mat } from "./moteur-simple.js";

const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));
const exercices = (id, tours) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: tours }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 173 + niveau), { problemes }); assert.equal(l.length, 8, `${id} ${niveau} ${g}`); return l; }).flat());
const compter = (vus, x) => { vus[x] = (vus[x] ?? 0) + 1; }, seule = (x) => assert.equal(new Set(x.options.map((o) => o.cle ?? o)).size, x.options.length);

test("les coups qui donnent échec", () => {
  const vus = {};
  for (const x of exercices("compter-echecs", 25)) {
    const q = lire(x.visuel.fen), l = permis(q); seule(x); assert.ok(!enEchec(q) && !enEchec(q, "b"), x.visuel.fen);
    if (x.visuel.fleche) { const [de, vers] = x.visuel.fleche.map(e.nomCase); assert.ok(l.some((c) => c.de === de && c.vers === vers)); assert.equal(x.attendu.cle, enEchec(faire(q, { de, vers })) ? "Oui" : "Non", x.visuel.fen); }
    else assert.equal(x.attendu, l.filter((c) => enEchec(faire(q, c))).length, x.visuel.fen);
    compter(vus, x.attendu.cle ?? x.attendu);
  }
  assert.equal(Object.keys(vus).length, 7, JSON.stringify(vus));
});

test("répondre à un échec", () => {
  const vus = {};
  for (const x of exercices("repondre-echec", 25)) {
    const fen = x.fen ?? x.visuel.fen, q = lire(fen), l = permis(q), par = quiVise(q.b, roi(q.b, "w"), "b"); assert.equal(par.length, 1, fen); assert.ok(!enEchec(q, "b") && l.length);
    if (x.cases) assert.deepEqual(x.cases.map(e.nomCase), par); else if (/prendre/.test(x.consigne.cle)) assert.equal(x.attendu.cle, l.some((c) => c.vers === par[0]) ? "Oui" : "Non", fen); else assert.equal(x.attendu, l.length, fen);
    compter(vus, x.attendu?.cle ?? x.attendu ?? "case");
  }
  assert.equal(Object.keys(vus).length, 8, JSON.stringify(vus));
});

test("la majorité de pions, colonne par colonne", () => {
  const vus = {};
  for (const x of exercices("majorites", 25)) {
    const l = Object.entries(lire(x.visuel.fen).b).filter(([, p]) => bas(p) === "p"), ecart = (cote) => l.filter(([s]) => cote.includes(s[0])).reduce((s, [, p]) => s + (blanche(p) ? 1 : -1), 0), [a, b] = [ecart("abcd") > 0, ecart("efgh") > 0];
    assert.equal(x.attendu.cle, a && b ? "Des deux côtés" : a ? "Seulement de a à d" : b ? "Seulement de e à h" : "D'aucun côté", x.visuel.fen); compter(vus, x.attendu.cle);
  }
  assert.ok(Object.values(vus).every((n) => n === 200) && Object.keys(vus).length === 4);
});

test("les chemins du cavalier, en élargissant les cases une à une", () => {
  const loin = (a, b) => { let l = new Set([a]), n = 0; while (!l.has(b)) { l = new Set([...l].flatMap((s) => vise({ [s]: "N" }, s))); n++; } return n; }, vus = {};
  for (const x of exercices("chemins-cavalier", 25)) {
    const a = Object.keys(lire(x.visuel.fen).b)[0];
    if (/minimum/.test(x.consigne.cle)) { const n = loin(a, e.nomCase(x.visuel.marques[0])); assert.equal(x.attendu, n); compter(vus, n); }
    else assert.deepEqual(x.options.filter((s) => s !== a && vise({ [a]: "N" }, a).some((t) => vise({ [t]: "N" }, t).includes(s))), [x.attendu]);
  }
  assert.equal(Object.keys(vus).length, 5, JSON.stringify(vus));
});

test("mats avec un pion : un seul mat, et le pion est indispensable", () => {
  const [promus, soutenus] = ["matpromotion", "damepion"].map((t) => problemes.filter((x) => x.theme === t)); assert.deepEqual([promus.length, soutenus.length], [40, 40]);
  const lu = ({ fen, coups: [c] }) => ({ fen, bon: c.map(e.nomCase).join("") });
  const matsDe = (q) => permis(q).filter((c) => mat(faire(q, c)));
  for (const { fen, bon } of promus.map(lu)) { const q = lire(fen), l = matsDe(q); assert.ok(l.length && l.every((c) => c.promo && c.de + c.vers === bon) && l.some((c) => c.promo === "q"), fen); }
  for (const { fen, bon } of soutenus.map(lu)) {
    const q = lire(fen), l = matsDe(q); assert.deepEqual(l.map((c) => c.de + c.vers), [bon], fen); assert.equal(q.b[bon.slice(0, 2)], "Q");
    const s = faire(q, l[0]), par = quiVise(s.b, bon.slice(2), "w"); assert.ok(par.some((n) => s.b[n] === "P") && par.length === 1, fen);
  }
});

test("les quatre ouvertures : coups permis, un seul coup attendu, un seul nom par position", () => {
  const suite = (l, n) => l.split(" ").slice(0, n).join(" ");
  for (const [cle, [, camp, plis, l]] of Object.entries(LIGNES_EXTRA)) {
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
    // La position qui porte ce nom ne porte le nom d'aucune autre ouverture.
    for (const [autre, [, , n, m]] of Object.entries(LIGNES)) if (autre !== cle) assert.ok(m.every((x) => suite(x, n) !== suite(l[0], plis)), `${cle} et ${autre}`);
  }
  // Deux noms justes pour une même position ne sont jamais proposés ensemble.
  const noms = { evans: "La partie italienne", benko: "La défense Benoni" };
  for (const [cle, autre] of Object.entries(noms)) for (const x of [0, 1, 2, 3].flatMap((n) => Array.from({ length: 40 }, (_, g) => UNITES.find((u) => u.id === `ouv-${cle}`).exercices(n, hasardDe(g * 7 + n), { problemes })).flat())) if (/s'appelle/.test(x.consigne?.cle ?? "")) assert.ok(!x.options.some((o) => (o.cle ?? o) === autre), cle);
});
