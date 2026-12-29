// Hexadécimal, chiffres cachés, logique, températures, densités, données, énergie, paie, trigonométrie et identités : chaque réponse est refaite par un autre chemin, en essayant ou en comptant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { UNITES } from "../src/maths.js";
import { SECTIONS_BIS } from "../src/maths-bis.js";
import { hasardDe } from "../src/outils.js";
import { expliquer } from "../src/explications.js";

const proche = (a, b) => Math.abs(a - b) < 1e-6;
/** Le premier entier qui convient. */
const essai = (bon, de = 0) => { for (let n = de; n < 200000; n++) if (bon(n)) return n; };
const HEXA = "0123456789ABCDEF", lireHexa = (x) => [...x].reduce((s, c) => s * 16 + HEXA.indexOf(c), 0);
const fois = (n, d) => { let s = 0; for (let k = 0; k < n; k++) s += d; return s; };
/** Une égalité avec +, −, ×, □ remplacé par un chiffre. */
const vraie = (x) => { const [g, d] = x.split(" = "), l = g.split(" "); let r = Number(l[0]); for (let i = 1; i < l.length; i += 2) r = { "+": r + Number(l[i + 1]), "−": r - Number(l[i + 1]), "×": r * Number(l[i + 1]) }[l[i]]; return r === Number(d); };
const chiffre = (v) => { const l = [..."0123456789"].filter((c) => vraie(v.x.replaceAll("□", c))); assert.equal(l.length, 1, v.x); return Number(l[0]); };
/** Vaut-elle la même chose des deux côtés pour plusieurs x ? */
const identite = (v) => essai((n) => [2, 5, 11, 30].every((x) => {
  const valeur = (s) => { const p = s.replaceAll("□", String(n)); return Function("x", `return ${p.replaceAll("−", "-").replace(/(\d)x/g, "$1*x").replaceAll(")(", ")*(").replaceAll("²", "**2")}`)(x); }, [a, b] = v.x.split(" = ");
  return valeur(a) === valeur(b);
}));
const enF = (c) => 32 + c * 1.8;
const REFAIRE = [
  [/^Quel nombre s'écrit/, (v) => lireHexa(v.x)], [/^En hexadécimal/, (v) => HEXA.indexOf(v.x)], [/avec un seul chiffre hexa/, () => HEXA.length], [/chiffres hexadécimaux/, (v) => Array.from({ length: v.k }).reduce((l) => l * HEXA.length, 1)],
  [/^Quel chiffre remplace □ dans/, chiffre], [/^Le même chiffre/, chiffre],
  [/^Un sac/, (v) => essai((n) => Math.ceil(n / v.n) >= v.k)], // réparties le mieux possible, une couleur en a au moins k
  [/°C\. Combien/, (v) => enF(v.n)], [/°F\. Combien/, (v) => essai((c) => proche(enF(c), v.n))], [/^La température monte/, (v) => enF(v.n) - enF(0)],
  [/^Une ville/, (v) => essai((d) => d * v.k === v.n)], [/^Une région/, (v) => fois(v.k, v.d)], [/Combien de grammes/, (v) => v.m / v.v],
  [/photos/, (v) => essai((n) => n * v.p >= v.g * 1000)], [/^Tu télécharges/, (v) => essai((t) => t * v.v >= v.n)], [/^Un octet/, (v) => v.n / 8], [/^Une vidéo/, (v) => essai((n) => (n + 1) * v.m > v.d)],
  [/^Un appareil/, (v) => fois(v.t, v.p / 1000)], [/^Un kWh/, (v) => v.n * v.c], [/^Tu remplaces/, (v) => (v.t * v.a) / 1000 - (v.t * v.b) / 1000], [/^Un chauffage/, (v) => fois(30, v.k * v.t)],
  [/^Tu gagnes \{s\}/, (v) => { let s = 0; for (let h = 1; h <= v.n; h++) s += h > 40 ? v.s + v.s / 2 : v.s; return s; }], [/^Tu gagnes \{a\}/, (v) => essai((m) => m * 12 === v.a)], [/^Ta paie/, (v) => (v.v / 100) * (100 - v.p)], [/^Tu reçois/, (v) => v.b + (v.v / 100) * v.p],
  [/le sinus de/, (v) => v.a / v.c], [/le cosinus/, (v) => v.b / v.c], [/^Dans un triangle rectangle, le sinus/, (v) => v.s * v.c], [/tangente/, (v) => v.a / v.b],
  [/^Quel nombre remplace □ :/, identite],
];
/** Toutes les façons possibles pour une règle « si p alors q » : [p, q]. */
const MONDES = [[true, true], [false, true], [false, false]];
const FAUX = /ne |fermé|éteinte|à l'heure|n'a pas/;

for (const [section, unites] of SECTIONS_BIS) test(`${section} : chaque réponse est juste, et la seule`, () => {
  const vus = {};
  for (const [id] of unites) for (const niveau of [0, 1, 2, 3]) for (let g = 0; g < 60; g++) {
    const l = UNITES.find((u) => u.id === id).exercices(niveau, hasardDe(g * 211 + niveau));
    assert.equal(l.length, 10, id);
    for (const x of l) {
      const cle = x.question?.cle ?? x.consigne.cle, v = x.question?.valeurs ?? x.consigne.valeurs, ou = `${id} ${niveau} ${JSON.stringify(x)}`;
      const noter = () => { const k = `${cle} ${x.attendu.cle ?? ""}`; vus[k] = (vus[k] ?? 0) + 1; };
      if (x.genre === "nombre") assert.ok(proche(x.reponse * 100, Math.round(x.reponse * 100)) && x.reponse === x.attendu, ou);
      else { assert.equal(new Set(x.options.map((o) => o.cle ?? o)).size, x.options.length, ou); assert.deepEqual(x.options[x.bonne], x.attendu); }
      if (cle.startsWith("Comment s'écrit")) { assert.deepEqual(x.options.filter((o) => lireHexa(o) === v.n), [x.attendu], ou); assert.equal(x.options.length, 4); continue; }
      if (cle.startsWith("Cette phrase est fausse")) { assert.match(x.attendu.cle, /^Au moins/); noter(); continue; }
      if (cle.startsWith("{regle}")) { // ce qui reste vrai dans tous les mondes où le fait est vrai
        const suite = v.regle.cle.split(", ")[1], fait = !FAUX.test(v.fait.cle), surLaSuite = suite.replace(".", "").split(" ").filter((m) => m.length > 4 && v.fait.cle.toLowerCase().includes(m.toLowerCase())).length > 0;
        const reste = MONDES.filter((m) => m[surLaSuite ? 1 : 0] === fait), autre = new Set(reste.map((m) => m[surLaSuite ? 0 : 1]));
        if (autre.size > 1) assert.equal(x.attendu.cle, "On ne peut pas savoir", ou); else assert.equal(!FAUX.test(x.attendu.cle), [...autre][0], ou);
        noter(); continue;
      }
      if (/arrive en|Qui arrive/.test(cle)) { // le seul ordre qui respecte tous les indices
        const ordres = (r) => (r.length ? r.flatMap((a) => ordres(r.filter((b) => b !== a)).map((s) => [a, ...s])) : [[]]);
        const bons = ordres(x.options).filter((o) => v.l.every((p) => o.indexOf(p.valeurs.a) < o.indexOf(p.valeurs.b))); assert.equal(bons.length, 1, ou);
        assert.equal(x.attendu, /premier/.test(cle) ? bons[0][0] : bons[0].at(-1), ou); assert.equal(expliquer(x)[0].valeurs.l, bons[0].join(", "), ou); continue;
      }
      if (cle.startsWith("Quelle température")) { const t = x.options.map((o) => (o.includes("C") ? enF(parseFloat(o)) : parseFloat(o))); assert.ok(t.every((n, i) => i === x.bonne || n < t[x.bonne]), ou); vus[x.bonne] = 1; continue; }
      if (/flotte-t-il/.test(cle)) { assert.notEqual(v.m, v.v); assert.equal(x.attendu.cle, v.m < v.v ? "Oui" : "Non", ou); noter(); continue; }
      const f = REFAIRE.find(([m]) => m.test(cle)); assert.ok(f, cle); assert.ok(proche(f[1](v), x.reponse), `${ou} ${f[1](v)}`);
      if (/côté opposé à un angle mesure \{a\} cm et l'hyp|adjacent à un angle/.test(cle)) assert.ok((v.a ?? v.b) < v.c, ou);
    }
  }
  if (section === "Codes et énigmes") for (const k of ["On ne peut pas savoir", "Il pleut.", "Il ne pleut pas.", "Tom prend son parapluie.", "Tom ne prend pas son parapluie."].slice(0, 1)) assert.ok(Object.keys(vus).some((y) => y.endsWith(k)));
  for (const k of ["flotte-t-il ? Oui", "flotte-t-il ? Non"]) if (section === "Mesurer le monde") assert.ok(Object.entries(vus).some(([y, n]) => y.endsWith(k) && n > 100), k);
});

test("les quatre raisonnements sont tous posés", () => {
  const vus = new Set(), u = UNITES.find((x) => x.id === "logique");
  for (let g = 0; g < 200; g++) for (const x of u.exercices(1, hasardDe(g))) if (x.consigne.valeurs?.fait) vus.add(`${x.consigne.valeurs.fait.cle}${x.attendu.cle}`);
  assert.equal(vus.size, 16);
});
