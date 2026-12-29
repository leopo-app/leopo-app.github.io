// Roi et pion contre roi : le résultat exact de chaque position, trouvé en remontant depuis les fins de partie.
// Sert à fabriquer et à vérifier les problèmes de finales ; l'app elle-même n'en a pas besoin.
const VOISINS = Array.from({ length: 64 }, (_, n) => {
  const l = [];
  for (let r = -1; r <= 1; r++) for (let c = -1; c <= 1; c++) {
    const y = (n >> 3) + r, x = (n % 8) + c;
    if ((r || c) && y >= 0 && y < 8 && x >= 0 && x < 8) l.push(y * 8 + x);
  }
  return l;
});
const pris = (p) => [p % 8 ? p - 9 : -1, p % 8 < 7 ? p - 7 : -1];
const cle = (b, n, p, noirs) => ((b * 64 + n) * 64 + p) * 2 + (noirs ? 1 : 0);

/** gagne(roiBlanc, roiNoir, pionBlanc, noirsAuTrait) : les blancs gagnent-ils avec le meilleur jeu ? */
export function tablePion() {
  const gain = new Uint8Array(64 ** 3 * 2);
  const possible = (b, n, p, noirs) => b !== n && b !== p && n !== p && !VOISINS[b].includes(n) && (noirs || !pris(p).includes(n));
  let change = true;
  while (change) {
    change = false;
    for (let p = 8; p < 56; p++) for (let b = 0; b < 64; b++) for (let n = 0; n < 64; n++) for (const noirs of [false, true]) {
      const k = cle(b, n, p, noirs);
      if (gain[k] || !possible(b, n, p, noirs)) continue;
      let ok;
      if (noirs) {
        const coups = VOISINS[n].filter((x) => x !== b && !VOISINS[b].includes(x) && !pris(p).includes(x));
        ok = coups.length > 0 && coups.every((x) => x !== p && gain[cle(b, x, p, false)]);
        if (!coups.length) ok = false; // pat : un pion seul ne mate jamais ici
      } else {
        ok = VOISINS[b].some((x) => x !== n && x !== p && !VOISINS[n].includes(x) && gain[cle(x, n, p, true)]);
        const a = p - 8;
        if (!ok && a !== b && a !== n) {
          if (a < 8) {
            // Le pion devient dame (ou tour, contre le pat) : gagné si le roi noir ne peut pas la prendre tout de suite.
            ok = !VOISINS[n].includes(a) || VOISINS[b].includes(a);
          } else ok = Boolean(gain[cle(b, n, a, true)]) || (p >= 48 && a - 8 !== b && a - 8 !== n && Boolean(gain[cle(b, n, a - 8, true)]));
        }
      }
      if (ok) { gain[k] = 1; change = true; }
    }
  }
  return (b, n, p, noirs) => Boolean(gain[cle(b, n, p, noirs)]);
}
