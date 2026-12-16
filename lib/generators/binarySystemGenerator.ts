import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

function toBinary(n: number): string {
  return n.toString(2);
}

function binaryBreakdown(n: number): string {
  const parts: string[] = [];
  let p = 1;
  while (p * 2 <= n) p *= 2;
  let remaining = n;
  while (p >= 1) {
    if (remaining >= p) {
      parts.push(`${p}`);
      remaining -= p;
    }
    p = Math.floor(p / 2);
  }
  return parts.join(" + ");
}

// Converts decimal <-> binary (Dualsystem); direction is randomized each call.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxVal = [15, 31, 63, 127, 255][Math.min(difficultyTier, 5) - 1];
  const n = rng.int(2, maxVal);
  const toBin = rng.next() < 0.5;
  const binary = toBinary(n);

  if (toBin) {
    return {
      question: { format: "text", prompt: `Wandle die Dezimalzahl ${n} ins Dualsystem (Binärsystem) um.` },
      answer: { text: binary },
      solutionSteps: [
        { label: "Zweierpotenzen", expression: "128, 64, 32, 16, 8, 4, 2, 1" },
        { label: "Zerlegen", expression: `${n} = ${binaryBreakdown(n)}` },
        { label: "Ergebnis", expression: binary },
      ],
    };
  }

  return {
    question: { format: "numeric", prompt: `Wandle die Dualzahl ${binary} ins Dezimalsystem um.` },
    answer: { value: n },
    solutionSteps: [
      { label: "Dualzahl", expression: binary },
      { label: "In Zweierpotenzen umrechnen", expression: binaryBreakdown(n) },
      { label: "Ergebnis", expression: `${n}` },
    ],
  };
}
