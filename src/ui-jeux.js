// Les jeux hors des leçons : partie d'échecs, problème du jour, contre la montre, cartes mémoire et clavier libre.
import * as c from "./core.js";
import * as e from "./echecs.js";
import { rangDuJour } from "./cours-echecs.js";
import { relire } from "./explications-echecs.js";
import { frequence } from "./musique.js";
import { tirerEclair, tirerProbleme } from "./matieres.js";
import { T } from "./outils.js";

export function creerJeux(outils) {
  const { h, t, icone, mascotte, mascotteAnimee, app, etat, changer, dialogue, accueil, notes, sonner, robot, matieres, session, terminee, compter, dire, index, melanger, donnees } = outils;
  const { ech, piano, texte } = matieres;
  const uci = (x) => e.nomCase(x.de) + e.nomCase(x.vers) + (x.promotion || "");

  /** Le cadre d'un jeu : une croix, un titre, un contenu. */
  function ecran(titre, ...contenu) {
    document.body.className = "en-lecon";
    const el = h("div", { class: "lecon" },
      h("div", { class: "barre" }, h("button", { class: "fermer", "aria-label": t("Quitter"), onclick: accueil }, icone("croix")), h("b", { class: "titre-barre" }, titre)), ...contenu);
    app.replaceChildren(el);
    scrollTo(0, 0);
    return el;
  }

  /* ---------- Partie contre l'ordinateur ---------- */

  const FORCES = [T("Très facile"), T("Facile"), T("Moyen"), T("Difficile"), T("Expert")];
  function nouvellePartie() {
    let niveau = 1, camp = 1;
    const choix = (noms, valeurs, defaut, surChoix) => {
      const boutons = noms.map((nom, i) => h("button", { class: "option", "aria-pressed": String(valeurs[i] === defaut), onclick: () => { boutons.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); surChoix(valeurs[i]); } }, nom));
      return h("div", { class: "options serre" }, boutons);
    };
    const d = dialogue(t("Partie contre l'ordinateur"), h("div", { class: "pile" },
      etat().partie && h("button", { class: "bouton jaune", onclick: () => { d.close(); partie(); } }, t("Reprendre la partie en cours")),
      h("h3", {}, t("Force de l'ordinateur")), choix(FORCES.map(texte), [0, 1, 2, 3, 4], niveau, (x) => { niveau = x; }),
      h("h3", {}, t("Tu joues")), choix([t("Les blancs"), t("Les noirs")], [1, -1], camp, (x) => { camp = x; })),
    [[t("Commencer"), () => { changer({ ...etat(), partie: { camp, niveau, coups: [] } }); partie(); }], [t("Fermer")]]);
    d.classList.add("large");
  }

  function partie() {
    const { camp, niveau } = etat().partie;
    let positions = [e.lireFen(e.DEPART)], joues = [], tour = 0, finie = false;
    const p = () => positions.at(-1);
    const avancer = (x) => { positions.push(e.jouer(p(), x)); joues.push(x); };
    for (const joue of etat().partie.coups) {
      const x = e.coupsLegaux(p()).find((y) => uci(y) === joue);
      if (!x) break; // une sauvegarde retouchée à la main : on s'arrête au dernier coup possible
      avancer(x);
    }
    const garder = () => changer({ ...etat(), partie: finie ? null : { camp, niveau, coups: joues.map(uci) } });

    const statut = h("p", { class: "statut", role: "status" });
    const liste = h("ol", { class: "coups", "aria-label": t("Coups joués"), tabindex: "0" });
    const prises = { 1: h("div", { class: "prises" }), "-1": h("div", { class: "prises" }) };
    /** Un joueur : son roi, son nom et ce qu'il a pris. Celui qui doit jouer est mis en avant. */
    const joueur = (k) => h("div", { class: "joueur" }, h("span", { class: "avatar" }, ech.dessin(6 * k)),
      h("div", {}, h("b", {}, k === camp ? t("Toi") : t("Ordinateur")), k === camp ? "" : h("small", {}, texte(FORCES[niveau]))), prises[k]);
    const joueurs = { 1: joueur(1), "-1": joueur(-1) };
    const b = ech.plateau(p(), { bas: camp, surCoup: (x) => { avancer(x); suite(); } });

    const montrer = () => {
      const dernier = joues.at(-1);
      b.montrer(p(), { dernier: dernier && [dernier.de, dernier.vers] });
      liste.replaceChildren(...joues.reduce((l, x, i) => { const coup = h("span", {}, ech.noter(positions[i], x)); if (i % 2) l.at(-1).append(coup); else l.push(h("li", {}, coup)); return l; }, []));
      liste.scrollTop = liste.scrollHeight;
      liste.scrollLeft = liste.scrollWidth;
      const perte = (k) => joues.filter((x) => Math.sign(x.prise) === k).map((x) => x.prise).sort((x, y) => Math.abs(y) - Math.abs(x));
      const valeur = (k) => [...p().cases].reduce((s, x) => s + (Math.sign(x) === k ? e.POINTS[Math.abs(x)] : 0), 0);
      for (const k of [1, -1]) prises[k].replaceChildren(...perte(-k).map(ech.dessin), valeur(k) > valeur(-k) ? h("b", {}, `+${valeur(k) - valeur(-k)}`) : "");
      for (const k of [1, -1]) joueurs[k].classList.toggle("trait-a-lui", !finie && p().trait === k);
      annuler.disabled = indice.disabled = finie || p().trait !== camp;
      if (joues.length < 2) annuler.disabled = true;
    };
    const fini = (gagne, raison) => {
      finie = true;
      b.figer();
      garder();
      montrer();
      if (gagne) changer({ ...etat(), stats: { ...etat().stats, gagnees: etat().stats.gagnees + 1 } });
      const gain = gagne ? 20 + niveau * 5 : 5;
      if (joues.length >= 10 || gagne) changer(c.terminer(etat(), { resultats: {}, erreurs: 1, aujourdhui: c.jourLocal(), gain }).etat);
      notes(gagne ? [523, 659, 784, 1047] : [330, 262], 0.14);
      statut.textContent = raison;
      abandon.hidden = true;
      dialogue(gagne ? t("Tu as gagné !") : raison, h("div", { class: "cadeau" }, mascotteAnimee(gagne ? "hourra" : "pense"), gagne ? h("p", {}, raison) : "", joues.length >= 10 || gagne ? h("p", {}, t("Tu gagnes {n} points.", { n: gain })) : ""),
        [[t("Nouvelle partie"), nouvellePartie], [t("Revoir mes erreurs"), () => revoir(positions, joues, camp)], [t("Voir l'échiquier")]]);
    };
    const suite = async () => {
      const mien = ++tour;
      garder();
      const s = e.situation(p(), positions.map(e.clePosition));
      montrer();
      if (s === "mat") return fini(p().trait !== camp, p().trait !== camp ? t("Échec et mat !") : t("Échec et mat. L'ordinateur gagne."));
      if (s === "pat" || s === "nulle") return fini(false, s === "pat" ? t("Pat : la partie est nulle.") : t("La partie est nulle."));
      if (p().trait === camp) {
        statut.textContent = s === "echec" ? t("Échec ! À toi de jouer") : t("À toi de jouer");
        return b.reveiller();
      }
      b.figer();
      statut.textContent = t("L'ordinateur réfléchit…");
      const [x] = await Promise.all([robot({ fen: e.ecrireFen(p()), niveau }), new Promise((r) => setTimeout(r, 450))]);
      if (mien !== tour || !b.el.isConnected) return;
      avancer(x);
      notes([x.prise ? 300 : 400], 0.06);
      suite();
    };
    const annuler = h("button", { class: "lien", onclick: () => { positions.splice(-2); joues.splice(-2); suite(); } }, icone("retour"), t("Annuler le coup"));
    const indice = h("button", { class: "lien", onclick: async () => {
      const mien = tour;
      indice.disabled = true;
      const x = await robot({ fen: e.ecrireFen(p()), niveau: 3 });
      if (mien !== tour || !b.el.isConnected) return;
      const dernier = joues.at(-1);
      b.montrer(p(), { dernier: dernier && [dernier.de, dernier.vers], fleche: [x.de, x.vers] });
      indice.disabled = false;
    } }, icone("ampoule"), t("Indice"));
    const abandon = h("button", { class: "lien", onclick: () => dialogue(t("Abandonner la partie ?"), t("L'ordinateur gagnera cette partie."), [[t("Continuer")], [t("Abandonner"), () => { tour++; fini(false, t("Tu as abandonné.")); }]]) }, icone("drapeau"), t("Abandonner"));
    ecran(t("Partie d'échecs"), h("div", { class: "partie" }, h("div", { class: "table" }, joueurs[-camp], b.el, joueurs[camp]),
      h("div", { class: "tableau" }, statut, liste, h("div", { class: "commandes" }, annuler, indice, abandon))));
    suite();
  }

  /** Les trois coups qui ont coûté le plus cher, avec le meilleur coup à la place. */
  async function revoir(positions, joues, camp) {
    const miens = joues.map((x, i) => [x, i]).filter(([, i]) => positions[i].trait === camp);
    const barre = h("progress", { max: miens.length, value: 0, "aria-label": t("Avancement") });
    const zone = h("div", { class: "exercice" }, h("h1", {}, t("Je relis ta partie…")), barre);
    ecran(t("Revoir mes erreurs"), zone);
    const erreurs = [];
    for (const [x, i] of miens) {
      const l = await robot({ fen: e.ecrireFen(positions[i]), analyse: true });
      if (!zone.isConnected) return;
      barre.value++;
      const note = (n) => Math.max(-1200, Math.min(1200, n));
      const moi = l.find((y) => uci(y.coup) === uci(x)), perte = moi ? note(l[0].note) - note(moi.note) : 0;
      if (perte >= 90) erreurs.push({ i, x, mieux: l[0].coup, perte });
    }
    const pires = erreurs.sort((a, b) => b.perte - a.perte).slice(0, 3).sort((a, b) => a.i - b.i);
    zone.replaceChildren(h("h1", {}, pires.length ? t("Tes coups à revoir") : t("Aucune grosse erreur, chapeau !")), ...(pires.length ? pires.map(({ i, x, mieux }) => h("section", { class: "bloc" },
      h("p", {}, t("Coup {n} : tu as joué {joue}. {mieux} était meilleur.", { n: Math.floor(i / 2) + 1, joue: ech.noter(positions[i], x), mieux: ech.noter(positions[i], mieux) })),
      ...relire(positions[i], x, mieux).map((l) => h("p", {}, texte(l))),
      ech.plateau(positions[i], { bas: camp, fausses: [x.vers], fleche: [mieux.de, mieux.vers] }).el)) : [mascotte("cool")]), h("button", { class: "bouton", onclick: accueil }, t("Continuer")));
  }

  function jouerProbleme() {
    const jour = c.jourLocal();
    session([tirerProbleme(rangDuJour(donnees().problemes, jour), donnees())], null, { titre: t("Problème résolu !"), apres: () => {
      const { stats } = etat();
      if (!stats.problemes.includes(jour)) changer({ ...etat(), stats: { ...stats, problemes: [...stats.problemes, jour] } });
    } });
  }
  const entrainementTactique = () => session(melanger([...donnees().problemes.keys()]).slice(0, 8).map((n) => tirerProbleme(n, donnees())));

  /* ---------- Contre la montre ---------- */

  const DUREE = 60;
  /** Une question éclair pour le cours ouvert. */
  function question() {
    const { matiere } = etat();
    if (matiere) return tirerEclair(matiere, donnees());
    const connus = Object.keys(c.progres(etat(), etat().langue).memoire).filter((k) => index().has(k) && !index().get(k).mot && !index().get(k).phrase);
    const mots = [...index().values()].filter((x) => !x.mot && !x.phrase && c.mots(x.source).length <= 2 && c.mots(x.cible).length <= 2);
    const reserve = connus.length >= 12 ? connus.map((k) => index().get(k)).filter((x) => c.mots(x.source).length <= 2) : mots.slice(0, 40);
    const bon = melanger(reserve.length >= 4 ? reserve : mots.slice(0, 40))[0];
    const autres = melanger(mots.slice(0, 200)).filter((x) => !x.sources.some((s) => bon.sources.includes(s)) && !x.formes.some((f) => bon.formes.includes(f)));
    const options = melanger([bon, ...new Map(autres.map((x) => [x.source, x])).values()].slice(0, 4));
    return { genre: "qcm", consigne: "Que veut dire ?", question: [bon.cible], options: options.map((x) => x.source), bonne: options.indexOf(bon), attendu: bon.source };
  }
  const cleJeu = () => `chrono-${c.coursOuvert(etat())}`;

  function chrono() {
    let score = 0, reste = DUREE, suite = 0, minuterie;
    const refs = {}; // les questions ratées, à reprendre plus tard
    const record = etat().stats.records[cleJeu()] ?? 0;
    const compteur = h("b", { class: "score" }, "0"), barre = h("progress", { max: DUREE, value: DUREE, "aria-label": t("Temps restant") }), secondes = h("b", { class: "secondes", "aria-hidden": "true" }, String(DUREE));
    const serie = h("span", { class: "serie-eclair" });
    const tableau = h("div", { class: "marque-points", hidden: true }, h("div", {}, h("small", {}, t("Bonnes réponses")), compteur), serie, h("div", {}, h("small", {}, t("Record")), h("b", {}, String(record))));
    const zone = h("div", { class: "exercice accueil-jeu" }), pied = h("div", { class: "pied" });
    const el = ecran(t("Contre la montre"), tableau, zone, pied);
    zone.append(h("div", { class: "planche" }, mascotte("cool")), h("h1", {}, t("Réponds au plus de questions possible en {n} secondes", { n: DUREE })), h("p", { class: "note" }, t("Ton record : {n}", { n: record })));
    pied.append(h("div", { class: "interieur" }, h("button", { class: "bouton", onclick: () => {
      el.querySelector(".titre-barre").replaceWith(barre, secondes);
      tableau.hidden = false;
      pied.remove();
      minuterie = setInterval(battre, 1000);
      suivante();
    } }, t("Commencer"))));
    /** Compte une réponse, juste ou non, puis passe à la suivante. */
    const compterReponse = (juste, ex) => {
      if (!juste && ex.ref) refs[ex.ref] = false;
      suite = juste ? suite + 1 : 0;
      if (juste) score++;
      compteur.textContent = String(score);
      serie.replaceChildren(...(suite >= 3 ? [icone("flamme"), h("b", {}, `×${suite}`)] : []));
      if (juste) for (const x of [compteur, suite >= 3 && serie]) if (x) { x.classList.remove("saute"); void x.offsetWidth; x.classList.add("saute"); }
      notes(juste ? [660 + Math.min(suite, 8) * 40] : [200], 0.08);
      setTimeout(() => { if (reste > 0 && zone.isConnected) suivante(); }, juste ? 250 : 1300);
    };
    const battre = () => {
      if (!zone.isConnected) return clearInterval(minuterie);
      barre.value = --reste;
      secondes.textContent = String(reste);
      el.classList.toggle("presse", reste <= 10);
      if (reste > 0) return;
      clearInterval(minuterie);
      const avant = etat().stats.records[cleJeu()] ?? 0;
      changer(c.noterRecord(etat(), cleJeu(), score));
      terminee({ titre: t("Temps écoulé !"), texte: score > avant ? t("Nouveau record !") : t("Ton record : {n}", { n: avant }), gain: Math.min(20, 5 + Math.floor(score / 2)), tuile: [t("Bonnes réponses"), String(score)], refs });
    };
    const suivante = () => {
      zone.className = "exercice eclair";
      zone.replaceChildren();
      const ex = question();
      let fait = false;
      matieres.GENRES[ex.genre](typeof ex.consigne === "string" ? { ...ex, consigne: { cle: ex.consigne } } : ex, zone, () => h("button"), (verdict) => {
        if (fait) return;
        fait = true;
        compterReponse(verdict === "juste", ex);
      });
      // Ici, toucher une réponse suffit : pas de bouton « Vérifier ».
      zone.querySelectorAll(".options .option").forEach((b, i) => b.addEventListener("click", () => {
        if (fait) return;
        zone.querySelectorAll(".options .option").forEach((x, k) => { x.disabled = true; if (k === ex.bonne) x.classList.add("trouve"); else if (k === i) x.classList.add("rate"); });
        fait = true;
        compterReponse(i === ex.bonne, ex);
      }));
    };
  }

  /* ---------- Cartes mémoire ---------- */

  function cartes(cles) {
    const file = cles.slice(0, 12), total = file.length, resultats = {};
    const barre = h("progress", { max: total, value: 0, "aria-label": t("Avancement") }), compte = h("b", { class: "secondes" });
    const zone = h("div", { class: "exercice" }), pied = h("div", { class: "interieur deux-choix" });
    const el = ecran("", zone, h("div", { class: "pied" }, pied));
    el.querySelector(".titre-barre").replaceWith(barre, compte);
    const suivante = () => {
      compte.textContent = `${barre.value}/${total}`;
      if (!file.length) return terminee({ titre: t("Cartes terminées !"), texte: compter(Object.values(resultats).filter(Boolean).length, "Tu savais {n} carte.", "Tu savais {n} cartes."), resultats });
      const cle = file.shift(), x = index().get(cle);
      const noter = (su) => { resultats[cle] = (resultats[cle] ?? true) && su; if (su) barre.value++; else file.push(cle); suivante(); };
      const retourner = () => {
        carte.classList.add("tournee");
        carte.replaceChildren(h("small", {}, t("Réponse")), h("b", { lang: etat().langue }, x.mot ?? x.cible), x.mot ? h("span", { lang: etat().langue }, x.cible) : "");
        carte.disabled = true;
        dire(x.cible);
        const su = h("button", { class: "bouton vert", onclick: () => noter(true) }, t("Je savais"));
        pied.replaceChildren(h("button", { class: "bouton rouge", onclick: () => noter(false) }, t("À revoir")), su);
        su.focus();
      };
      const carte = h("button", { class: "carte-memoire", onclick: retourner }, h("small", {}, t("Touche la carte pour la retourner")), h("b", {}, x.source));
      zone.replaceChildren(h("h1", {}, t("Tu te souviens ?")), h("div", { class: `paquet ${file.length > 1 ? "epais" : file.length ? "mince" : ""}` }, carte));
      pied.replaceChildren(h("button", { class: "bouton", onclick: retourner }, t("Retourner")));
      carte.focus({ preventScroll: true });
    };
    suivante();
  }

  function clavierLibre() {
    const p = piano({ noms: true, surNote: (n) => { sonner([frequence(n)], 0.9); const b = p.touche(n); b.classList.add("jouee"); setTimeout(() => b.classList.remove("jouee"), 250); } });
    ecran(t("Clavier libre"), h("div", { class: "exercice large" }, h("h1", {}, t("Joue ce que tu veux")), p.el));
  }

  return { nouvellePartie, reprendre: partie, jouerProbleme, entrainementTactique, chrono, cartes, clavierLibre };
}
