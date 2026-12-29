import { test } from "node:test";
import assert from "node:assert/strict";
import * as e from "../src/echecs.js";

const compter = (p, n) => n === 0 ? 1 : e.coupsLegaux(p).reduce((s, c) => s + compter(e.jouer(p, c), n - 1), 0);

// Nombres de positions publiés et connus de tous les programmes d'échecs : une seule règle fausse les change.
for (const [nom, fen, attendus] of [
  ["départ", e.DEPART, [20, 400, 8902]],
  ["roques et clouages", "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", [48, 2039, 97862]],
  ["prise en passant", "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", [14, 191, 2812, 43238]],
  ["promotions", "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", [6, 264, 9467]],
  ["cas mêlés", "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", [44, 1486, 62379]],
]) test(`les coups légaux sont exacts : ${nom}`, () => {
  attendus.forEach((n, i) => assert.equal(compter(e.lireFen(fen), i + 1), n));
  assert.equal(e.ecrireFen(e.lireFen(fen)), fen);
});

test("mat, pat, échec et nulles", () => {
  const s = (fen, h) => e.situation(e.lireFen(fen), h);
  assert.equal(s("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3"), "mat");
  assert.equal(s("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"), "pat");
  assert.equal(s("4k3/8/8/8/8/8/8/K3R3 b - - 0 1"), "echec");
  assert.equal(s("4k3/8/8/8/8/8/8/K3N3 b - - 0 1"), "nulle");
  assert.equal(s("4k3/8/8/8/8/8/8/K3R2p w - - 100 90"), "nulle");
  const cle = e.clePosition(e.lireFen(e.DEPART));
  assert.equal(s(e.DEPART, [cle, cle, cle]), "nulle");
  assert.equal(s(e.DEPART, [cle, cle]), "normal");
});

test("les coups s'écrivent comme dans les livres", () => {
  const n = (fen, de, vers, promotion = 0, l) => { const p = e.lireFen(fen); return e.noter(p, e.coupsLegaux(p).find((c) => c.de === e.numeroCase(de) && c.vers === e.numeroCase(vers) && c.promotion === promotion), l); };
  assert.equal(n(e.DEPART, "g1", "f3"), "Nf3");
  assert.equal(n(e.DEPART, "g1", "f3", 0, "CFTDR"), "Cf3");
  assert.equal(n("4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1", "e1", "g1"), "O-O");
  assert.equal(n("4k3/P7/8/8/8/8/8/4K3 w - - 0 1", "a7", "a8", e.DAME), "a8=Q+");
  assert.equal(n("4k3/8/8/8/8/8/4K3/R6R w - - 0 1", "a1", "d1"), "Rad1");
  assert.equal(n("6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1", "a1", "a8"), "Ra8#");
});

test("l'ordinateur trouve les mats et ne donne pas sa dame", () => {
  const meilleur = (fen, o) => e.chercher(e.lireFen(fen), o)[0].coup;
  assert.equal(e.nomCase(meilleur("6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1", { profondeur: 2 }).vers), "a8");
  assert.equal(e.nomCase(meilleur("4k3/8/8/3q4/8/8/3R4/4K3 w - - 0 1", { profondeur: 2 }).vers), "d5");
  const deux = e.lireFen("7k/8/8/8/8/8/R7/1R2K3 w - - 0 1");
  assert.ok(e.matsEn(deux, 1).length === 0 && e.matsEn(deux, 2).length > 0);
  for (let i = 0; i < 5; i++) assert.ok(e.coupDuRobot(e.lireFen(e.DEPART), i));
  assert.equal(e.coupDuRobot(e.lireFen("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"), 2), null);
});
