// Rôles des notes, note sensible, cadence andalouse, pédale, basse d'Alberti, mouvements des voix, mélodies à l'envers et motifs qui montent : la suite du cours de musique. Une note est son numéro MIDI (60 : do du milieu).
import { T, entre, tirer, melanger, qcm } from "./outils.js";
import { note, clavier } from "./musique-encore.js";
import { nommee, accord } from "./musique-ter.js";
import { SIMPLES, notesDe, nomSimple } from "./musique-quater.js";
import { enPhrase, mineur } from "./musique-quinquies.js";

const OUI_NON = [T("Oui"), T("Non")], MAJEURE = [0, 2, 4, 5, 7, 9, 11, 12], pc = (n) => 60 + (n % 12), BLANCHES = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
const dites = (l) => enPhrase(l.map((n) => note(pc(n))));

/* ---------- Le rôle de chaque note ---------- */

/** Le rôle, son degré et sa distance à la première note, en demi-tons. */
export const ROLES = [[T("Tonique"), "I", 0], [T("Sous-dominante"), "IV", 5], [T("Dominante"), "V", 7], [T("Sensible"), "VII", 11]];
/** Les gammes majeures du chapitre ; fa et si♭ s'écrivent avec des bémols. */
const GAMMES = [60, 67, 65, 62, 69, 70], enBemol = (n) => [65, 70].includes(n), dans = (n, p) => note(pc(n + p), enBemol(n));
function roles(h, niveau, i) {
  const n = tirer(h, GAMMES.slice(0, 3 + niveau)), [role, degre, p] = tirer(h, ROLES), gamme = accord(n);
  if (i % 4 === 0) return qcm(h, { consigne: T("Gamme de {gamme}. Quelle note a ce rôle : {role} ?", { gamme, role }), bonne: dans(n, p), leurres: melanger(h, MAJEURE.slice(0, 7).filter((x) => x !== p)).map((x) => dans(n, x)) });
  if (i % 4 === 1) return qcm(h, { consigne: T("Gamme de {gamme}. Quel est le rôle de cette note : {note} ?", { gamme, note: dans(n, p) }), bonne: role, leurres: ROLES.map((x) => x[0]), ordre: true });
  if (i % 4 === 2) return clavier(niveau, T("Gamme de {gamme}. Joue la note qui a ce rôle : {role}", { gamme, role }), [pc(n + p)], enBemol(n));
  return qcm(h, { consigne: T("Quel degré de la gamme porte ce nom : {role} ?", { role }), bonne: degre, leurres: ROLES.map((x) => x[1]), ordre: true });
}
const FINALE = [T("Sur la sensible"), T("Sur la tonique")], MINEURES = [69, 64, 62, 67, 60];
function sensible(h, niveau, i) {
  const n = tirer(h, GAMMES.slice(0, 3 + niveau)), s = note(pc(n + 11));
  if (i % 5 === 0) return qcm(h, { consigne: T("Quelle est la note sensible de la gamme de {gamme} ?", { gamme: accord(n) }), bonne: s, leurres: melanger(h, [10, 7, 5, 2, 9]).map((x) => nommee(n + x)) });
  if (i % 5 === 1) return qcm(h, { consigne: T("{note} est la note sensible d'une gamme majeure. Laquelle ?", { note: s }), bonne: accord(n), leurres: melanger(h, [n + 11, n + 10, n + 7, n + 5, n + 2].map(accord)) });
  if (i % 5 === 2) { const b = n > 67 ? n - 12 : n; return clavier(niveau, T("Joue la note sensible de {gamme}, puis sa tonique", { gamme: accord(n) }), [b - 1, b], enBemol(n)); }
  if (i % 5 === 3) { const entiere = h() < 0.5, d = entre(h, 57, 65); return qcm(h, { consigne: T("Écoute cette gamme majeure. Sur quelle note s'arrête-t-elle ?"), ecoute: MAJEURE.slice(0, entiere ? 8 : 7).map((p) => d + p), bonne: FINALE[Number(entiere)], leurres: FINALE, ordre: true }); }
  const m = tirer(h, MINEURES.slice(0, 3 + Math.min(2, niveau))); return qcm(h, { consigne: T("En {gamme}, on monte {note} d'un demi-ton pour obtenir la note sensible. Quelle note obtiens-tu ?", { gamme: mineur(m), note: nommee(m + 10) }), bonne: note(pc(m + 11)), leurres: melanger(h, [nommee(m), nommee(m + 9), nommee(m + 7), nommee(m + 2)]) });
}

