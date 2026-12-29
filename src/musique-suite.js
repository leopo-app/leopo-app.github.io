// Tempo, nuances, instruments et harmonie : la dernière partie du cours de musique. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { TEMPS, rythme, total, remplir, plusieurs } from "./musique-plus.js";

const note = (n, bemols) => (bemols ? { note: n, bemols: true } : { note: n });
const OUI_NON = [T("Oui"), T("Non")];

/* ---------- Rythme et tempo ---------- */

const COURTES = ["blanche", "noire", "croche", "double-croche"];
function doublesCroches(h, niveau, i) {
  const x = i < 2 ? "double-croche" : tirer(h, COURTES);
  if (i % 4 === 0) return qcm(h, { consigne: T("Comment s'appelle cette figure ?"), visuel: rythme([x]), bonne: TEMPS[x][0], leurres: COURTES.map((k) => TEMPS[k][0]), ordre: true });
  if (i % 4 === 1) return qcm(h, { consigne: T("Combien de temps dure cette figure ?"), visuel: rythme([x]), bonne: TEMPS[x][1], leurres: COURTES.map((k) => TEMPS[k][1]), ordre: true });
  if (i % 4 === 2) { const y = tirer(h, COURTES.slice(0, 3)); return qcm(h, { consigne: T("Combien de doubles croches durent aussi longtemps que cette figure ?"), visuel: rythme([y]), bonne: TEMPS[y][1] * 4, leurres: [2, 4, 8, 16], ordre: true }); }
  const paire = ["double-croche", "double-croche"], groupes = [paire, ...plusieurs(h, 1 + niveau, [paire, ["croche"], ["noire"], ...(niveau > 1 ? [["croche", ...paire]] : [])])];
  return groupes.flat().length > 8 ? null : total(h, melanger(h, groupes).flat());
}
const CHIFFRES = { 2: T("Des blanches"), 4: T("Des noires"), 8: T("Des croches") };
function chiffresMesure(h, niveau, i) {
  const n = entre(h, 2, 4), enCroches = tirer(h, ["3/8", "6/8", ...(niveau > 1 ? ["9/8", "12/8"] : [])]);
  if (i % 4 === 0) return qcm(h, { consigne: T("Dans une mesure à {m}, combien de noires peut-on mettre ?", { m: `${n}/4` }), bonne: n, leurres: [2, 3, 4, 6], ordre: true });
  if (i % 4 === 1) { const m = tirer(h, ["2/2", "3/2", "2/4", "3/4", "4/4", "3/8", "6/8"]); return qcm(h, { consigne: T("Que compte le chiffre du bas dans la mesure à {m} ?", { m }), bonne: CHIFFRES[m[2]], leurres: Object.values(CHIFFRES), ordre: true }); }
  if (i % 4 === 2) { const m = niveau && h() < 0.4 ? `${n}/4` : enCroches, [a, b] = m.split("/").map(Number), r = (a * 8) / b; return qcm(h, { consigne: T("Dans une mesure à {m}, combien de croches peut-on mettre ?", { m }), bonne: r, leurres: melanger(h, [a, b, r + 1, r * 2, r - 1].filter((x) => x > 1)) }); }
  const l = remplir(h, n, ["blanche", "noire", "croche", ...(niveau > 1 ? ["soupir", "noire-pointee"] : [])]);
  return !l || l.length < 2 || l.length > 7 ? null : qcm(h, { consigne: T("Quelle mesure ce rythme remplit-il exactement ?"), visuel: rythme(l), bonne: `${n}/4`, leurres: ["2/4", "3/4", "4/4", "5/4"], ordre: true });
}
/** Du plus lent au plus rapide, puis du plus doux au plus fort : [mot, sens]. */
export const TEMPOS = [["Largo", T("Très lent")], ["Adagio", T("Lent")], ["Andante", T("Tranquille, comme en marchant")], ["Allegro", T("Vif")], ["Presto", T("Très vite")]];
export const NUANCES = [["pp", T("Très doux")], ["p", T("Doux")], ["mp", T("Moyennement doux")], ["mf", T("Moyennement fort")], ["f", T("Fort")], ["ff", T("Très fort")]];
export const CHANGEMENTS = [["accelerando", T("De plus en plus vite")], ["ritardando", T("De plus en plus lentement")], ["crescendo", T("De plus en plus fort")], ["diminuendo", T("De plus en plus doux")]];
const sens = (h, liste, [mot, bonne]) => qcm(h, { consigne: T("En musique, que veut dire « {mot} » ?", { mot }), bonne, leurres: melanger(h, liste.map((x) => x[1])) });
/** Le mot qui va le plus loin dans un sens, parmi quelques-uns. */
function extreme(h, liste, n, haut, bas) {
  const l = melanger(h, liste).slice(0, n), rang = (x) => liste.indexOf(x), monte = h() < 0.5, bonne = l.reduce((a, b) => (rang(b) > rang(a) === monte ? b : a));
  return qcm(h, { consigne: monte ? haut : bas, bonne: bonne[0], leurres: l.map((x) => x[0]) });
}
function tempo(h, niveau, i) {
  if (i % 4 === 0) return sens(h, TEMPOS, tirer(h, TEMPOS));
  if (i % 4 === 1) return extreme(h, TEMPOS, niveau ? 4 : 3, T("Quel mot demande la musique la plus rapide ?"), T("Quel mot demande la musique la plus lente ?"));
  if (i % 4 === 3 && h() < 0.4) return sens(h, CHANGEMENTS, tirer(h, CHANGEMENTS.slice(0, 2)));
  const n = tirer(h, niveau ? [30, 40, 60, 80, 120] : [30, 60, 120]), k = tirer(h, niveau ? [2, 4, 8, 12] : [2, 4]), r = (60 * k) / n;
  return qcm(h, { consigne: T("Le métronome bat {n} fois par minute. Combien de secondes durent {k} temps ?", { n, k }), bonne: r, leurres: melanger(h, [r * 2, r / 2, r + 1, r * 4, r + 3]) });
}

