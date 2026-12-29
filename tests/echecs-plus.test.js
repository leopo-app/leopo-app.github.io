// Pions, attaquants et nouveaux problèmes : chaque réponse est refaite par un autre chemin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, lireProblemes } from "../src/cours-echecs.js";
import { hasardDe } from "../src/outils.js";

const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));
const exercices = (id, tours) => [0, 1, 2, 3].flatMap((niveau) => Array.from({ length: tours }, (_, g) => UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 139 + niveau), { problemes })).flat());
/** Les pions, lus directement dans le texte de la position : { c: colonne 1 à 8, r: rangée 1 à 8, n }. */
function lire(fen) {
  const l = { P: [], p: [] };
  fen.split(" ")[0].split("/").forEach((ligne, i) => { let c = 0; for (const x of ligne) { if (/\d/.test(x)) { c += Number(x); continue; } l[x]?.push({ c: c + 1, r: 8 - i, n: i * 8 + c }); c++; } });
  return l;
}
const JUGES = {
  passés: (p, amis, autres, sens) => { for (let r = p.r + sens; r >= 1 && r <= 8; r += sens) if (autres.some((x) => x.r === r && [p.c - 1, p.c, p.c + 1].includes(x.c))) return false; return true; },
  isolés: (p, amis) => !amis.some((x) => x.c === p.c - 1 || x.c === p.c + 1),
  doublés: (p, amis) => amis.filter((x) => x.c === p.c).length > 1,
};

test("les pions passés, isolés et doublés sont tous trouvés, et eux seuls", () => {
  let n = 0;
  for (const id of ["pions-passes", "pions-isoles", "pions-doubles"]) for (const x of exercices(id, 40)) {
    const fen = x.fen ?? x.visuel.fen, l = lire(fen);
    if (x.genre === "qcm") { const cols = "12345678".replace(/\d/g, (c) => (l.P.some((p) => p.c === Number(c)) ? "x" : " ")); assert.equal(cols.trim().split(/ +/).length, x.attendu, fen); n++; continue; }
    const [, camp, mot] = x.consigne.cle.match(/pions (blancs|noirs) (\S+)$/), [amis, autres, sens] = camp === "blancs" ? [l.P, l.p, 1] : [l.p, l.P, -1];
    assert.deepEqual([...x.cases].sort((a, b) => a - b), amis.filter((p) => JUGES[mot](p, amis, autres, sens)).map((p) => p.n), `${mot} ${fen}`);
    n++;
  }
  assert.ok(n > 3500, String(n));
});

test("les attaquants sont ceux qui pourraient prendre une pièce posée là", () => {
  for (const x of exercices("attaquants", 12)) {
    const p = e.lireFen(x.visuel.fen), [cible] = x.visuel.marques, blancs = /blanches/.test(x.consigne.cle), camp = blancs ? 1 : -1;
    // Sans les rois, aucun clouage : les prises permises sont exactement les attaques.
    const q = { ...p, trait: camp, cases: p.cases.map((c, n) => (n === cible ? -camp * e.PION : Math.abs(c) === e.ROI ? (c === camp * e.ROI ? camp * 20 : 0) : c)) };
    q.cases = q.cases.map((c) => (c === camp * 20 ? 0 : c));
    const prises = new Set(e.coupsLegaux(q).filter((c) => c.vers === cible).map((c) => c.de)), roi = e.caseRoi(p, camp), pres = Math.max(Math.abs((roi >> 3) - (cible >> 3)), Math.abs((roi % 8) - (cible % 8))) === 1;
    if ([...Array(64).keys()].some((n) => Math.abs(p.cases[n]) === e.ROI && !prises.has(n) && n !== cible && enLigne(n, cible))) continue; // un roi sur la ligne cacherait une pièce
    const total = prises.size + (pres ? 1 : 0);
    if (blancs) assert.equal(total, x.attendu, x.visuel.fen); else assert.equal(total > 0 ? "Oui" : "Non", x.attendu.cle, x.visuel.fen);
  }
});
const enLigne = (a, b) => { const c = Math.abs((a % 8) - (b % 8)), r = Math.abs((a >> 3) - (b >> 3)); return !c || !r || c === r; };

test("mat avec le cavalier, sacrifice et mat en trois : une seule solution, du bon genre", () => {
  const vus = {}, uns = new Set();
  for (const { theme, fen, coups } of problemes) {
    if (!["matcavalier", "sacrifice", "mat3"].includes(theme)) continue;
    const p = e.lireFen(fen), n = { matcavalier: 1, sacrifice: 2, mat3: 3 }[theme], l = e.matsEn(p, n), [c] = l;
    vus[theme] = (vus[theme] ?? 0) + 1;
    assert.ok(!uns.has(fen), fen); uns.add(fen);
    assert.deepEqual(l.map((x) => [x.de, x.vers]), coups, fen);
    assert.ok(e.situation(p) === "normal" && !e.enEchec(p, -1), fen);
    if (n > 1) assert.equal(e.matsEn(p, n - 1).length, 0, fen);
    if (theme === "matcavalier") assert.equal(c.piece, e.CAVALIER, fen);
    if (theme === "sacrifice") { assert.ok(e.coupsLegaux(e.jouer(p, c)).some((r) => r.vers === c.vers), fen); assert.ok(e.POINTS[c.piece] > e.POINTS[Math.abs(c.prise)], fen); }
  }
  assert.ok(vus.matcavalier >= 40 && vus.sacrifice >= 40 && vus.mat3 >= 40, JSON.stringify(vus));
});
