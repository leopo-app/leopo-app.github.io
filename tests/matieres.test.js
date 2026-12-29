// Chaque exercice fabriqué est refait par un second calcul : la réponse attendue doit être la bonne, et la seule.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import * as c from "../src/core.js";
import { MATIERES, leconsDe, composer } from "../src/matieres.js";
import { SECTIONS_AVANCEES } from "../src/maths-avancees.js";
import { SECTIONS_NOMBRES } from "../src/maths-nombres.js";
import { SECTIONS_SUITE } from "../src/maths-suite.js";
import { SECTIONS_AUTRES } from "../src/maths-autres.js";
import { SECTIONS_ENCORE } from "../src/maths-encore.js";
import { SECTIONS_EXTRA } from "../src/maths-extra.js";
import { SECTIONS_BIS } from "../src/maths-bis.js";
import { SECTIONS_TER } from "../src/maths-ter.js";
import { SECTIONS_QUATER } from "../src/maths-quater.js";
import { SECTIONS_QUINQUIES } from "../src/maths-quinquies.js";
import { SECTIONS_SEXIES } from "../src/maths-sexies.js";
import { LIGNES, PIEGES, METHODES, coupDe } from "../src/cours-echecs.js";
import { tablePion } from "../outils/finales-de-pion.js";
import { cours } from "./commun.js";

const problemes = MATIERES.echecs.lireProblemes(cours("problemes-echecs"));
/** Un hasard reproductible. */
const hasard = (graine) => () => { graine = (graine * 1664525 + 1013904223) % 4294967296; return graine / 4294967296; };
function* tous(matiere, tours) {
  for (let k = 1; k <= tours; k++) for (const u of MATIERES[matiere].UNITES) for (const l of leconsDe(u))
    for (const ex of composer(u, l, { problemes }, hasard(k * 7919 + l.niveau))) yield [ex, `${u.id} ${l.suffixe} ${JSON.stringify(ex)}`];
}

