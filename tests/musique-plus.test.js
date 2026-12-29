// Rythme, clé de fa, armures, intervalles et accords : chaque réponse est refaite par un autre chemin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES, nomNote } from "../src/musique.js";
import { SECTIONS_PLUS } from "../src/musique-plus.js";
import { expliquer } from "../src/explications.js";
import { hasardDe } from "../src/outils.js";

/** Les durées en doubles croches, pour compter sans virgule. */
const DUREE = { ronde: 16, blanche: 8, noire: 4, croche: 2, pause: 16, "demi-pause": 8, soupir: 4, "demi-soupir": 2, "blanche-pointee": 12, "noire-pointee": 6 };
const NOM = { blanche: "blanche", noire: "noire", croche: "croche", Ronde: "ronde", Blanche: "blanche", Noire: "noire", Croche: "croche", Pause: "pause", "Demi-pause": "demi-pause", Soupir: "soupir", "Demi-soupir": "demi-soupir", "Blanche pointée": "blanche-pointee", "Noire pointée": "noire-pointee" };
const total = (l) => l.reduce((s, x) => s + DUREE[x], 0), pc = (n) => ((n % 12) + 12) % 12;
const LETTRES = ["do", "ré", "mi", "fa", "sol", "la", "si"], nom = (n) => nomNote(n.note, "fr", n.bemols);
/** Une gamme par quintes empilées ; la mineure est lue comme la majeure trois demi-tons plus haut. */
const gamme = (g) => { const r = g.valeurs.note.note + (/mineur/.test(g.cle) ? 3 : 0); return new Set([-1, 0, 1, 2, 3, 4, 5].map((k) => pc(r + 7 * k))); };
const noires = (g) => [...gamme(g)].filter((n) => [1, 3, 6, 8, 10].includes(n)), pareil = (a, b) => [...a].sort().join() === [...b].sort().join();
const notesDe = (l) => l.filter((x) => x !== ",");
const joues = (x) => x.temps.map((t) => t * 4), dits = (o) => notesDe(o).map((k) => DUREE[NOM[k.cle]]);
/** L'oreille compare les écarts entre les débuts, sans connaître la vitesse. */
const oreille = (l) => l.slice(0, -1).map((d) => d / l[0]).join();
const ACCORDS = { majeur: "4,3", mineur: "3,4", diminué: "3,3", augmenté: "4,4" }, pas = (l) => `${l[1] - l[0]},${l[2] - l[1]}`;
const ECART = { "Un demi-ton": 1, "Un ton": 2, "Deux tons": 4, "Une octave": 12 }, INTERVALLE = { Seconde: 2, Tierce: 4, Quarte: 5, Quinte: 7, Octave: 12 };

