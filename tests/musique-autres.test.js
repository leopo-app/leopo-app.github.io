// Autres gammes, arpèges, suites d'accords, voix et époques : chaque réponse est refaite par un autre chemin.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/musique.js";
import { SECTIONS_AUTRES } from "../src/musique-autres.js";
import { hasardDe } from "../src/outils.js";

const pc = (n) => ((n % 12) + 12) % 12, ecarts = (l) => l.slice(1).map((n, i) => n - l[i]).join(), monte = (l) => l.every((n, i) => !i || n > l[i - 1]);
const pareil = (a, b) => [...new Set(a)].sort().join() === [...new Set(b)].sort().join(), base = (g) => g.valeurs.note.note, trie = (l) => l.sort((a, b) => a - b).join();
/** Une gamme majeure par quintes empilées. Dorien : la majeure qui part un ton plus bas ; mixolydien : celle qui part une quarte plus haut. */
const majeure = (r) => [0, 7, 2, 9, 4, 11, 5].map((k) => pc(r + k)), parTons = (r) => [0, 1, 2, 3, 4, 5].map((k) => pc(r + 2 * k));
const notesDe = (g) => (/dorien/.test(g.cle) ? majeure(base(g) - 2) : /mixolydien/.test(g.cle) ? majeure(base(g) + 5) : /par tons/.test(g.cle) ? parTons(base(g)) : null);
const accord = (a) => { const r = base(a), m = /mineur/.test(a.cle); return [r, r + (m ? 3 : 4), r + 7].map(pc).join(); };
const surDegre = (g, d) => { const l = majeure(base(g)).sort((a, b) => pc(a - base(g)) - pc(b - base(g))), k = { I: 0, IV: 3, V: 4, VI: 5 }[d]; return [0, 2, 4].map((x) => l[(k + x) % 7]).join(); };
const accordsDe = (l) => l.filter((x) => x !== "→"), notes = (l) => l.filter((x) => x !== ",").map((x) => x.note);
const SONS = { Majeure: "2,2,1,2,2,2,1", Chromatique: Array(12).fill(1).join(), "Par tons": Array(6).fill(2).join(), Dorienne: "2,1,2,2,2,1,2", Mixolydienne: "2,2,1,2,2,1,2" };
const SENS = { legato: "En liant les notes", staccato: "En détachant les notes", dolce: "Avec douceur", "da capo": "Reprends depuis le début", solo: "Une seule personne joue", tutti: "Tout le monde joue", "a cappella": "Sans instruments", "poco a poco": "Petit à petit" };
/** La note la plus grave de chaque voix et de chaque instrument, à peu près (numéro MIDI). */
const GRAVE = { Basse: 40, Baryton: 45, Ténor: 48, Contralto: 53, "Mezzo-soprano": 57, Soprano: 60, Contrebasse: 28, Violoncelle: 36, Alto: 48.5, Violon: 55 };
const plus = (sens) => (x) => (o) => x.options.every((y) => y === o || (GRAVE[o.cle] - GRAVE[y.cle]) * sens > 0), VOIX = Object.keys(GRAVE).slice(0, 6), voisine = (d) => (x, v) => (o) => VOIX.indexOf(o.cle) === VOIX.indexOf(v.voix.cle) + d;
const VIES = { "Barbara Strozzi": [1619, 1677], "Antonio Vivaldi": [1678, 1741], "Jean-Sébastien Bach": [1685, 1750], "Joseph Haydn": [1732, 1809], "Wolfgang Amadeus Mozart": [1756, 1791], "Frédéric Chopin": [1810, 1849], "Franz Liszt": [1811, 1886], "Clara Schumann": [1819, 1896], "Johannes Brahms": [1833, 1897], "Maurice Ravel": [1875, 1937], "Béla Bartók": [1881, 1945], "Igor Stravinsky": [1882, 1971], "Lili Boulanger": [1893, 1918] };
const EPOQUES = [["Le baroque", 1600, 1750], ["L'époque classique", 1750, 1820], ["Le romantisme", 1820, 1900], ["Le vingtième siècle", 1901, 2000]];
/** L'époque où tombe la plus grande part de la vie adulte. */
const epoqueDe = (nom) => { const [ne, mort] = VIES[nom.cle], part = ([, a, b]) => Math.min(b, mort) - Math.max(a, ne + 20); return EPOQUES.reduce((a, b) => (part(b) > part(a) ? b : a))[0]; };

