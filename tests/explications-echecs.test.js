// Chaque phrase affichée après une erreur aux échecs est revérifiée par un second moteur, lent et simple.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as e from "../src/echecs.js";
import { UNITES, LIGNES, METHODES, PIEGES, lireProblemes, exerciceDe, coupDe } from "../src/cours-echecs.js";
import { leconsDe, composer } from "../src/matieres.js";
import { expliquer } from "../src/explications.js";
import { relire } from "../src/explications-echecs.js";
import { tablePion } from "../outils/finales-de-pion.js";
import { POIDS, bas, blanche, nom, col, rang, lire, autre, aLui, vise, quiVise, roi, enEchec, faire, permis, prise, mat, mateEnUn, mateEnDeux, echange, passe } from "./moteur-simple.js";

const hasard = (g) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const problemes = lireProblemes(readFileSync(new URL("../cours/problemes-echecs.txt", import.meta.url), "utf8"));

const coupLu = ({ coup, fen }) => [lire(fen), { de: e.nomCase(coup.de), vers: e.nomCase(coup.vers), promo: coup.promotion ? " pnbrq"[coup.promotion] : undefined }];
/** Le coup est-il permis ? Renvoie la position d'avant, le coup et la position d'après. */
function verifier(x) {
  const [q, c] = coupLu(x);
  assert.ok(x.coup.roque ? !enEchec(q) : permis(q).some((y) => y.de === c.de && y.vers === c.vers && y.promo === c.promo), `coup interdit : ${JSON.stringify(c)} dans ${x.fen}`);
  return [q, c, faire(q, c)];
}
const texte = (x) => (Array.isArray(x) ? x.map(texte).join(" ").replace(/ ,/g, ",") : x?.cle ? x.cle.replace(/\{(\w+)\}/g, (_, k) => { assert.ok(x.valeurs?.[k] !== undefined, `${x.cle} : ${k}`); return texte(x.valeurs[k]); }) : x?.coup ? e.noter(e.lireFen(x.fen), x.coup, "CFTDR") : String(x));
const casesDe = (x) => texte(x).match(/\b[a-h][1-8]\b/g) ?? [];

/* ---------- Ce que chaque phrase affirme ---------- */

