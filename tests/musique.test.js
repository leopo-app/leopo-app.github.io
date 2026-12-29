// Gammes, accords et mélodies : chaque réponse est refaite par un autre chemin (cycle des quintes, rapports de fréquences, nom des notes).
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES, nomNote } from "../src/musique.js";
import { SECTIONS_AVANCEES } from "../src/musique-avancee.js";
import { MELODIES } from "../src/melodies.js";

const hasard = (graine) => () => { graine = (graine * 1664525 + 1013904223) % 4294967296; return graine / 4294967296; };
const pc = (n) => ((n % 12) + 12) % 12, LETTRES = ["do", "ré", "mi", "fa", "sol", "la", "si"];
const lettre = (n, bemols) => LETTRES.indexOf(nomNote(n, "fr", bemols).replace(/[♯♭]/, ""));
const quintes = (r, de, a) => new Set(Array.from({ length: a - de + 1 }, (_, k) => pc(r + 7 * (de + k))));
/** Les notes d'une gamme par quintes empilées. « g » est le nom de la gamme : { cle, valeurs: { note } }. */
const gammeDe = (g) => { const r = g.valeurs.note.note; return /majeur/.test(g.cle) ? quintes(r, -1, 5) : /mineur/.test(g.cle) ? quintes(r + 3, -1, 5) : quintes(r, 0, 4); };
const demiTons = (rapport) => Math.round(12 * Math.log2(rapport));
const accordDe = (a) => { const r = a.valeurs.note.note; return [1, /mineur/.test(a.cle) ? 6 / 5 : 5 / 4, 3 / 2, ...(/septième/.test(a.cle) ? [7 / 4] : [])].map((x) => pc(r + demiTons(x))); };
const memes = (a, b) => [...new Set([...a].map(pc))].sort().join() === [...new Set([...b].map(pc))].sort().join();
const TONS = { "Un demi-ton": 1, "Un ton": 2, "Un ton et demi": 3, "Deux tons": 4 };
const INTERVALLES = ["Seconde", "Tierce", "Quarte", "Quinte", "Sixte", "Septième", "Octave"];
const rang = (n) => lettre(n) + 7 * Math.floor(n / 12);
const majeur = (l) => { const b = Math.min(...l), x = l.map((n) => n - b); return x.includes(4) && !x.includes(3); };
const monte = (l) => [...l].sort((a, b) => a - b);

/** Par consigne : pour une question, dit si une réponse convient ; pour le clavier, si les notes attendues sont bonnes. */
const REGLES = {
  "Quelle distance sépare ces deux touches ?": (x) => (o) => TONS[o.cle] === x.visuel.marques[1] - x.visuel.marques[0],
  "Combien de demi-tons y a-t-il entre ces deux touches ?": (x) => (o) => o === x.visuel.marques[1] - x.visuel.marques[0],
  "Joue la note un demi-ton plus haut que {note}": (x, v) => x.notes[0] === v.note.note + 1,
  "Joue la note un ton plus haut que {note}": (x, v) => x.notes[0] === v.note.note + 2,
  "Joue la note un demi-ton plus bas que {note}": (x, v) => x.notes[0] === v.note.note - 1,
  "Joue la note un ton plus bas que {note}": (x, v) => x.notes[0] === v.note.note - 2,
  "Joue la gamme de {gamme} en montant": (x, v) => memes(x.notes, gammeDe(v.gamme)) && x.notes.every((n, i) => !i || n > x.notes[i - 1]) && x.notes.at(-1) - x.notes[0] === 12 && x.notes[0] === v.gamme.valeurs.note.note,
  "Joue la gamme de {gamme} en descendant": (x, v) => memes(x.notes, gammeDe(v.gamme)) && x.notes.every((n, i) => !i || n < x.notes[i - 1]) && x.notes[0] - x.notes.at(-1) === 12,
  "Quelle note manque dans la gamme de {gamme} ?": (x, v) => (o) => { const l = x.visuel.notes, k = l.indexOf(null); return gammeDe(v.gamme).has(pc(o.note)) && !l.some((n) => n && pc(n.note) === pc(o.note)) && o.note > l[k - 1].note && o.note < l[k + 1].note; },
  "Quelle note ne fait pas partie de la gamme de {gamme} ?": (x, v) => (o) => !gammeDe(v.gamme).has(pc(o.note)),
  "Dans la gamme de {gamme}, quelle distance y a-t-il de {a} à {b} ?": (x, v) => { const s = gammeDe(v.gamme); let n = v.a.note + 1; while (!s.has(pc(n))) n++; assert.equal(pc(n), pc(v.b.note)); return (o) => TONS[o.cle] === n - v.a.note; },
  "Écoute cette gamme. Est-elle majeure ou mineure ?": (x) => (o) => (o.cle === "Majeure") === (monte(x.ecoute)[2] - Math.min(...x.ecoute) === 4),
  "Écoute, puis rejoue la même chose": (x) => x.notes.length >= 3,
  "Quel est cet intervalle ?": (x) => { const [a, b] = x.visuel.marques ?? x.visuel.notes; return (o) => INTERVALLES.indexOf(o.cle) === rang(b) - rang(a) - 1; },
  "Joue la touche blanche qui forme cet intervalle au-dessus de {note}": (x, v) => rang(x.notes[0]) - rang(v.note.note) - 1 === INTERVALLES.indexOf(x.titre.cle) && !/[♯♭]/.test(nomNote(x.notes[0], "fr")),
  "Joue l'accord de {accord}": (x, v) => memes(x.notes, accordDe(v.accord)) && x.notes[0] === v.accord.valeurs.note.note && x.ensemble === x.notes.length,
  "Joue l'accord de {accord}, avec {note} en bas": (x, v) => memes(x.notes, accordDe(v.accord)) && x.notes[0] === v.note.note && Math.min(...x.notes) === x.notes[0],
  "Quelle est la note du milieu dans l'accord de {accord} ?": (x, v) => (o) => pc(o.note) === accordDe(v.accord)[1],
  "Quel est cet accord ?": (x) => (o) => memes(x.visuel.marques ?? x.visuel.notes, accordDe(o)),
  "Écoute les deux accords. Lequel est majeur ?": (x) => { assert.equal(x.ecoute.filter(majeur).length, 1); return (o) => majeur(x.ecoute[Number(o.cle === "Le deuxième")]); },
  "Écoute cet accord. Est-il majeur ou mineur ?": (x) => (o) => (o.cle === "Majeur") === majeur(x.ecoute.at(-1)),
  "Quelle note donne son nom à cet accord ?": (x) => (o) => { const l = x.visuel.marques ?? x.visuel.notes; return ["{note} majeur", "{note} mineur"].some((cle) => memes(l, accordDe({ cle, valeurs: { note: o } }))); },
  "Quelle note ajoute-t-on à {accord} pour jouer {septieme} ?": (x, v) => { assert.ok(memes(x.visuel.marques, accordDe(v.accord))); return (o) => pc(o.note) === accordDe(v.septieme)[3]; },
  "Écoute cet accord. Combien de notes a-t-il ?": (x) => (o) => (o.cle === "Trois notes" ? 3 : 4) === x.ecoute[0].length,
  "Dans la gamme de {gamme}, l'accord construit sur {note} est…": (x, v) => (o) => accordDe({ cle: o.cle === "Majeur" ? "majeur" : "mineur", valeurs: v }).every((n) => gammeDe(v.gamme).has(n)),
  "Joue ces accords l'un après l'autre": (x) => { const noms = x.titre.filter((t) => t !== "→"); return x.notes.length === noms.length * 3 && noms.every((a, i) => memes(x.notes.slice(i * 3, i * 3 + 3), accordDe(a)) && (!i || JSON.stringify(a) !== JSON.stringify(noms[i - 1]))); },
  "Écoute deux fois. Est-ce le même accord ?": (x) => (o) => (o.cle === "Le même accord") === memes(...x.ecoute),
  "Écoute. Quelle est cette mélodie ?": (x) => (o) => MELODIES.find((m) => m[0] === o.cle)[1].slice(0, 14).join() === x.ecoute.join() && x.temps.length === x.ecoute.length,
  "Joue la mélodie": (x) => MELODIES.find((m) => m[0] === x.titre.cle)[1].join().startsWith(x.notes.join()) && x.temps.length === x.notes.length,
};