const REGLES = [
  [/^Comment s'appelle/, (x) => (o) => NOM[o.cle] === x.visuel.figures[0]], [/^Combien de temps (dure|y a-t-il)/, (x) => (o) => o * 4 === total(x.visuel.figures)],
  [/^Combien de temps manque/, (x, v) => (o) => total(x.visuel.figures) + o * 4 === v.n * 4], [/^Quelle note complète/, (x, v) => (o) => total(x.visuel.figures) + DUREE[NOM[o.cle]] === v.n * 4],
  [/^Combien de mesures/, (x, v) => { // aucune figure ne passe d'une mesure à l'autre
    let t = 0; for (const f of x.visuel.figures) { assert.ok((t % (v.n * 4)) + DUREE[f] <= v.n * 4); t += DUREE[f]; } return (o) => o * v.n * 4 === t; }],
  [/^Écoute. Combien de notes/, (x) => (o) => o === x.ecoute.length && x.temps.length === o], [/^Écoute. Quel rythme/, (x) => (o) => oreille(dits(o)) === oreille(joues(x))],
  [/^Écoute. Est-ce/, (x) => (o) => (o.cle === "Oui") === (oreille(x.visuel.figures.map((f) => DUREE[f])) === oreille(joues(x)))],
  [/^Quelle est cette note/, (x) => { assert.equal(x.visuel.cle, "fa"); return (o) => pc(o.note) === pc(x.visuel.notes[0]); }], [/^Joue ce qui est écrit/, (x) => x.cle === "fa" && x.afficher === "portee"],
  [/^Combien de dièses/, (x, v) => (o) => o === noires(v.gamme).length && !v.gamme.valeurs.note.bemols], [/^Combien de bémols/, (x, v) => (o) => o === noires(v.gamme).length && v.gamme.valeurs.note.bemols],
  [/nombre de (dièses|bémols)/, (x, v) => (o) => noires(o).length === v.n && Boolean(o.valeurs.note.bemols) === /bémols/.test(x.consigne.cle)],
  [/^Quelles touches noires/, (x, v) => (o) => pareil(notesDe(o).map((n) => pc(n.note)), noires(v.gamme))],
  [/a les mêmes notes que/, (x, v) => (o) => pareil(gamme(o), gamme(v.gamme))], [/^Joue la gamme/, (x, v) => pareil(new Set(x.notes.map(pc)), gamme(v.gamme)) && x.notes.length === 8 && x.notes[0] === v.gamme.valeurs.note.note && x.notes.every((n, i) => !i || n > x.notes[i - 1])],
  [/^Cette tierce/, (x) => (o) => (o.cle === "Majeure" ? 4 : 3) === x.visuel.marques[1] - x.visuel.marques[0]], [/^Écoute cette tierce/, (x) => (o) => { const [a, b] = x.ecoute.at(-1); return (o.cle === "Majeure" ? 4 : 3) === b - a; }],
  [/une tierce (majeure|mineure) au-dessus/, (x, v) => x.notes[0] - v.note.note === (/majeure/.test(x.consigne.cle) ? 4 : 3) && (LETTRES.indexOf(nom({ note: x.notes[0], bemols: x.bemols }).replace(/[♯♭]/, "")) - LETTRES.indexOf(nom(v.note)) + 7) % 7 === 2],
  [/^Écoute ces deux notes/, (x) => (o) => INTERVALLE[o.cle] === x.ecoute[1] - x.ecoute[0]], [/^Écoute, puis rejoue/, (x) => x.notes.length === 2 && Object.values(INTERVALLE).includes(x.notes[1] - x.notes[0])],
  [/^Quel genre d'accord/, (x) => (o) => ACCORDS[o.cle.toLowerCase()] === pas(x.visuel.marques)], [/^Écoute cet accord/, (x) => (o) => ACCORDS[o.cle.toLowerCase()] === pas(x.ecoute.at(-1))],
  [/^Joue cet accord/, (x, v) => pas(x.notes) === ACCORDS[v.accord.cle.split(" ")[1]] && x.notes[0] === v.accord.valeurs.note.note && x.notes.every((n, i) => !i || (LETTRES.indexOf(nom({ note: n, bemols: x.bemols }).replace(/[♯♭]/, "")) - LETTRES.indexOf(nom({ note: x.notes[i - 1], bemols: x.bemols }).replace(/[♯♭]/, "")) + 7) % 7 === 2)],
  [/^De combien/, (x) => (o) => { const [a, , b] = x.question.map((l) => (Array.isArray(l) ? notesDe(l) : l)); return a.every((n, i) => b[i].note - n.note === ECART[o.cle]); }],
  [/^Joue ces notes (.+) plus (haut|bas)$/, (x, v, [, d, sens]) => notesDe(x.titre).every((n, i) => x.notes[i] - n.note === ECART[d.replace("u", "U")] * (sens === "bas" ? -1 : 1)) && x.notes.length === notesDe(x.titre).length],
];

for (const [section, unites] of SECTIONS_PLUS) test(`${section} : chaque réponse est juste, et la seule`, () => {
  let n = 0;
  for (const [id] of unites) for (let niveau = 0; niveau < 4; niveau++) for (let g = 0; g < 60; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 137 + niveau));
    assert.equal(l.length, 8, id);
    for (const x of l) {
      const texte = `${id} ${niveau} ${JSON.stringify(x)}`, regle = REGLES.find(([m]) => m.test(x.consigne.cle));
      assert.ok(regle, texte);
      const juge = regle[1](x, x.consigne.valeurs, x.consigne.cle.match(regle[0]));
      if (typeof juge !== "function") assert.ok(juge, texte);
      else { assert.ok(x.options.length > 1, texte); assert.deepEqual(x.options.map((o) => Boolean(juge(o))), x.options.map((_, i) => i === x.bonne), texte); }
      n++;
    }
  }
  assert.ok(n > 7000, String(n));
});

test("la clé de fa : chaque note est à sa place", () => {
  const dit = (n) => expliquer({ consigne: { cle: "Joue ce qui est écrit" }, notes: [n], cle: "fa" })[0];
  // Sol, si, ré, fa et la sont sur les cinq lignes, de bas en haut.
  [43, 47, 50, 53, 57].forEach((n, k) => { assert.match(dit(n).cle, /est sur la ligne/); assert.equal(dit(n).valeurs.a, k + 1); });
  [48, 52, 55].forEach((n, k) => { assert.match(dit(n).cle, /entre les lignes/); assert.equal(dit(n).valeurs.a, k + 2); });
  assert.match(dit(59).cle, /au-dessus de la ligne du haut/); assert.match(dit(60).cle, /petite ligne, au-dessus/);
});

test("les deux notes d'un intervalle ou d'une transposition ont le bon nom : le bon nombre de lettres les sépare", () => {
  const lettre = (n) => LETTRES.indexOf(nom(n).replace(/[♯♭]/, "")), PAS = { 2: 1, 4: 2, 5: 3, 7: 4, 12: 0, "-2": 6 }; let n = 0;
  for (const id of ["intervalles-oreille", "transposer"]) for (let niveau = 0; niveau < 4; niveau++) for (let g = 0; g < 200; g++) for (const x of UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 71 + niveau))) {
    const l = expliquer(x, x.genre === "clavier" ? { voulu: x.notes[0], joue: x.notes[0] + 1, rang: 0 } : {}).find((y) => /^On passe de|devient/.test(y.cle ?? ""));
    if (!l) continue;
    const { a, b } = l.valeurs, ecart = b.note - a.note;
    if (ecart === 1) continue;
    assert.equal((lettre(b) - lettre(a) + 7) % 7, PAS[ecart], `${nom(a)} → ${nom(b)}`); n++;
  }
  assert.ok(n > 1000, String(n));
});
