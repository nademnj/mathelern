import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Quadratische Gleichungen aufstellen und lösen (M10 7.5) -- Sachaufgaben,
// die auf eine quadratische Gleichung führen.
// Tiers 1-3: aufeinanderfolgende positive ganze Zahlen, deren Produkt
// gegeben ist. x·(x+1) = product, mit x = s die kleinere Zahl; gefragt ist
// die GRÖßERE Zahl s+1.
// Tiers 4-5: Rechteck, dessen Länge um d länger ist als die Breite, bei
// gegebener Fläche. x·(x+d) = area, mit x = w die Breite (gefragt).
export function generate({ difficultyTier, seed, locale = "de" }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const midnight = fr ? "Formule générale (discriminant)" : "Mitternachtsformel";

  if (difficultyTier <= 3) {
    const maxS = Math.min(15, 5 + difficultyTier * 3);
    const s = rng.int(3, maxS);
    const larger = s + 1;
    const product = s * larger;

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Le produit de deux entiers positifs consécutifs est ${product}. Quel est le plus grand des deux nombres ?`
          : `Das Produkt zweier aufeinanderfolgender positiver ganzer Zahlen ist ${product}. Wie lautet die größere Zahl?`,
      },
      answer: { value: larger },
      solutionSteps: [
        { label: fr ? "Mise en équation" : "Ansatz", expression: `x · (x + 1) = ${product}` },
        { label: fr ? "Réarrangé" : "Umgeformt", expression: `x² + x - ${product} = 0` },
        { label: `${midnight} (p = 1, q = -${product})`, expression: `x = (-1 ± √(1 + 4 · ${product})) / 2` },
        {
          label: fr ? "Solution positive" : "Positive Lösung",
          expression: fr ? `x = ${s} (solution négative rejetée)` : `x = ${s} (negative Lösung verwerfen)`,
        },
        { label: fr ? "Plus grand nombre" : "Größere Zahl", expression: `${s} + 1 = ${larger}` },
      ],
    };
  }

  const w = rng.int(3, 12);
  const d = rng.int(1, 6);
  const length = w + d;
  const area = w * length;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Un rectangle est plus long de ${d} cm que large. Son aire est de ${area} cm². Quelle est sa largeur ?`
        : `Ein Rechteck ist um ${d} cm länger als breit. Die Fläche beträgt ${area} cm². Wie breit ist das Rechteck?`,
    },
    answer: { value: w },
    solutionSteps: [
      { label: fr ? "Mise en équation" : "Ansatz", expression: `x · (x + ${d}) = ${area}` },
      { label: fr ? "Réarrangé" : "Umgeformt", expression: `x² + ${d}x - ${area} = 0` },
      { label: `${midnight} (p = ${d}, q = -${area})`, expression: `x = (-${d} ± √(${d}² + 4 · ${area})) / 2` },
      {
        label: fr ? "Solution positive" : "Positive Lösung",
        expression: fr ? `x = ${w} (solution négative rejetée)` : `x = ${w} (negative Lösung verwerfen)`,
      },
      { label: fr ? "Largeur" : "Breite", expression: `${w} cm` },
    ],
  };
}
