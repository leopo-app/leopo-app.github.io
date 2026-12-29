// Un rappel de pratique à mettre dans son propre calendrier (sans navigateur ni serveur).
import { jourLocal, decaler } from "./core.js";

const MINUTES = 10;
export const REPETITIONS = { tous: "FREQ=DAILY", semaine: "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR" };

/** Heure locale sans fuseau : le rappel sonne à la même heure même en voyage. */
const compact = (jour, heure) => `${jour.replaceAll("-", "")}T${heure.replace(":", "")}00`;

/** Début et fin du premier rappel : aujourd'hui si l'heure n'est pas passée, sinon le prochain jour permis. */
export function premierRappel(heure, jours, maintenant = new Date()) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(heure) || !REPETITIONS[jours]) throw new Error("Rappel invalide");
  const [hh, mm] = heure.split(":").map(Number);
  let jour = jourLocal(maintenant);
  if (hh * 60 + mm <= maintenant.getHours() * 60 + maintenant.getMinutes()) jour = decaler(jour, 1);
  while (jours === "semaine" && [0, 6].includes(new Date(`${jour}T12:00:00`).getDay())) jour = decaler(jour, 1);
  const fin = hh * 60 + mm + MINUTES, p = (n) => String(n).padStart(2, "0");
  return [compact(jour, heure), compact(fin >= 1440 ? decaler(jour, 1) : jour, `${p(Math.floor(fin / 60) % 24)}:${p(fin % 60)}`)];
}

const proteger = (texte) => texte.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

/** La norme limite une ligne à 75 octets ; la suite commence par une espace. */
function plier(ligne) {
  const octets = new TextEncoder(), lignes = [""];
  for (const x of ligne) {
    if (octets.encode(lignes.at(-1) + x).length > 75) lignes.push(" ");
    lignes[lignes.length - 1] += x;
  }
  return lignes.join("\r\n");
}

/** Le contenu d'un fichier .ics (RFC 5545). L'identifiant est fixe : un nouveau rappel peut remplacer l'ancien. */
export function fichierRappel({ heure, jours, titre, texte }, maintenant = new Date()) {
  const [debut, fin] = premierRappel(heure, jours, maintenant);
  const cree = maintenant.toISOString().replace(/[-:]|\.\d+/g, "");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Leopo//Rappel//FR", "METHOD:PUBLISH",
    "BEGIN:VEVENT", "UID:rappel@leopo", `SEQUENCE:${Math.floor(maintenant / 60000)}`, `DTSTAMP:${cree}`,
    `DTSTART:${debut}`, `DTEND:${fin}`, `RRULE:${REPETITIONS[jours]}`,
    `SUMMARY:${proteger(titre)}`, `DESCRIPTION:${proteger(texte)}`, "TRANSP:TRANSPARENT",
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0M", `DESCRIPTION:${proteger(titre)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].map(plier).join("\r\n");
}

/** La page de Google Agenda déjà remplie : beaucoup de téléphones Android n'ouvrent pas les fichiers .ics. */
export function lienGoogle({ heure, jours, titre, texte }, maintenant = new Date()) {
  const q = new URLSearchParams({ action: "TEMPLATE", text: titre, details: texte, dates: premierRappel(heure, jours, maintenant).join("/"), recur: `RRULE:${REPETITIONS[jours]}` });
  return `https://calendar.google.com/calendar/render?${q}`;
}