/* ---------- Jouer ensemble ---------- */

function nuances(h, niveau, i) {
  if (i % 3 === 0) return sens(h, NUANCES, tirer(h, NUANCES));
  if (i % 3 === 1) return extreme(h, NUANCES, niveau ? 4 : 3, T("Laquelle de ces nuances est la plus forte ?"), T("Laquelle de ces nuances est la plus douce ?"));
  if (niveau && h() < 0.5) return sens(h, CHANGEMENTS, tirer(h, CHANGEMENTS));
  const k = entre(h, 0, 4), monte = h() < 0.5, [a, b] = monte ? [k, k + 1] : [k + 1, k];
  return qcm(h, { consigne: monte ? T("Quelle nuance est juste un peu plus forte que {mot} ?", { mot: NUANCES[a][0] }) : T("Quelle nuance est juste un peu plus douce que {mot} ?", { mot: NUANCES[a][0] }), bonne: NUANCES[b][0], leurres: melanger(h, NUANCES.map((x) => x[0]).filter((x) => x !== NUANCES[a][0])) });
}
export const FAMILLES = {
  cordes: [T("Les cordes"), [T("Violon"), T("Violoncelle"), T("Contrebasse"), T("Guitare"), T("Harpe")]],
  bois: [T("Les bois"), [T("Flûte"), T("Clarinette"), T("Hautbois"), T("Saxophone"), T("Basson")]],
  cuivres: [T("Les cuivres"), [T("Trompette"), T("Trombone"), T("Cor d'harmonie"), T("Tuba")]],
  percussions: [T("Les percussions"), [T("Tambour"), T("Xylophone"), T("Cymbales"), T("Timbales")]],
};
function instruments(h, niveau, i) {
  const familles = Object.keys(FAMILLES), k = tirer(h, familles), [famille, l] = FAMILLES[k], autres = familles.filter((x) => x !== k), nom = tirer(h, l);
  if (i % 3 === 0) return qcm(h, { consigne: T("À quelle famille appartient cet instrument : {nom} ?", { nom }), bonne: famille, leurres: familles.map((x) => FAMILLES[x][0]), ordre: true });
  if (i % 3 === 1) return qcm(h, { consigne: T("Quel instrument appartient à cette famille : {famille} ?", { famille }), bonne: nom, leurres: autres.map((x) => tirer(h, FAMILLES[x][1])) });
  return qcm(h, { consigne: T("Quel instrument n'est pas de la même famille que les autres ?"), bonne: nom, leurres: melanger(h, FAMILLES[tirer(h, autres)][1]).slice(0, 3) });
}

/* ---------- L'harmonie ---------- */

