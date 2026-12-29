// Sixtes, quintes, autres gammes et accords, triolets et petits ensembles : chaque réponse est refaite par un autre chemin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/musique.js";
import { SECTIONS_ENCORE } from "../src/musique-encore.js";
import { hasardDe } from "../src/outils.js";

const pc = (n) => ((n % 12) + 12) % 12, monte = (l) => l.every((n, i) => !i || n > l[i - 1]), pareil = (a, b) => [...new Set(a)].sort().join() === [...new Set(b)].sort().join(), base = (g) => g.valeurs.note.note;
/** Une gamme majeure par quintes empilées ; les autres en viennent : phrygienne deux tons sous sa majeure… */
const majeure = (r) => [0, 7, 2, 9, 4, 11, 5].map((k) => pc(r + k)), mineure = (r) => majeure(r + 3);
const notesDe = (g) => { const r = base(g); return /phrygien/.test(g.cle) ? majeure(r - 4) : /lydien/.test(g.cle) ? majeure(r + 7) : /mineur mélodique/.test(g.cle) ? majeure(r).map((n) => (n === pc(r + 4) ? pc(r + 3) : n)) : null; };
const gammeOk = (l, g) => monte(l) && l.length === 8 && l[0] === base(g) && l[7] - l[0] === 12 && pareil(l.map(pc), notesDe(g));
const SONS = { Naturelle: mineure, Mélodique: (r) => majeure(r).map((n) => (n === pc(r + 4) ? pc(r + 3) : n)), Phrygienne: (r) => majeure(r - 4), Lydienne: (r) => majeure(r + 7), Majeure: majeure, Mineure: mineure };
/** Un accord par tierces, quintes et secondes. */
const ACCORDS = { Majeur: [0, 4, 7], Mineur: [0, 3, 7], Sus2: [0, 2, 7], Sus4: [0, 5, 7], "Septième de dominante": [0, 4, 7, 10], "Septième majeure": [0, 4, 7, 11], "Mineur septième": [0, 3, 7, 10], "{note} sus2": [0, 2, 7], "{note} sus4": [0, 5, 7], "{note} septième": [0, 4, 7, 10], "{note} septième majeure": [0, 4, 7, 11], "{note} mineur septième": [0, 3, 7, 10] };
const forme = (l) => l.map((n) => n - l[0]).join(), NOMS = ["Seconde", "Tierce", "Quarte", "Quinte", "Sixte", "Septième"], LETTRES = [0, 2, 4, 5, 7, 9, 11];
const GROUPES = { Duo: 2, Trio: 3, Quatuor: 4, Quintette: 5, Sextuor: 6, Septuor: 7, Octuor: 8 }, CORDES = { Violon: 2, Alto: 1, Violoncelle: 1 };
const sixte = (l) => (o) => (l[1] - l[0] === 9 ? "Majeure" : l[1] - l[0] === 8 ? "Mineure" : null) === o.cle, plus = (n) => (x, v) => x.notes.length === 1 && x.notes[0] - v.note.note === n;
const quinte = (a, n) => { let x = a; for (let k = 0; k < Math.abs(n); k++) x += 7 * Math.sign(n); return pc(x); };

