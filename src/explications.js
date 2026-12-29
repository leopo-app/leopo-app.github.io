// L'explication montrée après une erreur, en maths, en musique et aux échecs.
import { MATHS } from "./explications-maths.js";
import { MUSIQUE } from "./explications-musique.js";
import { expliquerEchecs } from "./explications-echecs.js";

/** Des lignes à afficher : calculs, phrases T(…) ou suites de morceaux. « erreur » : ce qui a été joué, touché ou associé. */
export function expliquer(ex, erreur) {
  const regle = MATHS[ex.question?.cle] ?? MATHS[ex.consigne?.cle] ?? MUSIQUE[ex.consigne?.cle];
  if (!regle) return ex.consigne ? expliquerEchecs(ex, erreur) : [];
  const consigne = ex.consigne.valeurs ?? {};
  return regle(ex, ex.question?.valeurs ?? consigne, erreur, consigne);
}