export const HARMONIQUE = [0, 2, 3, 5, 7, 8, 11, 12], BLUES = [0, 3, 5, 6, 7, 10, 12], MAJEURE = [0, 2, 4, 5, 7, 9, 11, 12];
const jouerGamme = (niveau, gamme, notes, bemols) => ({ genre: "clavier", consigne: T("Joue la gamme de {gamme} en montant", { gamme }), notes, afficher: niveau > 1 ? "cache" : "noms", reperes: niveau < 3, ...(bemols ? { bemols: true } : {}) });
function harmonique(h, niveau, i) {
  // Partie de si, la gamme dépasserait le clavier : elle ne sert que dans les questions.
  const b = tirer(h, [57, 64, 59].slice(0, i % 3 ? 1 + Math.max(1, niveau) : 2)), gamme = T("{note} mineur harmonique", { note: note(b) }), l = HARMONIQUE.map((x) => b + x);
  if (i % 3 === 0) return jouerGamme(niveau, gamme, l);
  if (i % 3 === 1) return qcm(h, { consigne: T("Quelle est la septième note de la gamme de {gamme} ?", { gamme }), bonne: note(l[6]), leurres: melanger(h, [l[6] - 1, l[5], l[4], l[6] + 2]).map((x) => note(x)) });
  const vraie = h() < 0.5, a = entre(h, 60, 64);
  return qcm(h, { consigne: T("Écoute cette gamme mineure. Est-elle naturelle ou harmonique ?"), ecoute: (vraie ? HARMONIQUE : [0, 2, 3, 5, 7, 8, 10, 12]).map((x) => a + x), bonne: T(vraie ? "Harmonique" : "Naturelle"), leurres: [T("Naturelle"), T("Harmonique")], ordre: true });
}
function blues(h, niveau, i) {
  const b = tirer(h, [57, 60, 62, 64, 55].slice(0, 2 + niveau)), gamme = T("{note} blues", { note: note(b, true) }), l = BLUES.map((x) => b + x);
  if (i % 4 === 0) return jouerGamme(niveau, gamme, l, true);
  if (i % 4 === 1) return qcm(h, { consigne: T("Quelle est la note bleue de la gamme de {gamme} ?", { gamme }), bonne: note(l[3], true), leurres: melanger(h, [l[1], l[2], l[4], l[5]]).map((x) => note(x, true)) });
  if (i % 4 === 2) { const vraie = h() < 0.5, a = entre(h, 60, 64); return qcm(h, { consigne: T("Écoute cette gamme. Est-ce une gamme majeure ou une gamme blues ?"), ecoute: (vraie ? BLUES : MAJEURE).map((x) => a + x), bonne: T(vraie ? "Blues" : "Majeure"), leurres: [T("Majeure"), T("Blues")], ordre: true }); }
  const k = entre(h, 1, 5), dehors = [1, 2, 4, 8, 9, 11].map((x) => b + x);
  return qcm(h, { consigne: T("Quelle note manque dans la gamme de {gamme} ?", { gamme }), visuel: { type: "suite", notes: l.map((x, j) => (j === k ? null : note(x, true))) }, bonne: note(l[k], true), leurres: melanger(h, dehors).map((x) => note(x, true)) });
}
/** Les gammes et leurs accords : degré → [demi-tons depuis la première note, mineur]. */
export const TONS = [[60], [67], [65, true], [62], [69]], DEGRES = { I: [0], II: [2, true], IV: [5], V: [7], VI: [9, true] };
/** L'accord d'un degré, placé pour tenir sur le clavier. */
export function accordDe([base, bemols], d) {
  const [ecart, mineur] = DEGRES[d], n = 60 + ((base + ecart) % 12), bas = n + 7 > 76 ? n - 12 : n;
  return { nom: T(mineur ? "{note} mineur" : "{note} majeur", { note: note(bas, bemols) }), notes: [0, mineur ? 3 : 4, 7].map((x) => bas + x) };
}
/** Si un accord descend sous le do du milieu, les plus hauts descendent aussi : tout doit tenir sur le clavier. */
export const rapprocher = (l) => (l.some((x) => x.notes[0] < 60) ? l.map((x) => (x.notes[0] > 62 ? { ...x, notes: x.notes.map((n) => n - 12) } : x)) : l);
export const nomGamme = ([n, b]) => T("{note} majeur", { note: note(n, b) });
export const enSuite = (l) => l.flatMap((x, i) => (i ? ["→", x.nom] : [x.nom]));
function degres(h, niveau, i) {
  const ton = tirer(h, TONS.slice(0, 2 + niveau)), l = niveau > 1 ? Object.keys(DEGRES) : ["I", "IV", "V"], d = tirer(h, l), gamme = nomGamme(ton), { nom, notes } = accordDe(ton, d);
  if (i % 3 === 0) return qcm(h, { consigne: T("Dans la gamme de {gamme}, quel est l'accord du degré {d} ?", { gamme, d }), bonne: nom, leurres: melanger(h, Object.keys(DEGRES).map((x) => accordDe(ton, x).nom)) });
  if (i % 3 === 1) return qcm(h, { consigne: T("Dans la gamme de {gamme}, quel degré porte l'accord de {accord} ?", { gamme, accord: nom }), bonne: d, leurres: l, ordre: true, nombre: 5 });
  return { genre: "clavier", consigne: T("Dans la gamme de {gamme}, joue l'accord du degré {d}", { gamme, d }), notes, afficher: niveau > 1 ? "cache" : "noms", reperes: niveau < 3, ensemble: 3, ...(ton[1] ? { bemols: true } : {}) };
}
function cadences(h, niveau, i) {
  const ton = tirer(h, TONS.slice(0, 2 + niveau)), de = (d) => accordDe(ton, d);
  if (i % 3 === 2) {
    const suite = (a, b) => enSuite([de(a), de(b)]);
    return qcm(h, { consigne: T("En {gamme}, quels accords donnent la fin la plus nette ?", { gamme: nomGamme(ton) }), bonne: suite("V", "I"), leurres: [suite("I", "V"), suite("IV", "V"), suite("I", "IV")] });
  }
  if (i % 3 === 1) { const l = rapprocher([de("I"), ...(niveau ? [de("IV")] : []), de("V"), de("I")]); return { genre: "clavier", consigne: T("Joue ces accords l'un après l'autre"), titre: enSuite(l), notes: l.flatMap((x) => x.notes), afficher: "noms", reperes: niveau < 3, ensemble: 3, ...(ton[1] ? { bemols: true } : {}) }; }
  const finie = h() < 0.5, l = (finie ? tirer(h, [["I", "IV", "V", "I"], ["I", "VI", "V", "I"]]) : tirer(h, [["I", "IV", "I", "V"], ["I", "VI", "IV", "V"]])).map((d) => de(d));
  return qcm(h, { consigne: T("Écoute cette suite d'accords. A-t-elle l'air finie ?"), ecoute: l.map((x) => x.notes), gamme: nomGamme(ton), dernier: l.at(-1).nom, bonne: OUI_NON[Number(!finie)], leurres: OUI_NON, ordre: true });
}

