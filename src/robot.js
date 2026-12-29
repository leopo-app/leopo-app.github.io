// Le joueur d'échecs réfléchit à part, pour que l'écran ne se fige pas.
import { chercher, coupDuRobot, lireFen } from "./echecs.js";

onmessage = ({ data: { id, fen, niveau, analyse } }) => {
  const p = lireFen(fen);
  postMessage({ id, resultat: analyse ? chercher(p, { profondeur: 3, temps: 700, exact: true }) : coupDuRobot(p, niveau) });
};
