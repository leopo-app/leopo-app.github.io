// Vérifie les dialogues dans chaque langue.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as c from "../src/core.js";
import { COMBINAISONS, cours as lire } from "./commun.js";

const texte = lire("histoires");
const sections = new Set(c.lireCours(lire("cours"), "es").unites.map((u) => u.section));

const lireDe = (depart, langue, courte) => c.lireHistoires(texte, langue, depart, courte ? lire("histoires-courtes") : undefined);

for (const [depart, langue, courte] of COMBINAISONS) test(`${depart} vers ${langue} : chaque histoire se joue sans ambiguïté`, () => {
  const histoires = lireDe(depart, langue, courte);
  assert.ok(histoires.length >= 40);
  assert.equal(new Set(histoires.map((x) => x.id)).size, histoires.length);
  const index = c.motsDesHistoires(histoires);
  for (const x of histoires) {
    assert.ok(sections.has(x.section), x.titre);
    assert.equal(x.etapes[0].genre, "replique", x.titre);
    for (let k = 0; k < (depart === "fr" ? 30 : 5); k++) {
      const etapes = c.preparerHistoire(x, { langue });
      assert.equal(etapes.length, x.etapes.length);
      const questions = etapes.filter((e) => e.genre === "question").length;
      assert.ok(questions >= 2, x.titre);
      const trous = etapes.filter((e) => e.genre === "trou");
      assert.equal(trous.length, questions, x.titre);
      for (const e of etapes) {
        if (e.genre === "replique") continue;
        assert.equal(new Set(e.options).size, e.genre === "trou" ? 4 : 3, `${x.titre} : ${e.question}`);
        assert.equal(e.options.filter((o) => e.reponses.includes(o)).length, 1, x.titre);
        if (e.genre === "trou") for (const o of e.options) assert.doesNotMatch(o, /[«»"“”„]/, x.titre);
      }
      for (const e of trous) {
        const phrase = `${e.avant} ${e.ponctuation.join(e.reponses[0])} ${e.apres}`.trim();
        assert.equal(phrase, e.cible, x.titre);
        assert.equal(index.get(e.cles[0])?.mot, e.reponses[0], `${x.titre} : ${e.cles[0]} ne pourrait pas être révisé`);
      }
    }
  }
});

for (const [depart, langue, courte] of COMBINAISONS) test(`${depart} vers ${langue} : un mot raté dans une histoire revient dans sa réplique`, () => {
  const cours = c.lireCours(lire("cours"), langue, { depart, ajout: courte ? lire(langue) : undefined });
  const rates = c.motsDesHistoires(lireDe(depart, langue, courte));
  const index = new Map([...c.indexer(cours), ...rates]);
  assert.equal(index.size, c.indexer(cours).size + rates.size, "un mot d'histoire remplace un élément du cours");
  const revision = c.composerRevision([...rates.keys()], index, { langue, voix: true, max: 9999 });
  assert.equal(revision.length, rates.size);
  for (const e of revision) {
    const { mot, cible } = rates.get(e.cles[0]);
    assert.equal(e.genre, "completer", cible);
    assert.deepEqual(e.reponses, [mot]);
    assert.equal(`${e.avant} ${e.ponctuation.join(mot)} ${e.apres}`.trim(), cible);
    assert.equal(new Set(e.options).size, 4, cible);
  }
});

test("une histoire mal écrite est signalée avec son numéro de ligne", () => {
  assert.throws(() => c.lireHistoires("fr | es\n@ A | x | 1\n## T | x\nB : oui | sí", "es"), /ligne 4 : personnage/);
  assert.throws(() => c.lireHistoires("fr | es\n@ A | x | 1\n## T | x\nA : oui", "es"), /ligne 4/);
  assert.throws(() => c.lireHistoires(texte, "xx"), /xx/);
  const court = "fr | es\n@ A | x | 1\n## T | x\nA : oui | sí";
  assert.equal(c.lireHistoires(court, "nl", "fr", "fr | nl\n## T\nA : oui | ja")[0].etapes[0].cible, "ja");
  assert.throws(() => c.lireHistoires(court, "nl", "fr", "fr | nl\n## T\nA : non | nee"), /ligne 4 : la même réplique/);
  assert.throws(() => c.lireHistoires(court, "nl", "fr", "fr | nl\n## T\nA : oui"), /histoires-courtes.txt, ligne 3/);
});

test("une histoire terminée est comptée et sauvegardée, sans toucher aux leçons", () => {
  const debut = { ...c.etatInitial(), langue: "es" };
  const { etat, gain } = c.terminer(debut, { histoire: "le-cafe", resultats: {}, erreurs: 1, aujourdhui: "2026-03-10" });
  assert.equal(gain, 14);
  assert.deepEqual(c.progres(etat, "es").histoires, { "le-cafe": 1 });
  assert.deepEqual(c.progres(etat, "es").lecons, {});
  assert.deepEqual(c.lireSauvegarde(JSON.stringify(etat)), etat);
  const ancienne = structuredClone(etat);
  delete ancienne.cours.es.histoires; // sauvegarde de la version 0.3
  assert.deepEqual(c.lireSauvegarde(JSON.stringify(ancienne)).cours.es.histoires, {});
});