/* ---------- Ce que fait la basse ---------- */

const ANDALOUSE = [0, -2, -4, -5];
export const andalouse = (n) => ANDALOUSE.map((d, k) => (k ? accord(n + 12 + d) : mineur(n)));
const ACCORDS = { andalouse: [[0, 3, 7], [-2, 2, 5], [-4, 0, 3], [-5, -1, 2]], autre: [[0, 3, 7], [5, 8, 12], [7, 11, 14], [0, 3, 7]], autre2: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]] };
function cadence(h, niveau, i) {
  const n = tirer(h, [69, 64, 62, 67].slice(0, 2 + Math.min(2, niveau))), l = andalouse(n), bemols = n === 62 || n === 67;
  if (i % 4 === 0) return qcm(h, { consigne: T("Une cadence andalouse commence par l'accord de {a}. Quel est son dernier accord ?", { a: l[0] }), bonne: l[3], leurres: melanger(h, [mineur(n + 7), l[1], l[2], accord(n + 5), accord(n)]) });
  if (i % 4 === 1) { const k = entre(h, 1, 3); return qcm(h, { consigne: T("Voici une cadence andalouse : {l}. Quel accord remplace □ ?", { l: enPhrase(l.map((x, j) => (j === k ? "□" : x))) }), bonne: l[k], leurres: melanger(h, [mineur(n + 12 + ANDALOUSE[k]), accord(n + 5), accord(n + 11), accord(n + 3)]) }); }
  if (i % 4 === 2) return clavier(niveau, T("Cadence andalouse à partir de {a} : joue la note qui donne son nom à chaque accord", { a: l[0] }), ANDALOUSE.map((d) => n + d), bemols);
  const bon = h() < 0.5, d = entre(h, 57, 64); return qcm(h, { consigne: T("Écoute ces quatre accords. Descendent-ils toujours, comme dans une cadence andalouse ?"), ecoute: ACCORDS[bon ? "andalouse" : tirer(h, ["autre", "autre2"])].map((x) => x.map((p) => d + p)), temps: [2, 2, 2, 3], bonne: OUI_NON[Number(!bon)], leurres: OUI_NON, ordre: true });
}
function pedale(h, niveau, i) {
  const n = tirer(h, GAMMES.slice(0, 3 + niveau));
  if (i % 4 === 0) { const garde = h() < 0.5, d = entre(h, 60, 65), l = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]]; return qcm(h, { consigne: T("Écoute ces quatre accords. La note la plus grave reste-t-elle toujours la même ?"), ecoute: l.map((x) => [garde ? d - 12 : d - 12 + (x[0] % 12), ...x.map((p) => d + p)]), temps: [2, 2, 2, 3], bonne: OUI_NON[Number(!garde)], leurres: OUI_NON, ordre: true }); }
  if (i % 4 === 1) { const p = h() < 0.5 ? 0 : 7; return qcm(h, { consigne: p ? T("Un morceau en {gamme} tient une pédale sur la dominante. Quelle note reste à la basse ?", { gamme: accord(n) }) : T("Un morceau en {gamme} tient une pédale sur la tonique. Quelle note reste à la basse ?", { gamme: accord(n) }), bonne: nommee(n + p), leurres: melanger(h, [0, 2, 4, 5, 7, 9].filter((x) => x !== p)).map((x) => dans(n, x)) }); }
  if (i % 4 === 2) {
    const a = tirer(h, [60, 62, 64, 65, 67, 69]), a12 = a % 12, contient = (s) => notesDe(s).some((x) => x % 12 === a12), avec = melanger(h, SIMPLES.filter(contient)).slice(0, 2), sans = tirer(h, SIMPLES.filter((s) => !contient(s)));
    if (avec.length < 2) return null;
    const l = melanger(h, [...avec, sans]).map(nomSimple); return qcm(h, { consigne: T("La basse tient {note} pendant ces accords : {l}. Quel accord ne contient pas cette note ?", { note: note(a), l: enPhrase(l) }), bonne: nomSimple(sans), leurres: l, ordre: true });
  }
  const k = entre(h, 0, 2), a = BLANCHES[k + entre(h, 2, 3)], b = BLANCHES[k + entre(h, 4, 5)]; return clavier(niveau, T("Fais revenir la pédale entre les autres notes. Joue {l}", { l: dites([BLANCHES[k], a, BLANCHES[k], b]) }), [BLANCHES[k], a, BLANCHES[k], b]);
}
/** Basse d'Alberti : la note du bas, celle du haut, celle du milieu, celle du haut. */
export const alberti = ([a, b, c]) => [a, c, b, c];
const SORTES = [T("Une basse d'Alberti"), T("Un arpège qui monte")];
function basseAlberti(h, niveau, i) {
  const s = tirer(h, SIMPLES), l = notesDe(s);
  if (i % 4 === 0) return clavier(niveau, T("Joue une basse d'Alberti sur l'accord de {accord}", { accord: nomSimple(s) }), alberti(l));
  if (i % 4 === 1) { const k = entre(h, 1, 4); return qcm(h, { consigne: T("Basse d'Alberti sur l'accord de {accord}. Quelle est la note numéro {k} du motif ?", { accord: nomSimple(s), k }), bonne: note(pc(alberti(l)[k - 1])), leurres: l.map((n) => note(pc(n))), ordre: true }); }
  if (i % 4 === 2) { const a = h() < 0.5, x = l.map((n) => n - 12), m = a ? alberti(x) : [...x, x[0] + 12]; return qcm(h, { consigne: T("Écoute ce motif, joué deux fois. Qu'entends-tu ?"), ecoute: [...m, ...m], temps: Array(8).fill(0.5), bonne: SORTES[Number(!a)], leurres: SORTES, ordre: true }); }
  const [m, t] = tirer(h, [["4/4", 4], ["2/4", 2]]), n = entre(h, 2, 6 + niveau * 3), r = (n * t) / 2; return { genre: "nombre", consigne: T("Tu joues une basse d'Alberti en croches pendant {n} mesures à {m}. Combien de fois joues-tu le motif de quatre notes ?", { n, m }), question: null, reponse: r, attendu: r };
}

