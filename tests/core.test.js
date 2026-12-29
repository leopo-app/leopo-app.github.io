import { test } from "node:test";
import assert from "node:assert/strict";
import * as c from "../src/core.js";

test("la correction ignore ponctuation, majuscules et sujet facultatif", () => {
  assert.equal(c.corriger("quiero un te", ["Quiero un té."], "es"), "accent");
  assert.equal(c.corriger("  Yo quiero un TÉ !", ["Quiero un té."], "es"), "juste");
  assert.equal(c.corriger("gosto de ler", ["Eu gosto de ler."], "pt"), "juste");
  assert.equal(c.corriger("io capisco", ["Capisco."], "it"), "juste");
  assert.equal(c.corriger("quiero una té", ["Quiero un té."], "es"), "faux");
  assert.equal(c.corriger("   ", ["Quiero un té."], "es"), "faux");
  assert.equal(c.corriger("yo", ["yo"], "es"), "juste");
});

test("les contractions anglaises et le ß allemand ont deux écritures", () => {
  assert.equal(c.corriger("I am fine", ["I'm fine."], "en"), "juste");
  assert.equal(c.corriger("It’s not a problem", ["It is not a problem."], "en"), "juste");
  assert.equal(c.corriger("He does not like onions", ["He doesn't like onions."], "en"), "juste");
  assert.equal(c.corriger("My mother name is Rosa", ["My mother's name is Rosa."], "en"), "faux");
  assert.equal(c.corriger("Strasse", ["Straße"], "de"), "juste");
});

test("ñ n'est pas un n avec un accent", () => {
  assert.equal(c.corriger("ano", ["año"]), "faux");
  assert.equal(c.corriger("an\u0303o", ["año"]), "juste");
});

test("la série compte aujourd'hui ou hier", () => {
  assert.equal(c.serie([], "2026-03-10"), 0);
  assert.equal(c.serie(["2026-03-10"], "2026-03-10"), 1);
  assert.equal(c.serie(["2026-03-08", "2026-03-09"], "2026-03-10"), 2);
  assert.equal(c.serie(["2026-03-07"], "2026-03-10"), 0);
});

test("la série pardonne un jour isolé par semaine, pas plus", () => {
  assert.equal(c.serie(["2026-03-07", "2026-03-08", "2026-03-10"], "2026-03-10"), 3);
  assert.equal(c.serie(["2026-03-06", "2026-03-08", "2026-03-10"], "2026-03-10"), 2);
  assert.equal(c.serie(["2026-03-07", "2026-03-10"], "2026-03-10"), 1);
});

test("décaler traverse mois, années et changements d'heure", () => {
  assert.equal(c.decaler("2026-12-31", 1), "2027-01-01");
  assert.equal(c.decaler("2026-03-07", 2), "2026-03-09");
  assert.equal(c.decaler("2026-11-02", -2), "2026-10-31");
});

test("une réussite espace la révision, une erreur la ramène à aujourd'hui", () => {
  let m = c.memoriser({}, "hola", true, "2026-03-10");
  assert.deepEqual(m.hola, { niveau: 1, du: "2026-03-11" });
  m = c.memoriser(m, "hola", true, "2026-03-11");
  assert.equal(m.hola.du, "2026-03-14");
  assert.deepEqual(c.aReviser(m, "2026-03-13"), []);
  m = c.memoriser(m, "hola", false, "2026-03-14");
  assert.deepEqual(c.aReviser(m, "2026-03-14"), ["hola"]);
  for (let i = 0; i < 20; i++) m = c.memoriser(m, "hola", true, "2026-03-14");
  assert.equal(m.hola.niveau, 5);
});

test("terminer une séance met à jour points, jour, leçon et mémoire", () => {
  const e = { ...c.etatInitial(), langue: "de" };
  const r = c.terminer(e, { lecon: "saluer-1", resultats: { oui: true, non: false }, erreurs: 2, aujourdhui: "2026-03-10" });
  assert.equal(r.gain, 13);
  assert.deepEqual(r.etat.jour, { date: "2026-03-10", xp: 13, lecons: 1, parfaites: 0 });
  assert.deepEqual(r.etat.cours.de.lecons, { "saluer-1": 1 });
  assert.equal(r.etat.cours.de.memoire.non.niveau, 0);
  assert.equal(e.xp, 0);
  const s = c.terminer(r.etat, { lecon: null, resultats: {}, erreurs: 0, aujourdhui: "2026-03-11" }).etat;
  assert.deepEqual(s.jour, { date: "2026-03-11", xp: 15, lecons: 1, parfaites: 1 });
  assert.deepEqual(s.jours, ["2026-03-10", "2026-03-11"]);
  assert.deepEqual(c.defis(s, "2026-03-11").map((d) => d.fait), [15, 1, 1]);
  assert.deepEqual(c.defis(s, "2026-03-12").map((d) => d.fait), [0, 0, 0]);
});

test("un coffre ne s'ouvre qu'une fois", () => {
  const un = c.ouvrirCoffre({ ...c.etatInitial(), langue: "it" }, "saluer");
  assert.equal(un.xp, c.COFFRE);
  assert.equal(c.ouvrirCoffre(un, "saluer").xp, c.COFFRE);
});

test("une sauvegarde fait l'aller-retour, une mauvaise est refusée", () => {
  const e = c.terminer({ ...c.etatInitial(), langue: "es" }, { lecon: "a-1", resultats: { oui: true }, erreurs: 0, aujourdhui: "2026-03-10" }).etat;
  assert.deepEqual(c.lireSauvegarde(JSON.stringify(e)), e);
  assert.deepEqual(c.lireSauvegarde(JSON.stringify(c.etatInitial())), c.etatInitial());
  for (const t of ["{}", "null", "[]", "oups", JSON.stringify({ ...e, xp: -1 }), JSON.stringify({ ...e, langue: "xx" }), JSON.stringify({ ...e, cours: { es: {} } })])
    assert.throws(() => c.lireSauvegarde(t), undefined, t);
  assert.equal("pirate" in c.lireSauvegarde(JSON.stringify({ ...e, pirate: 1 })), false);
});

test("une sauvegarde de la version 1 garde ses points et sa série", () => {
  const e = c.lireSauvegarde('{"version":1,"xp":40,"jours":["2026-03-10"],"lecons":{},"memoire":{},"son":true}');
  assert.equal(e.xp, 40);
  assert.equal(e.langue, "es");
  assert.deepEqual(e.jours, ["2026-03-10"]);
});

test("la langue de départ est gardée, jamais égale à la langue apprise", () => {
  const e = { ...c.etatInitial(), depart: "en", langue: "es" };
  assert.deepEqual(c.lireSauvegarde(JSON.stringify(e)), e);
  const { depart, ...ancienne } = { ...e, langue: "it" }; // sauvegarde de la version 0.12
  assert.equal(c.lireSauvegarde(JSON.stringify(ancienne)).depart, "fr");
  for (const faux of [{ ...e, depart: "es" }, { ...e, depart: "nl" }, { ...e, depart: "xx" }])
    assert.throws(() => c.lireSauvegarde(JSON.stringify(faux)));
});
