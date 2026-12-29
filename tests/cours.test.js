// Vérifie le tableau des cours et tous les exercices qui en sont tirés, dans chaque langue.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import * as c from "../src/core.js";
import { COMBINAISONS, cours as lireFichier, lire, preparer } from "./commun.js";

const texte = lireFichier("cours");
const francais = c.lireCours(texte, "es").unites;

test("60 combinaisons de langues", () => assert.equal(COMBINAISONS.length, 60));

for (const [depart, langue, courte] of COMBINAISONS) {
  const cours = preparer(depart, langue);
  const exerces = depart === "fr" || (depart === "en" && !courte); // les exercices des cours courts partent du français

  test(`${depart} vers ${langue} : unités complètes, sans doublon`, () => {
    assert.equal(cours.unites.length, francais.length);
    assert.deepEqual(cours.unites.map((u) => u.id), francais.slice(0, cours.unites.length).map((u) => u.id), "la progression ne suivrait plus");
    assert.equal(new Set(cours.unites.map((u) => u.id)).size, cours.unites.length);
    for (const u of cours.unites) {
      assert.equal(u.mots.length, 10, `${u.titre} : il faut 10 mots`);
      assert.equal(u.phrases.length, 6, `${u.titre} : il faut 6 phrases`);
      assert.ok(u.section, `${u.titre} : section manquante`);
      assert.equal(u.formes.length, u.section === "Les bases" ? 0 : 6, `${u.titre} : conjugaison`);
      // Les cours courts ont des exercices partout ; les cours complets, seulement là où il n'y a pas de verbe à conjuguer.
      const grammaire = exerces && (courte || !u.formes.length);
      assert.equal(u.exercices?.length ?? 0, grammaire ? 4 : 0, `${u.titre} : exercices de grammaire`);
      assert.equal(c.leconsDe(u).length, 5 + (u.formes.length ? 1 : 0) + (grammaire ? 1 : 0), u.titre);
    }
    if (courte) {
      const phrases = new Map(cours.unites.flatMap((u) => u.phrases).map((p) => [p.cible, p.source]));
      for (const u of cours.unites) for (const e of u.exercices ?? []) assert.ok(!phrases.has(e.cible), `${u.titre} : « ${e.cible} » a déjà une autre traduction : ${phrases.get(e.cible)}`);
    }
    assert.equal(c.indexer(cours).size, cours.unites.reduce((n, u) => n + 16 + u.formes.length + (u.exercices?.length ?? 0), 0), "un texte de départ apparaît deux fois");
  });

  test(`${depart} vers ${langue} : chaque exercice est réalisable et sans ambiguïté`, () => {
    const index = c.indexer(cours);
    for (const u of cours.unites) for (const l of c.leconsDe(u)) for (const voix of [true, false]) for (let k = 0; k < (depart === "fr" ? 4 : 1); k++) {
      const ex = c.composerLecon(u, l, { langue, voix });
      assert.ok(ex.length >= 11);
      if (!voix) assert.ok(!ex.some((e) => e.sens === "ecouter"));
      if (voix) assert.ok(ex.some((e) => e.sens === "ecouter"));
      for (const e of ex) verifier(e, langue, index, `${u.titre}, ${l.nom}`);
    }
    const revision = c.composerRevision([...index.keys(), "inconnu"], index, { langue, voix: true, max: 9999 });
    assert.equal(revision.length, index.size);
    for (const e of revision) verifier(e, langue, index, "révision");
  });
}

function verifier(e, langue, index, ou) {
  const item = index.get(e.cles[0]);
  if (e.genre === "choix") {
    assert.equal(new Set(e.options).size, 4, `${ou} : ${e.question}`);
    if (e.images) assert.equal(new Set(e.images).size, 4, ou);
    const bonnes = e.sens === "comprendre" ? [item.source] : item.formes;
    assert.equal(e.options.filter((o) => bonnes.includes(o)).length, 1, `${ou} : ${e.question} ambigu`);
  }
  if (e.genre === "completer") {
    assert.equal(new Set(e.options).size, item.faux && e.options.length === 3 ? 3 : 4, ou);
    const phrase = (m) => [e.avant, e.ponctuation.join(m), e.apres].join(" ").trim();
    assert.equal(phrase(e.reponses[0]), item.cible);
    assert.equal(e.options.filter((o) => c.corriger(phrase(o), item.formes, langue) !== "faux").length, 1, `${ou} : ${e.question}`);
  }
  if (e.genre === "assembler") {
    const reste = [...e.etiquettes];
    for (const m of c.mots(e.reponses[0])) {
      assert.ok(reste.includes(m), `${ou} : « ${m} » manque`);
      reste.splice(reste.indexOf(m), 1);
    }
    assert.equal(c.corriger(c.mots(e.reponses[0]).join(" "), e.reponses, langue), "juste", ou);
  }
  if (e.genre === "paires") {
    assert.ok(e.gauche.length >= 4, `${ou} : trop peu de paires`);
    assert.equal(Object.keys(e.solution).length, e.gauche.length, ou);
    assert.deepEqual(e.gauche.map((g) => e.solution[g]).sort(), [...e.droite].sort());
  }
}

