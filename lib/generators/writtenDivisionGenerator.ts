import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Long ("schriftliche") division (M5 Kapitel 4.6). Tiers 1-3 always divide
// evenly -- the answer is numeric (the quotient). Tiers 4-5 may leave a
// remainder: the answer is then given as format "text" with the exact
// string `${quotient} Rest ${remainder}` (e.g. "23 Rest 4") -- students
// must type it in that form, matched verbatim by isAnswerCorrect's text path.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const divisorMax = [9, 12, 12, 15, 20][tier - 1];
  const quotientDigits = [2, 2, 3, 3, 3][tier - 1];
  const divisor = rng.int(2, divisorMax);
  const qMin = 10 ** (quotientDigits - 1);
  const qMax = 10 ** quotientDigits - 1;
  const quotient = rng.int(qMin, qMax);

  const allowRemainder = tier >= 4 && rng.next() < 0.5;
  const remainder = allowRemainder ? rng.int(1, divisor - 1) : 0;
  const dividend = divisor * quotient + remainder;

  if (remainder === 0) {
    return {
      question: { format: "numeric", prompt: `Berechne schriftlich: ${dividend} : ${divisor}` },
      answer: { value: quotient },
      solutionSteps: [
        { label: "Umkehraufgabe", expression: `${divisor} · ${quotient} = ${dividend}` },
        { label: "Ergebnis", expression: `${dividend} : ${divisor} = ${quotient}` },
      ],
    };
  }

  const nearestMultiple = dividend - remainder;
  return {
    question: { format: "text", prompt: `Berechne schriftlich mit Rest: ${dividend} : ${divisor}` },
    answer: { text: `${quotient} Rest ${remainder}` },
    solutionSteps: [
      { label: "Größtes Vielfaches finden", expression: `${divisor} · ${quotient} = ${nearestMultiple}` },
      { label: "Rest bestimmen", expression: `${dividend} − ${nearestMultiple} = ${remainder}` },
      { label: "Ergebnis", expression: `${dividend} : ${divisor} = ${quotient} Rest ${remainder}` },
    ],
  };
}
