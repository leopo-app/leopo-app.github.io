// Lu avant le premier affichage : le bon thème et la bonne langue tout de suite, sans éclair blanc.
(() => {
  let etat = {};
  try { etat = JSON.parse(localStorage.getItem("leopo") ?? localStorage.getItem("parlotte")) ?? {}; } catch { /* sauvegarde illisible : app.js s'en occupe */ }
  const sombre = etat.theme === "sombre" || (etat.theme !== "clair" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = sombre ? "sombre" : "clair";
  if (/^[a-z]{2}$/.test(etat.depart)) document.documentElement.lang = etat.depart;
})();
