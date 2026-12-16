import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Grade-5 intro to powers: compute a^b for small natural numbers -- no laws
// of exponents yet, that's the M10-level powersRootsGenerator (M5 Kapitel 4.7).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const baseMax = [5, 6, 8, 10, 12][tier - 1];
  const expMax = [2, 2, 3, 3, 4][tier - 1];
  const base = rng.int(2, baseMax);
  const exponent = rng.int(2, expMax);
  const result = base ** exponent;

  const factors = Array(exponent).fill(String(base)).join(" · ");

  return {
    question: { format: "numeric", prompt: `Berechne: ${base} hoch ${exponent} (${base}^${exponent})` },
    answer: { value: result },
    solutionSteps: [
      { label: "Potenz als Produkt schreiben", expression: `${base}^${exponent} = ${factors}` },
      { label: "Ausrechnen", expression: `${factors} = ${result}` },
    ],
  };
}
