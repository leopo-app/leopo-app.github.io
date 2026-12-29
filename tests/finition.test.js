// L'app doit se présenter comme une vraie app : installation, lancement et version cohérents.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, openSync, readSync, closeSync } from "node:fs";
import { moyen } from "../src/installation.js";
import { lire } from "./commun.js";

const racine = new URL("../", import.meta.url);
const taille = (f) => { const b = Buffer.alloc(24), d = openSync(new URL(f, racine)); readSync(d, b, 0, 24, 0); closeSync(d); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test("la version affichée est celle du paquet", () => {
  assert.equal(lire("src/app.js").match(/const VERSION = "([^"]+)"/)[1], JSON.parse(lire("package.json")).version);
});
test("les icônes du manifeste existent à la bonne taille", () => {
  const m = JSON.parse(lire("manifest.webmanifest"));
  for (const i of m.icons) assert.deepEqual(taille(i.src), i.sizes.split("x").map(Number), i.src);
  assert.ok(m.icons.some((i) => i.purpose === "maskable") && m.icons.some((i) => !i.purpose));
});
test("chaque image de lancement a exactement la taille de l'écran visé", () => {
  const liens = [...lire("index.html").matchAll(/href="(lancement\/[^"]+)" media="\(device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)\) and \(orientation: (\w+)\)"/g)];
  assert.ok(liens.length > 20);
  for (const [, f, l, h, d, sens] of liens) assert.deepEqual(taille(f), (sens === "portrait" ? [l, h] : [h, l]).map((x) => x * d), f);
});
test("les raccourcis du manifeste ouvrent de vrais onglets", () => {
  for (const { url } of JSON.parse(lire("manifest.webmanifest")).shortcuts) assert.match(lire("src/app.js"), new RegExp(`^  \\["${url.split("#")[1]}", `, "m"));
});
test("tous les fichiers de src sont gardés hors ligne", async () => {
  const { readdirSync } = await import("node:fs");
  const sw = lire("sw.js");
  assert.deepEqual(readdirSync(new URL("src", racine)).filter((f) => f.endsWith(".js") && !sw.includes(`"src/${f}"`)), []);
});
test("l'installation proposée dépend de l'appareil", () => {
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
  assert.equal(moyen({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)" }, false, false), "ios");
  assert.equal(moyen({ userAgent: mac, platform: "MacIntel", maxTouchPoints: 5 }, false, false), "ios"); // iPad
  assert.equal(moyen({ userAgent: mac, platform: "MacIntel", maxTouchPoints: 0 }, false, false), "mac");
  assert.equal(moyen({ userAgent: mac.replace("Version/18.1", "Version/16.4"), maxTouchPoints: 0 }, false, false), null);
  assert.equal(moyen({ userAgent: "Chrome" }, true, false), "bouton");
  assert.equal(moyen({ userAgent: "iPhone" }, true, true), null); // déjà installée
});
test("l'aperçu de partage existe à la taille annoncée", () => {
  const page = lire("index.html");
  const dire = (nom) => page.match(new RegExp(`property="og:${nom}" content="([^"]+)"`))[1];
  assert.equal(dire("image"), `${dire("url")}partage.png`);
  assert.deepEqual(taille("partage.png"), [Number(dire("image:width")), Number(dire("image:height"))]);
});