const GENRES = { pion: "p", cavalier: "n", fou: "b", tour: "r", dame: "q" };
let table;
const gagnee = (q) => { table ??= tablePion(); const n = (x) => e.numeroCase(Object.keys(q.b).find((s) => q.b[s] === x)); return table(n("K"), n("k"), n("P"), q.t === "b"); };
/** v : les valeurs de la phrase ; f : { avant, joue, mieux } si un coup a été joué. */
/** La position au bout des coups à imaginer. */
const imagines = (l, fen) => l.filter((x) => x.coup).reduce((q, { coup }) => faire(q, { de: e.nomCase(coup.de), vers: e.nomCase(coup.vers) }), lire(fen));
const foncee = (s) => (col(s) + rang(s)) % 2 === 1, colonnesDe = (q, f) => [..."abcdefgh"].filter((c) => f([1, 2, 3, 4, 5, 6, 7, 8].map((r) => q.b[c + r]))), points = (q, t) => Object.values(q.b).filter((x) => aLui(x, t)).reduce((s, x) => s + POIDS[bas(x)], 0);
const ouvertes = (q) => colonnesDe(q, (l) => !l.includes("P") && !l.includes("p")), demi = (q) => colonnesDe(q, (l) => !l.includes("P") && l.includes("p")), CASES = [..."abcdefgh"].flatMap((c) => [1, 2, 3, 4, 5, 6, 7, 8].map((r) => c + r));
const enJeu = (v, f) => { const b = f.avant.b, x = b[v.case], camp = blanche(x) ? "w" : "b"; return { b, camp, autre: autre(camp) }; };
const fleche = (ex) => ({ de: e.nomCase(ex.visuel.fleche[0]), vers: e.nomCase(ex.visuel.fleche[1]) });
/** Les cases qu'un pion noir attaque en avançant tout droit, tant que rien ne l'arrête. */
const chasse = (b, s) => { const l = []; for (let r = rang(s); r > 1; r--) { if (r < rang(s) && b[s[0] + r]) break; l.push(nom(col(s) - 1, r - 1), nom(col(s) + 1, r - 1)); } return l; };
/** Les pièces d'un camp, sauf le roi, que rien ne défend. */
const seules = (b, t) => Object.keys(b).filter((s) => blanche(b[s]) === (t === "w") && bas(b[s]) !== "k" && !quiVise({ ...b, [s]: t === "w" ? "p" : "P" }, s, t).length).sort();
const marquee = (ex) => e.nomCase(ex.visuel.marques[0]), dansLeCamp = (b, t, x) => Object.keys(b).filter((s) => b[s] === (t === "w" ? x.toUpperCase() : x)), avant = (b, s) => s[0] + (rang(s) + (blanche(b[s]) ? 1 : -1));
const aCote = (b, s) => dansLeCamp(b, blanche(b[s]) ? "w" : "b", "p").filter((m) => Math.abs(col(m) - col(s)) === 1), pionsVers = (b, s) => quiVise(b, avant(b, s), blanche(b[s]) ? "b" : "w").filter((m) => bas(b[m]) === "p").sort(), devance = (b, m, s) => (rang(m) - rang(s)) * (blanche(b[s]) ? 1 : -1) > 0;
const bougent = (f, ex) => { const s = ex.consigne.valeurs?.case ?? marquee(ex), l = permis(f.avant).filter((c) => c.de === s); return [false, true].map((p) => l.filter((c) => permis(faire(f.avant, c)).some((y) => y.vers === c.vers) === p).map((c) => c.vers).sort()); };
const uneSeule = (f) => { const { b } = f.avant, k = roi(b, "w"), l = quiVise(b, k, "b"); assert.equal(l.length, 1); return [b, k, l[0]]; }, unionSur = (b, k, s) => { const dame = (x) => vise({ ...b, [x]: "Q" }, x); return dame(k).filter((n) => !b[n] && dame(s).includes(n) && quiVise({ ...b, [n]: "P" }, k, "b").length === 0); };
const parPions = (b, t) => [...new Set(dansLeCamp(b, t, "p").flatMap((s) => vise(b, s)))].filter((s) => !b[s]).sort(), deuxToursDe = (b) => dansLeCamp(b, "w", "r"), PLACES = { w: { b1: "N", g1: "N", c1: "B", f1: "B" }, b: { b8: "n", g8: "n", c8: "b", f8: "b" } }, encoreLa = (b, t) => Object.entries(PLACES[t]).filter(([s, x]) => b[s] === x).map(([s]) => s).sort();
const AFFIRMATIONS = [
  [/^Un cavalier saute par-dessus les pièces : on ne peut pas bloquer/, (v, f, m, cle, ex) => { const [b, , s] = uneSeule(f); assert.equal(b[s], "n"); assert.equal(ex.attendu.cle, "Non"); }],
  [/^Il n'y a aucune case entre cette pièce et ton roi/, (v, f, m, cle, ex) => { const [b, k, s] = uneSeule(f); assert.notEqual(b[s], "n"); assert.deepEqual(unionSur(b, k, s), []); assert.ok(vise({ [k]: "K" }, k).includes(s)); assert.equal(ex.attendu.cle, "Non"); }],
  [/^Cases entre cette pièce et ton roi/, (v, f) => { const [b, k, s] = uneSeule(f); assert.ok(casesDe(v.l).length); assert.deepEqual(casesDe(v.l), unionSur(b, k, s).sort()); }],
  [/^(Coups qui bloquent l'échec|Aucune autre de tes pièces ne peut s'y placer)/, (v, f, m, cle, ex) => { const [b, k, s] = uneSeule(f), l = unionSur(b, k, s), c = permis(f.avant).filter((x) => x.de !== k && l.includes(x.vers)); if (!v.l) { assert.equal(c.length, 0); assert.equal(ex.attendu.cle, "Non"); return; } const dits = v.l.filter((x) => x?.coup).map((x) => { const [, y] = verifier(x); return y.de + y.vers; }); assert.deepEqual([...new Set(dits)].sort(), [...new Set(c.map((x) => x.de + x.vers))].sort()); assert.ok(dits.length); }],
  [/^Cases vides attaquées par les pions (blancs|noirs)/, (v, f, m) => assert.deepEqual(casesDe(v.l), parPions(f.avant.b, m[1] === "noirs" ? "b" : "w"))],
  [/^Tes deux tours ne sont ni sur la même colonne/, (v, f) => { const [x, y] = deuxToursDe(f.avant.b); assert.ok(x[0] !== y[0] && x[1] !== y[1]); }],
  [/^Entre tes deux tours, il y a/, (v, f) => { const { b } = f.avant, [x, y] = deuxToursDe(b), l = casesDe(v.l), sans = Object.fromEntries(Object.entries(b).filter(([k]) => !l.includes(k))); assert.ok(l.length && x[0] === y[0] !== (x[1] === y[1])); assert.ok(vise(sans, x).includes(y)); for (const s of l) { assert.ok(!vise({ ...sans, [s]: b[s] }, x).includes(y)); assert.ok(b[s]); } }],
  [/^Tes deux tours sont sur la même ligne et rien ne les sépare/, (v, f) => { const [x, y] = deuxToursDe(f.avant.b); assert.ok(vise(f.avant.b, x).includes(y) && vise(f.avant.b, y).includes(x)); }],
  [/^Au départ, les cavaliers (blancs|noirs) sont en (\w\d) et (\w\d), les fous \w+ en (\w\d) et (\w\d)/, (v, f, m) => { const { b } = lire(e.DEPART), t = m[1] === "blancs" ? ["N", "B"] : ["n", "b"]; assert.deepEqual([2, 3, 4, 5].map((k) => b[m[k]]), [t[0], t[0], t[1], t[1]]); }],
  [/^Encore au départ chez les (blancs|noirs)/, (v, f, m) => { assert.ok(casesDe(v.l).length); assert.deepEqual(casesDe(v.l).sort(), encoreLa(f.avant.b, m[1] === "blancs" ? "w" : "b")); }],
  [/^Aucun cavalier ni fou (blanc|noir) n'est encore/, (v, f, m) => assert.deepEqual(encoreLa(f.avant.b, m[1] === "blanc" ? "w" : "b"), [])],
  [/^Pions arriérés/, (v, f, m, cle, ex) => { const { b } = f.avant, l = dansLeCamp(b, /noirs/.test(ex.consigne.cle) ? "b" : "w", "p").filter((s) => aCote(b, s).length && aCote(b, s).every((n) => devance(b, n, s)) && pionsVers(b, s).length); assert.deepEqual(casesDe(v.l), l.sort()); }], [/^Un pion arriéré est resté derrière/, () => {}],
  [/^Il n'y a aucun pion de son camp sur les colonnes voisines/, (v, f, m, cle, ex) => assert.equal(aCote(f.avant.b, marquee(ex)).length, 0)],
  [/^Il n'est pas derrière tous ses voisins/, (v, f, m, cle, ex) => { const { b } = f.avant, s = marquee(ex), l = aCote(b, s).filter((n) => !devance(b, n, s)).sort(); assert.ok(l.length); assert.deepEqual(casesDe(v.l), l); }],
  [/^Sur les colonnes voisines, il n'y a que des pions plus avancés/, (v, f, m, cle, ex) => { const { b } = f.avant, s = marquee(ex); assert.ok(aCote(b, s).every((n) => devance(b, n, s))); assert.deepEqual(casesDe(v.l), aCote(b, s).sort()); }],
  [/^L'adversaire contrôle la case/, (v, f, m, cle, ex) => { const { b } = f.avant, s = marquee(ex); assert.equal(v.case, avant(b, s)); assert.deepEqual(casesDe(v.l), pionsVers(b, s)); assert.ok(casesDe(v.l).length); }],
  [/^Aucun pion adverse ne contrôle la case/, (v, f, m, cle, ex) => { const { b } = f.avant, s = marquee(ex); assert.equal(v.case, avant(b, s)); assert.equal(pionsVers(b, s).length, 0); }],
  [/^Pions encore sur leur rangée de départ/, (v, f, m, cle, ex) => { const t = /noirs/.test(ex.consigne.cle) ? "b" : "w"; assert.deepEqual(casesDe(v.l), dansLeCamp(f.avant.b, t, "p").filter((s) => s[1] === (t === "w" ? "2" : "7")).sort()); }],
  [/^Chacun défend les cases en diagonale/, (v, f, m, cle, ex) => { const t = /noirs/.test(ex.consigne.cle) ? "b" : "w", r = t === "w" ? "3" : "6", l = [..."abcdefgh"].map((c) => c + r).filter((s) => !dansLeCamp(f.avant.b, t, "p").some((n) => vise(f.avant.b, n).includes(s) && Math.abs(rang(n) - rang(s)) === 1)); if (ex.cases) assert.deepEqual(ex.cases.map(e.nomCase).sort(), l); else assert.equal(ex.attendu.cle === "Oui", l.includes(marquee(ex))); }],
  [/^(Cases sûres|Aucune case n'est sûre)/, (v, f, m, cle, ex) => assert.deepEqual(v.l ? casesDe(v.l) : [], bougent(f, ex)[0])], [/^Cases où elle pourrait être prise/, (v, f, m, cle, ex) => assert.deepEqual(casesDe(v.l), bougent(f, ex)[1])], [/^Une tour ou un fou ne saute jamais/, () => {}],
  [/^Voici les prises/, (v, f, m, cle, ex) => {
    const c = fleche(ex), l = v.l.filter((x) => x?.coup), pris = [0, 0]; let q = f.avant;
    assert.deepEqual([coupLu(l[0])[1].de, coupLu(l[0])[1].vers], [c.de, c.vers]);
    for (const [i, x] of l.entries()) { assert.deepEqual(coupLu(x)[0].b, q.b); assert.equal(coupLu(x)[1].vers, c.vers); pris[i % 2] += POIDS[bas(prise(q, coupLu(x)[1]))]; q = verifier(x)[2]; }
    f.pris = pris; const r = echange(f.avant, c); assert.equal(pris[0] - pris[1], r); assert.equal(ex.attendu.cle, r > 0 ? "Tu gagnes des points" : r < 0 ? "Tu perds des points" : "Personne n'y gagne");
  }],
  [/^Tu (prends|perds) : /, (v, f, m) => { if (f.pris) assert.equal(v.n, f.pris[m[1] === "prends" ? 0 : 1]); }],
  [/^L'adversaire n'a aucune bonne reprise/, (v, f, m, cle, ex) => { const c = fleche(ex), s = faire(f.avant, c); assert.ok(permis(s).filter((x) => x.vers === c.vers).every((x) => echange(s, x) <= 0)); }],
  [/^Un pion défend les deux cases/, () => { for (const s of CASES) if (rang(s) > 1 && rang(s) < 8) assert.ok(vise({ [s]: "P" }, s).every((n) => rang(n) === rang(s) + 1 && Math.abs(col(n) - col(s)) === 1)); }],
  [/^Cases oubliées/, (v, f, m, cle, ex) => { for (const n of casesDe(v.l)) assert.ok(ex.cases.map(e.nomCase).includes(n)); }],
  [/^Aucun pion blanc ne défend la case/, (v, f) => assert.ok(!quiVise(f.avant.b, v.case, "w").some((s) => f.avant.b[s] === "P"))],
  [/^Le pion noir en \{b\} peut attaquer/, (v, f) => { assert.equal(f.avant.b[v.b], "p"); assert.ok(chasse(f.avant.b, v.b).includes(v.case)); }],
  [/^Un pion blanc défend la case/, (v, f) => { const { b } = f.avant; assert.ok(quiVise(b, v.case, "w").some((s) => b[s] === "P")); assert.ok(!Object.keys(b).some((s) => b[s] === "p" && chasse(b, s).includes(v.case))); }],
  [/^Après \{coup\}, le roi noir est en échec/, (v) => assert.ok(mat(verifier(v.coup)[2]))],
  [/^Après \{coup\}, le roi noir n'est pas en échec/, (v) => { const s = verifier(v.coup)[2]; assert.ok(!enEchec(s) && !permis(s).length); }],
  [/^Après \{coup\}, les noirs peuvent encore/, (v) => { assert.deepEqual(coupLu(v.r)[0].b, verifier(v.coup)[2].b); verifier(v.r); }],
  [/^Toutes les cases autour du roi/, (v, f) => { const { b } = f.avant, k = roi(b, "b"); for (const n of vise(b, k)) { const q = { ...b }; delete q[k]; q[n] = "k"; assert.ok(aLui(b[n], "b") || quiVise(q, n, "w").length); } }],
  [/^Le roi ne peut pas aller sur une case/, (v, f) => { const { b } = f.avant, k = roi(b, "b"); for (const c of permis(f.avant)) if (c.de === k) assert.equal(quiVise(faire(f.avant, c).b, c.vers, "w").length, 0); }],
  [/^La pièce en \{case\} est défendue par/, (v, f) => { const { b, camp, autre: a } = enJeu(v, f); assert.ok(quiVise(b, v.case, a).length); assert.deepEqual(casesDe(v.l).sort(), quiVise(b, v.case, camp).sort()); assert.ok(casesDe(v.l).length); }],
  [/^La pièce en \{case\} n'est pas attaquée/, (v, f) => { const { b, autre: a } = enJeu(v, f); assert.equal(quiVise(b, v.case, a).length, 0); }],
  [/^La pièce en \{case\} est attaquée par/, (v, f, m, cle, ex) => { const { b, camp, autre: a } = enJeu(v, f); assert.equal(v.case, e.nomCase(ex.cases[0])); assert.deepEqual(casesDe(v.l).sort(), quiVise(b, v.case, a).sort()); assert.ok(casesDe(v.l).length); assert.equal(quiVise(b, v.case, camp).length, 0); }],
  [/^Aucune pièce de son camp ne la défend/, (v, f, m, cle, ex) => { const s = e.nomCase(ex.cases[0]), b = f.avant.b; assert.equal(quiVise(b, s, blanche(b[s]) ? "w" : "b").length, 0); }],
  [/^Roi blanc/, (v, f) => assert.deepEqual([v.a, v.b], [roi(f.avant.b, "w"), roi(f.avant.b, "b")])], [/^Il faut une seule case entre/, () => {}],
  [/^Ton roi doit aller en/, (v, f, m, cle, ex) => { const b = roi(f.avant.b, "b"), d = [Math.abs(col(v.case) - col(b)), Math.abs(rang(v.case) - rang(b))].sort().join(); assert.ok((/éloignée/.test(ex.consigne.cle) ? ["0,4", "0,6"] : ["0,2"]).includes(d)); assert.ok(permis(f.avant).some((c) => c.de === roi(f.avant.b, "w") && c.vers === v.case)); }],
  [/^Celui qui doit jouer est obligé/, (v, f) => { for (const t of ["w", "b"]) { const s = { ...f.avant, t }, k = roi(s.b, t), n = roi(s.b, autre(t)); for (const c of permis(s)) { assert.equal(c.de, k); assert.ok(Math.max(Math.abs(col(c.vers) - col(n)), Math.abs(rang(c.vers) - rang(n))) >= 2); } } }],
  [/^Cases possibles/, (v, f, m, cle, ex) => assert.deepEqual(v.l.split(", ").sort(), permis(f.avant).filter((c) => c.de === e.nomCase(ex.visuel.marques[0])).map((c) => c.vers).sort())],
  [/^(Pièces à prendre|Aucune pièce noire n'est à sa portée)/, (v, f, m, cle, ex) => assert.deepEqual(v?.l ? casesDe(v.l).sort() : [], permis(f.avant).filter((c) => c.de === e.nomCase(ex.visuel.marques[0]) && f.avant.b[c.vers]).map((c) => c.vers).sort())],
  [/^(Pions noirs sur cette couleur|Aucun pion noir n'est sur cette couleur)/, (v, f) => { const b = f.avant.b, k = Object.keys(b), n = k.find((s) => b[s] === "B"); assert.deepEqual(v?.l ? v.l.split(", ").sort() : [], k.filter((s) => b[s] === "p" && foncee(s) === foncee(n)).sort()); }],
  [/^Un fou garde toujours la couleur/, () => { for (const s of CASES) for (const n of vise({ [s]: "B" }, s)) assert.equal(foncee(s), foncee(n)); }],
  [/^La première lettre donne la pièce/, (v, f) => assert.equal(bas(f.avant.b[f.mieux.de]), { ...GENRES, roi: "k" }[v.piece.cle])],
  [/^Un pion n'a pas de lettre\. Quand/, (v, f) => { assert.equal(f.avant.b[f.mieux.de], "P"); assert.ok(prise(f.avant, f.mieux)); assert.equal(v.c, f.mieux.de[0]); }],
  [/^Un pion n'a pas de lettre : on/, (v, f) => { assert.equal(f.avant.b[f.mieux.de], "P"); assert.ok(!prise(f.avant, f.mieux)); }],
  [/^La case d'arrivée/, (v, f) => assert.equal(v.case, f.mieux.vers)], [/^La pièce part de/, (v, f) => assert.equal(v.case, f.mieux.de)],
  [/^Le x veut dire/, (v, f) => assert.ok(prise(f.avant, f.mieux))], [/^Le \+ veut dire/, (v, f) => assert.ok(enEchec(faire(f.avant, f.mieux)))],
  [/^La case \{case\} est (claire|foncée)/, (v, f, m) => assert.equal(foncee(v.case), m[1] === "foncée")],
  [/^Additionne le numéro/, () => { for (const s of CASES) assert.equal(foncee(s), (col(s) + 1 + rang(s)) % 2 === 0); assert.ok(foncee("a1") && !foncee("h1")); }],
  [/^Le cavalier change de couleur/, () => { for (const s of CASES) for (const n of vise({ [s]: "N" }, s)) assert.notEqual(foncee(s), foncee(n)); }],
  [/^Un fou reste toujours/, (v, f, m, cle, ex) => { const { a } = ex.consigne.valeurs, vu = new Set([a]); for (const s of vu) for (const n of vise({ [s]: "B" }, s)) vu.add(n); assert.deepEqual([...vu].sort(), CASES.filter((s) => foncee(s) === foncee(a)).sort()); }],
  [/^Points des (blancs|noirs)/, (v, f, m) => assert.equal(v.n, points(f.avant, m[1] === "blancs" ? "w" : "b"))],
  [/^Différence/, (v, f) => assert.equal(v.n, points(f.avant, "w") - points(f.avant, "b"))],
  [/^Une colonne ouverte n'a aucun/, () => {}], [/^Colonnes ouvertes/, (v, f) => assert.equal(v.l, ouvertes(f.avant).join(", "))], [/^Ici, chaque colonne/, (v, f) => assert.equal(ouvertes(f.avant).length, 0)],
  [/^Colonnes avec un pion noir/, (v, f) => assert.equal(v.l, demi(f.avant).join(", "))], [/^Chaque colonne qui a un pion noir/, (v, f) => assert.equal(demi(f.avant).length, 0)], [/^On appelle demi-ouverte/, () => {}],
  [/^Ta tour peut y aller/, (v, f) => { const [q, c] = verifier(v.coup); assert.equal(bas(q.b[c.de]), "r"); assert.ok(ouvertes(q).includes(c.vers[0])); }],
  [/^L'adversaire peut prendre (?:ton|ta) (\w+) :/, (v, f, m) => { const [q, c] = verifier(v.coup), acquis = f.joue ? echangeSimple(f) : 0; assert.equal(bas(prise(q, c)), GENRES[m[1]]); assert.ok(echange(q, c) > acquis); }],
  [/^Même si tu reprends/, (v, f) => { const [, , s] = verifier(f.precedente.valeurs.coup); assert.ok(permis(s).some((x) => x.vers === e.nomCase(f.precedente.valeurs.coup.coup.vers))); }],
  [/^\{coup\} prend une? (\w+)\./, (v, f, m) => { const [q, c] = verifier(v.coup); assert.equal(bas(prise(q, c)), GENRES[m[1]]); if (Object.keys(q.b).length > 3) assert.ok(echange(q, c) > 0); }],
  [/^(?:Même si l'adversaire reprend|L'adversaire ne peut pas reprendre)/, (v, f, m) => { const [, c, s] = verifier(f.precedente.valeurs.coup); assert.equal(permis(s).some((x) => x.vers === c.vers), m[0].startsWith("Même")); }],
  [/^Ce coup fait pat/, (v, f) => { const s = faire(f.avant, f.joue); assert.ok(!enEchec(s) && !permis(s).length); }],
  [/^L'adversaire répond \{coup\} : c'est|^\{coup\} : c'est échec et mat|^Après \{coup\}, le roi est attaqué/, (v) => assert.ok(mat(verifier(v.coup)[2]))],
  [/^L'adversaire menaçait/, (v) => { assert.ok(mat(verifier(v.menace)[2])); assert.ok(!mateEnUn(verifier(v.coup)[2])); }],
  [/^\{coup\} empêche ce mat/, (v, f) => { assert.ok(mateEnUn(faire(f.avant, f.joue))); assert.ok(!mateEnUn(verifier(v.coup)[2])); }],
  [/^Depuis \{case\}/, (v, f) => { const s = faire(f.avant, f.mieux), l = casesDe(v.l); assert.equal(v.case, f.mieux.vers); assert.ok(l.length); for (const n of l) assert.ok(vise(s.b, v.case).includes(n) && aLui(s.b[n], s.t)); }],
  [/^En bougeant/, (v, f) => { const s = faire(f.avant, f.mieux); assert.notEqual(v.case, f.mieux.vers); for (const n of casesDe(v.l)) assert.ok(vise(s.b, v.case).includes(n) && !vise(f.avant.b, v.case).includes(n)); }],
  [/^Si l'adversaire répond \{r\}/, (v, f, m, cle) => { verifier(v.r); const [q, c, s] = verifier(v.s); if (/mat\.$/.test(cle)) assert.ok(mat(s)); else assert.ok(echange(q, c) > 0); }],
  [/^Si l'adversaire répond \{coup\}, tu ne peux/, (v) => assert.ok(!mateEnUn(verifier(v.coup)[2]))],
  [/^Si l'adversaire répond \{coup\}, tu ne peux plus faire mat à temps/, (v) => assert.ok(!mateEnDeux(verifier(v.coup)[2]))],
  [/^Après \{coup\}, le mat arrive/, (v) => { for (const r of permis(verifier(v.coup)[2])) assert.ok(mateEnDeux(faire(verifier(v.coup)[2], r))); }],
  [/^La suite peut être/, (v, f) => { const l = v.l.filter((x) => x.coup); assert.equal(l.length % 2, 0); let q = faire(f.avant, f.mieux); for (const x of l) { assert.deepEqual(coupLu(x)[0].b, q.b); q = verifier(x)[2]; } assert.ok(mat(q)); assert.ok(l.length <= 4); }],
  [/^(Pions oubliés|Cases en trop)/, (v, f, m, cle, ex) => { if (/^Touche tous/.test(ex.consigne.cle)) for (const n of casesDe(v.l)) assert.equal(ex.cases.map(e.nomCase).includes(n), m[1] === "Pions oubliés"); }],
  [/^Pièces (?:noires )?qui (attaquent|défendent) cette case/, (v, f, m, cle, ex) => assert.deepEqual(casesDe(v.l).sort(), quiVise(f.avant.b, e.nomCase(ex.visuel.marques[0]), m[1] === "attaquent" ? "w" : "b").sort())],
  [/^Aucune (autre )?pièce (blanche n'attaque|noire ne défend)/, (v, f, m, cle, ex) => assert.equal(quiVise(f.avant.b, e.nomCase(ex.visuel.marques[0]), m[1] ? "b" : "w").length, 0)],
  [/^Colonnes de chaque groupe/, (v, f, m, cle, ex) => { assert.equal(v.l.split(", ").length, ex.attendu); assert.equal([...new Set(v.l.match(/[a-h]/g))].sort().join(), [...new Set(Object.keys(f.avant.b).filter((s) => f.avant.b[s] === "P").map((s) => s[0]))].sort().join()); }],
  [/^Ton coup ne met pas le roi|^Après ton coup, aucune/, (v, f) => assert.ok(!enEchec(faire(f.avant, f.joue)))],
  [/^L'adversaire peut prendre la pièce qui donne/, (v) => { const [q, c] = verifier(v.coup), k = roi(q.b, q.t); assert.ok(prise(q, c) && (quiVise(q.b, k, autre(q.t)).includes(c.vers) || c.vers === q.ep)); }],
  [/^Le roi peut encore/, (v) => { const [q, c] = verifier(v.coup); assert.equal(bas(q.b[c.de]), "k"); assert.ok(enEchec(q)); }],
  [/^L'adversaire peut bloquer/, (v) => { const [q, c] = verifier(v.coup), k = roi(q.b, q.t); assert.ok(enEchec(q) && bas(q.b[c.de]) !== "k"); assert.ok(quiVise(q.b, k, autre(q.t)).every((s) => vise(q.b, s).includes(c.vers))); }],
  [/^Après \{coup\}, tu peux faire mat/, (v) => { const s = verifier(v.coup)[2]; for (const r of permis(s)) assert.ok(mateEnUn(faire(s, r))); }],
  [/^Par exemple/, (v) => { verifier(v.r); assert.ok(mat(verifier(v.s)[2])); }],
  [/^Ton coup laisse échapper|^Ton coup laisse passer les blancs/, (v, f, m) => { const s = faire(f.avant, f.joue), blancs = m[0].includes("échapper"); assert.equal(gagnee(f.avant), blancs); assert.equal(gagnee(s), !blancs); assert.equal(f.avant.t === "w", blancs); }],
  [/^Après \{coup\}, les rois se font face/, (v) => { const s = verifier(v.coup)[2], b = roi(s.b, "w"), n = roi(s.b, "b"); assert.equal(b[0], n[0]); assert.equal(rang(n) - rang(b), 2); if (s.t === "b") assert.ok(permis(s).filter((c) => c.de === n).every((c) => rang(c.vers) >= rang(n))); else assert.ok(permis(s).filter((c) => c.de === b).every((c) => rang(c.vers) <= rang(b))); }],
  [/^Après \{coup\}, ton roi/, (v, f, m, cle) => { const s = verifier(v.coup)[2], t = autre(s.t), k = roi(s.b, t), p = Object.keys(s.b).find((x) => s.b[x] === "P"); if (/attaque/.test(cle)) assert.ok(vise(s.b, k).includes(p)); else { assert.ok(rang(k) > rang(p)); if (/barre/.test(cle)) assert.equal(k[0], p[0]); } }],
  [/^Après \{coup\}, le roi noir est trop loin/, (v) => { let s = verifier(v.coup)[2]; const p = Object.keys(s.b).find((x) => s.b[x] === "P"); assert.ok(gagnee(s)); let n = roi(s.b, "b"), r = rang(p); const but = [col(p), 8]; for (; r < 8; r++) n = nom(col(n) + Math.sign(but[0] - col(n)), rang(n) + Math.sign(8 - rang(n))); assert.ok(Math.max(Math.abs(col(n) - but[0]), 8 - rang(n)) > 1); }],
  [/^En \{case\}, ta pièce attaque le roi|^Après \{coup\}, ta pièce en \{case\}/, (v, f) => { const s = faire(f.avant, f.mieux); assert.ok(vise(s.b, v.case).includes(roi(s.b, s.t))); }],
  [/^Ce coup ne prend rien/, (v, f) => assert.ok(!prise(f.avant, f.joue))],
  [/^Ta pièce en \{a\} peut prendre|^Ton pion en \{a\} peut atteindre/, (v, f) => assert.ok(permis(f.avant).some((c) => c.de === v.a && c.vers === v.b))],
  [/^Le (petit|grand) roque se fait/, (v, f, m) => assert.equal(f.mieux.vers[0], m[1] === "petit" ? "g" : "c")],
  [/^Choisis ton roi/, (v, f) => assert.deepEqual([v.a, v.b], [f.mieux.de, f.mieux.vers])],
  [/^Ton pion va en \{case\}/, (v, f) => assert.equal(v.case, f.avant.ep)],
  [/^Ton roi a bougé/, (v, f) => assert.ok(bas(f.avant.b[f.joue.de]) === "k")],
  [/^Cette tour a bougé/, (v, f) => assert.ok(bas(f.avant.b[f.joue.de]) === "r" && /^[ah][18]$/.test(f.joue.de))],
  [/^Au bord, un cavalier/, (v, f) => assert.ok(bas(f.avant.b[f.joue.de]) === "n" && /[ah]/.test(f.joue.vers))],
  [/^Ta dame sort tôt/, (v, f) => assert.equal(bas(f.avant.b[f.joue.de]), "q")],
  [/^Ce pion du bord/, (v, f) => assert.ok(bas(f.avant.b[f.joue.de]) === "p" && /[ah]/.test(f.joue.de))],
  [/^Ce pion protège ton roi/, (v, f) => assert.ok(bas(f.avant.b[f.joue.de]) === "p" && /[fg]/.test(f.joue.de))],
  [/^\{coup\} met ton roi/, (v) => assert.ok(v.coup.coup.roque)],
  [/^\{coup\} est un échange/, (v) => { const [q, c] = verifier(v.coup); assert.equal(echange(q, c), 0); }],
  [/^Ta pièce en \{case\} était attaquée/, (v, f) => { const t = passe(f.avant), s = faire(f.avant, f.mieux); assert.ok(permis(t).some((c) => c.vers === v.case && echange(t, c) > 0)); assert.ok(!permis(s).some((c) => c.vers === f.mieux.vers && echange(s, c) > 0)); }],
  [/^\{coup\} fait entrer/, (v) => { const [q, c] = verifier(v.coup); assert.ok(/[nb]/.test(bas(q.b[c.de])) && rang(c.de) === (q.t === "w" ? 1 : 8)); }],
  [/^\{coup\} place ta tour/, (v) => { const [q, c] = verifier(v.coup); assert.ok(bas(q.b[c.de]) === "r" && /[de]/.test(c.vers)); }],
  [/^\{coup\} place un pion/, (v) => { const [q, c] = verifier(v.coup); assert.ok(bas(q.b[c.de]) === "p" && /^[de][45]$/.test(c.vers)); }],
  [/^\{coup\} surveille/, (v) => { const [, c, s] = verifier(v.coup); assert.deepEqual(casesDe(v.l), vise(s.b, c.vers).filter((n) => /^[de][45]$/.test(n)).sort()); }],
  [/^Ce pion ouvre aussi/, (v, f) => { const s = faire(f.avant, f.mieux), n = (b) => Object.keys(b).filter((x) => aLui(b[x], f.avant.t) && bas(b[x]) === "b").reduce((k, x) => k + vise(b, x).filter((y) => !aLui(b[y], f.avant.t)).length, 0); assert.ok(n(s.b) > n(f.avant.b)); }],
  [/^La pièce en \{case\} peut partir/, (v, f) => { const b = { ...f.avant.b }; delete b[v.case]; assert.ok(!enEchec({ b, t: "b" })); }],
  [/^Si la pièce en \{a\} s'en va/, (v, f) => { const b = { ...f.avant.b }; delete b[v.a]; assert.ok(!enEchec(f.avant, "b")); assert.deepEqual(quiVise(b, roi(b, "b"), "w"), [v.b]); }],
  [/^En \{case\}, il y a déjà/, (v, f) => assert.ok(blanche(f.avant.b[v.case]))],
  [/^En \{case\}, ton roi serait/, (v, f) => { const b = { ...f.avant.b }; delete b[roi(b, "w")]; b[v.case] = "K"; assert.ok(enEchec({ b, t: "w" })); }],
  [/^En \{case\}, tu peux prendre/, (v, f) => assert.ok(permis(f.avant).some((c) => c.vers === v.case) && !blanche(f.avant.b[v.case]))],
  [/^Tu es en \{case\}/, (v, f) => {
    const x = f.apres.b[v.case]; let ici = new Set([v.case]), n = 0; const b = { ...f.apres.b }; delete b[v.case];
    while (!ici.has(f.etoile) && n < 20) { n++; ici = new Set([...ici].flatMap((s) => permis({ b: { ...b, [s]: x }, t: "w" }).filter((c) => c.de === s).map((c) => c.vers))); }
    assert.equal(n, v.n);
  }],
  [/^Le roi noir est attaqué par/, (v, f) => assert.ok(vise(f.avant.b, v.case).includes(roi(f.avant.b, "b")))],
  [/^Aucune pièce n'attaque/, (v, f) => assert.ok(!enEchec(f.avant, "b"))],
  [/^Il ne peut ni fuir|^Mais les noirs n'ont aucun/, (v, f) => assert.equal(permis(f.avant).length, 0)],
  [/^Les noirs peuvent encore/, (v) => verifier(v.coup)],
  [/^Le chemin n'est pas libre/, (v, f, m, cle, ex) => assert.ok(f.avant.b[v.case] && (/petit/.test(ex.consigne.cle) ? ["f1", "g1"] : ["b1", "c1", "d1"]).includes(v.case) && ex.attendu.cle === "Non")],
  [/^Le roi passerait par/, (v, f, m, cle, ex) => assert.ok(quiVise({ ...f.avant.b, [v.case]: "K" }, v.case, "b").length && (/petit/.test(ex.consigne.cle) ? ["f1", "g1"] : ["c1", "d1"]).includes(v.case) && ex.attendu.cle === "Non")],
  [/^Le chemin est libre|^Le roi arrive à temps/, (v, f, m, cle, ex) => assert.equal(ex.attendu.cle, "Oui")],
  [/^Le roi arrive trop tard/, (v, f, m, cle, ex) => assert.equal(ex.attendu.cle, "Non")],
  [/^Le roi noir est assez près/, (v, f, m, cle, ex) => { assert.equal(ex.attendu.cle, "Non"); assert.ok(gagnee(f.avant)); }],
  [/^Voici les coups joués/, (v, f) => { let q = lire(e.DEPART); for (const x of v.l) if (x.coup) { assert.deepEqual(coupLu(x)[0].b, q.b); q = verifier(x)[2]; } assert.deepEqual(q.b, f.avant.b); }],
  [/^Coups qui donnent échec|^Aucun coup blanc ne donne échec/, (v, f, m, cle, ex) => { const l = permis(f.avant).filter((c) => enEchec(faire(f.avant, c))).map((c) => c.de + c.vers).sort(); assert.deepEqual((v.l ?? []).filter((x) => x.coup).map((x) => verifier(x)[1]).map((c) => c.de + c.vers).sort(), l); assert.equal(ex.attendu, l.length); }],
  [/^Après \{coup\}, le roi noir est attaqué par/, (v, f, m, cle, ex) => { const { b } = verifier(v.coup)[2]; assert.ok(v.l.length); assert.deepEqual(casesDe(v.l).sort(), quiVise(b, roi(b, "b"), "w").sort()); assert.equal(ex.attendu.cle, "Oui"); }],
  [/^Après \{coup\}, aucune pièce blanche/, (v, f, m, cle, ex) => { const { b } = verifier(v.coup)[2]; assert.equal(quiVise(b, roi(b, "b"), "w").length, 0); assert.equal(ex.attendu.cle, "Non"); }],
  [/^Ton roi est attaqué par/, (v, f, m, cle, ex) => { const { b } = f.avant, l = quiVise(b, roi(b, "w"), "b"); assert.ok(/^Imagine/.test(ex.consigne.cle) ? l.length : l.length === 1); assert.deepEqual(casesDe(v.l), l); if (ex.cases && !/bloquer/.test(ex.consigne.cle)) assert.deepEqual(ex.cases.map(e.nomCase), l); }],
  [/^Tu peux la prendre|^Aucun coup permis ne prend cette/, (v, f, m, cle, ex) => { const { b } = f.avant, n = quiVise(b, roi(b, "w"), "b")[0], l = permis(f.avant).filter((c) => c.vers === n).map((c) => c.de).sort(); assert.deepEqual((v?.l ?? []).filter((x) => x.coup).map((x) => verifier(x)[1].de).sort(), l); assert.equal(ex.attendu.cle, l.length ? "Oui" : "Non"); }],
  [/^Tes coups permis/, (v, f, m, cle, ex) => { const l = permis(f.avant); assert.deepEqual(v.l.filter((x) => x.coup).map((x) => verifier(x)[1]).map((c) => c.de + c.vers).sort(), l.map((c) => c.de + c.vers).sort()); assert.equal(ex.attendu, l.length); }],
  [/^De (a à d|e à h) : pions blancs/, (v, f, m) => { const n = (x) => Object.keys(f.avant.b).filter((s) => f.avant.b[s] === x && (m[1] === "a à d" ? /[a-d]/ : /[e-h]/).test(s[0])).length; assert.deepEqual([v.a, v.b], [n("P"), n("p")]); }],
  [/^Pièces clouées/, (v, f, m, cle, ex) => assert.deepEqual(casesDe(v.l).sort(), ex.cases.map(e.nomCase).sort())], [/^Une pièce est clouée si/, (v, f, m, cle, ex) => { for (const n of ex.cases) { const b = { ...f.avant.b }, t = blanche(b[e.nomCase(n)]) ? "w" : "b"; delete b[e.nomCase(n)]; assert.ok(enEchec({ b, t })); } }],
  [/^Cases sans danger pour ta dame/, (v, f, m, cle, ex) => assert.deepEqual(v.l.split(", ").sort(), ex.cases.map(e.nomCase).sort())],
  [/^En \{case\}, ton pion attaque/, (v, f, m, cle, ex) => { const { b } = f.avant, l = vise({ ...b, [v.case]: "P" }, v.case).sort(); assert.equal(v.case, e.nomCase(ex.cases[0])); assert.equal(l.length, 2); assert.deepEqual(casesDe(v.l).sort(), l); }], [/^Un pion attaque en diagonale, une case devant lui\.$/, () => {}],
  [/^La pièce en \{case\} est seule/, (v, f, m, cle, ex) => { const { b } = f.avant, l = casesDe(v.l); assert.equal(l.length, 2); assert.equal(v.case, e.nomCase(ex.cases[0])); for (const s of l) assert.deepEqual(quiVise({ ...b, [s]: "P" }, s, "b"), [v.case]); }],
  [/^Ton fou en \{case\} va sur les cases (claires|foncées)/, (v, f, m) => { const { b } = f.avant; assert.equal(b[v.case], "B"); assert.equal(foncee(v.case), m[1] === "foncées"); assert.deepEqual(casesDe(v.l).sort(), Object.keys(b).filter((s) => b[s] === "P" && foncee(s) === foncee(v.case)).sort()); }],
  [/^Le pion (blanc|noir) arrive au bout en/, (v, f, m) => { const { b } = f.avant, blanc = m[1] === "blanc", s = Object.keys(b).find((y) => b[y] === (blanc ? "P" : "p")); let r = rang(s), n = 0; while (r !== (blanc ? 8 : 1)) { r += (blanc ? 1 : -1) * (r === (blanc ? 2 : 7) ? 2 : 1); n++; } assert.equal(v.n, n); (f.arrive ??= []).push(n); }],
  [/^Sans défense/, (v, f, m, cle, ex) => assert.deepEqual(casesDe(v.l).sort(), seules(f.avant.b, /noires/.test(ex.consigne.cle) ? "b" : "w"))], [/^Ici, chaque pièce est défendue/, (v, f) => assert.deepEqual(seules(f.avant.b, "w"), [])], [/^Une pièce est défendue si/, () => {}],
  [/^Ces deux pièces forment une batterie/, (v, f, m, cle, ex) => { const { b } = f.avant, [x, y] = casesDe(v.l); assert.ok(ex.attendu ? ex.attendu.cle === "Oui" : true); for (const [s, z] of [[x, y], [y, x]]) assert.ok(vise({ [s]: b[s], ...Object.fromEntries(Object.entries(b).filter(([k]) => k !== z)) }, s).includes(z)); f.batterie = [x, y]; }],
  [/^Entre les deux, il y a/, (v, f, m, cle, ex) => { const { b } = f.avant, [x, y] = ex.visuel.marques.map(e.nomCase), l = casesDe(v.l); assert.equal(ex.attendu.cle, "Non"); assert.ok(l.length); const reine = (sans) => vise({ ...Object.fromEntries(Object.entries(b).filter(([k]) => !sans.includes(k))), [x]: "Q" }, x); assert.ok(!reine([y]).includes(y)); assert.ok(reine([y, ...l]).includes(y)); for (const s of l) assert.ok(!reine([y, ...l.filter((k) => k !== s)]).includes(y)); }],
  [/^Sur une (colonne ou une rangée|diagonale), seul/, (v, f, m, cle, ex) => { const [x, y] = (ex.cases ?? ex.visuel.marques).map(e.nomCase); assert.equal(x[0] === y[0] || x[1] === y[1], m[1] !== "diagonale"); }], [/^Ici, il y a/, (v, f, m, cle, ex) => { const { b } = f.avant, l = casesDe(v.l), droite = l[0][0] === l[1][0] || l[0][1] === l[1][1]; assert.equal(ex.attendu.cle, "Non"); assert.ok(l.some((s) => b[s] === (droite ? "B" : "R"))); }],
  [/^La case \{case\} est contrôlée par/, (v, f, m, cle, ex) => { const n = /noirs/.test(ex.consigne.cle); assert.deepEqual(casesDe(v.l).sort(), quiVise({ ...f.avant.b, [v.case]: n ? "P" : "p" }, v.case, n ? "b" : "w").sort()); }],
  [/^Cases du centre non contrôlées/, (v, f, m, cle, ex) => { const n = /noirs/.test(ex.consigne.cle); assert.deepEqual(v.l.split(", ").sort(), ["d4", "d5", "e4", "e5"].filter((s) => !quiVise({ ...f.avant.b, [s]: n ? "P" : "p" }, s, n ? "b" : "w").length)); }],
  [/^Ne compte pas les cases des rois/, (v, f, m, cle, ex) => { const { b } = f.avant, l = v.l.split(", "); assert.equal(l.length, ex.attendu); let s = [roi(b, "w"), ...l, roi(b, "b")]; for (let i = 1; i < s.length; i++) assert.ok(Math.abs(col(s[i]) - col(s[i - 1])) + Math.abs(rang(s[i]) - rang(s[i - 1])) === 1); }],
  [/^Il faut trois ou cinq cases/, () => {}], [/^Cases entre les deux rois/, (v, f, m, cle, ex) => { const { b } = f.avant, [x, y] = [roi(b, "w"), roi(b, "b")]; assert.ok(x[0] === y[0] || x[1] === y[1]); assert.equal(v.n, Math.abs(col(x) - col(y)) + Math.abs(rang(x) - rang(y)) - 1); assert.equal(ex.attendu.cle === "Oui", v.n === 3 || v.n === 5); }],
  [/^Les deux rois ne sont ni/, (v, f, m, cle, ex) => { const { b } = f.avant, [x, y] = [roi(b, "w"), roi(b, "b")]; assert.ok(x[0] !== y[0] && x[1] !== y[1]); assert.equal(ex.attendu.cle, "Non"); }],
  [/^Les deux nombres sont égaux : celui/, (v, f) => assert.ok(f.arrive.length === 2 && f.arrive[0] === f.arrive[1])], [/^Depuis sa case de départ, un pion/, (v, f) => { const { b } = f.avant; assert.ok(Object.keys(b).some((s) => (b[s] === "P" && s[1] === "2") || (b[s] === "p" && s[1] === "7"))); }],
  [/^À la fin, aucune pièce noire/, (v, f) => assert.ok(!enEchec(f.avant, "w"))], [/^Compte les points après/, () => {}],
  [/^Un chemin possible/, (v, f, m, cle, ex) => { if (/ton roi/.test(ex.consigne.cle)) { const l = v.l.split(" → "); let q = { ...f.avant, t: "w" }; assert.equal(l[0], roi(q.b, "w")); for (let i = 1; i < l.length; i++) { assert.ok(permis(q).some((c) => c.de === l[i - 1] && c.vers === l[i])); q = { ...faire(q, { de: l[i - 1], vers: l[i] }), t: "w" }; } assert.equal(l.at(-1), e.nomCase(ex.visuel.marques[0])); assert.equal(l.length - 1, ex.attendu); return; } if (/pions ne bougent/.test(ex.consigne.cle)) { const l = v.l.split(" → "), b = { ...f.avant.b }, x = b[l[0]]; assert.equal(x, /tour/.test(ex.consigne.cle) ? "R" : "B"); delete b[l[0]]; l.slice(1).forEach((s, i) => assert.ok(!b[s] && vise({ ...b, [l[i]]: x }, l[i]).includes(s))); assert.equal(l.at(-1), e.nomCase(ex.visuel.marques[0])); assert.equal(l.length - 1, ex.attendu); return; } const l = v.l.split(" → "), sauts = (s) => vise({ [s]: "N" }, s); l.slice(1).forEach((s, i) => assert.ok(sauts(l[i]).includes(s))); assert.equal(f.avant.b[l[0]], "N"); assert.equal(l.at(-1), /minimum/.test(ex.consigne.cle) ? e.nomCase(ex.visuel.marques[0]) : ex.attendu); assert.equal(l.length - 1, /minimum/.test(ex.consigne.cle) ? ex.attendu : 2); }],
  [/^Une case de la même couleur demande|^Après deux coups, le cavalier/, () => { for (const s of CASES) for (const n of vise({ [s]: "N" }, s)) assert.notEqual(foncee(s), foncee(n)); }],
  [/^Le pion noir vient d'avancer de deux/, (v, f, m, cle, ex) => assert.ok(f.avant.ep && ex.attendu.cle === "Oui")],
  [/^Le pion noir n'a avancé que/, (v, f, m, cle, ex) => assert.ok(!f.avant.ep && ex.attendu.cle === "Non")],
];
/** Ce que le coup joué a déjà rapporté, avant la réponse. */
const echangeSimple = ({ avant, joue }) => POIDS[bas(prise(avant, joue) ?? "k")] + (joue.promo ? POIDS[joue.promo] - 1 : 0);
const vues = new Set(), dites = new Set();
function controler(ex, erreur, lignes, ou) {
  assert.ok(lignes.length >= 1 && lignes.length <= 6, `${ou} : ${lignes.length} lignes`);
  const fen = ex.visuel?.fen ?? (erreur?.p ? e.ecrireFen(erreur.p) : ex.fen), lu = (c) => c && coupLu({ coup: c, fen })[1], choisi = erreur?.choisi?.coup;
  const f = ex.genre === "ech-etoile" ? { avant: lire(ex.fen), apres: lire(fen), etoile: e.nomCase(ex.etoile) } : { avant: fen && (ex.consigne?.valeurs?.l?.[0]?.coup ? imagines(ex.consigne.valeurs.l, fen) : lire(fen)), joue: lu(erreur?.coup ?? choisi), mieux: lu(erreur?.mieux ?? ex.attendu?.coup) };
  for (const [i, l] of lignes.entries()) {
    const t = texte(l);
    assert.doesNotMatch(t, /undefined|NaN|Infinity|\[object|\{|\bnull\b/, `${ou} → ${t}`);
    assert.equal(lignes.map(texte).indexOf(t), i, `${ou} : ligne répétée « ${t} »`);
    if (!l.cle) { assert.match(t, /^\d( \+ \d)+ = \d+$/); assert.equal(t.split(" = ")[0].split(" + ").reduce((a, b) => a + Number(b), 0), ex.attendu); continue; }
    dites.add(l.cle);
    f.precedente = lignes[i - 1];
    for (const [motif, preuve] of AFFIRMATIONS) { const m = l.cle.match(motif); if (m) { vues.add(motif); try { preuve(l.valeurs ?? {}, f, m, l.cle, ex); } catch (x) { x.message = `${ou}\n${fen} : ${lignes.map(texte).join(" ¦ ")}\n→ ${t}\n${x.message}`; throw x; } } }
  }
}

/* ---------- Des erreurs de toutes sortes ---------- */

const TOUT = Boolean(process.env.TOUT), [PART, PARTS] = (process.env.PART ?? "0/1").split("/").map(Number);
/** Quelques éléments pris au hasard, ou tous avec TOUT=1 (à couper en parts : PART=0/8). */
const choix = (l, n, h) => (TOUT || l.length <= n ? l : Array.from({ length: n }, () => l[Math.floor(h() * l.length)]));
function convient(ex, p, reste) {
  const mats = ex.but === "mat" ? e.matsEn(p, reste) : [];
  return (c) => { const q = e.jouer(p, c); return { prise: () => Boolean(c.prise), echec: () => e.enEchec(q), roque: () => c.roque === ex.cote, promotion: () => c.promotion === e.DAME, enPassant: () => Boolean(c.enPassant), mat: () => mats.some((m) => m.de === c.de && m.vers === c.vers && m.promotion === c.promotion), exact: () => ex.coups.some(([de, vers]) => de === c.de && vers === c.vers) || e.situation(q) === "mat" }[ex.but](); };
}
function* erreursDe(ex, h, n = 3) {
  if (ex.genre === "qcm") for (const [i, choisi] of ex.options.entries()) { if (i !== ex.bonne) yield { choisi }; }
  else if (ex.genre === "ech-coup") {
    const p = e.lireFen(ex.fen), reste = ex.n ?? 1, bon = convient(ex, p, reste), l = e.coupsLegaux(p), mieux = l.find(bon);
    for (const coup of choix(l.filter((c) => !bon(c)), n, h)) yield { p, coup, mieux, reste };
  } else if (ex.genre === "ech-cases") {
    const autres = [...Array(64).keys()].filter((x) => !ex.cases.includes(x)), une = ex.cases.length === 1;
    for (const x of choix(autres, n, h)) yield { oublis: une ? ex.cases : ex.cases.filter(() => h() < 0.5), enTrop: [x] };
    if (!une) yield { oublis: ex.cases.slice(1), enTrop: [] };
  } else if (ex.genre === "ech-etoile") {
    let p = e.lireFen(ex.fen), de = ex.depart;
    for (let i = 0; i < ex.coups; i++) { const l = e.coupsLegaux(p).filter((c) => c.de === de && c.vers !== ex.etoile); if (!l.length) return; const c = l[Math.floor(h() * l.length)]; p = { ...e.jouer(p, c), trait: 1 }; de = c.vers; }
    yield { p, de };
  } else if (ex.genre === "ech-ligne") {
    let p = e.lireFen(ex.fen);
    for (const x of ex.coups) { const mieux = coupDe(p, x); if (p.trait === ex.camp) for (const coup of choix(e.coupsLegaux(p).filter((c) => c.de !== mieux.de || c.vers !== mieux.vers), n, h)) yield { p, coup, mieux }; p = e.jouer(p, mieux); }
  }
}
const passer = (ex, h, ou, n) => { let k = 0; for (const erreur of erreursDe(ex, h, n)) { controler(ex, erreur, expliquer(ex, erreur), ou); k++; } return k; };

test("échecs : chaque leçon explique ses erreurs, et tout ce qu'elle dit est vrai", () => {
  let n = 0, k = 0;
  for (const u of UNITES) for (const l of leconsDe(u)) for (let g = 0; g < 3; g++) if (k++ % PARTS === PART) for (const [i, ex] of composer(u, l, { problemes }, hasard(g * 97 + 5)).entries()) n += passer(ex, hasard(g * 31 + i), `${u.id} ${l.niveau} ${g} ${i}`, 2);
  assert.ok(n > 2000 / PARTS, String(n));
});

test("échecs : les problèmes du recueil, avec de mauvais coups pris au hasard", () => {
  let n = 0;
  for (const [i, x] of problemes.entries()) if (i % PARTS === PART) n += passer(exerciceDe(x), hasard(i), `${x.theme} ${i}`, 2);
  assert.ok(n > 2000 / PARTS, String(n));
});

test("échecs : toutes les suites d'ouverture, les pièges et les finales de tours", () => {
  const lignes = [...Object.values(LIGNES).flatMap(([nomme, camp, , suites]) => suites.map((s) => [{ cle: "Joue cette ouverture : {nom}", valeurs: { nom: { cle: nomme } } }, camp, s, e.DEPART])),
    ...PIEGES.map(([camp, s, consigne]) => [consigne, camp, s, e.DEPART]), ...METHODES.map(([fen, camp, s, consigne]) => [consigne, camp, s, fen])];
  let n = 0;
  for (const [i, [consigne, camp, suite, fen]] of lignes.entries()) n += passer({ genre: "ech-ligne", consigne, camp, coups: suite.split(" "), fen }, hasard(i), suite, 3);
  assert.ok(n > 500, String(n));
});

test("échecs : pourquoi on ne peut pas roquer", () => {
  for (const [cote, fen, dit] of [["petit", "4k3/8/b7/8/8/8/PPP2PPP/R3K2R w KQ - 0 1", /passerait par f1/], ["grand", "3rk3/8/8/8/8/8/PPP2PPP/R3K2R w KQ - 0 1", /passerait par d1/], ["petit", "4k3/8/8/8/8/8/PPP2PPP/R3K1NR w KQ - 0 1", /une pièce en g1/]]) {
    const ex = { genre: "qcm", consigne: { cle: `Les blancs peuvent-ils faire le ${cote} roque ?` }, visuel: { fen }, options: [{ cle: "Oui" }, { cle: "Non" }], bonne: 1, attendu: { cle: "Non" } }, lignes = expliquer(ex, { choisi: { cle: "Oui" } });
    assert.match(texte(lignes), dit);
    controler(ex, { choisi: { cle: "Oui" } }, lignes, fen);
  }
});

test("échecs : la fin d'une finale manquée dit pourquoi", () => {
  const ex = { genre: "ech-finale", consigne: { cle: "Fais échec et mat au roi noir, sans le mettre pat" } }, dire = (fen, fin) => expliquer(ex, { p: e.lireFen(fen), fin }).map(texte).join(" ");
  assert.match(dire("7k/5Q2/8/8/8/8/8/K7 b - - 0 1", "pat"), /pas en échec, mais il n'a plus de case/);
  assert.match(dire("8/8/4k3/8/8/8/8/K7 w - - 0 1", "nulle"), /pour faire mat : (?:roi, roi)\./);
  assert.match(dire("8/8/4k3/8/8/8/8/K6R w - - 0 1", "coups"), /^Les 40 coups sont passés/);
});

test("échecs : la relecture d'une partie n'invente rien", () => {
  let n = 0;
  for (let g = 0; g < 25; g++) {
    const h = hasard(g + 900); let p = e.lireFen(e.DEPART);
    for (let i = 0; i < 40 && e.situation(p) !== "mat" && e.coupsLegaux(p).length; i++) {
      const l = e.coupsLegaux(p), coup = l[Math.floor(h() * l.length)], mieux = i % 4 === 3 ? e.chercher(p, { profondeur: 1 })[0].coup : null;
      if (mieux && (mieux.de !== coup.de || mieux.vers !== coup.vers)) { const x = relire(p, coup, mieux); if (x.length) { controler({ consigne: { cle: "" } }, { p, coup, mieux }, x, `partie ${g} coup ${i}`); n++; } }
      p = e.jouer(p, coup);
    }
  }
  assert.ok(n > 80, String(n));
});

test("échecs : toutes les preuves ont servi", { skip: PARTS > 1 }, () => assert.deepEqual(AFFIRMATIONS.map(([m]) => String(m)).filter((_, i) => !vues.has(AFFIRMATIONS[i][0])), []));
