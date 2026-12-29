// La suite du cours de musique : gammes, accords et mélodies anciennes. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { MELODIES } from "./melodies.js";

/** Une note à nommer ; « bemols » choisit mi♭ plutôt que ré♯. */
const note = (n, bemols) => (bemols ? { note: n, bemols: true } : { note: n });
const avecBemols = (bemols) => (bemols ? { bemols: true } : {});
/** Quatre notes au choix : la bonne et les plus proches d'abord. */
const choixNote = (h, bonne, autres, bemols, reste) => qcm(h, { bonne: note(bonne, bemols), leurres: melanger(h, autres.filter((n) => n % 12 !== bonne % 12)).map((n) => note(n, bemols)), ...reste });

/* ---------- Distances et gammes ---------- */

const ECARTS = [T("Un demi-ton"), T("Un ton"), T("Un ton et demi"), T("Deux tons")];
const VERS = {
  1: T("Joue la note un demi-ton plus haut que {note}"), 2: T("Joue la note un ton plus haut que {note}"),
  [-1]: T("Joue la note un demi-ton plus bas que {note}"), [-2]: T("Joue la note un ton plus bas que {note}"),
};
function tons(h, niveau, i) {
  const a = entre(h, 60, 72), ecart = entre(h, 1, niveau ? 4 : 2);
  if (i % 3 === 0) return qcm(h, { consigne: T("Quelle distance sépare ces deux touches ?"), visuel: { type: "clavier", marques: [a, a + ecart] }, bonne: ECARTS[ecart - 1], leurres: ECARTS.slice(0, niveau ? 4 : 2), ordre: true });
  if (i % 3 === 1) {
    const d = entre(h, 1, 2) * (niveau && h() < 0.5 ? -1 : 1), de = entre(h, 62, 74);
    return { genre: "clavier", consigne: T(VERS[d].cle, { note: note(de) }), notes: [de + d], afficher: "cache", reperes: niveau < 3 };
  }
  const n = entre(h, 1, 3 + niveau * 2);
  return qcm(h, { consigne: T("Combien de demi-tons y a-t-il entre ces deux touches ?"), visuel: { type: "clavier", marques: [Math.min(a, 76 - n), Math.min(a, 76 - n) + n] }, bonne: n, leurres: [n + 1, n - 1, n + 2, n - 2].filter((x) => x > 0) });
}

const MODES = { majeur: [0, 2, 4, 5, 7, 9, 11, 12], mineur: [0, 2, 3, 5, 7, 8, 10, 12], cinq: [0, 2, 4, 7, 9, 12] };
const NOMS = { majeur: T("{note} majeur"), mineur: T("{note} mineur"), cinq: T("cinq notes sur {note}") };
const nommer = (n, mode, bemols) => T(NOMS[mode].cle, { note: note(n, bemols) });
/** [première note, mode, bémols]. Les gammes qui partent sous le do du milieu se jouent sur un clavier plus grave. */
const DO = [[60, "majeur"]];
const MAJEURES = [[55, "majeur"], [53, "majeur", true], [62, "majeur"], [57, "majeur"], [64, "majeur"]];
const MINEURES = [[57, "mineur"], [62, "mineur", true], [64, "mineur"], [60, "mineur", true], [55, "mineur", true]];
const CINQ_NOTES = [[60, "cinq"], [55, "cinq"], [53, "cinq"], [62, "cinq"]];

