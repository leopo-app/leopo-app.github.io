// D'autres gammes, arpèges, suites d'accords, voix et histoire : la dernière partie du cours de musique. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { TONS, accordDe, enSuite, rapprocher, nomGamme } from "./musique-suite.js";

const note = (n, bemols) => (bemols ? { note: n, bemols: true } : { note: n });
const suite = (l, bemols) => l.flatMap((n, i) => (i ? [",", note(n, bemols)] : [note(n, bemols)]));
const OUI_NON = [T("Oui"), T("Non")], BLANCHES = [60, 62, 64, 65, 67, 69, 71, 72];
const clavier = (niveau, consigne, notes, bemols) => ({ genre: "clavier", consigne, notes, afficher: niveau > 1 ? "cache" : "noms", reperes: niveau < 3, ...(bemols ? { bemols: true } : {}) });

/* ---------- D'autres gammes ---------- */

export const PAS = { majeur: [0, 2, 4, 5, 7, 9, 11, 12], chromatique: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "par tons": [0, 2, 4, 6, 8, 10, 12], dorien: [0, 2, 3, 5, 7, 9, 10, 12], mixolydien: [0, 2, 4, 5, 7, 9, 10, 12] };
const jouer = (niveau, gamme, l, bemols) => clavier(niveau, T("Joue la gamme de {gamme} en montant", { gamme }), l, bemols);
function manque(h, gamme, l, bemols) {
  const k = entre(h, 1, l.length - 2), dehors = Array.from({ length: 11 }, (_, j) => l[0] + 1 + j).filter((n) => !l.includes(n));
  return qcm(h, { consigne: T("Quelle note manque dans la gamme de {gamme} ?", { gamme }), visuel: { type: "suite", notes: l.map((n, j) => (j === k ? null : note(n, bemols))) }, bonne: note(l[k], bemols), leurres: melanger(h, dehors).map((n) => note(n, bemols)) });
}
/** Écouter une gamme et choisir entre deux noms. */
function laquelle(h, consigne, [a, nomA], [b, nomB]) {
  const premiere = h() < 0.5, n = entre(h, 60, 64);
  return qcm(h, { consigne, ecoute: PAS[premiere ? a : b].map((x) => n + x), bonne: premiere ? nomA : nomB, leurres: [nomA, nomB], ordre: true });
}
function chromatique(h, niveau, i) {
  const a = tirer(h, BLANCHES.slice(0, 5));
  if (i % 4 === 0) { const b = Math.min(76, a + entre(h, 3, 5 + niveau * 2)); return clavier(niveau, T("Joue toutes les touches de {a} à {b}, sans en sauter", { a: note(a), b: note(b) }), Array.from({ length: b - a + 1 }, (_, k) => a + k)); }
  if (i % 4 === 1) { const n = entre(h, 2, 5 + niveau * 2); return qcm(h, { consigne: T("En montant, combien de demi-tons y a-t-il de {a} à {b} ?", { a: note(a), b: note(a + n) }), bonne: n, leurres: melanger(h, [n + 1, n - 1, n + 2, n - 2].filter((x) => x > 0)) }); }
  if (i % 4 === 2) return laquelle(h, T("Écoute cette gamme. Est-elle majeure ou chromatique ?"), ["majeur", T("Majeure")], ["chromatique", T("Chromatique")]);
  const n = entre(h, 60, 70);
  return qcm(h, { consigne: T("Quelle touche est juste entre {a} et {b} ?", { a: note(n), b: note(n + 2) }), bonne: note(n + 1), leurres: melanger(h, [n - 1, n + 3, n + 4, n - 2, n + 5]).map((x) => note(x)) });
}
function parTons(h, niveau, i) {
  const n = tirer(h, [60, 62, 53, 57].slice(0, 2 + niveau)), gamme = T("{note} par tons", { note: note(n) }), l = PAS["par tons"].map((x) => n + x);
  if (i % 4 === 0) return jouer(niveau, gamme, l);
  if (i % 4 === 1) return manque(h, gamme, l);
  if (i % 4 === 2) return laquelle(h, T("Écoute cette gamme. Est-elle majeure ou par tons ?"), ["majeur", T("Majeure")], ["par tons", T("Par tons")]);
  const a = entre(h, 60, 70);
  return qcm(h, { consigne: T("Quelle note est un ton au-dessus de {note} ?", { note: note(a) }), bonne: note(a + 2), leurres: melanger(h, [a + 1, a + 3, a - 2, a - 1]).map((x) => note(x)) });
}
/** Des premières notes qui tiennent sur le clavier : [note, écrite avec des bémols]. */
const DEPARTS = { dorien: [[62], [57], [64], [55, true]], mixolydien: [[55], [62], [57], [60, true]] }, NOMS = { dorien: "{note} dorien", mixolydien: "{note} mixolydien" };
const SUR_BLANCHES = { 60: T("Majeure"), 62: T("Dorienne"), 67: T("Mixolydienne"), 69: T("Mineure") };
function modes(h, niveau, i) {
  const m = tirer(h, ["dorien", "mixolydien"]), [n, bemols] = tirer(h, DEPARTS[m].slice(0, 1 + Math.max(1, niveau))), gamme = T(NOMS[m], { note: note(n, bemols) }), l = PAS[m].map((x) => n + x);
  if (i % 4 === 0) return jouer(niveau, gamme, l, bemols);
  if (i % 4 === 1) { const a = Number(tirer(h, Object.keys(SUR_BLANCHES))); return qcm(h, { consigne: T("Tu joues huit touches blanches de suite en partant de {note}. Quelle gamme entends-tu ?", { note: note(a) }), bonne: SUR_BLANCHES[a], leurres: Object.values(SUR_BLANCHES), ordre: true }); }
  if (i % 4 === 2) return laquelle(h, T("Écoute cette gamme. Est-elle dorienne ou mixolydienne ?"), ["dorien", T("Dorienne")], ["mixolydien", T("Mixolydienne")]);
  return manque(h, gamme, l, bemols);
}