const REGLES = [
  [/^Joue toutes les touches/, (x, v) => x.notes[0] === v.a.note && x.notes.at(-1) === v.b.note && /^1(,1)+$/.test(ecarts(x.notes))], [/combien de demi-tons/, (x, v) => (o) => v.a.note + o === v.b.note],
  [/^Écoute cette gamme/, (x) => (o) => SONS[o.cle] === ecarts(x.ecoute)], [/^Quelle touche est juste entre/, (x, v) => (o) => o.note > v.a.note && o.note < v.b.note],
  [/^Joue la gamme/, (x, v) => monte(x.notes) && x.notes[0] === base(v.gamme) && x.notes.at(-1) - x.notes[0] === 12 && pareil(x.notes.map(pc), notesDe(v.gamme)) && x.notes.length === notesDe(v.gamme).length + 1],
  [/^Quelle note manque dans la gamme/, (x, v) => (o) => { const l = x.visuel.notes.map((n) => (n ?? o).note); return x.visuel.notes.filter((n) => !n).length === 1 && monte(l) && pareil(l.map(pc), notesDe(v.gamme)); }],
  [/^Quelle note est un ton au-dessus/, (x, v) => (o) => o.note - v.note.note === 2],
  [/^Tu joues huit touches blanches/, (x, v) => (o) => pareil(majeure(0), { Majeure: majeure(v.note.note), Mineure: majeure(v.note.note + 3), Dorienne: majeure(v.note.note - 2), Mixolydienne: majeure(v.note.note + 5) }[o.cle])],
  [/^Joue cet arpège/, (x, v) => { const l = x.notes, haut = l.slice(0, 4); return monte(haut) && haut[0] === base(v.accord) && haut[3] - haut[0] === 12 && haut.slice(0, 3).map(pc).join() === accord(v.accord) && (l.length === 4 || l.slice(3).join() === haut.slice().reverse().join()); }],
  [/^Quel accord joue-t-on/, (x) => (o) => accord(o) === x.visuel.notes.slice(0, 3).map((n) => pc(n.note)).join()], [/ensemble ou l'une après l'autre/, (x) => (o) => /^Ensemble/.test(o.cle) === Array.isArray(x.ecoute[0])],
  [/^Quelle note manque dans cet arpège/, (x, v) => (o) => x.visuel.notes.slice(0, 3).map((n) => pc((n ?? o).note)).join() === accord(v.accord)],
  [/^Écoute\. La première note/, (x, v) => (o) => notes(o)[0] === v.note.note && notes(o).join() === x.ecoute.join()], [/^Écoute\. Combien de fois/, (x) => (o) => o === x.ecoute.reduce((t, n, i) => t + (i > 0 && n > x.ecoute[i - 1] ? 1 : 0), 0)],
  [/^Écoute\. La dernière note/, (x) => (o) => (o.cle === "Oui") === (x.ecoute[0] === x.ecoute.at(-1))],
  [/quels accords donnent la suite/, (x, v) => (o) => accordsDe(o).map(accord).join("|") === v.suite.split(" → ").map((d) => surDegre(v.gamme, d)).join("|")],
  [/^Joue ces accords/, (x) => { const l = accordsDe(x.titre); return l.length === 4 && l.every((a, i) => accord(a) === x.notes.slice(i * 3, i * 3 + 3).map(pc).join()) && l.filter((a) => /mineur/.test(a.cle)).length === 1; }],
  [/^Écoute ces quatre accords/, (x) => (o) => { const l = x.ecoute.map(ecarts); assert.equal(l.filter((y) => y === "4,3").length, 3); return l[o - 1] === "3,4"; }],
  [/^Quel mot de musique/, (x, v) => (o) => SENS[o] === v.sens.cle], [/que veut dire/, (x, v) => (o) => o.cle === SENS[v.mot]],
  [/(voix est la plus aiguë|joue le plus aigu) \?$/, plus(1)], [/(voix est la plus grave|joue le plus grave) \?$/, plus(-1)], [/un peu plus aiguë/, voisine(1)], [/un peu plus grave/, voisine(-1)],
  [/^À quelle époque/, (x, v) => (o) => epoqueDe(v.nom) === o.cle], [/^Quel nom/, (x, v) => (o) => epoqueDe(o) === v.epoque.cle], [/juste après celle-ci/, (x, v) => (o) => EPOQUES.findIndex(([n]) => n === o.cle) === EPOQUES.findIndex(([n]) => n === v.epoque.cle) + 1],
  [/^Qui est né/, (x) => (o) => x.options.every((y) => y === o || VIES[o.cle][0] < VIES[y.cle][0])],
];

for (const [section, unites] of SECTIONS_AUTRES) test(`${section} : chaque réponse est juste, et la seule`, () => {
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
  assert.ok(n >= 5760 && vues.size > 7, `${n} ${vues.size}`);
});
