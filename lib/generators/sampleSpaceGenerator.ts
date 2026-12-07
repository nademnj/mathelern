import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Sample space size (FOS11 LB3): rolling a die n times, |Ω| = 6^n.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const n = Math.min(1 + Math.ceil(difficultyTier / 2), 3);
  const result = 6 ** n;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Tu lances ${n} fois un dé normal. Combien d'éléments possède l'univers (ensemble fondamental) Ω ?`
        : `Du würfelst ${n}-mal mit einem normalen Würfel. Wie viele Elemente hat der Ergebnisraum Ω?`,
    },
    answer: { value: result },
    solutionSteps: [
      { label: fr ? "Par lancer" : "Pro Wurf", expression: fr ? "6 possibilités" : "6 Möglichkeiten" },
      { label: fr ? "Principe de dénombrement" : "Zählprinzip", expression: `6^${n}` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `${result}` },
    ],
  };
}
