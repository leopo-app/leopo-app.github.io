// Mobilité, pièces sans défense, opposition, couleur des fous, mats à deux pièces et quatre ouvertures : tout est refait par un autre chemin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, LIGNES, lireProblemes } from "../src/cours-echecs.js";
import { LIGNES_AUTRES } from "../src/echecs-autres.js";
import { hasardDe } from "../src/outils.js";

const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));
const exercices = (id, tours) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: tours }, (_, g) => { const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 173 + niveau), { problemes }); assert.equal(l.length, 8, `${id} ${niveau} ${g}`); return l; }).flat());
/** L'échiquier lu dans le texte : « x,y » → lettre, x de 0 à 7, y de 1 à 8. */
function lire(fen) {
  const b = new Map();
  fen.split(" ")[0].split("/").forEach((ligne, i) => { let c = 0; for (const x of ligne) if (/\d/.test(x)) c += Number(x); else b.set(`${c++},${8 - i}`, x); });
  return b;
}
const lieu = (n) => { const s = e.nomCase(n); return [s.charCodeAt(0) - 97, Number(s[1])]; }, cle = (n) => lieu(n).join(), blanc = (x) => x === x.toUpperCase();
const LONGS = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] }; LONGS.q = [...LONGS.b, ...LONGS.r];
const COURTS = { k: LONGS.q, n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] };
/** Les cases visées par la pièce posée en k, y compris celles de son camp. */
function vise(b, k) {
  const x = b.get(k), [c, r] = k.split(",").map(Number), t = x.toLowerCase(), dans = ([u, v]) => u >= 0 && u < 8 && v > 0 && v < 9;
  if (t === "p") return [[c - 1, r + (blanc(x) ? 1 : -1)], [c + 1, r + (blanc(x) ? 1 : -1)]].filter(dans).map(String);
  if (COURTS[t]) return COURTS[t].map(([u, v]) => [c + u, r + v]).filter(dans).map(String);
  return LONGS[t].flatMap(([u, v]) => { const l = []; for (let k2 = [c + u, r + v]; dans(k2); k2 = [k2[0] + u, k2[1] + v]) { l.push(String(k2)); if (b.has(String(k2))) break; } return l; });
}
const parQui = (b, k, camp) => [...b].filter(([de, x]) => blanc(x) === camp && de !== k && vise(b, de).includes(k)).map(([de]) => de);
const roi = (b, camp) => [...b].find(([, x]) => x === (camp ? "K" : "k"))[0];
/** Les cases où la pièce (pas un pion) peut aller sans laisser son roi en échec. */
const peut = (b, k) => { const x = b.get(k), camp = blanc(x); return vise(b, k).filter((v) => { if (b.has(v) && blanc(b.get(v)) === camp) return false; const q = new Map(b); q.delete(k); q.set(v, x); return !parQui(q, roi(q, camp), !camp).length; }); };

test("la liberté d'une pièce et ses prises, comptées dans le texte de la position", () => {
  for (const x of exercices("mobilite", 40)) {
    const b = lire(x.visuel.fen), k = cle(x.visuel.marques[0]), l = peut(b, k);
    assert.ok(blanc(b.get(k)) && b.get(k) !== "P", x.visuel.fen);
    assert.equal(x.options[x.bonne], /prendre/.test(x.consigne.cle) ? l.filter((v) => b.has(v)).length : l.length, x.visuel.fen);
    assert.equal(new Set(x.options).size, x.options.length);
  }
});

test("la pièce en danger est la seule de son camp, et l'adversaire peut vraiment la prendre", () => {
  for (const x of exercices("en-danger", 40)) {
    const b = lire(x.fen), camp = /blanche/.test(x.consigne.cle), l = [...b].filter(([k, p]) => blanc(p) === camp && p.toLowerCase() !== "k" && parQui(b, k, !camp).length && !parQui(b, k, camp).length).map(([k]) => k);
    assert.deepEqual(x.cases.map(cle), l, x.fen); assert.equal(l.length, 1);
    assert.ok(parQui(b, l[0], !camp).some((de) => (b.get(de).toLowerCase() === "p" ? (() => { const q = new Map(b), p = q.get(de); q.delete(de); q.set(l[0], p); return !parQui(q, roi(q, !camp), camp).length; })() : peut(b, de).includes(l[0]))), x.fen);
  }
});

test("l'opposition : une case vide entre les rois, et un seul coup y mène", () => {
  const face = (b) => { const [[a, r], [c, s]] = [roi(b, true), roi(b, false)].map((k) => k.split(",").map(Number)); return [[0, 2], [2, 0]].some(([u, v]) => Math.abs(a - c) === u && Math.abs(r - s) === v) && !b.has(`${(a + c) / 2},${(r + s) / 2}`); };
  const rois = new Set();
  for (const x of exercices("opposition", 40)) {
    const fen = x.fen ?? x.visuel.fen, b = lire(fen), dit = x.options?.[x.bonne].cle;
    if (x.genre === "ech-coup") {
      const k = roi(b, true), l = peut(b, k).filter((v) => { const q = new Map(b); q.delete(k); q.set(v, "K"); return face(q); });
      assert.ok(!face(b), fen); assert.deepEqual(l, [cle(x.coups[0][1])], fen); assert.equal(cle(x.coups[0][0]), k);
    } else if (/^Les deux/.test(x.consigne.cle)) assert.equal(dit === "Oui", face(b), fen);
    else { assert.ok(face(b) && b.size === 2, fen); assert.equal(dit, /noirs doivent/.test(x.consigne.cle) ? "Les blancs" : "Les noirs"); rois.add(dit); }
  }
  assert.equal(rois.size, 2);
});

