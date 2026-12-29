import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { MATIERES, leconsDe, composer } from "../src/matieres.js";
import { expliquer } from "../src/explications.js";
import { MATHS } from "../src/explications-maths.js";
import { MUSIQUE } from "../src/explications-musique.js";

/** Un hasard qui se répète : un échec se retrouve à l'identique. */
const hasard = (g) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function* exercices(matiere, tours) {
  for (const u of MATIERES[matiere].UNITES) for (const l of leconsDe(u)) for (let g = 0; g < tours; g++) for (const ex of composer(u, l, { problemes: [] }, hasard(g * 97 + 5))) yield [ex, `${u.id} ${l.niveau} ${g} : ${JSON.stringify([ex.consigne, ex.question])}`];
}
const texte = (x) => (Array.isArray(x) ? x.map(texte).join(" ") : x?.cle ? x.cle.replace(/\{(\w+)\}/g, (_, k) => { assert.ok(x.valeurs?.[k] !== undefined, `${x.cle} : ${k}`); return texte(x.valeurs[k]); }) : x?.note ? `<${x.note % 12}>` : x?.f ? x.f.join("/") : String(x));

/* ---------- Un second calcul, indépendant de celui de l'application ---------- */

/** La valeur d'un calcul écrit : « 2(x + 3) », « √25 », « 3² × 2 »… */
function calcul(brut, v = {}) {
  const s = brut.replace(/−/g, "-").replace(/×/g, "*").replace(/÷/g, "/").replace(/ /g, "").replace(/√(\d+)/g, "Math.sqrt($1)")
    .replace(/(\d|\))(?=[xy(])/g, "$1*").replace(/(x|y)(?=\()/g, "$1*").replace(/\)(?=\()/g, ")*").replace(/[⁰¹²³⁴-⁹]+/g, (x) => `**${[...x].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("")}`);
  assert.match(s, /^(?:[\d.+\-*/()xy]|Math\.sqrt)+$/, brut);
  return Function("x", "y", `return ${s.replace(/(^|[(])-([\dxy.]+)\*\*2/g, "$1-($2**2)")}`)(v.x, v.y);
}
const proche = (a, b) => Math.abs(a - b) < 1e-6;
/** Toutes les écritures séparées par « = » valent la même chose. */
function egales(ligne, v) {
  const [a, ...reste] = ligne.split(" = ").map((x) => calcul(x, v));
  for (const b of reste) assert.ok(proche(a, b), `${ligne} : ${a} et ${b}`);
  return a;
}
const LETTRES = /[a-wzA-Zé%:→°·]/;

test("chaque forme de question a son explication, et aucune règle ne reste inutilisée", () => {
  const vues = new Set();
  for (const matiere of ["maths", "musique"]) for (const [ex, nom] of exercices(matiere, 6)) {
    const lignes = expliquer(ex, ex.genre === "association" ? ex.paires[0][0] : undefined);
    assert.ok(lignes.length >= 1 && lignes.length <= 8, `${nom} : ${lignes.length} lignes`);
    for (const l of lignes) { const t = texte(l); assert.ok(t.length > 2, nom); assert.doesNotMatch(t, /undefined|NaN|Infinity|\[object|\{|null/, `${nom} → ${t}`); }
    vues.add(ex.question?.cle && MATHS[ex.question.cle] ? ex.question.cle : ex.consigne.cle);
  }
  assert.deepEqual([...Object.keys(MATHS), ...Object.keys(MUSIQUE)].filter((x) => !vues.has(x)), []);
});

test("maths : chaque égalité écrite est vraie, et la dernière donne la réponse", () => {
  const SANS_CALCUL = /^(?:Place ce nombre|Combien de centimètres mesure le crayon|Quel nombre est au milieu|Quelle valeur montre|Quelle est la température|Combien de côtés a|Combien de faces|Quel nombre revient|Arrondis|Quelle est la plus grande solution|La somme de deux nombres entiers|Toutes les faces d'un cube|Quel est le dernier chiffre de|Quel chiffre remplace □ dans|En hexadécimal, combien vaut|Voici des nombres rangés : \{l\}\. Quel est le |Combien vaut cette valeur absolue|Deux droites parallèles sont coupées par une troisième\. Un des|Dans un parallélogramme, .* opposé|Deux angles ont leur pointe|Un mur mesure \{a\} m |Voici les routes|Tu ranges \{t\} boules|À quelle puissance|Combien vaut ce logarithme|Le nombre de bactéries|Le même nombre remplace|Tu peins un grand cube.*trois faces|Un vélo coûte|Quand on écrit \{f\} avec une virgule|Une règle : .*(?:étapes te faut-il|plus grand nombre du trajet)|Un triangle a deux côtés égaux|Quelle est la plus petite valeur possible|Pour quelle valeur de x ce calcul)/; // la somme et le cube se vérifient en remplaçant : la réponse est au début ; les derniers chiffres et les quartiles sont refaits dans maths-extra.test.js et maths-ter.test.js
  let egalites = 0, finales = 0;
  for (const [ex, nom] of exercices("maths", 12)) for (const paire of ex.genre === "association" ? ex.paires : [null]) {
    const lignes = expliquer(ex, paire?.[0]).filter((l) => typeof l === "string"), cle = ex.question?.cle ?? ex.consigne.cle, reponse = paire ? paire[1] : ex.reponse;
    const visuel = ex.visuel?.lignes;
    let v = {}, essais = [{}];
    if (visuel) { // un système : on retrouve x et y en essayant tous les entiers
      const bons = []; for (let x = -40; x <= 40; x++) for (let y = -40; y <= 40; y++) if (visuel.every((l) => { const [a, b] = l.split(" = "); return proche(calcul(a, { x, y }), calcul(b)); })) bons.push({ x, y });
      assert.equal(bons.length, 1, nom); essais = bons;
    } else if (cle === "Trouve la valeur de x" || cle === "Combien vaut x ?") essais = [{ x: ex.reponse ?? ex.attendu }];
    else if (cle === "Quelle écriture est égale à celle-ci ?") essais = [{ x: 2 }, { x: -3 }, { x: 5.5 }];
    if (/diviseurs a le nombre|diviseur commun de|multiple commun de|^Tu as .* pommes|^Un autobus/.test(cle)) { assert.equal(expliquer(ex).at(-1).valeurs.n, reponse ?? ex.attendu, nom); finales++; continue; }
    if (/^(?:La somme de deux nombres entiers|Toutes les faces)/.test(cle)) assert.ok(lignes.at(-1).startsWith(`${reponse} `), nom);
    let dernier;
    for (v of essais) for (const l of lignes) {
      if (/[<>≤≥≈]/.test(l)) continue;
      if (/^y = −?\d+$/.test(l) && !visuel) { dernier = calcul(l.slice(4)); continue; }
      const duree = l.match(/^(\d+):(\d+) → (\d+):(\d+) : (\d+) min$/)?.slice(1).map(Number);
      if (duree) { const [h1, m1, h2, m2, d] = duree; assert.equal(h2 * 60 + m2 - h1 * 60 - m1, d, l); dernier = d; continue; }
      const propre = visuel || essais[0].x !== undefined ? l : l.replace(/^[xy] = /, "");
      if (LETTRES.test(propre) || !propre.includes(" = ")) continue;
      dernier = egales(propre, v); egalites++;
    }
    if (typeof reponse === "number" && !SANS_CALCUL.test(cle)) { assert.ok(dernier !== undefined && proche(dernier, reponse), `${nom} : ${lignes.join(" ¦ ")} au lieu de ${reponse}`); finales++; }
  }
  assert.ok(egalites > 20000, String(egalites)); assert.ok(finales > 8000, String(finales));
});

test("maths : comparaisons, points, heures et algèbre mènent à la bonne réponse", () => {
  const compare = { "<": (a, b) => a < b - 1e-9, ">": (a, b) => a > b + 1e-9, "=": proche, "≤": (a, b) => a <= b, "≥": (a, b) => a >= b };
  let n = 0;
  for (const [ex, nom] of exercices("maths", 12)) {
    const cle = ex.consigne.cle, lignes = expliquer(ex), dit = lignes.map(texte), fin = dit.at(-1);
    if (cle === "Quel signe convient ?") { const s = fin.match(/ ([<>=]) /)[1]; assert.equal(s, texte(ex.attendu), nom); const [a, b] = fin.split(` ${s} `).map((x) => calcul(x)); assert.ok(compare[s](a, b), `${nom} ${fin}`); }
    else if (cle === "Quelle réponse dit la même chose ?") assert.equal(fin, ex.attendu, nom);
    else if (cle === "Quel nombre peut remplacer x ?") { const [, a, s, b] = fin.match(/^(\S+) ([<>≤≥]) (\S+)$/); assert.ok(compare[s](calcul(a), calcul(b)) && calcul(a) === ex.attendu, `${nom} ${fin}`); }
    else if (ex.genre === "point" && dit.filter((l) => /^[xy] = /.test(l)).length === 2) assert.deepEqual(dit.slice(-2).map((l) => calcul(l.split(" = ").at(-1))), [ex.x, ex.y], nom);
    else if (cle.startsWith("Fais faire un demi-tour")) assert.ok(fin.endsWith(`→ ${ex.attendu}`), `${nom} ${fin}`);
    else if (cle.startsWith("La ligne pointillée")) assert.equal(Number(fin.match(/\d+/)[0]), Math.abs(ex.axe.x === undefined ? ex.y - ex.axe.y : ex.x - ex.axe.x), nom);
    else if (cle === "Place ce nombre sur la ligne") assert.ok(proche(ex.reponse, ex.reponse === 0 ? 0 : Number(fin.match(/(\d+)\.$/)[1]) * ex.pas * (/gauche/.test(fin) ? -1 : 1)), `${nom} ${fin}`);
    else if (cle === "Range du plus petit au plus grand") { const l = dit.length > 2 ? dit.slice(1).map((x) => Number(x.split(/[=≈] /)[1])) : fin.split(" < ").map(Number); assert.deepEqual(l, [...l].sort((a, b) => a - b), nom); assert.equal(l.length, ex.valeurs.length); }
    else if (ex.question?.cle?.startsWith("Le train part")) assert.ok(dit.some((l) => l.includes(`→ ${texte(ex.attendu)} :`)), nom);
    else if (cle === "Quelle fraction est égale à celle-ci ?" || cle === "Quelle fraction est égale à ce pourcentage ?") { const [a, b] = ex.attendu.f; assert.ok(fin.endsWith(`= ${a}/${b}`) || (dit.at(-2).endsWith(`= ${a}`) && fin.endsWith(`= ${b}`)), nom); }
    else if (/^Tu lances.*chance/.test(ex.question?.cle ?? "")) assert.ok(fin.split(" = ").at(-1) === texte(ex.attendu) || proche(calcul(fin.split(" = ").at(-1)), calcul(texte(ex.attendu))), `${nom} ${fin}`);
    else continue;
    n++;
  }
  assert.ok(n > 1200, String(n));
});

test("musique : les notes citées sont bien celles de l'exercice", () => {
  const notes = (l) => [...texte(l).matchAll(/<(\d+)>/g)].map((x) => Number(x[1])), classes = (l) => [...new Set(l.map((x) => x % 12))].sort((a, b) => a - b);
  let n = 0;
  for (const [ex, nom] of exercices("musique", 12)) {
    const cle = ex.consigne.cle, lignes = expliquer(ex), dit = lignes.map(texte), dernieres = notes(lignes.at(-1));
    const v = ex.visuel ?? {};
    if (/^Joue la gamme|^Joue l'accord/.test(cle)) assert.deepEqual(classes(dernieres), classes(ex.notes), nom);
    else if (cle === "Quel est cet accord ?" || cle === "Quelle note donne son nom à cet accord ?") { assert.deepEqual(classes(dernieres.slice(1)), classes(v.marques ?? v.notes), nom); if (ex.attendu.note) assert.equal(dernieres[0], ex.attendu.note % 12, nom); }
    else if (cle.startsWith("Quelle note manque")) assert.ok(dernieres.includes(ex.attendu.note % 12), nom);
    else if (cle.startsWith("Quelle note ne fait pas")) assert.ok(!dernieres.includes(ex.attendu.note % 12), nom);
    else if (cle === "Quelle est la note du milieu de cet accord : {accord} ?") assert.equal(dernieres[1], ex.attendu.note % 12, nom);
    else if (cle.startsWith("Quelle est la note du milieu")) assert.equal(dernieres[2], ex.attendu.note % 12, nom);
    else if (cle.startsWith("Quelle note ajoute")) assert.equal(dernieres.at(-1), ex.attendu.note % 12, nom);
    else if (/^Écoute la fin de ce morceau/.test(cle)) assert.ok(dit.some((l) => l.includes(`l'accord est ${ex.attendu.cle.toLowerCase()}`)) && /tierce picarde/.test(dit.at(-1)) === (ex.attendu.cle === "Majeur"), `${nom} ${dit.join(" ")}`);
    else if (/accord de quinte, majeur ou mineur/.test(cle)) { const sorte = ex.attendu.cle.split(" ").at(-1); assert.ok(dit.at(-1).includes(sorte) && (sorte === "quinte" || !/quinte/.test(dit.at(-1))), `${nom} ${dit.at(-1)}`); }
    else if (/majeur ou mineur \?$|majeure ou mineure \?$|est…$/.test(cle)) assert.ok(dit.at(-1).includes(texte(ex.attendu).toLowerCase()), `${nom} ${dit.at(-1)}`);
    else if (cle === "Combien de temps y a-t-il en tout ?") assert.equal(dit.at(-1).split(" = ").at(-1), String(ex.attendu), nom);
    else if (cle === "Combien de demi-tons y a-t-il entre ces deux touches ?") assert.match(dit.at(-1), new RegExp(` ${texte(ex.attendu)}\\.$`), nom);
    else if (cle.startsWith("Écoute deux fois")) assert.equal(new Set(dit[0].match(/<\d+> \w+/g)).size === 1, ex.attendu.cle === "Le même accord", nom);
    else if (cle.startsWith("Écoute. Quelle")) assert.deepEqual(dernieres, ex.ecoute.slice(0, 5).map((x) => x % 12), nom);
    else if (cle === "Joue ces accords l'un après l'autre") for (let rang = 0; rang < ex.notes.length; rang++) { const k = Math.floor(rang / 3) * 3; assert.deepEqual(classes(notes(expliquer(ex, { joue: ex.notes[rang] + 1, voulu: ex.notes[rang], rang }).at(-1))), classes(ex.notes.slice(k, k + 3)), nom); }
    else continue;
    n++;
  }
  assert.ok(n > 1500, String(n));
});

test("musique : la touche jouée par erreur est située du bon côté de la bonne", () => {
  const ex = { genre: "clavier", consigne: { cle: "Joue cette note" }, notes: [64] };
  assert.match(texte(expliquer(ex, { joue: 60, voulu: 64, rang: 0 })[0]), /<0>.*<4>.*plus à droite/);
  assert.match(texte(expliquer(ex, { joue: 67, voulu: 64, rang: 0 })[0]), /<7>.*<4>.*plus à gauche/);
});

test("musique : la place de chaque note, sur le clavier et sur la portée", () => {
  const clavier = (n, bemols) => texte(expliquer({ consigne: { cle: "Joue cette note" }, notes: [n], bemols })[0]), portee = (n, bemols) => texte(expliquer({ consigne: { cle: "Joue ce qui est écrit" }, notes: [n], bemols })[0]);
  const noires = [1, 3, 6, 8, 10]; // do♯ ré♯ | fa♯ sol♯ la♯
  for (let n = 60; n <= 77; n++) {
    const p = n % 12, t = clavier(n);
    if (noires.includes(p)) { assert.match(t, new RegExp(`touche noire juste à droite de <${p - 1}>`)); assert.match(clavier(n, true), new RegExp(`touche noire juste à gauche de <${p + 1}>`)); continue; }
    const gauche = noires.includes((p + 11) % 12), droite = noires.includes((p + 1) % 12);
    assert.equal(/ juste à gauche /.test(t), !gauche && droite, t); assert.equal(/ juste à droite /.test(t), gauche && !droite, t);
    assert.equal(/groupe de deux/.test(t), p < 5, t);
  }
  // Mi, sol, si, ré, fa sont sur les cinq lignes, de bas en haut.
  [64, 67, 71, 74, 77].forEach((n, k) => assert.match(portee(n), new RegExp(`sur la ligne ${k + 1},`)));
  [65, 69, 72, 76].forEach((n, k) => assert.match(portee(n), new RegExp(`entre les lignes ${k + 1} et ${k + 2},`)));
  assert.match(portee(70, true), /sur la ligne 3,/); assert.match(portee(66), /entre les lignes 1 et 2,/);
  assert.match(portee(60), /petite ligne/); assert.match(portee(62), /sous la ligne du bas/);
});

test("chaque fichier de l'application se lit sans faute de syntaxe", () => {
  for (const f of readdirSync(new URL("../src/", import.meta.url)).filter((x) => x.endsWith(".js"))) {
    const r = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: readFileSync(new URL(`../src/${f}`, import.meta.url)) });
    assert.equal(r.status, 0, `${f} : ${r.stderr}`);
  }
});
