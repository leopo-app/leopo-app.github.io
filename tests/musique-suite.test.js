// Tempo, nuances, instruments et harmonie : chaque réponse est refaite par un autre chemin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/musique.js";
import { SECTIONS_SUITE } from "../src/musique-suite.js";
import { hasardDe } from "../src/outils.js";

const pc = (n) => ((n % 12) + 12) % 12, ecarts = (l) => l.slice(1).map((n, i) => n - l[i]).join();
/** Les durées en doubles croches. */
const DUREE = { blanche: 8, noire: 4, croche: 2, "double-croche": 1, soupir: 4, "noire-pointee": 6 }, NOM = { Blanche: "blanche", Noire: "noire", Croche: "croche", "Double croche": "double-croche" };
const total = (x) => x.visuel.figures.reduce((s, k) => s + DUREE[k], 0);
const VITESSES = "Largo Adagio Andante Allegro Presto".split(" "), FORCES = "pp p mp mf f ff".split(" ");
const SENS = { Largo: "Très lent", Adagio: "Lent", Andante: "Tranquille, comme en marchant", Allegro: "Vif", Presto: "Très vite", pp: "Très doux", p: "Doux", mp: "Moyennement doux", mf: "Moyennement fort", f: "Fort", ff: "Très fort", accelerando: "De plus en plus vite", ritardando: "De plus en plus lentement", crescendo: "De plus en plus fort", diminuendo: "De plus en plus doux" };
const FAMILLE = {}; for (const [f, l] of [["Les cordes", "Violon,Violoncelle,Contrebasse,Guitare,Harpe"], ["Les bois", "Flûte,Clarinette,Hautbois,Saxophone,Basson"], ["Les cuivres", "Trompette,Trombone,Cor d'harmonie,Tuba"], ["Les percussions", "Tambour,Xylophone,Cymbales,Timbales"]]) for (const x of l.split(",")) FAMILLE[x] = f;
const plusLoin = (liste, sens) => (x) => (o) => x.options.every((y) => y === o || (liste.indexOf(o) - liste.indexOf(y)) * sens > 0);
/** Les notes d'une gamme et d'un accord, par quintes empilées : le septième degré harmonique et la note bleue sont posés à part. */
const base = (g) => g.valeurs.note.note, majeure = (r) => [0, 7, 2, 9, 4, 11, 5].map((k) => pc(r + k));
const accord = (a) => { const r = base(a), m = /mineur/.test(a.cle); return [r, r + (m ? 3 : 4), r + 7].map(pc).join(); };
/** L'accord d'un degré : une note sur deux de la gamme, à partir de ce degré. */
const surDegre = (g, d) => { const l = majeure(base(g)).sort((a, b) => pc(a - base(g)) - pc(b - base(g))), k = { I: 0, II: 1, IV: 3, V: 4, VI: 5 }[d]; return [0, 2, 4].map((x) => l[(k + x) % 7]).join(); };
const blues = (g) => { const r = base(g); return [0, 3, 5, 6, 7, 10].map((k) => pc(r + k)); };
const harmonique = (g) => { const r = base(g); return [...majeure(r + 3).filter((n) => n !== pc(r + 10)), pc(r + 11)]; }; // la majeure trois demi-tons plus haut, puis la septième montée
const pareil = (a, b) => [...new Set(a)].sort().join() === [...new Set(b)].sort().join(), monte = (l) => l.every((n, i) => !i || n > l[i - 1]);

