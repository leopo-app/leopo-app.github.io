// Le bouton Retour du téléphone ou du navigateur : il change d'écran au lieu de fermer l'app.

/** « chezSoi » dit si un onglet est affiché, « ouvrir » affiche un onglet, « reculer » ferme ce qui est ouvert par-dessus. */
export function suivreRetour({ app, chezSoi, onglet, ouvrir, reculer, connus }) {
  let attendu = false; // un retour demandé par l'app elle-même

  addEventListener("popstate", () => {
    if (attendu) { attendu = false; return; }
    if (!chezSoi() || document.querySelector("dialog[open]")) {
      reculer();
      // Encore dans la leçon (on demande de confirmer), ou un dialogue s'est fermé : on garde la même place.
      if (!chezSoi()) history.pushState({ seance: true }, "");
      else if (onglet() !== history.state?.onglet) history.pushState({ onglet: onglet() }, "", `#${onglet()}`);
      return;
    }
    if (history.state?.seance) return void history.back(); // une séance déjà finie : on passe
    const voulu = history.state?.onglet ?? location.hash.slice(1);
    ouvrir(connus.includes(voulu) ? voulu : "menu");
  });

  // Une séance remplace tout le cadre : elle compte pour un pas dans l'historique, et le rend en finissant.
  new MutationObserver(() => {
    const place = Boolean(history.state?.seance);
    if (!chezSoi() && !place) history.pushState({ seance: true }, "");
    else if (chezSoi() && place) { attendu = true; history.back(); }
  }).observe(app, { childList: true });

  history.replaceState({ onglet: onglet() }, "", `#${onglet()}`);
  return (nom) => { if (nom !== history.state?.onglet && !history.state?.seance) history.pushState({ onglet: nom }, "", `#${nom}`); };
}