test("la couleur des fous et des pions", () => {
  const fonce = (k) => { const [c, r] = k.split(",").map(Number); return (c + r) % 2 === 1; }; // a1 est foncée
  assert.ok(fonce("0,1") && !fonce("7,1"));
  for (const x of exercices("couleur-des-fous", 40)) {
    const b = [...lire(x.visuel.fen)], ou = (p) => b.filter(([, y]) => y === p).map(([k]) => k), r = x.options[x.bonne];
    if (/pions/.test(x.consigne.cle)) assert.equal(r, ou("p").filter((k) => fonce(k) === fonce(ou("B")[0])).length, x.visuel.fen);
    else assert.equal(r.cle === "Oui", fonce(ou("B")[0]) === fonce(ou("b")[0]), x.visuel.fen);
    assert.equal(ou("B").length, 1);
  }
});

test("mat avec un pion, dame et fou, tour et cavalier : un seul mat, du bon genre", () => {
  const vus = {}, uns = new Set(), GENRES = { matpion: ["P"], damefou: ["Q", "B"], tourcavalier: ["R", "N"] };
  for (const { theme, fen, coups } of problemes) {
    if (!GENRES[theme]) continue;
    vus[theme] = (vus[theme] ?? 0) + 1; assert.ok(!uns.has(fen), fen); uns.add(fen);
    const p = e.lireFen(fen), l = e.matsEn(p, 1), b = lire(fen), [de, vers] = [l[0].de, l[0].vers].map(cle), [a, appui] = GENRES[theme], q = new Map(b);
    assert.deepEqual(l.map((x) => [x.de, x.vers]), coups, fen); assert.ok(e.situation(p) === "normal" && !e.enEchec(p, -1), fen); assert.equal(b.get(de), a, fen);
    q.delete(de); q.set(vers, a);
    const k = roi(q, false); assert.ok(parQui(q, k, true).length && !peut(q, k).length, fen);
    if (theme === "matpion") assert.ok(Number(vers.split(",")[1]) < 8 && vise(q, vers).includes(k), fen);
    else { // La pièce est à côté du roi, et une seule autre la soutient ; sans elle, le roi la prend.
      assert.ok(vise(q, k).includes(vers), fen); assert.deepEqual(parQui(q, vers, true).map((s) => q.get(s)), [appui], fen);
      q.delete(parQui(q, vers, true)[0]); assert.ok(peut(q, k).includes(vers), fen);
    }
  }
  assert.deepEqual(vus, { matpion: 40, damefou: 40, tourcavalier: 40 });
});

test("les quatre ouvertures : coups permis, un seul coup attendu par position, un seul nom par position montrée", () => {
  const noms = new Map();
  for (const [cle2, [, camp, plis, suites]] of Object.entries(LIGNES)) for (const suite of suites) {
    let p = e.lireFen(e.DEPART);
    for (const [i, x] of suite.split(" ").entries()) { p = e.jouer(p, e.coupsLegaux(p).find((y) => e.nomCase(y.de) + e.nomCase(y.vers) === x)); if (i + 1 >= plis) { const k = e.ecrireFen(p).split(" ").slice(0, 2).join(" "); (noms.get(k) ?? noms.set(k, new Set()).get(k)).add(cle2); } }
  }
  for (const [cle2, [, camp, , suites]] of Object.entries(LIGNES_AUTRES)) {
    assert.equal(LIGNES[cle2], LIGNES_AUTRES[cle2]); const attendus = new Map();
    for (const suite of suites) {
      let p = e.lireFen(e.DEPART);
      for (const x of suite.split(" ")) {
        const c = e.coupsLegaux(p).find((y) => e.nomCase(y.de) + e.nomCase(y.vers) === x), k = e.ecrireFen(p).split(" ").slice(0, 2).join(" "); assert.ok(c, `${cle2} ${x} ${e.ecrireFen(p)}`);
        if (p.trait === camp) { assert.equal(attendus.get(k) ?? x, x, `${cle2} ${k}`); attendus.set(k, x); }
        p = e.jouer(p, c); if (p.trait !== camp) assert.equal(e.matsEn(p, 1).length, 0, `${cle2} ${x}`);
      }
    }
  }
  for (const [k, l] of noms) if ([...l].some((x) => LIGNES_AUTRES[x])) assert.equal(l.size, 1, `${k} ${[...l]}`);
});