const gamme = (liste) => (h, niveau, i) => {
  const [base, mode, bemols] = tirer(h, liste.slice(0, 2 + niveau)), l = MODES[mode].map((x) => base + x), nom = nommer(base, mode, bemols), genre = i % 5;
  if (genre === 0 || genre === 3) {
    const descend = niveau > 0 && genre === 3;
    return { genre: "clavier", consigne: descend ? T("Joue la gamme de {gamme} en descendant", { gamme: nom }) : T("Joue la gamme de {gamme} en montant", { gamme: nom }), notes: descend ? [...l].reverse() : l, afficher: niveau > 2 ? "cache" : "noms", reperes: niveau < 3, ...avecBemols(bemols) };
  }
  if (genre === 1) {
    const k = entre(h, 1, l.length - 2);
    return choixNote(h, l[k], [l[k] - 1, l[k] + 1, l[k] - 2, l[k] + 2], bemols, { consigne: T("Quelle note manque dans la gamme de {gamme} ?", { gamme: nom }), visuel: { type: "suite", notes: l.map((n, j) => (j === k ? null : note(n, bemols))) } });
  }
  if (genre === 2) {
    const dehors = Array.from({ length: 12 }, (_, x) => base + x).filter((n) => !l.includes(n));
    return qcm(h, { consigne: T("Quelle note ne fait pas partie de la gamme de {gamme} ?", { gamme: nom }), bonne: note(tirer(h, dehors), bemols), leurres: melanger(h, l.slice(0, -1)).slice(0, 3).map((n) => note(n, bemols)) });
  }
  const k = entre(h, 0, l.length - 2);
  return qcm(h, { consigne: T("Dans la gamme de {gamme}, quelle distance y a-t-il de {a} à {b} ?", { gamme: nom, a: note(l[k], bemols), b: note(l[k + 1], bemols) }), bonne: ECARTS[l[k + 1] - l[k] - 1], leurres: ECARTS.slice(0, 3), ordre: true });
};

const MODE = [T("Majeure"), T("Mineure")];
function gammeOreille(h, niveau, i) {
  const mineur = h() < 0.5, mode = MODES[mineur ? "mineur" : "majeur"];
  if (i % 3 === 2) {
    const base = tirer(h, [60, 62, 64]);
    return { genre: "clavier", consigne: T("Écoute, puis rejoue la même chose"), notes: mode.slice(0, 3 + Math.min(2, niveau)).map((x) => base + x), afficher: "son", reperes: true, ...avecBemols(mineur && base === 60) };
  }
  const base = entre(h, 55, 67), l = mode.slice(0, niveau > 2 ? 5 : 8).map((x) => base + x);
  return qcm(h, { consigne: T("Écoute cette gamme. Est-elle majeure ou mineure ?"), ecoute: niveau > 1 && h() < 0.5 ? l.reverse() : l, temps: l.map(() => 1), bonne: MODE[Number(mineur)], leurres: MODE, ordre: true });
}

const BLANCHES = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
const INTERVALLES = [T("Seconde"), T("Tierce"), T("Quarte"), T("Quinte"), T("Sixte"), T("Septième"), T("Octave")];
function intervalles(h, niveau, i) {
  const k = entre(h, 1, [3, 4, 7, 7][niveau]), de = entre(h, 0, BLANCHES.length - 1 - k), deux = [BLANCHES[de], BLANCHES[de + k]];
  if (i % 3 === 2) return { genre: "clavier", consigne: T("Joue la touche blanche qui forme cet intervalle au-dessus de {note}", { note: note(deux[0]) }), titre: INTERVALLES[k - 1], notes: [deux[1]], afficher: "cache", reperes: niveau < 3 };
  const d = Math.max(0, Math.min(3, k - 2));
  return qcm(h, { consigne: T("Quel est cet intervalle ?"), visuel: i % 3 ? { type: "portee", notes: deux } : { type: "clavier", marques: deux }, bonne: INTERVALLES[k - 1], leurres: INTERVALLES.slice(d, d + 4), ordre: true });
}

/* ---------- Accords ---------- */

/** [note de base, mode, bémols] */
const ACC_MAJEURS = [[60, "majeur"], [65, "majeur"], [67, "majeur"], [62, "majeur"], [64, "majeur"], [69, "majeur"]];
const ACC_MINEURS = [[69, "mineur"], [62, "mineur"], [64, "mineur"], [60, "mineur", true], [67, "mineur", true], [65, "mineur", true]];
const trois = ([n, mode]) => [n, n + (mode === "mineur" ? 3 : 4), n + 7];
const nomAccord = (a) => nommer(...a);
const autresNoms = (h, a, liste) => melanger(h, liste.filter((x) => x[0] !== a[0] || x[1] !== a[1])).map(nomAccord);