/* ---------- Jouer et reconnaître ---------- */

/** Des accords dont l'arpège tient sur une octave du clavier : [note, mineur, écrit avec des bémols]. */
const ACCORDS = [[60], [57, true], [53], [55], [62, true], [64, true], [62], [60, true, true]];
const nomAccord = ([n, mineur, bemols]) => T(mineur ? "{note} mineur" : "{note} majeur", { note: note(n, bemols) });
function arpeges(h, niveau, i) {
  const x = tirer(h, ACCORDS.slice(0, 4 + niveau * 2)), [n, mineur, bemols] = x, accord = nomAccord(x), tierce = mineur ? 3 : 4, l = [0, tierce, 7, 12].map((p) => n + p);
  if (i % 4 === 0) return clavier(niveau, T("Joue cet arpège : {accord}", { accord }), niveau ? [...l, l[2], l[1], l[0]] : l, bemols);
  if (i % 4 === 1) return qcm(h, { consigne: T("Quel accord joue-t-on avec cet arpège ?"), visuel: { type: "suite", notes: l.map((k) => note(k, bemols)) }, bonne: accord, leurres: melanger(h, ACCORDS.map(nomAccord)) });
  if (i % 4 === 2) { const ensemble = h() < 0.5, noms = [T("Ensemble : c'est un accord"), T("L'une après l'autre : c'est un arpège")]; return qcm(h, { consigne: T("Écoute. Les notes viennent-elles ensemble ou l'une après l'autre ?"), ecoute: ensemble ? [l] : l, bonne: noms[Number(!ensemble)], leurres: noms, ordre: true }); }
  const k = entre(h, 1, 2);
  return qcm(h, { consigne: T("Quelle note manque dans cet arpège : {accord} ?", { accord }), visuel: { type: "suite", notes: l.map((y, j) => (j === k ? null : note(y, bemols))) }, bonne: note(l[k], bemols), leurres: melanger(h, [l[k] - 1, l[k] + 1, l[k] + 2, l[k] - 2].filter((y) => !l.includes(y))).map((y) => note(y, bemols)) });
}
/** Une petite mélodie de do à si sur les touches blanches, sans note répétée de suite. Chaque nom n'y désigne qu'une touche. */
function melodie(h, n, depart) {
  const l = [depart ?? entre(h, 0, 6)];
  while (l.length < n) { const k = l.at(-1) + tirer(h, [-3, -2, -1, 1, 2, 3]); if (k >= 0 && k < 7) l.push(k); }
  return l;
}
export const montees = (l) => l.filter((n, k) => k && n > l[k - 1]).length;
function dictees(h, niveau, i) {
  const n = 3 + Math.min(2, niveau), l = melodie(h, n), notes = l.map((k) => BLANCHES[k]);
  if (i % 3 === 0) return qcm(h, { consigne: T("Écoute. La première note est {note}. Quelles notes entends-tu ?", { note: note(notes[0]) }), ecoute: notes, bonne: suite(notes), leurres: Array.from({ length: 8 }, () => suite(melodie(h, n, l[0]).map((k) => BLANCHES[k]))), nombre: 3 });
  if (i % 3 === 1) return qcm(h, { consigne: T("Écoute. Combien de fois la mélodie monte-t-elle ?"), ecoute: notes, bonne: montees(notes), leurres: Array.from({ length: n }, (_, k) => k), ordre: true });
  const pareil = h() < 0.5, fin = pareil ? l[0] : (l[0] + entre(h, 2, 5)) % 7;
  return fin === l.at(-1) ? null : qcm(h, { consigne: T("Écoute. La dernière note est-elle la même que la première ?"), ecoute: [...notes, BLANCHES[fin]], bonne: OUI_NON[Number(!pareil)], leurres: OUI_NON, ordre: true });
}
/** Des suites de quatre accords très courantes. */
export const SUITES = [["I", "V", "VI", "IV"], ["I", "VI", "IV", "V"], ["VI", "IV", "I", "V"], ["I", "IV", "VI", "V"]];
function quatreAccords(h, niveau, i) {
  const ton = tirer(h, TONS.slice(0, 2 + niveau)), degres = tirer(h, SUITES), l = degres.map((d) => accordDe(ton, d)), gamme = nomGamme(ton);
  if (i % 3 === 0) return qcm(h, { consigne: T("En {gamme}, quels accords donnent la suite {suite} ?", { gamme, suite: degres.join(" → ") }), degres, bonne: enSuite(l), leurres: melanger(h, SUITES.map((s) => enSuite(s.map((d) => accordDe(ton, d))))), nombre: 3 });
  if (i % 3 === 1) { const proches = rapprocher(l); return { ...clavier(niveau, T("Joue ces accords l'un après l'autre"), proches.flatMap((x) => x.notes), ton[1]), afficher: "noms", titre: enSuite(proches), ensemble: 3 }; }
  return qcm(h, { consigne: T("Écoute ces quatre accords. À quelle place est l'accord mineur ?"), ecoute: l.map((x) => x.notes), accords: enSuite(l), bonne: degres.indexOf("VI") + 1, leurres: [1, 2, 3, 4], ordre: true });
}