const ids = new Set(SECTIONS_AVANCEES.flatMap(([, unites]) => unites.map(([id]) => id)));
function* nouveaux(tours) {
  for (const u of UNITES.filter((x) => ids.has(x.id))) for (let niveau = 0; niveau < 4; niveau++) for (let k = 1; k <= tours; k++)
    for (const x of u.exercices(niveau, hasard(k * 7919 + niveau))) yield [x, `${u.id} ${niveau} ${JSON.stringify(x)}`];
}

test("gammes et accords : chaque réponse est juste, et la seule", () => {
  const vues = new Set();
  for (const [x, texte] of nouveaux(80)) {
    const regle = REGLES[x.consigne.cle];
    assert.ok(regle, `sans vérification : ${texte}`);
    vues.add(x.consigne.cle);
    const r = regle(x, x.consigne.valeurs);
    if (x.genre === "clavier") assert.ok(r, texte);
    else {
      assert.deepEqual(x.options.map(r), x.options.map((_, i) => i === x.bonne), texte);
      assert.ok(x.options.length >= 2, texte);
      const noms = x.options.map((o) => (o.note ? nomNote(o.note, "fr", o.bemols) : JSON.stringify(o)));
      assert.equal(new Set(noms).size, noms.length, texte);
    }
  }
  assert.deepEqual(Object.keys(REGLES).filter((c) => !vues.has(c)), []);
});

test("les notes portent le bon nom : une lettre par degré", () => {
  for (const [x, texte] of nouveaux(40)) {
    if (x.genre !== "clavier") continue;
    const v = x.consigne.valeurs, suite = x.notes.map((n) => lettre(n, x.bemols));
    if (v?.gamme && x.notes.length === 8) assert.ok(suite.every((l, i) => !i || [1, 6].includes((l - suite[i - 1] + 7) % 7)) && new Set(suite).size === 7, texte);
    if (v?.accord && !v.note) assert.ok(suite.every((l, i) => !i || (l - suite[i - 1] + 7) % 7 === 2), texte);
  }
  assert.deepEqual([61, 63, 66, 68, 70].map((n) => nomNote(n, "de", true)), ["Des", "Es", "Ges", "As", "B"]);
  assert.deepEqual([61, 63, 66, 68, 70].map((n) => nomNote(n, "en", true)), ["D♭", "E♭", "G♭", "A♭", "B♭"]);
});

test("les mélodies ont une durée par note et tiennent sur le clavier", () => {
  assert.equal(new Set(MELODIES.map((m) => m[0])).size, MELODIES.length);
  for (const [titre, notes, temps] of MELODIES) {
    assert.equal(notes.length, temps.length, titre);
    assert.ok(notes.every((n) => n >= 60 && n <= 76), titre);
    assert.ok(temps.every((d) => [0.5, 1, 1.5, 2, 3, 4].includes(d)), titre);
  }
});