const accord = (liste, autres) => (h, niveau, i) => {
  const connus = liste.slice(0, 3 + niveau), a = tirer(h, connus), l = trois(a), nom = nomAccord(a), genre = i % 4;
  if (genre === 0) return { genre: "clavier", consigne: T("Joue l'accord de {accord}", { accord: nom }), notes: l, afficher: niveau > 1 ? "cache" : "noms", reperes: niveau < 3, ensemble: 3, ...avecBemols(a[2]) };
  if (genre === 2) return choixNote(h, l[1], [l[1] - 1, l[1] + 1, l[1] + 2, l[1] - 2].filter((n) => n !== l[0]), a[2], { consigne: T("Quelle est la note du milieu dans l'accord de {accord} ?", { accord: nom }) });
  const leurres = niveau > 1 ? [nomAccord(autres.find((x) => x[0] === a[0])), ...autresNoms(h, a, connus)] : autresNoms(h, a, liste);
  return qcm(h, { consigne: T("Quel est cet accord ?"), visuel: genre === 3 && niveau ? { type: "portee", notes: l, accord: true, ...avecBemols(a[2]) } : { type: "clavier", marques: l }, bonne: nom, leurres });
};

const MODE_ACCORD = [T("Majeur"), T("Mineur")], RANG = [T("Le premier"), T("Le deuxième")];
function accordOreille(h, niveau, i) {
  const mineur = h() < 0.5, base = entre(h, 55, 67), l = trois([base, mineur ? "mineur" : "majeur"]);
  if (i % 3 === 2) {
    const autre = niveau > 1 ? entre(h, 55, 67) : base, deux = [trois([base, "majeur"]), trois([autre, "mineur"])], place = Number(h() < 0.5);
    return qcm(h, { consigne: T("Écoute les deux accords. Lequel est majeur ?"), ecoute: place ? deux.reverse() : deux, bonne: RANG[place], leurres: RANG, ordre: true });
  }
  return qcm(h, { consigne: T("Écoute cet accord. Est-il majeur ou mineur ?"), ecoute: i % 3 === 0 && niveau < 3 ? [...l, l] : [l], bonne: MODE_ACCORD[Number(mineur)], leurres: MODE_ACCORD, ordre: true });
}

/** Les mêmes notes dans un autre ordre : [accord, notes de bas en haut]. */
const RENVERSES = [
  [ACC_MAJEURS[0], [64, 67, 72]], [ACC_MAJEURS[1], [60, 65, 69]], [ACC_MAJEURS[2], [62, 67, 71]], [ACC_MINEURS[0], [60, 64, 69]], [ACC_MAJEURS[0], [67, 72, 76]],
  [ACC_MINEURS[0], [64, 69, 72]], [ACC_MINEURS[1], [65, 69, 74]], [ACC_MINEURS[2], [67, 71, 76]],
];
function renversements(h, niveau, i) {
  const [a, l] = tirer(h, RENVERSES.slice(0, 5 + niveau)), nom = nomAccord(a);
  if (i % 3 === 0) return qcm(h, { consigne: T("Quel est cet accord ?"), visuel: { type: "clavier", marques: l }, bonne: nom, leurres: autresNoms(h, a, [...ACC_MAJEURS.slice(0, 3), ...ACC_MINEURS.slice(0, 3)]) });
  if (i % 3 === 1) return { genre: "clavier", consigne: T("Joue l'accord de {accord}, avec {note} en bas", { accord: nom, note: note(l[0]) }), notes: l, afficher: niveau > 1 ? "cache" : "noms", reperes: niveau < 3, ensemble: 3 };
  return qcm(h, { consigne: T("Quelle note donne son nom à cet accord ?"), visuel: niveau > 1 ? { type: "portee", notes: l, accord: true } : { type: "clavier", marques: l }, bonne: note(a[0]), leurres: melanger(h, [...l.filter((n) => n % 12 !== a[0] % 12), a[0] + 2]).map((n) => note(n)) });
}

