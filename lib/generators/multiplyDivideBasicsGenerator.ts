import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Basic multiplication/division facts (times tables and a bit beyond) --
// division is always constructed to divide evenly, no remainders at this
// level (M5 Kapitel 4.4; written remainder division is Kapitel 4.6).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const useDivision = rng.next() < 0.5;

  if (useDivision) {
    const divisorMax = [10, 10, 12, 12, 15][tier - 1];
    const quotientMax = [10, 15, 20, 30, 50][tier - 1];
    const divisor = rng.int(2, divisorMax);
    const quotient = rng.int(2, quotientMax);
    const dividend = divisor * quotient;
    return {
      question: { format: "numeric", prompt: `Berechne: ${dividend} : ${divisor}` },
      answer: { value: quotient },
      solutionSteps: [
        { label: "Umkehraufgabe", expression: `${divisor} · ? = ${dividend}` },
        { label: "Ergebnis", expression: `${dividend} : ${divisor} = ${quotient}` },
      ],
    };
  }

  const factorAMax = [12, 15, 20, 30, 50][tier - 1];
  const factorBMax = [12, 12, 15, 15, 20][tier - 1];
  const a = rng.int(2, factorAMax);
  const b = rng.int(2, factorBMax);
  const result = a * b;
  return {
    question: { format: "numeric", prompt: `Berechne: ${a} · ${b}` },
    answer: { value: result },
    solutionSteps: [
      { label: "Malnehmen", expression: `${a} · ${b}` },
      { label: "Ergebnis", expression: `${result}` },
    ],
  };
}