const valeur = (x) => {
  if (typeof x === "number") return x;
  if (x.f) return x.f[0] / x.f[1];
  if (/^-?[\d.]+ %$/.test(x)) return parseFloat(x) / 100;
};
/** Calcule une suite de morceaux, sans le « = » final. */
function calculer(q) {
  const code = q.map((x) => (typeof x === "number" ? `(${x})` : x.f ? `(${x.f[0]}/${x.f[1]})` : x.p ? `(${x.p[0]}**${x.p[1]})` : x === "√" ? "Math.sqrt" : x)).join(" ")
    .replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-").replace(/Math\.sqrt \((\d+)\)/, "Math.sqrt($1)");
  return Function(`return ${code}`)();
}
const proche = (a, b) => Math.abs(a - b) < 1e-6;
const PROBLEMES = [
  [/boîtes/, (v) => v.a * v.b], [/partagés/, (v) => v.total / v.a], [/Un livre/, (v) => v.total - v.b], [/marche/, (v) => v.a + v.b],
  [/cahiers/, (v) => v.total - v.a * v.b], [/pommes/, (v) => v.a * v.b + v.c], [/% de/, (v) => (v.p * v.n) / 100], [/^\{h\} h \{m\}/, (v) => v.h * 60 + v.m], [/^\{h\} h =/, (v) => v.h * 60],
  [/film/, (v) => { const m = (x) => x.split(":").reduce((h, y) => h * 60 + Number(y), 0); return m(v.b) - m(v.a); }],
  [/^L'aire/, (v) => v.a / v.l], [/^Le tour/, (v) => v.a / 4], [/triangle/, (v) => 180 - v.a - v.b],
];

test("les réponses de maths sont justes", () => {
  let refaits = 0;
  const ailleurs = new Set([...SECTIONS_AVANCEES, ...SECTIONS_NOMBRES, ...SECTIONS_SUITE, ...SECTIONS_AUTRES, ...SECTIONS_ENCORE, ...SECTIONS_EXTRA, ...SECTIONS_BIS, ...SECTIONS_TER, ...SECTIONS_QUATER, ...SECTIONS_QUINQUIES, ...SECTIONS_SEXIES].flatMap(([, unites]) => unites.map(([id]) => id))); // vérifiées dans maths-avancees, maths-nombres, maths-suite, maths-autres, maths-encore et maths-extra
  for (const [ex, texte] of tous("maths", 12)) {
    if (ailleurs.has(texte.split(" ")[0])) continue;
    const q = ex.question, rep = ex.genre === "nombre" ? ex.reponse : ex.genre === "qcm" ? valeur(ex.options[ex.bonne]) : undefined;
    if (ex.genre === "ranger") { const v = ex.valeurs.map(valeur); assert.ok(v.length === 4 && v.every((x, i) => !i || x > v[i - 1]), texte); refaits++; continue; }
    if (ex.genre === "colorier") { assert.ok(ex.n < ex.d); refaits++; continue; }
    if (ex.genre === "placer") { assert.ok(ex.reponse === q[0] && ex.reponse >= ex.min && ex.reponse <= ex.max, texte); refaits++; continue; }
    if (ex.genre === "association") {
      for (const [a, b] of ex.paires) assert.ok(proche(calculer(a), b[0]), texte);
      assert.equal(new Set(ex.paires.map((p) => p[1][0])).size, 4, texte);
      refaits++; continue;
    }
    if (q?.cle && ex.genre === "nombre") { assert.ok(proche(PROBLEMES.find(([m]) => m.test(q.cle))[1](q.valeurs), rep), texte); refaits++; continue; }
    const cle = ex.consigne.cle;
    if (cle === "Quel signe convient ?") { const [a, , b] = q; assert.equal(ex.options[ex.bonne], ["<", "=", ">"][Math.sign(Math.round((valeur(a) - valeur(b)) * 1e6)) + 1], texte); refaits++; }
    else if (cle === "Calcule" && Array.isArray(q) && /^=/.test(q.at(-1)) && q.length > 1) { assert.ok(proche(calculer(q.slice(0, -1)), rep), texte); refaits++; }
    else if (cle === "Calcule" && Array.isArray(q) && q.some((x) => x.f)) { assert.ok(proche(calculer(q), rep), texte); refaits++; }
    else if (cle === "Combien vaut x ?") {
      const s = q.map((x, i) => (x === "x" ? (typeof q[i - 1] === "number" ? "* (X)" : "(X)") : x === "=" ? "===" : x === "−" ? "-" : `${x}`)).join(" ");
      for (let x = 0; x < 30; x++) assert.equal(Function("X", `return ${s}`)(x), x === rep, texte);
      refaits++;
    }
    else if (/moyenne/.test(cle)) { const l = q.filter((x) => x !== ","); assert.ok(proche(l.reduce((a, b) => a + b) / l.length, rep), texte); refaits++; }
    else if (/au milieu/.test(cle)) { const l = q.filter((x) => x !== ",").sort((a, b) => a - b); assert.equal(l[(l.length - 1) / 2], rep, texte); refaits++; }
    else if (/suite/.test(cle)) { const l = q.filter((x) => x !== ",").map((x) => (x === "?" ? rep : x)), k = l.slice(1).map((x, i) => x - l[i]), m = l.slice(1).map((x, i) => x / l[i]); assert.ok(new Set(k).size === 1 || new Set(m).size === 1, texte); refaits++; }
    else if (/égale à/.test(cle)) { assert.ok(proche(valeur(q[0]), rep), texte); assert.equal(ex.options.filter((x) => proche(valeur(x), valeur(q[0]))).length, 1, texte); refaits++; }
    else if (/coloriée/.test(cle)) { assert.ok(proche(ex.visuel.n / ex.visuel.d, rep), texte); refaits++; }
    else if (/rectangle/.test(cle)) { const { l, h } = ex.visuel; assert.equal(rep, /aire/.test(cle) ? l * h : 2 * (l + h), texte); refaits++; }
    else if (/chance/.test(cle)) { const { violettes: a, jaunes: b } = ex.visuel; assert.ok(proche(rep, a / (a + b)), texte); refaits++; }
  }
  assert.ok(refaits > 9000, String(refaits));
});

for (const matiere of Object.keys(MATIERES)) test(`${matiere} : les choix sont clairs et les leçons pleines`, () => {
  for (const [ex, texte] of tous(matiere, 6)) {
    assert.ok(ex.consigne?.cle, texte);
    if (ex.genre !== "qcm") continue;
    assert.ok(ex.options.length >= 2 && ex.bonne >= 0 && ex.bonne < ex.options.length, texte);
    assert.equal(new Set(ex.options.map((x) => JSON.stringify(x))).size, ex.options.length, texte);
  }
  for (const u of MATIERES[matiere].UNITES) for (const l of leconsDe(u)) assert.ok(composer(u, l, { problemes }, hasard(5)).length >= (u.id === "finales" ? 1 : 3), l.id);
  for (let k = 0; k < 200; k++) assert.ok(["qcm", "ech-coup"].includes(MATIERES[matiere].eclair(hasard(k), { problemes }).genre));
});

test("chaque exercice d'échecs a une solution", () => {
  for (const [ex, texte] of tous("echecs", 3)) {
    if (!ex.fen) continue;
    const p = e.lireFen(ex.fen), coups = e.coupsLegaux(p);
    if (ex.genre === "ech-cases") assert.ok(ex.cases.length, texte);
    if (ex.genre === "ech-coup") assert.ok({
      prise: () => coups.some((x) => x.prise), echec: () => coups.some((x) => e.enEchec(e.jouer(p, x))), roque: () => coups.some((x) => x.roque === ex.cote),
      promotion: () => coups.some((x) => x.promotion === e.DAME), enPassant: () => coups.some((x) => x.enPassant), mat: () => e.matsEn(p, ex.n ?? 1).length,
    }[ex.but]?.() ?? ex.coups.every(([de, vers]) => coups.some((x) => x.de === de && x.vers === vers)), texte);
  }
});

test("les finales de pion sont justes dans toutes les défenses", () => {
  const gagne = tablePion(), noter = (p) => (p.cases.includes(e.DAME) || p.cases.includes(e.TOUR) ? true : p.cases.includes(e.PION) && gagne(e.caseRoi(p, 1), e.caseRoi(p, -1), p.cases.indexOf(e.PION), p.trait < 0));
  // Positions connues : l'opposition décide, et un pion de bord ne gagne pas si le roi noir est dans le coin.
  const lire = (fen) => noter(e.lireFen(fen));
  assert.equal(lire("4k3/8/4K3/4P3/8/8/8/8 w - - 0 1"), true);
  assert.equal(lire("8/8/8/4k3/8/4K3/4P3/8 w - - 0 1"), false);
  assert.equal(lire("8/8/8/4k3/8/4K3/4P3/8 b - - 0 1"), true);
  assert.equal(lire("k7/8/K7/P7/8/8/8/8 w - - 0 1"), false);
  const vus = {};
  for (const x of problemes) {
    const p = e.lireFen(x.fen);
    if (x.theme === "carre") assert.equal(noter(p), !x.rattrape, x.fen);
    if (x.theme !== "pion" && x.theme !== "nulle") continue;
    const bons = e.coupsLegaux(p).filter((m) => noter(e.jouer(p, m)) === (x.theme === "pion"));
    assert.deepEqual(bons.map((m) => [m.de, m.vers]), x.coups, x.fen);
    vus[x.theme] = (vus[x.theme] ?? 0) + 1;
  }
  assert.deepEqual(vus, { pion: 60, nulle: 50 });
});

test("se défendre : un seul coup évite le mat", () => {
  const l = problemes.filter((x) => x.theme === "defense");
  assert.ok(l.length > 60);
  for (const x of l) {
    const p = e.lireFen(x.fen);
    assert.ok(e.matsEn({ ...p, trait: -1 }, 1).length, x.fen);
    assert.deepEqual(e.coupsLegaux(p).filter((m) => !e.matsEn(e.jouer(p, m), 1).length).map((m) => [m.de, m.vers]), x.coups, x.fen);
  }
});

test("les suites d'ouvertures et de finales sont légales, sans deux coups attendus dans une même position", () => {
  const groupes = [...Object.values(LIGNES).map(([, camp, , suites]) => [e.DEPART, camp, suites]), ...PIEGES.map(([camp, suite]) => [e.DEPART, camp, [suite]]), ...METHODES.map(([fen, camp, suite]) => [fen, camp, [suite]])];
  for (const [fen, camp, suites] of groupes) {
    const vus = new Map();
    for (const suite of suites) {
      let p = e.lireFen(fen);
      for (const uci of suite.split(" ")) {
        const coup = coupDe(p, uci);
        assert.ok(coup, `${suite} : ${uci}`);
        if (p.trait === camp) { assert.equal(vus.get(e.clePosition(p)) ?? uci, uci, suite); vus.set(e.clePosition(p), uci); }
        p = e.jouer(p, coup);
      }
    }
  }
});

test("les notes de musique tiennent sur le clavier", () => {
  for (const [ex, texte] of tous("musique", 6)) if (ex.genre === "clavier") assert.ok(ex.notes.length && ((bas) => ex.notes.every((n) => n >= bas && n <= bas + 16))(((n) => (n < 53 ? 48 : n < 60 ? 53 : 60))(Math.min(...ex.notes))), texte);
});

test("les matières avancent comme les langues, sans se mélanger", () => {
  let etat = { ...c.etatInitial(), langue: "es", matiere: "maths" };
  etat = c.terminer(etat, { lecon: "additions-1", resultats: {}, erreurs: 0, aujourdhui: "2026-03-10" }).etat;
  assert.equal(etat.cours.maths.lecons["additions-1"] > 0, true);
  assert.equal(etat.cours.es, undefined);
  assert.equal(etat.points["2026-03-10"], etat.xp);
  assert.equal(etat.stats.parfaites, 1);
  etat = c.noterRecord(c.noterRecord(etat, "chrono-maths", 12), "chrono-maths", 5);
  assert.equal(etat.stats.records["chrono-maths"], 12);
  assert.deepEqual(c.lireSauvegarde(JSON.stringify(etat)), etat);
});

test("une sauvegarde d'avant les matières reste lisible", () => {
  const { matiere, theme, objectif, points, stats, partie, ...ancienne } = c.etatInitial();
  const lue = c.lireSauvegarde(JSON.stringify({ ...ancienne, langue: "es", xp: 40, jours: ["2026-03-09"] }));
  assert.equal(lue.xp, 40);
  assert.equal(lue.objectif, 30);
  assert.equal(lue.matiere, null);
  for (const faux of [{ matiere: "magie" }, { theme: "rose" }, { points: { hier: 3 } }, { partie: { camp: 1, niveau: 9, coups: [] } }, { partie: { camp: 1, niveau: 1, coups: ["zz"] } }])
    assert.throws(() => c.lireSauvegarde(JSON.stringify({ ...c.etatInitial(), ...faux })), JSON.stringify(faux));
});

test("tous les fichiers de l'app sont gardés hors ligne", async () => {
  const { readdirSync } = await import("node:fs");
  const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  for (const dossier of ["src", "cours", "mascotte"]) for (const f of readdirSync(new URL(`../${dossier}`, import.meta.url))) if (!f.startsWith(".")) assert.ok(sw.includes(`"${dossier}/${f}"`), f);
});