const SEPTIEMES = [[55, "majeur"], [60, "majeur", true], [62, "majeur"], [57, "majeur"], [64, "majeur"]];
function septiemes(h, niveau, i) {
  const a = tirer(h, SEPTIEMES.slice(0, 2 + niveau)), l = [...trois(a), a[0] + 10], nom = T("{note} septième", { note: note(a[0]) });
  if (i % 3 === 0) return { genre: "clavier", consigne: T("Joue l'accord de {accord}", { accord: nom }), notes: l, afficher: niveau > 1 ? "cache" : "noms", reperes: niveau < 3, ensemble: 4, ...avecBemols(a[2]) };
  if (i % 3 === 1) return choixNote(h, l[3], [l[3] + 1, l[3] - 1, l[3] - 2, l[3] + 3], a[2], { consigne: T("Quelle note ajoute-t-on à {accord} pour jouer {septieme} ?", { accord: nomAccord(a), septieme: nom }), visuel: { type: "clavier", marques: l.slice(0, 3) } });
  const base = entre(h, 55, 65), quatre = h() < 0.5, notes = [...trois([base, "majeur"]), base + 10], COMBIEN = [T("Trois notes"), T("Quatre notes")];
  return qcm(h, { consigne: T("Écoute cet accord. Combien de notes a-t-il ?"), ecoute: [quatre ? notes : notes.slice(0, 3)], bonne: COMBIEN[Number(quatre)], leurres: COMBIEN, ordre: true });
}

/** Les accords construits sur les six premières notes d'une gamme majeure : trois majeurs, trois mineurs. */
const SUR_DEGRE = [[0, "majeur"], [2, "mineur"], [4, "mineur"], [5, "majeur"], [7, "majeur"], [9, "mineur"]];
/** Suites très courantes, par numéro de note dans la gamme. */
const SUITES = [[0, 3, 4, 0], [0, 4, 5, 3], [5, 3, 0, 4], [0, 5, 3, 4]];
function suites(h, niveau, i) {
  if (i % 3 === 0) {
    const base = tirer(h, [60, 67, 62].slice(0, 1 + niveau)), [d, mode] = tirer(h, SUR_DEGRE), gamme = nommer(base, "majeur");
    return qcm(h, { consigne: T("Dans la gamme de {gamme}, l'accord construit sur {note} est…", { gamme, note: note(base + d) }), bonne: MODE_ACCORD[Number(mode === "mineur")], leurres: MODE_ACCORD, ordre: true });
  }
  if (i % 3 === 1) {
    const base = tirer(h, [60, 67].slice(0, 1 + niveau)), n = [2, 2, 3, 4][niveau], de = niveau < 2 ? entre(h, 0, 2) : 0;
    const l = tirer(h, SUITES).slice(de, de + n).map((k) => { const [d, mode] = SUR_DEGRE[k], x = base + d; return [x + 7 > 76 ? x - 12 : x, mode]; });
    return { genre: "clavier", consigne: T("Joue ces accords l'un après l'autre"), titre: l.flatMap((a, k) => (k ? ["→", nomAccord(a)] : [nomAccord(a)])), notes: l.flatMap(trois), afficher: "noms", reperes: niveau < 3, ensemble: 3 };
  }
  const PAREIL = [T("Le même accord"), T("Deux accords différents")], a = tirer(h, [...ACC_MAJEURS, ...ACC_MINEURS]), change = h() < 0.5;
  const b = change ? tirer(h, niveau > 1 ? [...ACC_MAJEURS, ...ACC_MINEURS].filter((x) => x[0] === a[0] && x[1] !== a[1]) : [...ACC_MAJEURS, ...ACC_MINEURS].filter((x) => x[0] !== a[0])) : a;
  return qcm(h, { consigne: T("Écoute deux fois. Est-ce le même accord ?"), ecoute: [trois(a), trois(b)], bonne: PAREIL[Number(change)], leurres: PAREIL, ordre: true });
}

/* ---------- Mélodies ---------- */

/** Une fois sur deux on joue la mélodie, une fois sur deux on la reconnaît à l'oreille. */
const anciennes = (...choix) => (h, niveau, i) => {
  const [titre, notes, temps, bemols] = MELODIES[choix[Math.floor(i / 2) % choix.length]];
  if (i % 2) return qcm(h, { consigne: T("Écoute. Quelle est cette mélodie ?"), ecoute: notes.slice(0, 14), temps: temps.slice(0, 14), bonne: T(titre), leurres: melanger(h, MELODIES.filter((m) => m[0] !== titre)).map((m) => T(m[0])) });
  const n = [8, 12, 16, 99][niveau];
  return { genre: "clavier", consigne: T("Joue la mélodie"), titre: T(titre), notes: notes.slice(0, n), temps: temps.slice(0, n), afficher: niveau > 1 ? "portee" : "noms", reperes: niveau < 3, ...avecBemols(bemols) };
};

