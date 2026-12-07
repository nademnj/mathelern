import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Vierfeldertafel / contingency table (FOS11 LB4): row total from its two
// cells -- the simplest read of a four-field table, exact by construction.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const maxCount = 5 + difficultyTier * 2;
  const ab = rng.int(5, maxCount);
  const aNotB = rng.int(5, maxCount);
  const totalA = ab + aNotB;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Tableau de contingence : |A ∩ B| = ${ab}, |A ∩ B̄| = ${aNotB}. Quelle est |A| (somme de la ligne) ?`
        : `Vierfeldertafel: |A ∩ B| = ${ab}, |A ∩ B̄| = ${aNotB}. Wie groß ist |A| (Zeilensumme)?`,
    },
    answer: { value: totalA },
    solutionSteps: [
      { label: fr ? "Somme de la ligne" : "Zeilensumme", expression: "|A| = |A ∩ B| + |A ∩ B̄|" },
      { label: fr ? "Substitution" : "Einsetzen", expression: `${ab} + ${aNotB}` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `${totalA}` },
    ],
  };
}
