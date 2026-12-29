// Tout ce que l'app affiche doit exister dans chaque langue de départ.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as c from "../src/core.js";
import { readdirSync } from "node:fs";
import { MATIERES, leconsDe } from "../src/matieres.js";
import { MELODIES } from "../src/melodies.js";
import { cours, lire } from "./commun.js";

/** Les textes entre guillemets donnés à t(…), T(…) et compter(…) dans tout le code. */
function textesDeLApp() {
  const code = readdirSync(new URL("../src", import.meta.url)).map((f) => lire(`src/${f}`)).join("\n");
  const trouves = new Set();
  for (const appel of code.matchAll(/(?<![\w.])(?:t|T|compter|quitter|avecTitre)\(/g)) {
    let [i, ouvertes] = [appel.index + appel[0].length, 1];
    const debut = i;
    let chaine = false;
    for (; ouvertes; i++) {
      if (code[i] === '"' && code[i - 1] !== "\\") chaine = !chaine;
      if (!chaine) ouvertes += (code[i] === "(") - (code[i] === ")");
    }
    for (const [texte] of code.slice(debut, i).matchAll(/"(?:[^"\\]|\\.)*"/g)) trouves.add(JSON.parse(texte));
  }
  for (const code of [...c.DEPARTS, "long", "n", "es"]) trouves.delete(code); // des réglages, pas des textes
  for (const [, onglet] of lire("src/app.js").matchAll(/^  \["\w+", "([^"]+)", /gm)) trouves.add(onglet);
  return new Set([...trouves].filter((x) => /\p{L}/u.test(x)));
}

function textesDesCours() {
  const textes = new Set(Object.values(c.LANGUES).flatMap((l) => [l.nom, l.court]));
  const lu = c.lireCours(cours("cours"), "es");
  for (const u of lu.unites) {
    [u.section, u.titre, u.conjugaison].filter(Boolean).forEach((x) => textes.add(x));
    c.leconsDe({ ...u, exercices: u.formes.length ? undefined : [1] }).forEach((l) => textes.add(l.nom));
  }
  for (const x of c.lireHistoires(cours("histoires"), "es")) {
    textes.add(x.titre);
    for (const e of x.etapes) (e.genre === "question" ? [e.question, ...e.options ?? [], ...e.reponses ?? []] : [e.qui.nom]).forEach((y) => textes.add(y));
  }
  for (const m of Object.values(MATIERES)) {
    textes.add(m.nom).add(m.texte);
    for (const u of m.UNITES) { textes.add(u.titre).add(u.section).add(u.explication); leconsDe(u).forEach((l) => textes.add(l.nom)); }
  }
  MELODIES.forEach(([titre]) => textes.add(titre));
  c.succes(c.etatInitial(), "2026-03-10").forEach((s) => textes.add(s.titre).add(s.texte));
  c.defis(c.etatInitial(), "2026-03-10").forEach((d) => textes.add(d.titre));
  return textes;
}

const attendus = [...new Set([...textesDeLApp(), ...textesDesCours()])];

test("la récolte des textes fonctionne", () => {
  assert.ok(attendus.length > 700, String(attendus.length));
  for (const x of ["Continuer", "Quitter la leçon ?", "{n} leçons", "Saluer", "Le café de Tom", "Mat en deux coups", "L'octave", "Combien vaut x ?", "Problème du jour"]) assert.ok(attendus.includes(x), x);
});

for (const depart of c.DEPARTS.filter((d) => d !== "fr")) test(`${depart} : tous les textes sont traduits`, () => {
  const dico = c.lireTraductions(cours("traductions"), depart);
  assert.deepEqual(attendus.filter((x) => !dico.get(x)), []);
  const reperes = (x) => (x.match(/\{\w+\}/g) ?? []).sort().join();
  for (const [cle, texte] of dico) assert.equal(reperes(texte), reperes(cle), `${cle} → ${texte}`);
  // Les réponses d'une même question restent différentes une fois traduites.
  for (const x of c.lireHistoires(cours("histoires"), "es")) for (const e of c.preparerHistoire(x, { langue: "es" }))
    if (e.genre === "question") assert.equal(new Set(e.options.map((o) => dico.get(o))).size, 3, `${x.titre} : ${e.question}`);
});