/* ---------- Des lignes et des motifs ---------- */

export const MOUVEMENTS = [T("Mouvement contraire"), T("Mouvement parallèle"), T("Mouvement oblique")];
const RECITS = [T("Une voix monte pendant que l'autre descend. Comment s'appelle ce mouvement ?"), T("Deux voix montent ensemble et gardent le même écart. Comment s'appelle ce mouvement ?"), T("Une voix garde sa note pendant que l'autre bouge. Comment s'appelle ce mouvement ?")];
/** Trois touches blanches séparées par des tons : deux voix qui montent ainsi gardent toujours le même écart. */
const MONTEES = [[0, 2, 4], [5, 7, 9], [7, 9, 11]];
function mouvements(h, niveau, i) {
  const k = entre(h, 0, 2);
  if (i % 4 === 0) {
    const monte = h() < 0.5, voix = (sens, base) => { const l = tirer(h, MONTEES).map((x) => base + x); return sens ? l : l.reverse(); }, tenue = (base) => Array(3).fill(base + tirer(h, [0, 2, 4, 5, 7, 9])), fixe = h() < 0.5;
    const bas = k === 2 && fixe ? tenue(48) : voix(monte, 48), haut = k === 2 ? (fixe ? voix(monte, 60) : tenue(60)) : voix(k === 0 ? !monte : monte, 60);
    return qcm(h, { consigne: T("Écoute ces deux voix, l'une grave, l'autre aiguë. Quel mouvement font-elles ?"), ecoute: bas.map((x, t) => [x, haut[t]]), temps: [2, 2, 3], bonne: MOUVEMENTS[k], leurres: MOUVEMENTS, ordre: true });
  }
  if (i % 4 === 1) return qcm(h, { consigne: RECITS[k], bonne: MOUVEMENTS[k], leurres: MOUVEMENTS, ordre: true });
  const a = entre(h, 1, 3), b = a + entre(h, 2, 4);
  if (i % 4 === 2) { const v = { a: note(BLANCHES[a]), b: note(pc(BLANCHES[b])) }, c = h() < 0.5; return qcm(h, { consigne: c ? T("La voix grave est sur {a}, la voix aiguë sur {b}. La voix aiguë monte d'une touche blanche. En mouvement contraire, sur quelle note va la voix grave ?", v) : T("La voix grave est sur {a}, la voix aiguë sur {b}. La voix aiguë monte d'une touche blanche. En mouvement parallèle, sur quelle note va la voix grave ?", v), bonne: note(BLANCHES[a + (c ? -1 : 1)]), leurres: [a - 1, a, a + 1, a + 2].map((x) => note(pc(BLANCHES[x]))), ordre: true }); }
  const bas = entre(h, 2, 4), pas = tirer(h, [[0, 1, 2], [0, 1, 0], [0, 2, 1], [0, 1, -1]]);
  return clavier(niveau, T("La voix aiguë joue {l}. Joue la voix grave en mouvement contraire, sur les touches blanches, à partir de {a}", { l: dites(pas.map((p) => BLANCHES[bas + p + 1])), a: note(BLANCHES[bas]) }), pas.map((p) => BLANCHES[bas - p]));
}
/** Une petite mélodie sur les touches blanches, sans deux fois la même note de suite. */
function air(h, n) { const l = [entre(h, 1, 6)]; while (l.length < n) l.push(tirer(h, [-2, -1, 1, 2].map((d) => l.at(-1) + d).filter((x) => x >= 0 && x < 7))); return l.map((k) => BLANCHES[k]); }
const pareilles = (a, b) => a.every((x, k) => x === b[k]);
function envers(h, niveau, i) {
  const n = 3 + Math.min(2, Math.ceil(niveau / 2)) + (i % 4 === 3 ? 0 : 1), l = air(h, n), r = [...l].reverse(); if (pareilles(l, r)) return null;
  if (i % 4 === 0) return clavier(niveau, T("Joue ces notes à l'envers, en commençant par la dernière : {l}", { l: dites(l) }), r);
  if (i % 4 === 1) { const k = entre(h, 1, n); return qcm(h, { consigne: T("Une mélodie joue {l}. Quand tu la joues à l'envers, quelle est la note numéro {k} ?", { l: dites(l), k }), bonne: note(r[k - 1]), leurres: melanger(h, [...l, 60, 62, 64, 65, 67, 69, 71].filter((x) => x !== r[k - 1])).map((x) => note(x)) }); }
  if (i % 4 === 2) { const oui = h() < 0.5, b = oui ? r : tirer(h, [l, air(h, n)]); return pareilles(b, r) === oui ? qcm(h, { consigne: T("Écoute deux mélodies de {n} notes. La seconde est-elle la première, jouée à l'envers ?", { n }), ecoute: [...l, ...b], temps: [...l, ...b].map((_, j) => (j === n - 1 ? 3 : 1)), bonne: OUI_NON[Number(!oui)], leurres: OUI_NON, ordre: true }) : null; }
  const miroir = [...l, ...r.slice(1)], k = entre(h, 0, miroir.length - 1); if (k === l.length - 1) return null;
  return qcm(h, { consigne: T("Cette mélodie est la même dans les deux sens : {l}. Quelle note remplace □ ?", { l: enPhrase(miroir.map((x, j) => (j === k ? "□" : note(x)))) }), bonne: note(miroir[k]), leurres: melanger(h, [60, 62, 64, 65, 67, 69, 71].filter((x) => x !== miroir[k])).map((x) => note(x)) });
}
const SENS = [T("Il monte"), T("Il descend"), T("Il reste à la même hauteur")];
function marche(h, niveau, i) {
  const forme = tirer(h, [[0, 1, 2], [0, 2, 1], [0, 1, 0], [0, 2, 0], [2, 1, 0], [1, 0, 2]].slice(0, 4 + Math.min(2, niveau))), d = entre(h, 0, 3), s = tirer(h, [1, -1]), dep = s > 0 ? d : d + 1, l = forme.map((p) => BLANCHES[dep + p]), bis = forme.map((p) => BLANCHES[dep + p + s]);
  if (i % 4 === 0) return clavier(niveau, s > 0 ? T("Motif : {l}. Rejoue-le une touche blanche plus haut", { l: dites(l) }) : T("Motif : {l}. Rejoue-le une touche blanche plus bas", { l: dites(l) }), bis);
  if (i % 4 === 1) return qcm(h, { consigne: T("Motif : {l}. Il recommence à partir de {a}, sur les touches blanches, avec la même forme. Quelle est alors sa dernière note ?", { l: dites(l), a: note(pc(bis[0])) }), bonne: note(pc(bis[2])), leurres: melanger(h, [-2, -1, 1, 2, 3].map((x) => BLANCHES[dep + forme[2] + s + x]).filter(Boolean)).map((x) => note(pc(x))) });
  if (i % 4 === 2) { const k = entre(h, 0, 2), pas = [1, -1, 0][k], b = k === 1 ? 3 : 1; return qcm(h, { consigne: T("Écoute ce motif, joué trois fois. Que fait-il d'une fois à l'autre ?"), ecoute: [0, 1, 2].flatMap((t) => forme.map((p) => BLANCHES[b + p + pas * t])), temps: Array.from({ length: 9 }, (_, j) => (j % 3 === 2 ? 2 : 1)), bonne: SENS[k], leurres: SENS, ordre: true }); }
  const k = entre(h, 3, 4 + Math.min(1, niveau)), a = entre(h, 0, 6); return qcm(h, { consigne: T("Un motif commence sur {a}. À chaque reprise, il commence une touche blanche plus haut. Sur quelle note commence-t-il la fois numéro {k} ?", { a: note(BLANCHES[a]), k }), bonne: note(BLANCHES[(a + k - 1) % 7]), leurres: melanger(h, [k - 2, k, k + 1, k - 3].map((x) => note(BLANCHES[(a + x) % 7]))) });
}

