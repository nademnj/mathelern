import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs, SolutionStep } from "./types";

// Column ("schriftliche") multiplication of a multi-digit number by a 1-2
// digit number -- the partial-products written algorithm (M5 Kapitel 4.5).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const digitsA = [2, 2, 3, 3, 4][tier - 1];
  const digitsB = tier >= 4 ? 2 : 1;

  const minA = 10 ** (digitsA - 1);
  const maxA = 10 ** digitsA - 1;
  const minB = 10 ** (digitsB - 1);
  const maxB = 10 ** digitsB - 1;
  const a = rng.int(minA, maxA);
  const b = rng.int(minB, maxB);
  const result = a * b;

  let steps: SolutionStep[];
  if (digitsB === 1) {
    steps = [
      { label: "Aufgabe", expression: `${a} · ${b}` },
      { label: "Ergebnis", expression: `${a} · ${b} = ${result}` },
    ];
  } else {
    const ones = b % 10;
    const tens = Math.floor(b / 10);
    const p1 = a * ones;
    const p2shifted = a * tens * 10;
    steps = [
      { label: `1. Teilprodukt (Einer von ${b})`, expression: `${a} · ${ones} = ${p1}` },
      { label: `2. Teilprodukt (Zehner von ${b}, um eine Stelle verschoben)`, expression: `${a} · ${tens} · 10 = ${p2shifted}` },
      { label: "Teilprodukte addieren", expression: `${p1} + ${p2shifted} = ${result}` },
    ];
  }

  return {
    question: { format: "numeric", prompt: `Berechne schriftlich: ${a} · ${b}` },
    answer: { value: result },
    solutionSteps: steps,
  };
}
