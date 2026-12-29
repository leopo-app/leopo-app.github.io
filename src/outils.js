// Petits outils communs aux matières. Le hasard est toujours reçu en paramètre, pour des tests reproductibles.

/** Un texte de l'app à traduire, avec ses valeurs. La clé est le texte français. */
export const T = (cle, valeurs) => ({ cle, valeurs });
/** Un hasard qui se répète : la même graine donne toujours la même suite de nombres. */
export const hasardDe = (graine) => () => {
  graine = (graine + 0x6d2b79f5) | 0;
  let x = Math.imul(graine ^ (graine >>> 15), 1 | graine);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};
export const entre = (hasard, a, b) => a + Math.floor(hasard() * (b - a + 1));
export const tirer = (hasard, liste) => liste[Math.floor(hasard() * liste.length)];
export function melanger(hasard, liste) {
  const l = [...liste];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
}

/** Une question à choix : la bonne réponse et ses leurres, mélangés. Un leurre égal à la bonne réponse ou à un autre est retiré. */
export function qcm(hasard, { bonne, leurres, nombre = 4, ordre = false, ...reste }) {
  const cle = (x) => (x?.f ? x.f[0] / x.f[1] : JSON.stringify(x)), vu = new Set();
  const uniques = (l) => l.filter((x) => !vu.has(cle(x)) && vu.add(cle(x)));
  // « ordre » : les réponses gardent l'ordre des leurres, qui contiennent alors la bonne (« Oui, Non »).
  const options = ordre ? uniques(leurres) : melanger(hasard, uniques([bonne, ...leurres]).slice(0, nombre));
  return { genre: "qcm", options, bonne: options.findIndex((x) => cle(x) === cle(bonne)), attendu: bonne, ...reste };
}

/** Appelle « faire » jusqu'à obtenir n exercices, différents autant que possible et jamais deux fois le même de suite. */
export function differents(n, faire) {
  const l = [], vus = new Set();
  let dernier, echecs = 0;
  while (l.length < n && echecs < n * 40) {
    const x = faire(l.length + Math.floor(echecs / 8)); // un genre épuisé laisse sa place au suivant
    const cle = x && JSON.stringify({ ...x, options: 0, bonne: 0 });
    if (!x || cle === dernier || (vus.has(cle) && echecs < n * 20)) { echecs++; continue; }
    vus.add(cle);
    dernier = cle;
    l.push(x);
  }
  return l;
}
