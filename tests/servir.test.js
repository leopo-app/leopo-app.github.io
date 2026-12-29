import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import net from "node:net";
import http from "node:http";
import { fileURLToPath } from "node:url";

const racine = new URL("../", import.meta.url);
const FICHIERS = [...readFileSync(new URL("sw.js", racine), "utf8").match(/FICHIERS = \[([^\]]*)\]/)[1].matchAll(/"([^"]+)"/g)].map((m) => m[1].replace("./", ""));

const portLibre = () => new Promise((r) => { const s = net.createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => r(port)); }); });
const demander = (port, f) => new Promise((r) => {
  http.get({ host: "127.0.0.1", port, path: `/${f}`, agent: false }, (x) => { x.resume(); x.on("end", () => r(x.statusCode)); }).on("error", (e) => r(e.code));
});

test("le serveur de npm start donne tous les fichiers, même demandés en même temps", { timeout: 30000 }, async () => {
  assert.equal(JSON.parse(readFileSync(new URL("package.json", racine), "utf8")).scripts.start, "python3 outils/servir.py");
  const port = await portLibre();
  const serveur = spawn("python3", [fileURLToPath(new URL("outils/servir.py", racine)), String(port)], { stdio: ["ignore", "pipe", "ignore"] });
  try {
    await new Promise((r, non) => { serveur.stdout.once("data", r); serveur.once("exit", () => non(new Error("le serveur ne démarre pas"))); });
    for (let tour = 0; tour < 3; tour++) {
      const etats = await Promise.all(FICHIERS.map((f) => demander(port, f)));
      assert.deepEqual(FICHIERS.filter((_, i) => etats[i] !== 200), []);
    }
  } finally { serveur.kill(); }
});
