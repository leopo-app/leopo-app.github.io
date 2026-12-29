// Les dessins de géométrie et les graphiques. Chaque fonction reçoit les données de l'exercice et rend un élément.

export function creerFigures({ h, svg, texte }) {
  const rad = (d) => (d * Math.PI) / 180, n2 = (x) => Math.round(x * 100) / 100;
  const chemin = (points) => `M${points.map(([x, y]) => `${n2(x)} ${n2(y)}`).join("L")}Z`;
  const forme = (points) => `<path class="forme" d="${chemin(points)}"/>`;
  const mot = (x, y, m, classe = "") => `<text x="${n2(x)}" y="${n2(y)}" class="${classe}">${m}</text>`;
  const cm = (n) => (n === "?" ? "?" : `${texte(n)} cm`);
  const lieu = (x, y) => `(${texte(x)}, ${texte(y)})`;
  /** Un graphique se lit aussi à voix haute : « Pommes 5, Poires 3 ». */
  const decrit = (el, liste) => { el.removeAttribute("aria-hidden"); el.setAttribute("role", "img"); el.setAttribute("aria-label", liste); return el; };
  const MARGE = 9, PAS = 10;

  const dessins = {
    polygone: ({ cotes }) => svg(forme(Array.from({ length: cotes }, (_, k) => { const a = rad(90 + 180 / cotes + (360 * k) / cotes); return [50 + 44 * Math.cos(a), 50 + 44 * Math.sin(a)]; })), "figure", "0 0 100 100"),
    quadrilatere: ({ forme: nom }) => svg(forme({
      carre: [[20, 10], [80, 10], [80, 70], [20, 70]], rectangle: [[5, 15], [95, 15], [95, 65], [5, 65]], losange: [[50, 2], [76, 40], [50, 78], [24, 40]],
      trapeze: [[30, 15], [68, 15], [94, 65], [6, 65]], parallelogramme: [[30, 15], [97, 15], [70, 65], [3, 65]],
    }[nom]), "figure", "0 0 100 80"),
    "triangle-angles": ({ angles: [a, b, c] }) => {
      const l = (100 * Math.sin(rad(b))) / Math.sin(rad(c)), s = [[0, 0], [100, 0], [l * Math.cos(rad(a)), -l * Math.sin(rad(a))]];
      const milieu = [0, 1].map((k) => (s[0][k] + s[1][k] + s[2][k]) / 3);
      const noms = [`${a}°`, `${b}°`, "?"].map((m, k) => { const d = Math.hypot(milieu[0] - s[k][0], milieu[1] - s[k][1]), u = Math.min(0.62, 23 / d); return mot(s[k][0] + (milieu[0] - s[k][0]) * u, s[k][1] + (milieu[1] - s[k][1]) * u + 2.500, m); });
      const xs = s.map((p) => p[0]), haut = -s[2][1], x0 = Math.min(...xs);
      return svg(forme(s) + noms.join(""), "figure", `${n2(x0 - 4)} ${n2(-haut - 4)} ${n2(Math.max(...xs) - x0 + 8)} ${n2(haut + 8)}`);
    },
    "angle-plat": ({ degres }) => {
      const bout = (d, r) => [70 + r * Math.cos(rad(d)), 66 - r * Math.sin(rad(d))], [x, y] = bout(degres, 58), [a, b] = [bout(degres / 2, 24), bout(degres + (180 - degres) / 2, 24)];
      return svg(`<path class="trait" d="M6 66H134M70 66L${n2(x)} ${n2(y)}"/>${mot(a[0], a[1], `${degres}°`)}${mot(b[0], b[1], "?")}`, "figure large", "0 0 140 72");
    },
    triangle: ({ base, hauteur }) => {
      const k = 100 / Math.max(base, hauteur), b = base * k, t = hauteur * k, x = b * 0.36;
      return svg(`${forme([[0, t], [b, t], [x, 0]])}<path class="tirets" d="M${n2(x)} 1V${n2(t)}"/><path class="trait" d="M${n2(x)} ${n2(t - 5)}h5v5"/>${mot(b / 2, t + 9, cm(base))}${mot(x + 3, t * 0.84, cm(hauteur), "debut")}`, "figure", `-12 -3 ${n2(b + 24)} ${n2(t + 15)}`);
    },
    equerre: ({ l, h: haut, x, y }) => {
      const k = 100 / l, [L, H, X, Y] = [l * k, haut * k, x * k, y * k];
      return svg(`${forme([[0, 0], [L - X, 0], [L - X, Y], [L, Y], [L, H], [0, H]])}${mot(L / 2, H + 9, cm(l))}${mot(-3, H / 2 + 2, cm(haut), "fin")}${mot(L - X / 2, Y - 3, cm(x))}${mot(L - X + 3, Y / 2 - 1, cm(y), "debut")}`, "figure", `-24 -4 ${n2(L + 28)} ${n2(H + 16)}`);
    },
    cercle: ({ rayon, diametre }) => svg(`<circle class="forme" cx="50" cy="50" r="46"/><path class="trait" d="M${diametre ? 4 : 50} 50H96"/><circle cx="50" cy="50" r="1.800" class="donne"/>${mot(diametre ? 50 : 73, 44, cm(diametre ? 2 * rayon : rayon))}`, "figure", "0 0 100 100"),
    "triangle-droit": ({ a, b, c, cache }) => {
      const k = 90 / Math.max(a, b), [x, y] = [a * k, b * k], val = (nom, v) => cm(cache === nom ? "?" : v);
      return svg(`${forme([[0, y], [x, y], [0, 0]])}<path class="trait" d="M0 ${n2(y - 6)}h6v6"/>${mot(x / 2, y + 9, val("a", a))}${mot(-3, y / 2 + 2, val("b", b), "fin")}${mot(x / 2 + 4, y / 2 - 3, val("c", c), "debut")}`, "figure", `-26 -4 ${n2(Math.max(x, x / 2 + 30) + 30)} ${n2(y + 16)}`);
    },
    boite: ({ l, p, h: haut }) => {
      const k = 90 / Math.max(l + p * 0.36, haut + p * 0.36), [L, H, P] = [l * k, haut * k, p * k * 0.36];
      return svg(`${forme([[0, P], [P, 0], [L + P, 0], [L + P, H], [L, H + P], [0, H + P]])}<path class="trait" d="M0 ${n2(P)}H${n2(L)}V${n2(H + P)}M${n2(L)} ${n2(P)}L${n2(L + P)} 0"/>${mot(L / 2, H + P + 9, cm(l))}${mot(-3, P + H / 2 + 2, cm(haut), "fin")}${mot(L + P / 2 + 3, H + P / 2 + 7, cm(p), "debut")}`, "figure", `-24 -4 ${n2(L + P + 46)} ${n2(H + P + 17)}`);
    },
    lignes: ({ lignes }) => h("div", { class: "egalites" }, lignes.map((l) => h("p", { class: "question-calcul" }, l))),
    /** Un plan quadrillé de min à max, avec ce qu'il faut dessus : points, droite, miroir, point choisi, correction. */
    plan: ({ min, max, points = [], droite, axe, choisi, correction, rate }) => {
      const X = (x) => MARGE + (x - min) * PAS, Y = (y) => MARGE + (max - y) * PAS, cote = (max - min) * PAS + 2 * MARGE, tout = Array.from({ length: max - min + 1 }, (_, k) => min + k);
      let s = tout.map((n) => `<path class="grille" d="M${X(n)} ${Y(min)}V${Y(max)}M${X(min)} ${Y(n)}H${X(max)}"/>`).join("");
      s += `<path class="axe" d="M${X(0)} ${Y(min) + 4}V${Y(max) - 4}M${X(min) - 4} ${Y(0)}H${X(max) + 4}"/>`;
      s += tout.filter((n) => n).map((n) => mot(X(n), Y(0) + 6, texte(n), "petit") + mot(X(0) - 1.500, Y(n) + 2, texte(n), "petit fin")).join("");
      if (droite) {
        const [a, b] = droite, bords = [(min - b) / a, (max - b) / a].sort((u, v) => u - v), [x1, x2] = [Math.max(min, bords[0]), Math.min(max, bords[1])];
        s += `<path class="droite" d="M${n2(X(x1))} ${n2(Y(a * x1 + b))}L${n2(X(x2))} ${n2(Y(a * x2 + b))}"/>`;
      }
      if (axe) s += `<path class="miroir" d="${axe.x === undefined ? `M${X(min) - 4} ${Y(axe.y)}H${X(max) + 4}` : `M${X(axe.x)} ${Y(max) - 4}V${Y(min) + 4}`}"/>`;
      const rond = (x, y, classe) => `<circle class="${classe}" cx="${X(x)}" cy="${Y(y)}" r="2.800"/>`;
      s += points.map(([x, y, nom]) => rond(x, y, "donne") + mot(X(x) + 3.500, Y(y) - 3, nom, "debut")).join("");
      if (choisi) s += rond(...choisi, rate ? "rate" : "choisi");
      if (correction) s += rond(...correction, "juste");
      return decrit(svg(s, "figure large", `0 0 ${cote} ${cote}`), points.map(([x, y, nom]) => `${nom} ${lieu(x, y)}`).join(", "));
    },
    barres: ({ noms, valeurs, pas }) => {
      const lignes = Math.max(...valeurs) / pas + 1, k = 84 / lignes;
      let s = Array.from({ length: Math.round(lignes) + 1 }, (_, n) => `<path class="${n ? "grille" : "axe"}" d="M16 ${n2(90 - n * k)}H156"/>${mot(13, 92 - n * k, texte(n * pas), "petit fin")}`).join("");
      s += valeurs.map((v, n) => `<rect class="part-${n}" x="${23 + n * 34}" y="${n2(90 - (v / pas) * k)}" width="24" height="${n2((v / pas) * k)}"/>${mot(35 + n * 34, 99, texte(noms[n]))}`).join("");
      return decrit(svg(s, "figure graphique", "0 0 160 103"), noms.map((x, n) => `${texte(x)} ${texte(valeurs[n])}`).join(", "));
    },
    secteurs: ({ noms, parts, cache }) => {
      let debut = 0;
      const valeur = (n) => (n === cache ? "?" : `${parts[n]} %`);
      const s = parts.map((p, n) => {
        const au = (q, r) => [50 + r * Math.sin(rad(q * 3.6)), 50 - r * Math.cos(rad(q * 3.6))], [a, b, m] = [au(debut, 48), au(debut + p, 48), au(debut + p / 2, 33)];
        debut += p;
        return `<path class="part-${n}" d="M50 50L${n2(a[0])} ${n2(a[1])}A48 48 0 ${p > 50 ? 1 : 0} 1 ${n2(b[0])} ${n2(b[1])}Z"/>${mot(m[0], m[1] + 2.500, valeur(n), n === 1 ? "sur-jaune" : "sur-couleur")}`;
      }).join("");
      return h("div", { class: "camembert" }, decrit(svg(s, "figure", "0 0 100 100"), noms.map((x, n) => `${texte(x)} ${valeur(n)}`).join(", ")), h("ul", { class: "legende" }, noms.map((x, n) => h("li", {}, h("i", { class: `part-${n}` }), texte(x)))));
    },
    courbe: ({ noms, valeurs, min, max }) => {
      const k = 86 / (max - min), Y = (v) => 90 - (v - min) * k, X = (n) => 28 + n * 29;
      let s = Array.from({ length: max - min + 1 }, (_, n) => min + n).map((v) => `<path class="${v ? "grille" : "axe"}" d="M16 ${n2(Y(v))}H156"/>${v % 2 ? "" : mot(13, Y(v) + 2, `${texte(v)}°`, "petit fin")}`).join("");
      s += `<path class="courbe" d="M${valeurs.map((v, n) => `${X(n)} ${n2(Y(v))}`).join("L")}"/>` + valeurs.map((v, n) => `<circle class="donne" cx="${X(n)}" cy="${n2(Y(v))}" r="2.400"/>${mot(X(n), 100, texte(noms[n]))}`).join("");
      return decrit(svg(s, "figure graphique", "0 0 160 104"), noms.map((x, n) => `${texte(x)} ${texte(valeurs[n])}°`).join(", "));
    },
  };
  /** Le point du plan le plus proche d'un clic. */
  const caseDuPlan = ({ min, max }, cadre, { clientX, clientY }) => {
    const u = ((max - min) * PAS + 2 * MARGE) / cadre.width;
    return [min + Math.round(((clientX - cadre.left) * u - MARGE) / PAS), max - Math.round(((clientY - cadre.top) * u - MARGE) / PAS)];
  };
  return { dessins, lieu, caseDuPlan };
}
