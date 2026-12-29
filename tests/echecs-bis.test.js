// Clouages, échecs sans danger, coups imaginés, chemins du roi, mats de cavaliers et quatre ouvertures : tout est recompté par le second moteur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, LIGNES, lireProblemes } from "../src/cours-echecs.js";
import { LIGNES_BIS } from "../src/echecs-bis.js";
import { hasardDe } from "../src/outils.js";
import { POIDS, bas, blanche, lire, quiVise, roi, enEchec, faire, permis, mat } from "./moteur-simple.js";

const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));
const exercices = (id, tours) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: tours }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 173 + niveau), { problemes }); assert.equal(l.length, 8, `${id} ${niveau} ${g}`); return l; }).flat());
const compter = (vus, x) => { vus[x] = (vus[x] ?? 0) + 1; };
const DEUX = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

test("les pièces clouées, en partant du roi", () => {
  const vus = {};
  for (const x of exercices("toutes-clouees", 25)) {
    const { b } = lire(x.fen), t = /blanches/.test(x.consigne.cle) ? "w" : "b", s = roi(b, t), l = []; assert.ok(!enEchec(lire(x.fen), "w") && !enEchec(lire(x.fen), "b"));
    for (const [a, d] of DEUX) { let premier = null; for (let k = 1; k < 8; k++) { const n = `${String.fromCharCode(s.charCodeAt(0) + a * k)}${Number(s[1]) + d * k}`; if (!/^[a-h][1-8]$/.test(n)) break; if (!b[n]) continue; const ami = blanche(b[n]) === (t === "w"); if (!premier) { if (!ami) break; premier = n; } else { if (!ami && (a && d ? "bq" : "rq").includes(bas(b[n]))) l.push(premier); break; } } }
    assert.deepEqual(x.cases.map(e.nomCase).sort(), l.sort(), x.fen); compter(vus, t + l.length);
  }
  assert.equal(Object.keys(vus).length, 4, JSON.stringify(vus));
});

test("les échecs où la dame ne risque rien", () => {
  const vus = {};
  for (const x of exercices("echecs-surs", 25)) {
    const q = lire(x.fen), l = permis(q).filter((c) => q.b[c.de] === "Q").filter((c) => { const s = faire(q, c); return enEchec(s) && !permis(s).some((r) => r.vers === c.vers); }).map((c) => c.vers);
    assert.deepEqual(x.cases.map(e.nomCase).sort(), l.sort(), x.fen); compter(vus, l.length);
  }
  assert.equal(Object.keys(vus).length, 3, JSON.stringify(vus));
});

test("les coups imaginés, joués par l'autre moteur", () => {
  const vus = {};
  for (const x of exercices("imaginer", 25)) {
    let q = lire(x.visuel.fen);
    for (const { coup } of x.consigne.valeurs.l.filter((y) => y.coup)) { const c = { de: e.nomCase(coup.de), vers: e.nomCase(coup.vers) }; assert.ok(permis(q).some((y) => y.de === c.de && y.vers === c.vers && !y.promo), x.visuel.fen); q = faire(q, c); }
    const d = Object.values(q.b).reduce((s, p) => s + (blanche(p) ? 1 : -1) * POIDS[bas(p)], 0); assert.equal(q.t, "w");
    assert.equal(x.attendu.cle, /points/.test(x.consigne.cle) ? (d > 0 ? "Les blancs" : d ? "Les noirs" : "Personne : il y a égalité") : enEchec(q, "w") ? "Oui" : "Non", x.visuel.fen); compter(vus, x.attendu.cle);
  }
  assert.ok(Object.keys(vus).length === 5 && Object.values(vus).every((n) => n > 60), JSON.stringify(vus));
});

test("les chemins du roi, coup par coup", () => {
  const vus = {};
  for (const x of exercices("chemins-roi", 25)) {
    const { b } = lire(x.visuel.fen), but = e.nomCase(x.visuel.marques[0]), garde = Object.keys(b).find((s) => !blanche(b[s]));
    // Toutes les positions possibles après n coups, prise de la pièce noire comprise.
    let l = new Map([[roi(b, "w"), [b]]]), n = 0;
    while (!l.has(but) && n < 12) { const m = new Map(); for (const [s, tous] of l) for (const y of tous) for (const c of permis({ b: y, t: "w", ep: null }).filter((k) => k.de === s)) { const z = faire({ b: y, t: "w", ep: null }, c).b, deja = m.get(c.vers) ?? []; if (!deja.some((w) => Boolean(w[garde]) === Boolean(z[garde]) && (w[garde] === "K") === (z[garde] === "K"))) m.set(c.vers, [...deja, z]); } l = m; n++; }
    assert.equal(x.attendu, n, x.visuel.fen); compter(vus, `${Boolean(garde)}${n}`); assert.equal(x.options.filter((o) => o === n).length, 1);
  }
  assert.ok(Object.keys(vus).length >= 8, JSON.stringify(vus));
});

test("mats de cavaliers : un seul mat, et chaque condition est nécessaire", () => {
  const [deux, promus] = ["deuxcavaliers", "cavalierpromu"].map((t) => problemes.filter((x) => x.theme === t)); assert.deepEqual([deux.length, promus.length], [40, 40]);
  const mats = (q) => permis(q).filter((c) => mat(faire(q, c))), nom = (c) => c.de + c.vers;
  for (const { fen, coups: [c] } of deux) { const q = lire(fen), l = mats(q), bon = c.map(e.nomCase).join(""), autre = Object.keys(q.b).filter((s) => q.b[s] === "N" && s !== bon.slice(0, 2)); assert.deepEqual(l.map(nom), [bon], fen); assert.equal(q.b[bon.slice(0, 2)], "N"); assert.equal(autre.length, 1); const s = { ...q.b }; delete s[autre[0]]; assert.ok(!mats({ ...q, b: s }).some((m) => nom(m) === bon), fen); assert.ok(!enEchec(q, "w") && !enEchec(q, "b")); }
  for (const { fen, coups: [c] } of promus) { const q = lire(fen), l = mats(q); assert.deepEqual(l.map((m) => nom(m) + m.promo), [`${c.map(e.nomCase).join("")}n`], fen); assert.ok(!enEchec(q, "w") && !enEchec(q, "b")); }
});

test("les quatre ouvertures : coups permis, un seul coup attendu, un seul nom par position", () => {
  const suite = (l, n) => l.split(" ").slice(0, n).join(" "); assert.equal(Object.keys(LIGNES_BIS).length, 4);
  for (const [cle, [, camp, plis, l]] of Object.entries(LIGNES_BIS)) {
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
});
