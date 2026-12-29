// Chaque unité doit avoir son explication, dans chaque langue.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as c from "../src/core.js";
import { cours as lire } from "./commun.js";

const CAS = [...["es", "en", "de", "it", "pt", "nl", "sv", "pl", "ro", "ca"].map((langue) => ["fr", langue, "grammaire"]), ...["es", "fr", "de", "it", "pt"].map((langue) => ["en", langue, "grammaire-en"])];

for (const [depart, langue, fichier] of CAS) test(`${depart} vers ${langue} : une explication courte par unité`, () => {
  const notes = c.lireGrammaire(lire(fichier), langue);
  const { unites } = c.lireCours(lire("cours"), langue, { depart, ajout: c.LANGUES[langue].courte ? lire(langue) : undefined });
  assert.deepEqual([...notes.keys()], unites.map((u) => u.id));
  for (const u of unites) assert.equal(Boolean(notes.get(u.id).titre), !u.formes.length, `${u.titre} : un point de grammaire ou un verbe`);
  for (const [id, n] of notes) {
    const explication = n.morceaux.map((m) => m.texte).join("");
    assert.ok(explication.length >= 60 && explication.length <= 260, `${id} : ${explication.length} caractères`);
    assert.ok(n.morceaux.some((m) => m.etranger), id);
    assert.equal(n.exemples.length, 2, id);
  }
});

test("une explication mal écrite est signalée avec son numéro de ligne", () => {
  assert.throws(() => c.lireGrammaire("## A\nes | un *mot | sí = oui", "es"), /ligne 2/);
  assert.throws(() => c.lireGrammaire("## A\nes | un mot | sí", "es"), /ligne 2/);
  assert.throws(() => c.lireGrammaire("es | un mot | sí = oui", "es"), /ligne 1/);
});
