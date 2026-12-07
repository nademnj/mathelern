import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Logarithm as "which exponent gives this value" (M10 LB1). Base/value kept
// to perfect powers so the answer is always a clean integer exponent.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const base = rng.pick([2, 3, 5] as const);
  const maxExp = Math.min(2 + difficultyTier, 6);
  const n = rng.int(1, maxExp);
  const value = base ** n;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Pour quel exposant n a-t-on : ${base}^n = ${value} ?`
        : `Für welchen Exponenten n gilt: ${base}^n = ${value}?`,
    },
    answer: { value: n },
    solutionSteps: [
      { label: fr ? "Question" : "Frage", expression: `${base}^n = ${value}` },
      { label: fr ? "Logarithme" : "Logarithmus", expression: `n = log_${base}(${value})` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `n = ${n}` },
    ],
  };
}
