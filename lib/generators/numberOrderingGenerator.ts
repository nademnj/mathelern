import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Compares two natural numbers (same or different digit counts) and asks for
// the correct relation symbol -- "Anordnung der natürlichen Zahlen".
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxDigits = [2, 3, 4, 5, 6][Math.min(difficultyTier, 5) - 1];
  const maxVal = Math.pow(10, maxDigits) - 1;
  const sameDigits = rng.next() < 0.6;

  const a = rng.int(10, maxVal);
  let b: number;
  if (sameDigits) {
    const digits = String(a).length;
    const lo = Math.pow(10, digits - 1);
    const hi = Math.pow(10, digits) - 1;
    b = rng.int(lo, hi);
  } else {
    b = rng.int(10, maxVal);
  }

  if (rng.next() < 0.15) b = a;

  const symbol = a < b ? "<" : a > b ? ">" : "=";

  return {
    question: { format: "text", prompt: `Setze das richtige Zeichen: ${a} __ ${b} (<, > oder =)` },
    answer: { text: symbol },
    solutionSteps: [
      { label: "Vergleichen", expression: `${a} und ${b}` },
      { label: "Ergebnis", expression: `${a} ${symbol} ${b}` },
    ],
  };
}
