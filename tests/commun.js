// Lectures partagées par les tests : tous les fichiers de cours et toutes les combinaisons de langues.
import { readFileSync } from "node:fs";
import * as c from "../src/core.js";

export const lire = (nom) => readFileSync(new URL(`../${nom}`, import.meta.url), "utf8");
export const cours = (nom) => lire(`cours/${nom}.txt`);

/** [langue de départ, langue apprise, cours court ou non], pour les 60 combinaisons. */
export const COMBINAISONS = c.DEPARTS.flatMap((depart) => Object.keys(c.LANGUES)
  .filter((langue) => langue !== depart)
  .map((langue) => [depart, langue, Boolean(c.LANGUES[langue].courte)]));

const EXERCICES = { fr: "exercices", en: "exercices-en" };

/** Le cours tel que l'app le prépare. */
export function preparer(depart, langue) {
  const ajout = c.LANGUES[langue].courte ? cours(langue) : undefined;
  const lu = c.lireCours(cours("cours"), langue, { depart, ajout });
  return EXERCICES[depart] ? c.ajouterExercices(lu, cours(EXERCICES[depart])) : lu;
}
