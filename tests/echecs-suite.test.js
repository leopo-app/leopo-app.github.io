// Lire une position, d'autres mats et d'autres ouvertures : chaque réponse est refaite par un autre chemin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { visent } from "../src/echecs-plus.js";
import { UNITES, LIGNES, lireProblemes } from "../src/cours-echecs.js";
import { LIGNES_SUITE } from "../src/echecs-suite.js";
import { hasardDe } from "../src/outils.js";

const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));
const exercices = (id, tours) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: tours }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 157 + niveau), { problemes }); assert.equal(l.length, 8, `${id} ${niveau} ${g}`); return l; }).flat());
/** Les pièces lues dans le texte de la position : [lettre, case]. */
function lire(fen) {
  const l = [];
  fen.split(" ")[0].split("/").forEach((ligne, i) => { let c = 0; for (const x of ligne) if (/\d/.test(x)) c += Number(x); else l.push([x, "abcdefgh"[c++] + (8 - i)]); });
  return l;
}
const pointsDe = (l, blancs) => l.filter(([x]) => (x === x.toUpperCase()) === blancs).reduce((s, [x]) => s + { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }[x.toLowerCase()], 0);

test("la notation : un seul coup permis correspond à chaque écriture", () => {
  for (const x of exercices("notation", 40)) {
    const jouer = x.genre === "ech-coup", fen = x.fen ?? x.visuel.fen, p = e.lireFen(fen), { coup } = jouer ? x.consigne.valeurs.coup : x.options[x.bonne], ecrit = e.noter(p, coup), plateau = Object.fromEntries(lire(fen).map(([a, b]) => [b, a]));
    assert.equal(e.coupsLegaux(p).filter((c) => e.noter(p, c) === ecrit).length, 1, `${fen} ${ecrit}`);
    // L'écriture est relue à part : lettre, départ, prise, arrivée, échec.
    const [, lettre, depart, prise, arrivee, echec] = ecrit.match(/^([NBRQK]?)([a-h]?[1-8]?)(x?)([a-h][1-8])(\+?)$/), de = e.nomCase(coup.de);
    assert.equal(plateau[de], lettre || "P", fen); assert.ok(de.includes(depart), fen); assert.equal(Boolean(prise), Boolean(plateau[arrivee]), fen); assert.equal(arrivee, e.nomCase(coup.vers)); assert.equal(Boolean(echec), e.enEchec(e.jouer(p, coup)), fen);
    if (jouer) assert.deepEqual(x.coups, [[coup.de, coup.vers]]);
    else { assert.deepEqual(x.visuel.fleche, [coup.de, coup.vers]); assert.equal(x.options.length, 4); assert.equal(new Set(x.options.map((o) => e.noter(p, o.coup))).size, 4, fen); }
  }
});

test("la couleur des cases, du cavalier et du fou", () => {
  // La grande diagonale a1-h8 est foncée ; on compte les pas depuis elle.
  const foncee = (s) => Math.abs("abcdefgh".indexOf(s[0]) + 1 - Number(s[1])) % 2 === 0;
  for (const x of exercices("couleurs", 40)) {
    const v = x.consigne.valeurs, dit = x.options[x.bonne].cle, texte = JSON.stringify(x);
    if (v.a) assert.equal(dit === "Oui", foncee(v.a) === foncee(v.b), texte);
    else if (/cavalier/.test(x.consigne.cle)) { const p = e.lireFen("8/8/8/8/8/8/8/8 w - - 0 1"); p.cases[e.numeroCase(v.case)] = e.CAVALIER; for (const c of e.coupsLegaux(p)) assert.equal(foncee(e.nomCase(c.vers)), dit === "Foncée", texte); }
    else assert.equal(foncee(v.case), dit === "Foncée", texte);
  }
});

