// Un second moteur d'échecs, lent et simple, qui ne partage rien avec src/echecs.js : les tests s'en servent pour tout revérifier.
// Une position est { b: { e4: "P" }, t: "w", ep }.

const POIDS = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }, bas = (x) => x.toLowerCase(), blanche = (x) => x === x.toUpperCase();
const nom = (c, r) => (c >= 0 && c < 8 && r >= 1 && r <= 8 ? "abcdefgh"[c] + r : null), col = (s) => "abcdefgh".indexOf(s[0]), rang = (s) => Number(s[1]);
function lire(fen) {
  const [plateau, t, , ep] = fen.split(" "), b = {};
  plateau.split("/").forEach((l, i) => { let c = 0; for (const x of l) if (/\d/.test(x)) c += Number(x); else b[nom(c++, 8 - i)] = x; });
  return { b, t, ep: ep === "-" ? null : ep };
}
const autre = (t) => (t === "w" ? "b" : "w"), aLui = (x, t) => Boolean(x) && blanche(x) === (t === "w");
/** Les cases qu'une pièce attaque, occupées ou non. */
function vise(b, s) {
  const x = b[s], c = col(s), r = rang(s), l = [], droit = [[1, 0], [-1, 0], [0, 1], [0, -1]], biais = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  if (bas(x) === "p") return [nom(c - 1, r + (blanche(x) ? 1 : -1)), nom(c + 1, r + (blanche(x) ? 1 : -1))].filter(Boolean);
  if (bas(x) === "n") return [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].map(([a, d]) => nom(c + a, r + d)).filter(Boolean);
  for (const [a, d] of { r: droit, b: biais, q: [...droit, ...biais], k: [...droit, ...biais] }[bas(x)])
    for (let k = 1; k < (bas(x) === "k" ? 2 : 8); k++) { const n = nom(c + a * k, r + d * k); if (!n) break; l.push(n); if (b[n]) break; }
  return l;
}
const quiVise = (b, n, t) => Object.keys(b).filter((s) => aLui(b[s], t) && vise(b, s).includes(n));
const roi = (b, t) => Object.keys(b).find((s) => b[s] === (t === "w" ? "K" : "k"));
const enEchec = (q, t = q.t) => { const n = roi(q.b, t); return Boolean(n) && quiVise(q.b, n, autre(t)).length > 0; };
function faire(q, { de, vers, promo }) {
  const b = { ...q.b }, x = b[de];
  if (bas(x) === "p" && vers[0] !== de[0] && !b[vers]) delete b[vers[0] + de[1]];
  if (bas(x) === "k" && Math.abs(col(de) - col(vers)) === 2) { const g = vers[0] === "c"; b[(g ? "d" : "f") + de[1]] = b[(g ? "a" : "h") + de[1]]; delete b[(g ? "a" : "h") + de[1]]; }
  delete b[de];
  b[vers] = promo ? (blanche(x) ? promo.toUpperCase() : promo) : x;
  const saut = bas(x) === "p" && Math.abs(rang(de) - rang(vers)) === 2;
  return { b, t: autre(q.t), ep: saut ? nom(col(de), (rang(de) + rang(vers)) / 2) : null };
}
/** Les coups permis, sauf le roque. */
function permis(q) {
  const l = [];
  for (const de of Object.keys(q.b)) if (aLui(q.b[de], q.t)) {
    let vers = vise(q.b, de);
    if (bas(q.b[de]) === "p") {
      const s = q.t === "w" ? 1 : -1, un = nom(col(de), rang(de) + s), deux = nom(col(de), rang(de) + 2 * s);
      vers = vers.filter((n) => q.b[n] || n === q.ep);
      if (!q.b[un]) { vers.push(un); if (rang(de) === (s > 0 ? 2 : 7) && !q.b[deux]) vers.push(deux); }
    }
    for (const n of vers) if (!aLui(q.b[n], q.t)) for (const promo of bas(q.b[de]) === "p" && /[18]/.test(n[1]) ? ["q", "r", "b", "n"] : [undefined]) l.push({ de, vers: n, promo });
  }
  return l.filter((c) => !enEchec(faire(q, c), q.t));
}
const prise = (q, c) => q.b[c.vers] ?? (bas(q.b[c.de]) === "p" && c.de[0] !== c.vers[0] ? "p" : null);
const mat = (q) => enEchec(q) && !permis(q).length;
/** Une même position revient pour chaque mauvais coup : sa preuve n'est faite qu'une fois. */
const retenir = (f) => { const vu = new Map(); return (q) => { const k = JSON.stringify([q.t, q.ep, Object.entries(q.b).sort()]); if (!vu.has(k)) vu.set(k, f(q)); return vu.get(k); }; };
const mateEnUn = retenir((q) => permis(q).some((c) => mat(faire(q, c))));
/** Mat en deux coups au plus : un coup après lequel chaque réponse permet le mat. */
const mateEnDeux = retenir((q) => mateEnUn(q) || permis(q).some((c) => { const s = faire(q, c), l = permis(s); return l.length > 0 && l.every((r) => mateEnUn(faire(s, r))); }));
/** Les points gagnés sur une case, en essayant tous les ordres de reprise. */
function echange(q, c) {
  const s = faire(q, c), g = POIDS[bas(prise(q, c) ?? "k")] + (c.promo ? POIDS[c.promo] - 1 : 0);
  return g - Math.max(0, ...permis(s).filter((x) => x.vers === c.vers).map((x) => echange(s, x)));
}
const passe = (q) => ({ ...q, t: autre(q.t), ep: null });

export { POIDS, bas, blanche, nom, col, rang, lire, autre, aLui, vise, quiVise, roi, enEchec, faire, permis, prise, mat, mateEnUn, mateEnDeux, echange, passe };