const REGLES = [
  [/^Cette sixte/, (x) => sixte(x.visuel.marques)], [/^Écoute cette sixte/, (x) => sixte(x.ecoute.at(-1))], [/sixte majeure au-dessus/, plus(9)], [/sixte mineure au-dessus/, plus(8)], [/^Joue la note une quinte/, plus(7)],
  [/^Quel intervalle obtiens-tu/, (x, v) => (o) => NOMS.indexOf(o.cle) + 2 + NOMS.indexOf(v.nom.cle) + 2 === 9],
  [/^En montant de/, (x, v) => (o) => { let i = LETTRES.indexOf(pc(v.a.note)), n = 1; while (LETTRES[i] !== pc(v.b.note)) { i = (i + 1) % 7; n++; } return NOMS.indexOf(o.cle) + 2 === n; }],
  [/^Un intervalle va de/, (x, v) => v.b.note > v.a.note && x.notes.join() === [v.b.note, v.a.note + 12].join() && monte(x.notes)], [/^Un intervalle a/, (x, v) => x.reponse + v.n === 12 && v.n !== 6],
  [/quinte au-dessus de \{note\} \?/, (x, v) => (o) => pc(o.note) === quinte(v.note.note, 1)], [/quinte au-dessous/, (x, v) => (o) => pc(o.note) === quinte(v.note.note, -1)], [/^Pars de/, (x, v) => (o) => pc(o.note) === quinte(v.note.note, v.n)],
  [/^Joue la gamme/, (x, v) => gammeOk(x.notes, v.gamme)], [/^Quelle note manque/, (x, v) => (o) => x.visuel.notes.filter((n) => !n).length === 1 && gammeOk(x.visuel.notes.map((n) => (n ?? o).note), v.gamme)],
  [/^Écoute cette gamme/, (x) => (o) => monte(x.ecoute) && pareil(x.ecoute.map(pc), SONS[o.cle](x.ecoute[0]))], [/sixième note/, (x, v) => (o) => pc(o.note) === pc(base(v.gamme) + 9) && notesDe(v.gamme).includes(pc(o.note))],
  [/^Tu joues huit/, (x, v) => (o) => pareil(LETTRES, SONS[o.cle](v.note.note))],
  [/^Quel genre d'accord/, (x) => (o) => ACCORDS[o.cle].join() === forme(x.visuel.marques)], [/De quel genre est-il/, (x) => (o) => ACCORDS[o.cle].join() === forme(x.ecoute.at(-1))],
  [/^Joue cet accord/, (x, v) => x.notes[0] === base(v.accord) && forme(x.notes) === ACCORDS[v.accord.cle].join() && x.ensemble === x.notes.length], [/note du milieu/, (x, v) => (o) => o.note - base(v.accord) === ACCORDS[v.accord.cle][1]],
  [/celle du haut/, (x, v) => (o) => o === ACCORDS[v.accord.cle].at(-1)],
  [/^Un triolet de croches/, (x, v) => x.reponse === Array(v.n).fill(3).reduce((a, b) => a + b)], [/^Le métronome/, (x, v) => x.reponse / 3 === v.n], [/^Sur \{t\} temps/, (x, v) => { let n = 0; for (let t = 1; t <= v.t; t++) n += t <= v.k ? 3 : 1; return v.k < v.t && n === x.reponse; }],
  // Le début de chaque temps est la note aiguë : entre deux, on compte ; et chaque temps divisé dure autant qu'un temps simple.
  [/^Écoute deux temps simples/, (x) => (o) => { const haut = Math.max(...x.ecoute), debuts = x.ecoute.flatMap((n, i) => (n === haut ? [i] : [])), t = (a, b) => x.temps.slice(a, b).reduce((s, y) => s + y, 0); assert.equal(debuts.length, 5); assert.ok([0, 1, 2, 3].every((k) => Math.abs(t(debuts[k], debuts[k + 1]) - 2) < 1e-9)); return debuts[3] - debuts[2] === o && debuts[4] - debuts[3] === o; }],
  [/^Combien de personnes jouent/, (x, v) => (o) => o === GROUPES[v.nom.cle]], [/^Comment appelle-t-on/, (x, v) => (o) => GROUPES[o.cle] === v.n], [/^Ces deux groupes/, (x, v) => (o) => o === GROUPES[v.a.cle] + GROUPES[v.b.cle]],
  [/^Quel instrument ne fait pas/, () => (o) => !CORDES[o.cle]], [/instruments de cette sorte/, (x, v) => (o) => o === CORDES[v.nom.cle]],
];

for (const [section, unites] of SECTIONS_ENCORE) test(`${section} : chaque réponse est juste, et la seule`, () => {
  let n = 0; const vues = new Set();
  for (const [id] of unites) for (let niveau = 0; niveau < 4; niveau++) for (let g = 0; g < 60; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 167 + niveau));
    assert.equal(l.length, 8, `${id} ${niveau} ${g}`);
    for (const x of l) {
      const texte = `${id} ${niveau} ${JSON.stringify(x)}`, regle = REGLES.find(([m]) => m.test(x.consigne.cle));
      assert.ok(regle, texte); vues.add(x.consigne.cle);
      if (x.genre === "clavier") { const bas = Math.min(...x.notes); assert.ok(Math.max(...x.notes) <= (bas < 53 ? 48 : bas < 60 ? 53 : 60) + 16, texte); }
      const juge = regle[1](x, x.consigne.valeurs);
      if (typeof juge !== "function") assert.ok(juge, texte);
      else { assert.ok(x.options.length > 1, texte); assert.deepEqual(x.options.map((o) => Boolean(juge(o))), x.options.map((_, i) => i === x.bonne), texte); }
      n++;
    }
  }
  assert.ok(n === unites.length * 1920 && vues.size > 7, `${n} ${vues.size}`);
});
