// Réseau d'abord, copie locale sinon : l'app reste à jour et marche hors ligne.
const CACHE = "leopo-v62";
const FICHIERS = ["./", "index.html", "style.css", "icone-180.png", "icone-192.png", "icone-512.png", "icone-masquable.png", "mascotte/bonjour.webp", "mascotte/rire.webp", "mascotte/cool.webp", "mascotte/amour.webp", "mascotte/fache.webp", "mascotte/pense.webp", "mascotte/surpris.webp", "mascotte/pleure.webp", "mascotte/dort.webp", "mascotte/hourra.webp", "mascotte/hourra-anime.webp", "mascotte/pleure-anime.webp", "mascotte/fache-anime.webp", "manifest.webmanifest", "src/app.js", "src/theme.js", "src/navigation.js", "src/installation.js", "src/core.js", "src/outils.js", "src/rappel.js", "src/matieres.js", "src/echecs.js", "src/robot.js", "src/cours-echecs.js", "src/maths.js", "src/maths-base.js", "src/maths-nombres.js", "src/maths-suite.js", "src/maths-autres.js", "src/maths-encore.js", "src/maths-bis.js", "src/maths-ter.js", "src/maths-quater.js", "src/maths-quinquies.js", "src/maths-sexies.js", "src/maths-extra.js", "src/musique-bis.js", "src/musique-ter.js", "src/musique-quater.js", "src/musique-quinquies.js", "src/musique-sexies.js", "src/musique-extra.js", "src/echecs-bis.js", "src/echecs-ter.js", "src/echecs-quater.js", "src/echecs-quinquies.js", "src/echecs-sexies.js", "src/echecs-extra.js", "src/explications-bis.js", "src/explications-ter.js", "src/explications-quater.js", "src/explications-quinquies.js", "src/explications-sexies.js", "src/explications-extra.js", "src/explications-nombres.js", "src/explications-suite.js", "src/explications-autres.js", "src/explications-encore.js", "src/musique-plus.js", "src/musique-suite.js", "src/musique-autres.js", "src/musique-encore.js", "src/echecs-plus.js", "src/echecs-suite.js", "src/echecs-autres.js", "src/echecs-encore.js", "src/maths-avancees.js", "src/ui-figures.js", "src/musique.js", "src/musique-avancee.js", "src/melodies.js", "src/explications.js", "src/explications-maths.js", "src/explications-musique.js", "src/explications-echecs.js", "src/ui-plateau.js", "src/ui-matieres.js", "src/ui-jeux.js", "cours/problemes-echecs.txt", "cours/cours.txt", "cours/histoires.txt", "cours/histoires-courtes.txt", "cours/grammaire.txt", "cours/exercices.txt", "cours/grammaire-en.txt", "cours/exercices-en.txt", "cours/traductions.txt", "cours/nl.txt", "cours/sv.txt", "cours/pl.txt", "cours/ro.txt", "cours/ca.txt"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((c) => /^(leopo|parlotte)-/.test(c) && c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) {
          const copie = r.clone();
          e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copie)));
        }
        return r;
      })
      .catch(async () => (await caches.match(e.request)) ?? Response.error()),
  );
});