test("la conjugaison suit les personnes de chaque langue", () => {
  const formes = (langue, unite) => c.lireCours(texte, langue).unites.find((u) => u.id === unite).formes.map((f) => f.cible);
  assert.deepEqual(formes("es", "conversations"), ["yo hablo", "tú hablas", "él habla", "nosotros hablamos", "ustedes hablan", "ellos hablan"]);
  assert.deepEqual(formes("en", "parler-de-soi"), ["I am", "you are", "he is", "we are", "you are", "they are"]);
  assert.deepEqual(formes("en", "conversations"), ["I speak", "you speak", "he speaks", "we speak", "you speak", "they speak"]);
  assert.deepEqual(formes("de", "bien-manger"), ["ich esse", "du isst", "er isst", "wir essen", "ihr esst", "sie essen"]);
  assert.deepEqual(formes("it", "allees-et-venues"), ["io vengo", "tu vieni", "lui viene", "noi veniamo", "voi venite", "loro vengono"]);
  assert.deepEqual(formes("pt", "quand-j-etais-petit"), ["eu era", "você era", "ele era", "nós éramos", "vocês eram", "eles eram"]);
  const nosotros = c.lireCours(texte, "es").unites.find((u) => u.id === "conversations").formes[3];
  assert.equal(c.corriger("hablamos", nosotros.formes, "es"), "juste");
});

test("le français s'apprend depuis une autre langue", () => {
  const unite = c.lireCours(texte, "fr", { depart: "en" }).unites.find((u) => u.id === "conversations");
  assert.deepEqual(unite.formes.map((f) => f.cible), ["je parle", "tu parles", "il parle", "nous parlons", "vous parlez", "ils parlent"]);
  assert.deepEqual(unite.formes.map((f) => f.source), ["I speak", "you speak", "he speaks", "we speak", "you speak (plural)", "they speak"]);
});

test("les identifiants des premières leçons n'ont pas changé", () => {
  assert.deepEqual(c.leconsDe(c.lireCours(texte, "es").unites[0]).map((l) => l.id), ["saluer-1", "saluer-2", "saluer-3", "saluer-4", "saluer-5"]);
});

test("un exercice de grammaire mal écrit est signalé avec son numéro de ligne", () => {
  const essai = (t) => () => c.ajouterExercices(c.lireCours(texte, "es"), t);
  assert.throws(essai("## Saluer\nes | Hola [tú/usted] = Salut"), /ligne 2/);
  assert.throws(essai("## Saluer\nes | Hola tú = Salut"), /ligne 2/);
  assert.throws(essai("## Inconnue"), /ligne 1/);
});

test("une ligne incomplète est signalée avec son numéro", () => {
  assert.throws(() => c.lireCours("fr | es\n## Test\nbonjour", "es"), /ligne 3/);
  assert.throws(() => c.lireCours(texte, "xx"), /xx/);
});

test("un cours court incomplet est signalé", () => {
  assert.throws(() => c.lireCours(texte, "nl", { ajout: "## Saluer\nbonjour | goedendag" }), /salut/);
  assert.throws(() => c.lireCours(texte, "nl", { ajout: "## Saluer\nbonjour" }), /bonjour/);
  assert.throws(() => c.lireCours(texte, "es", { depart: "es" }), /es/);
});

test("tous les fichiers gardés hors ligne existent", () => {
  const sw = lire("sw.js");
  const liste = JSON.parse(sw.match(/FICHIERS = (\[[^\]]*\])/)[1]);
  const noms = ["cours", "histoires", "histoires-courtes", "grammaire", "exercices", "grammaire-en", "exercices-en", "traductions", ...Object.keys(c.LANGUES).filter((l) => c.LANGUES[l].courte)];
  for (const nom of noms) assert.ok(liste.includes(`cours/${nom}.txt`), nom);
  for (const f of liste) assert.ok(existsSync(new URL("../" + f, import.meta.url)), f);
});

test("le bilan garde assez de paires, même quand deux mots se traduisent pareil", () => {
  const unite = c.lireCours(texte, "it", { depart: "de" }).unites.find((u) => u.id === "le-temps-qui-passe");
  const bilan = c.leconsDe(unite).at(-1);
  for (let k = 0; k < 300; k++) assert.equal(c.composerLecon(unite, bilan, { langue: "it" })[0].gauche.length, 5);
});