export const SECTIONS_SEXIES = [
  ["Le rôle de chaque note", [
    ["roles", "Tonique, dominante, sensible", "Certaines notes de la gamme ont un nom : la tonique est la première, la sous-dominante la quatrième, la dominante la cinquième et la sensible la septième.", roles],
    ["sensible", "La note sensible", "Elle est un demi-ton sous la tonique et donne envie d'y monter. En mineur, on monte souvent la septième note d'un demi-ton pour l'obtenir.", sensible],
  ]],
  ["Ce que fait la basse", [
    ["andalouse", "La cadence andalouse", "Quatre accords qui descendent, comme dans le flamenco : la mineur, sol majeur, fa majeur, mi majeur.", cadence],
    ["pedale", "La note pédale", "Une note tenue ou répétée à la basse pendant que les accords changent s'appelle une pédale. C'est souvent la tonique ou la dominante.", pedale],
    ["alberti", "La basse d'Alberti", "La main gauche joue les notes d'un accord une par une : bas, haut, milieu, haut. Mozart l'utilise souvent.", basseAlberti],
  ]],
  ["Des lignes et des motifs", [
    ["mouvements", "Deux voix qui bougent", "Si les voix vont en sens opposés, le mouvement est contraire. Si elles gardent le même écart, il est parallèle. Si une seule bouge, il est oblique.", mouvements],
    ["envers", "La mélodie à l'envers", "Jouer une mélodie de la fin au début donne une nouvelle mélodie. Bach s'amusait déjà à le faire.", envers],
    ["marche", "Le motif qui se déplace", "Un petit motif peut recommencer un peu plus haut ou un peu plus bas. Sa forme reste la même, et l'oreille le reconnaît.", marche],
  ]],
];
