import { test } from "node:test";
import assert from "node:assert/strict";
import { premierRappel, fichierRappel, lienGoogle } from "../src/rappel.js";

const lundi = new Date(2026, 11, 28, 18, 30); // lundi 28 décembre 2026, 18 h 30
const r = { heure: "19:00", jours: "tous", titre: "Pratiquer avec Leopo", texte: "Une leçon, c'est court ; vas-y, \\o/" };

test("le premier rappel est aujourd'hui, ou demain si l'heure est passée", () => {
  assert.deepEqual(premierRappel("19:00", "tous", lundi), ["20261228T190000", "20261228T191000"]);
  assert.equal(premierRappel("18:30", "tous", lundi)[0], "20261229T183000");
  assert.equal(premierRappel("08:05", "tous", new Date(2026, 11, 31, 9))[0], "20270101T080500");
});
test("du lundi au vendredi, le premier rappel saute la fin de semaine", () => {
  assert.equal(premierRappel("08:00", "semaine", new Date(2027, 0, 1, 9))[0], "20270104T080000"); // vendredi, heure passée
  assert.equal(premierRappel("20:00", "semaine", new Date(2027, 0, 2, 9))[0], "20270104T200000"); // samedi
  assert.equal(premierRappel("20:00", "semaine", new Date(2027, 0, 1, 9))[0], "20270101T200000");
});
test("un rappel juste avant minuit finit le lendemain", () => {
  assert.deepEqual(premierRappel("23:55", "tous", lundi), ["20261228T235500", "20261229T000500"]);
});
test("une heure ou une répétition inconnue est refusée", () => {
  for (const [h, j] of [["", "tous"], ["24:00", "tous"], ["7:00", "tous"], ["19:00", "jamais"]]) assert.throws(() => premierRappel(h, j, lundi));
});
test("le fichier suit la norme : lignes courtes, textes protégés, alarme à l'heure", () => {
  const f = fichierRappel({ ...r, texte: r.texte + " é".repeat(80) }, lundi);
  assert.ok(f.endsWith("END:VCALENDAR\r\n"));
  assert.ok(!/[^\r]\n/.test(f));
  for (const l of f.split("\r\n")) assert.ok(Buffer.byteLength(l) <= 75, l);
  const deplie = f.replaceAll("\r\n ", "").split("\r\n");
  for (const l of ["DTSTART:20261228T190000", "RRULE:FREQ=DAILY", "TRIGGER:PT0M", "SUMMARY:Pratiquer avec Leopo"]) assert.ok(deplie.includes(l), l);
  assert.ok(deplie.includes(`DESCRIPTION:Une leçon\\, c'est court \\; vas-y\\, \\\\o/${" é".repeat(80)}`));
});
test("le lien Google porte la même heure et la même répétition", () => {
  const u = new URL(lienGoogle({ ...r, jours: "semaine" }, lundi));
  assert.equal(u.origin, "https://calendar.google.com");
  assert.equal(u.searchParams.get("dates"), "20261228T190000/20261228T191000");
  assert.equal(u.searchParams.get("recur"), "RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR");
  assert.equal(u.searchParams.get("text"), r.titre);
});
