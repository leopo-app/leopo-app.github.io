// Comment installer l'app sur cet appareil.
let invitation = null; // Chrome et Edge donnent une vraie fenêtre d'installation

export function ecouterInstallation(surChangement) {
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invitation = e; surChangement(); });
  addEventListener("appinstalled", () => { invitation = null; surChangement(); });
}

export const installee = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;

/** « bouton », « ios », « mac » ou rien. « nav » permet de tester sans l'appareil. */
export function moyen(nav = navigator, prete = Boolean(invitation), deja = installee()) {
  if (deja) return null;
  if (prete) return "bouton";
  const ios = /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1); // un iPad se présente comme un Mac
  if (ios) return "ios";
  return /Macintosh/.test(nav.userAgent) && /Version\/(1[7-9]|[2-9]\d)[\d.]* Safari/.test(nav.userAgent) ? "mac" : null;
}

export async function installer() {
  const e = invitation;
  invitation = null; // une invitation ne sert qu'une fois
  await e?.prompt();
}
