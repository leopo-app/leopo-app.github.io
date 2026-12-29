// Échanges, chaînes de pions, avant-postes, fuites du roi, mats à deux pièces et quatre défenses : tout est refait par un autre chemin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, LIGNES, lireProblemes } from "../src/cours-echecs.js";
import { LIGNES_ENCORE } from "../src/echecs-encore.js";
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
const sansEchec = (b, de, vers) => { const x = b.get(de), q = new Map(b); q.delete(de); q.set(vers, x); return parQui(q, roi(q, blanc(x)), !blanc(x)).length ? null : q; };
const POIDS = { p: 1, n: 3, b: 3, r: 5, q: 9 };
/** Ce que gagne celui qui prend de « de » vers « vers », si chacun choisit la meilleure reprise ou s'arrête. */
function gain(b, de, vers) {
  const pris = POIDS[b.get(vers).toLowerCase()], camp = blanc(b.get(de)), q = sansEchec(b, de, vers); if (!q) return null;
  return pris - Math.max(0, ...parQui(q, vers, !camp).map((s) => gain(q, s, vers)).filter((x) => x !== null));
}

test("prendre ou ne pas prendre : tous les ordres de reprise sont essayés", () => {
  const vus = {};
  for (const x of exercices("echanges", 40)) {
    const b = lire(x.visuel.fen), [de, vers] = x.visuel.fleche.map(cle), g = gain(b, de, vers), dit = x.options[x.bonne].cle;
    assert.ok(blanc(b.get(de)) && !blanc(b.get(vers)) && g !== null, x.visuel.fen);
    assert.equal(dit, g > 0 ? "Tu gagnes des points" : g < 0 ? "Tu perds des points" : "Personne n'y gagne", x.visuel.fen); vus[dit] = (vus[dit] ?? 0) + 1;
  }
  assert.ok(Object.keys(vus).length === 3 && Object.values(vus).every((n) => n > 300), JSON.stringify(vus));
});

test("les pions défendus par un autre pion", () => {
  const vus = new Set();
  for (const x of exercices("chaines", 40)) {
    const b = lire(x.fen), camp = /blancs/.test(x.consigne.cle), seuls = /aucun/.test(x.consigne.cle), l = [...b].filter(([k, p]) => p === (camp ? "P" : "p") && parQui(b, k, camp).some((s) => b.get(s) === p) !== seuls).map(([k]) => k);
    assert.deepEqual(x.cases.map(cle).sort(), l.sort(), x.fen); assert.ok(l.length); vus.add(x.consigne.cle);
  }
  assert.equal(vus.size, 4);
});

/** Avant-poste : un pion blanc défend la case, et un pion noir qui descend tout droit ne l'attaque jamais. bloqués : même sans tenir compte des pièces sur sa route. */
function poste(b, k, bloques) {
  const attaque = [...b].some(([s, p]) => { if (p !== "p") return false; const [c, r] = s.split(",").map(Number); for (let y = r; y > 1; y--) { if (!bloques && y < r && b.has(`${c},${y}`)) return false; if ([`${c - 1},${y - 1}`, `${c + 1},${y - 1}`].includes(k)) return true; } return false; });
  return parQui(b, k, true).some((s) => b.get(s) === "P") && !attaque;
}
test("les avant-postes, avec ou sans les pièces sur la route des pions", () => {
  let oui = 0;
  for (const x of exercices("avant-postes", 40)) {
    const fen = x.fen ?? x.visuel.fen, b = lire(fen);
    for (const bloques of [false, true]) {
      if (x.genre === "qcm") { const k = cle(x.visuel.marques[0]); assert.ok(!b.has(k) && /[56]$/.test(k)); assert.equal(x.options[x.bonne].cle === "Oui", poste(b, k, bloques), fen); }
      else { const l = [5, 6].flatMap((r) => [0, 1, 2, 3, 4, 5, 6, 7].map((c) => `${c},${r}`)).filter((k) => !b.has(k) && poste(b, k, bloques)); assert.deepEqual(x.cases.map(cle).sort(), l.sort(), fen); assert.ok(l.length); }
    }
    if (x.genre === "qcm") oui += x.options[x.bonne].cle === "Oui";
  }
  assert.equal(oui, 320);
});

test("les cases de fuite du roi noir", () => {
  const vus = new Set();
  for (const x of exercices("fuites", 40)) { const b = lire(x.visuel.fen), k = roi(b, false); assert.equal(cle(x.visuel.marques[0]), k); assert.equal(x.options[x.bonne], peut(b, k).length, x.visuel.fen); vus.add(x.options[x.bonne]); }
  assert.equal(vus.size, 5);
});

