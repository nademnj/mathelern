import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const VALUES: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
  [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

function toRoman(n: number): string {
  let remaining = n;
  let result = "";
  for (const [value, symbol] of VALUES) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }
  return result;
}

// Converts decimal <-> Roman numerals ("Römische Zahlen"); direction is
// randomized each call. Standard subtractive notation (IV, IX, XL, XC, CD, CM).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxVal = [50, 100, 500, 1000, 3000][Math.min(difficultyTier, 5) - 1];
  const n = rng.int(1, maxVal);
  const roman = toRoman(n);
  const toRomanDirection = rng.next() < 0.5;

  if (toRomanDirection) {
    return {
      question: { format: "text", prompt: `Schreibe die Zahl ${n} als römische Zahl.` },
      answer: { text: roman },
      solutionSteps: [
        { label: "Zahl", expression: `${n}` },
        { label: "Römische Zahl", expression: roman },
      ],
    };
  }

  return {
    question: { format: "numeric", prompt: `Welche Dezimalzahl stellt die römische Zahl ${roman} dar?` },
    answer: { value: n },
    solutionSteps: [
      { label: "Römische Zahl", expression: roman },
      { label: "Ergebnis", expression: `${n}` },
    ],
  };
}