export const SECTIONS_AVANCEES = [
  ["Les gammes", [
    ["tons", "Tons et demi-tons", "D'une touche à sa voisine, noire ou blanche, il y a un demi-ton. Deux demi-tons font un ton.", tons],
    ["gamme-do", "La gamme de do majeur", "Une gamme majeure avance ainsi : ton, ton, demi-ton, ton, ton, ton, demi-ton. En do, ce sont toutes les touches blanches.", gamme(DO)],
    ["gammes-majeures", "D'autres gammes majeures", "Le même chemin peut partir d'une autre note. Il faut alors une ou plusieurs touches noires. Le bémol (♭) baisse une note d'un demi-ton.", gamme(MAJEURES)],
    ["gammes-mineures", "Les gammes mineures", "La gamme mineure avance ainsi : ton, demi-ton, ton, ton, demi-ton, ton, ton. En la, ce sont toutes les touches blanches.", gamme(MINEURES)],
    ["gammes-oreille", "Majeure ou mineure ?", "Écoute surtout la troisième note : elle est un demi-ton plus basse dans la gamme mineure.", gammeOreille],
    ["cinq-notes-gamme", "La gamme de cinq notes", "Cette gamme n'a aucun demi-ton. Elle sert dans beaucoup de chansons anciennes, partout dans le monde.", gamme(CINQ_NOTES)],
    ["intervalles", "Les intervalles", "Compte les notes, y compris la première et la dernière : de do à mi, il y a trois notes, c'est une tierce.", intervalles],
  ]],
  ["Les accords", [
    ["accords-majeurs", "Les accords majeurs", "Pars d'une note, monte de quatre demi-tons, puis de trois : tu as un accord majeur.", accord(ACC_MAJEURS, ACC_MINEURS)],
    ["accords-mineurs", "Les accords mineurs", "Pars d'une note, monte de trois demi-tons, puis de quatre : tu as un accord mineur.", accord(ACC_MINEURS, ACC_MAJEURS)],
    ["accords-oreille", "Reconnaître un accord", "Écoute l'accord en entier avant de répondre. Seule la note du milieu change entre majeur et mineur.", accordOreille],
    ["renversements", "Changer l'ordre des notes", "Do, mi, sol ou mi, sol, do : c'est toujours l'accord de do. Seule la note du bas change.", renversements],
    ["septiemes", "Les accords de quatre notes", "Ajoute à un accord majeur une note trois demi-tons plus haut : cet accord de septième donne envie d'entendre la suite.", septiemes],
    ["suites-accords", "Enchaîner les accords", "Dans une gamme majeure, les accords construits sur les notes 1, 4 et 5 sont majeurs. Ceux des notes 2, 3 et 6 sont mineurs.", suites],
  ]],
  ["Mélodies anciennes", [
    ["anciennes-france", "Chansons françaises", "Chante la chanson dans ta tête pendant que tu joues : ton doigt suivra le rythme.", anciennes(5, 6, 7)],
    ["anciennes-ailleurs", "Chansons d'Amérique", "Ces chansons se transmettent depuis des générations. Écoute d'abord, joue ensuite.", anciennes(8, 9, 10)],
    ["anciennes-hiver", "Chants d'hiver", "Repère les notes qui se répètent : la mélodie devient plus facile à retenir.", anciennes(11, 12, 13)],
    ["anciennes-baroque", "Avant 1750", "Pachelbel, Petzold et Bach écrivent des mélodies qui avancent souvent par notes voisines.", anciennes(14, 15, 16)],
    ["anciennes-romantique", "Après 1800", "Beethoven, Brahms et Dvořák aiment les grandes phrases. Joue-les doucement.", anciennes(17, 18, 19)],
  ]],
];
