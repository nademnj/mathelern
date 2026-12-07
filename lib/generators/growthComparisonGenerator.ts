import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Lineares vs. exponentielles Wachstum vergleichen (M10 2.1). All tiers use
// the same construction -- a linear step (+L per step) against an
// exponential step (×f per step) -- and only vary the number of steps n, so
// higher tiers simply let the exponential curve pull further ahead.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const start = rng.int(2, 10);
  const L = rng.int(1, 10);
  const f = rng.pick([2, 3] as const);
  let n = difficultyTier === 3 ? 4 : difficultyTier <= 2 ? rng.pick([2, 3] as const) : rng.pick([5, 6] as const);

  let linearValue = start + L * n;
  let exponentialValue = start * f ** n;
  // The exponential value is only guaranteed to overtake the linear one
  // eventually (not at every small n for every start/L/f combination) --
  // step n up deterministically until it does, so the subtraction below
  // always stays positive by construction.
  while (exponentialValue <= linearValue) {
    n += 1;
    linearValue = start + L * n;
    exponentialValue = start * f ** n;
  }
  const result = exponentialValue - linearValue;

  const faktorWort = f === 2 ? "verdoppelt" : "verdreifacht";
  const facteurMot = f === 2 ? "double" : "triple";

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Une valeur démarre à ${start}. De façon linéaire, elle augmente de ${L} par étape ; de façon exponentielle, elle ${facteurMot} à chaque étape (facteur ${f}). De combien la valeur exponentielle est-elle plus grande que la valeur linéaire après ${n} étapes ?`
        : `Ein Wert startet bei ${start}. Linear wächst er um ${L} pro Schritt, exponentiell ${faktorWort} er sich pro Schritt (Faktor ${f}). Um wie viel ist der exponentielle Wert nach ${n} Schritten größer als der lineare Wert?`,
    },
    answer: { value: result },
    solutionSteps: [
      {
        label: fr ? "Valeur linéaire" : "Linearer Wert",
        expression: `${start} + ${L}·${n} = ${linearValue}`,
      },
      {
        label: fr ? "Valeur exponentielle" : "Exponentieller Wert",
        expression: `${start} · ${f}^${n} = ${exponentialValue}`,
      },
      { label: fr ? "Différence" : "Differenz", expression: `${exponentialValue} - ${linearValue} = ${result}` },
    ],
  };
}
