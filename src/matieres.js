// Les matières autres que les langues : leurs unités, leurs leçons et leurs exercices.
import * as echecs from "./cours-echecs.js";
import * as maths from "./maths.js";
import * as musique from "./musique.js";
import { hasardDe } from "./outils.js";

export const MATIERES = {
  echecs: { nom: "Échecs", icone: "echecs", couleur: "prune", texte: "Règles, tactique et parties contre l'ordinateur", ...echecs },
  maths: { nom: "Maths", icone: "maths", couleur: "rose", texte: "Calcul, géométrie, algèbre et statistiques", ...maths },
  musique: { nom: "Musique", icone: "musique", couleur: "indigo", texte: "Lecture, rythme, gammes, accords et mélodies", ...musique },
};

const LECONS = [
  { suffixe: "1", nom: "Découverte", genre: "decouverte", niveau: 0 },
  { suffixe: "2", nom: "Entraînement", genre: "entrainement", niveau: 1 },
  { suffixe: "3", nom: "Pour aller plus loin", genre: "approfondir", niveau: 2 },
  { suffixe: "4", nom: "Bilan de l'unité", genre: "bilan", niveau: 3 },
];
export const leconsDe = (unite) => LECONS.map((l) => ({ ...l, id: `${unite.id}-${l.suffixe}` }));

/** Les exercices d'une leçon. « donnees » contient ce qui vient d'un fichier : les problèmes d'échecs. */
export const composer = (unite, lecon, donnees, hasard = Math.random) => unite.exercices(lecon.niveau, hasard, donnees);

/* ---------- Retrouver un exercice ---------- */

// Un exercice est tiré au hasard à partir d'une graine. On garde sa référence, pas son contenu :
// « maths:tables-1:2:12345:0 » (unité, niveau, graine, rang), « musique:eclair:12345 » ou « echecs:probleme:7 ».
const graineNeuve = () => Math.floor(Math.random() * 2 ** 32);

/** Les exercices d'une leçon, chacun avec sa référence. */
export const tirerLecon = (matiere, unite, niveau, donnees, graine = graineNeuve()) =>
  composer(unite, { niveau }, donnees, hasardDe(graine)).map((x, i) => ({ ...x, ref: `${matiere}:${unite.id}:${niveau}:${graine}:${i}` }));
/** Une question du jeu contre la montre. */
export const tirerEclair = (matiere, donnees, graine = graineNeuve()) => ({ ...MATIERES[matiere].eclair(hasardDe(graine), donnees), ref: `${matiere}:eclair:${graine}` });
/** Un problème du recueil, par son numéro. */
export const tirerProbleme = (n, { problemes }) => ({ ...echecs.exerciceDe(problemes[n]), ref: `echecs:probleme:${n}` });

/** L'exercice d'une référence, ou rien s'il n'existe plus dans cette version de l'app. */
export function retrouver(ref, donnees) {
  const [matiere, id, ...n] = ref.split(":"), [a, graine, rang] = n.map(Number);
  if (id === "eclair") return tirerEclair(matiere, donnees, a);
  if (id === "probleme") return donnees.problemes[a] && tirerProbleme(a, donnees);
  const unite = MATIERES[matiere].UNITES.find((u) => u.id === id);
  return unite && tirerLecon(matiere, unite, a, donnees, graine)[rang];
}