/* ---------- Les mots, les voix et l'histoire ---------- */

export const MOTS_ITALIENS = [["legato", T("En liant les notes")], ["staccato", T("En détachant les notes")], ["dolce", T("Avec douceur")], ["da capo", T("Reprends depuis le début")], ["solo", T("Une seule personne joue")], ["tutti", T("Tout le monde joue")], ["a cappella", T("Sans instruments")], ["poco a poco", T("Petit à petit")]];
function motsItaliens(h, niveau, i) {
  const l = MOTS_ITALIENS.slice(0, 5 + niveau), [mot, sens] = tirer(h, l);
  if (i % 2) return qcm(h, { consigne: T("Quel mot de musique correspond à cette idée : {sens} ?", { sens }), bonne: mot, leurres: melanger(h, l.map((x) => x[0])) });
  return qcm(h, { consigne: T("En musique, que veut dire « {mot} » ?", { mot }), bonne: sens, leurres: melanger(h, l.map((x) => x[1])) });
}
/** Du plus grave au plus aigu. */
export const VOIX = [T("Basse"), T("Baryton"), T("Ténor"), T("Contralto"), T("Mezzo-soprano"), T("Soprano")], ARCHETS = [T("Contrebasse"), T("Violoncelle"), T("Alto"), T("Violon")];
function voix(h, niveau, i) {
  const haut = h() < 0.5, extreme = (l) => l.reduce((a, b) => (VOIX.indexOf(b) > VOIX.indexOf(a) === haut ? b : a));
  if (i % 3 === 0) { const l = melanger(h, VOIX).slice(0, niveau ? 4 : 3); return qcm(h, { consigne: haut ? T("Laquelle de ces voix est la plus aiguë ?") : T("Laquelle de ces voix est la plus grave ?"), bonne: extreme(l), leurres: l }); }
  if (i % 3 === 1) { const k = entre(h, 0, 4), [a, b] = haut ? [k, k + 1] : [k + 1, k]; return qcm(h, { consigne: haut ? T("Quelle voix est juste un peu plus aiguë que celle-ci : {voix} ?", { voix: VOIX[a] }) : T("Quelle voix est juste un peu plus grave que celle-ci : {voix} ?", { voix: VOIX[a] }), bonne: VOIX[b], leurres: melanger(h, VOIX.filter((_, j) => j !== a)) }); }
  const l = melanger(h, ARCHETS).slice(0, 3), rang = (x) => ARCHETS.indexOf(x);
  return qcm(h, { consigne: haut ? T("Lequel de ces instruments joue le plus aigu ?") : T("Lequel de ces instruments joue le plus grave ?"), bonne: l.reduce((a, b) => (rang(b) > rang(a) === haut ? b : a)), leurres: l });
}
/** Chaque époque : son nom, ses dates environ, et des personnes avec leur année de naissance. */
export const EPOQUES = [
  [T("Le baroque"), T("Le baroque va d'environ 1600 à 1750."), [["Barbara Strozzi", 1619], ["Antonio Vivaldi", 1678], ["Jean-Sébastien Bach", 1685]]],
  [T("L'époque classique"), T("L'époque classique va d'environ 1750 à 1820."), [["Joseph Haydn", 1732], ["Wolfgang Amadeus Mozart", 1756]]],
  [T("Le romantisme"), T("Le romantisme va d'environ 1820 à 1900."), [["Frédéric Chopin", 1810], ["Franz Liszt", 1811], ["Clara Schumann", 1819], ["Johannes Brahms", 1833]]],
  [T("Le vingtième siècle"), T("Le vingtième siècle va de 1901 à 2000."), [["Maurice Ravel", 1875], ["Béla Bartók", 1881], ["Igor Stravinsky", 1882], ["Lili Boulanger", 1893]]],
].map(([nom, dates, gens]) => [nom, dates, gens.map(([x, ne]) => [T(x), ne])]);
function epoques(h, niveau, i) {
  const k = entre(h, 0, 3), [epoque, , gens] = EPOQUES[k], [nom] = tirer(h, gens), noms = EPOQUES.map((x) => x[0]);
  if (i % 4 === 0) return qcm(h, { consigne: T("À quelle époque associe-t-on la musique de {nom} ?", { nom }), bonne: epoque, leurres: noms, ordre: true });
  if (i % 4 === 1) return qcm(h, { consigne: T("Quel nom associe-t-on à cette époque : {epoque} ?", { epoque }), bonne: nom, leurres: melanger(h, EPOQUES.filter((_, j) => j !== k).map((x) => tirer(h, x[2])[0])) });
  if (i % 4 === 2) return k === 3 ? null : qcm(h, { consigne: T("Quelle époque vient juste après celle-ci : {epoque} ?", { epoque }), bonne: noms[k + 1], leurres: noms.filter((_, j) => j !== k), ordre: true });
  const l = melanger(h, EPOQUES).slice(0, 3).map((x) => tirer(h, x[2])).sort((a, b) => a[1] - b[1]);
  return qcm(h, { consigne: T("Qui est né en premier ?"), bonne: l[0][0], leurres: l.map((x) => x[0]) });
}

