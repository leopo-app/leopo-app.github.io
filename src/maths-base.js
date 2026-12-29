// Ce que partagent les deux fichiers du cours de maths : nombres, fractions et questions à taper ou à choix.
import { T, melanger, qcm } from "./outils.js";

export const arrondi = (x) => Math.round(x * 1000) / 1000;
export const pgcd = (a, b) => (b ? pgcd(b, a % b) : a);
export const f = (n, d) => ({ f: [n, d] });
export const calcul = T("Calcule");
/** Une réponse à taper. */
export const nombre = (question, reponse, plus = {}) => ({ genre: "nombre", consigne: calcul, question, reponse: arrondi(reponse), attendu: arrondi(reponse), ...plus });
/** La même chose à choix, avec des erreurs vraisemblables. */
export const auChoix = (h, question, bonne, leurres, plus = {}) => qcm(h, { consigne: calcul, question, bonne: arrondi(bonne), leurres: melanger(h, leurres.map(arrondi).filter((x) => x !== arrondi(bonne) && (x >= 0 || bonne < 0 || plus.negatifs))), ...plus });