export const SECTIONS_SUITE = [
  ["Rythme et tempo", [
    ["doubles-croches", "Les doubles croches", "Une double croche a deux crochets et dure un quart de temps : il en faut quatre pour faire une noire.", doublesCroches],
    ["chiffres-mesure", "Les chiffres de la mesure", "Dans 3/4, le 3 dit combien et le 4 dit quoi : trois noires par mesure. Avec un 8 en bas, on compte en croches.", chiffresMesure],
    ["tempo", "Le tempo", "Le tempo est la vitesse de la musique. On l'écrit souvent en italien : largo est très lent, presto est très vite.", tempo],
  ]],
  ["Jouer ensemble", [
    ["nuances", "Les nuances", "La lettre p, de piano, veut dire doux. La lettre f, de forte, veut dire fort. Le m de mezzo veut dire moyennement.", nuances],
    ["instruments", "Les familles d'instruments", "Un orchestre réunit quatre familles : les cordes, les bois, les cuivres et les percussions.", instruments],
  ]],
  ["L'harmonie", [
    ["mineure-harmonique", "La gamme mineure harmonique", "C'est la gamme mineure, avec la septième note un demi-ton plus haut. Le grand saut juste avant lui donne sa couleur.", harmonique],
    ["blues", "La gamme blues", "Elle a six notes. La plus typique, la note bleue, est six demi-tons au-dessus de la première.", blues],
    ["degres", "Les degrés de la gamme", "On numérote les notes d'une gamme en chiffres romains. Les accords des degrés I, IV et V suffisent pour beaucoup de chansons.", degres],
    ["cadences", "Finir une phrase", "L'accord du degré V crée une attente. L'accord du degré I la termine : on se sent arrivé.", cadences],
  ]],
];