const REGLES = [
  [/^Comment s'appelle/, (x) => (o) => NOM[o.cle] === x.visuel.figures[0]], [/^Combien de temps/, (x) => (o) => o * 4 === total(x)], [/^Combien de doubles croches/, (x) => (o) => o === total(x)],
  [/combien de noires/, (x, v) => (o) => `${o}/4` === v.m], [/combien de croches/, (x, v) => (o) => { const [a, b] = v.m.split("/"); return o * 2 === a * { 2: 8, 4: 4, 8: 2 }[b]; }],
  [/^Que compte/, (x, v) => (o) => ({ "Des blanches": "2", "Des noires": "4", "Des croches": "8" })[o.cle] === v.m.split("/")[1]], [/^Quelle mesure/, (x) => (o) => Number(o.split("/")[0]) * 4 === total(x) && o.endsWith("/4")],
  [/que veut dire/, (x, v) => (o) => o.cle === SENS[v.mot]], [/la plus rapide/, plusLoin(VITESSES, 1)], [/la plus lente/, plusLoin(VITESSES, -1)], [/est la plus forte/, plusLoin(FORCES, 1)], [/est la plus douce/, plusLoin(FORCES, -1)],
  [/un peu plus forte/, (x, v) => (o) => FORCES.indexOf(o) === FORCES.indexOf(v.mot) + 1], [/un peu plus douce/, (x, v) => (o) => FORCES.indexOf(o) === FORCES.indexOf(v.mot) - 1],
  [/^Le métronome/, (x, v) => (o) => Math.abs((o / 60) * v.n - v.k) < 1e-9],
  [/^À quelle famille/, (x, v) => (o) => FAMILLE[v.nom.cle] === o.cle], [/^Quel instrument appartient/, (x, v) => (o) => FAMILLE[o.cle] === v.famille.cle], [/^Quel instrument n'est pas/, (x) => (o) => x.options.filter((y) => FAMILLE[y.cle] === FAMILLE[o.cle]).length === 1],
  [/^Joue la gamme/, (x, v) => monte(x.notes) && x.notes.at(-1) - x.notes[0] === 12 && x.notes[0] === base(v.gamme) && pareil(x.notes.map(pc), (/blues/.test(v.gamme.cle) ? blues : harmonique)(v.gamme)) && x.notes.length === (/blues/.test(v.gamme.cle) ? 7 : 8)],
  [/^Quelle est la septième note/, (x, v) => (o) => pc(o.note) === pc(base(v.gamme) - 1)], [/^Écoute cette gamme mineure/, (x) => (o) => (o.cle === "Harmonique") === (ecarts(x.ecoute) === "2,1,2,2,1,3,1") && ["2,1,2,2,1,3,1", "2,1,2,2,1,2,2"].includes(ecarts(x.ecoute))],
  [/^Quelle est la note bleue/, (x, v) => (o) => pc(o.note - base(v.gamme)) === 6], [/^Écoute cette gamme\. /, (x) => (o) => ecarts(x.ecoute) === { Blues: "3,2,1,1,3,2", Majeure: "2,2,1,2,2,2,1" }[o.cle]],
  [/^Quelle note manque/, (x, v) => (o) => { const l = x.visuel.notes.map((n) => pc((n ?? o).note)); return x.visuel.notes.filter((n) => !n).length === 1 && pareil(l, blues(v.gamme)); }],
  [/quel est l'accord du degré/, (x, v) => (o) => accord(o) === surDegre(v.gamme, v.d)], [/quel degré porte/, (x, v) => (o) => surDegre(v.gamme, o) === accord(v.accord)], [/joue l'accord du degré/, (x, v) => x.notes.map(pc).join() === surDegre(v.gamme, v.d) && monte(x.notes)],
  [/la fin la plus nette/, (x, v) => (o) => accord(o[0]) === surDegre(v.gamme, "V") && accord(o[2]) === surDegre(v.gamme, "I")],
  [/^Joue ces accords/, (x) => { const l = x.titre.filter((y) => y !== "→"); return l.length * 3 === x.notes.length && l.every((a, i) => accord(a) === x.notes.slice(i * 3, i * 3 + 3).map(pc).join()) && accord(l[0]) === accord(l.at(-1)) && accord(l.at(-2)) === surDegre(l[0], "V"); }],
  [/^Écoute cette suite/, (x) => (o) => { const joue = (l) => l.map(pc).join(); assert.equal(joue(x.ecoute[0]), surDegre(x.gamme, "I")); assert.equal(joue(x.ecoute.at(-1)), accord(x.dernier)); return joue(x.ecoute.at(-1)) === surDegre(x.gamme, o.cle === "Oui" ? "I" : "V"); }],
];

for (const [section, unites] of SECTIONS_SUITE) test(`${section} : chaque réponse est juste, et la seule`, () => {
  let n = 0;
  for (const [id] of unites) for (let niveau = 0; niveau < 4; niveau++) for (let g = 0; g < 60; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 151 + niveau));
    assert.equal(l.length, 8, `${id} ${niveau} ${g}`);
    for (const x of l) {
      const texte = `${id} ${niveau} ${JSON.stringify(x)}`, regle = REGLES.find(([m]) => m.test(x.consigne.cle));
      assert.ok(regle, texte);
      const juge = regle[1](x, x.consigne.valeurs);
      if (typeof juge !== "function") assert.ok(juge, texte);
      else { assert.ok(x.options.length > 1, texte); assert.deepEqual(x.options.map((o) => Boolean(juge(o))), x.options.map((_, i) => i === x.bonne), texte); }
      n++;
    }
  }
  assert.ok(n > 3500, String(n));
});