test("les points et les colonnes, comptés dans le texte de la position", () => {
  for (const x of exercices("materiel", 40)) { const l = lire(x.visuel.fen), d = pointsDe(l, true) - pointsDe(l, false), bonne = x.options[x.bonne]; if (typeof bonne === "number") assert.equal(bonne, d, x.visuel.fen); else assert.equal(bonne.cle, d > 0 ? "Les blancs" : d < 0 ? "Les noirs" : "Personne : il y a égalité", x.visuel.fen); }
  for (const x of exercices("colonnes-ouvertes", 40)) {
    const fen = x.fen ?? x.visuel.fen, l = lire(fen), avec = (p, c) => l.some(([a, b]) => a === p && b[0] === c), ouvertes = [..."abcdefgh"].filter((c) => !avec("P", c) && !avec("p", c));
    if (x.genre === "ech-coup") { const [[de, vers]] = x.coups; assert.deepEqual(ouvertes, [e.nomCase(vers)[0]], fen); assert.equal(e.coupsLegaux(e.lireFen(fen)).filter((c) => c.piece === e.TOUR && e.nomCase(c.vers)[0] === ouvertes[0] && c.de === de).length, 1, fen); assert.equal(l.filter(([a]) => a === "R").length, 1, fen); }
    else assert.equal(x.options[x.bonne], /ouvertes/.test(x.consigne.cle) ? ouvertes.length : [..."abcdefgh"].filter((c) => !avec("P", c) && avec("p", c)).length, fen);
  }
});

test("double échec, mat étouffé, deux tours, deux fous : une seule solution, du bon genre", () => {
  const vus = {}, uns = new Set();
  for (const { theme, fen, coups } of problemes) {
    if (!["matdouble", "etouffe", "escalier", "deuxfous"].includes(theme)) continue;
    const p = e.lireFen(fen), n = ["matdouble", "etouffe"].includes(theme) ? 1 : 2, l = e.matsEn(p, n), [c] = l, q = e.jouer(p, c), roi = e.caseRoi(q, -1);
    vus[theme] = (vus[theme] ?? 0) + 1;
    assert.ok(!uns.has(fen), fen); uns.add(fen);
    assert.deepEqual(l.map((x) => [x.de, x.vers]), coups, fen);
    assert.ok(e.situation(p) === "normal" && !e.enEchec(p, -1), fen);
    if (n > 1) assert.equal(e.matsEn(p, 1).length, 0, fen);
    if (theme === "matdouble") assert.equal(visent(q, roi, 1).length, 2, fen);
    if (theme === "etouffe") { assert.equal(c.piece, e.CAVALIER, fen); for (let k = 0; k < 64; k++) if (k !== roi && Math.max(Math.abs((k >> 3) - (roi >> 3)), Math.abs((k % 8) - (roi % 8))) === 1) assert.ok(q.cases[k] < 0, fen); }
    const blanches = lire(fen).map(([x]) => x).sort().join("");
    if (theme === "escalier") { assert.equal(blanches, "KRRk", fen); assert.equal(c.piece, e.TOUR, fen); }
    if (theme === "deuxfous") { assert.equal(blanches, "BBKk", fen); assert.equal(c.piece, e.FOU, fen); const b = lire(fen).filter(([x]) => x === "B").map(([, s]) => (s.charCodeAt(0) + Number(s[1])) % 2); assert.notEqual(b[0], b[1], fen); }
  }
  assert.deepEqual(vus, { matdouble: 40, etouffe: 40, escalier: 40, deuxfous: 40 });
});

test("les quatre ouvertures : des coups permis, sans pièce laissée pour rien par l'élève", () => {
  for (const [cle, [, camp, , suites]] of Object.entries(LIGNES_SUITE)) {
    assert.equal(LIGNES[cle], LIGNES_SUITE[cle]);
    for (const suite of suites) {
      let p = e.lireFen(e.DEPART);
      for (const x of suite.split(" ")) { const c = e.coupsLegaux(p).find((y) => e.nomCase(y.de) + e.nomCase(y.vers) === x); assert.ok(c, `${cle} ${x} ${e.ecrireFen(p)}`); p = e.jouer(p, c); if (p.trait !== camp) assert.equal(e.matsEn(p, 1).length, 0, `${cle} ${x}`); }
    }
  }
});