export const SECTIONS_AUTRES = [
  ["D'autres gammes", [
    ["chromatique", "La gamme chromatique", "Elle passe par toutes les touches, noires et blanches, sans en sauter. Il y a douze demi-tons dans une octave.", chromatique],
    ["par-tons", "La gamme par tons", "Chaque note est un ton plus haut que la précédente. Sans demi-ton, la musique semble flotter.", parTons],
    ["modes", "Les modes dorien et mixolydien", "Joue les touches blanches de ré à ré : c'est le mode dorien. De sol à sol, c'est le mode mixolydien.", modes],
  ]],
  ["Jouer et reconnaître", [
    ["arpeges", "Les arpèges", "Un arpège, ce sont les notes d'un accord jouées l'une après l'autre.", arpeges],
    ["dictees", "Suivre une mélodie", "Écoute si chaque note monte ou descend, et si elle fait un petit pas ou un grand saut.", dictees],
    ["quatre-accords", "Quatre accords pour une chanson", "Les degrés I, IV, V et VI servent dans énormément de chansons. En majeur, seul le degré VI est mineur parmi les quatre.", quatreAccords],
  ]],
  ["Les mots, les voix et l'histoire", [
    ["mots-italiens", "Les mots de la partition", "Beaucoup de mots écrits sur les partitions viennent de l'italien. Ils disent comment jouer.", motsItaliens],
    ["voix", "Les voix, du grave à l'aigu", "La basse est la voix la plus grave, la soprano la plus aiguë. Pour les instruments à cordes, plus la caisse est grande, plus le son est grave.", voix],
    ["epoques", "Les grandes époques", "On classe souvent la musique européenne par époques : le baroque, l'époque classique, le romantisme, puis le vingtième siècle.", epoques],
  ]],
];