test("mat, pat ou la partie continue", () => {
  const vus = {};
  for (const x of exercices("mat-ou-pat", 40)) {
    const b = lire(x.visuel.fen), [de, vers] = x.visuel.fleche.map(cle); if (b.get(de) !== "P") assert.ok(peut(b, de).includes(vers), x.visuel.fen);
    const q = sansEchec(b, de, vers), k = roi(q, false), echec = parQui(q, k, true).length > 0, libre = [...q].some(([s, p]) => !blanc(p) && peut(q, s).length > 0), dit = x.options[x.bonne].cle;
    assert.ok([...q].every(([, p]) => p !== "p")); // les noirs n'ont que leur roi
    assert.equal(dit, libre ? "La partie continue" : echec ? "Échec et mat" : "Pat : la partie est nulle", x.visuel.fen); vus[dit] = (vus[dit] ?? 0) + 1;
  }
  assert.ok(Object.values(vus).length === 3 && Object.values(vus).every((n) => n > 300), JSON.stringify(vus));
});

test("dame et tour, dame et cavalier, tour et fou : un seul mat, à côté du roi, soutenu par une seule pièce", () => {
  const vus = {}, uns = new Set(problemes.map((x) => x.fen)), GENRES = { dametour: ["Q", "R"], damecavalier: ["Q", "N"], tourfou: ["R", "B"] };
  assert.equal(uns.size, problemes.length); // aucune position en double dans le recueil
  for (const { theme, fen, coups } of problemes) {
    if (!GENRES[theme]) continue;
    vus[theme] = (vus[theme] ?? 0) + 1;
    const p = e.lireFen(fen), l = e.matsEn(p, 1), b = lire(fen), [de, vers] = [l[0].de, l[0].vers].map(cle), [a, appui] = GENRES[theme], q = new Map(b);
    assert.deepEqual(l.map((x) => [x.de, x.vers]), coups, fen); assert.ok(e.situation(p) === "normal" && !e.enEchec(p, -1), fen); assert.equal(b.get(de), a, fen);
    q.delete(de); q.set(vers, a);
    const k = roi(q, false); assert.ok(vise(q, vers).includes(k) && !peut(q, k).length, fen);
    assert.ok(vise(q, k).includes(vers), fen); assert.deepEqual(parQui(q, vers, true).map((s) => q.get(s)), [appui], fen);
    q.delete(parQui(q, vers, true)[0]); assert.ok(peut(q, k).includes(vers), fen);
  }
  assert.deepEqual(vus, { dametour: 40, damecavalier: 40, tourfou: 40 });
});

test("les quatre défenses : coups permis, un seul coup attendu par position, un seul nom par position montrée", () => {
  const noms = new Map();
  for (const [cle2, [, camp, plis, suites]] of Object.entries(LIGNES)) for (const suite of suites) {
    let p = e.lireFen(e.DEPART);
    for (const [i, x] of suite.split(" ").entries()) { p = e.jouer(p, e.coupsLegaux(p).find((y) => e.nomCase(y.de) + e.nomCase(y.vers) === x)); if (i + 1 >= plis) { const k = e.ecrireFen(p).split(" ").slice(0, 2).join(" "); (noms.get(k) ?? noms.set(k, new Set()).get(k)).add(cle2); } }
  }
  for (const [cle2, [, camp, , suites]] of Object.entries(LIGNES_ENCORE)) {
    assert.equal(LIGNES[cle2], LIGNES_ENCORE[cle2]); const attendus = new Map();
    for (const suite of suites) {
      let p = e.lireFen(e.DEPART);
      for (const x of suite.split(" ")) {
        const c = e.coupsLegaux(p).find((y) => e.nomCase(y.de) + e.nomCase(y.vers) === x), k = e.ecrireFen(p).split(" ").slice(0, 2).join(" "); assert.ok(c, `${cle2} ${x} ${e.ecrireFen(p)}`);
        if (p.trait === camp) { assert.equal(attendus.get(k) ?? x, x, `${cle2} ${k}`); attendus.set(k, x); }
        p = e.jouer(p, c); if (p.trait !== camp) assert.equal(e.matsEn(p, 1).length, 0, `${cle2} ${x}`);
      }
    }
  }
  for (const [k, l] of noms) if ([...l].some((x) => LIGNES_ENCORE[x])) assert.ok(l.size === 1 || [...l].sort().join() === "gambit,slave", `${k} ${[...l]}`);
  // Le gambit dame et la défense slave vont ensemble : jamais les deux noms dans la même question.
  for (const id of ["ouv-gambit", "ouv-slave"]) for (let g = 0; g < 200; g++) for (const x of UNITES.find((u) => u.id === id).exercices(g % 4, hasardDe(g), { problemes })) if (x.options) assert.ok(x.options.filter((o) => ["Le gambit dame", "La défense slave"].includes(o.cle)).length < 2);
});
