import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Multiplying/dividing integers, including negative ones -- "Ganze Zahlen:
// Multiplizieren und Dividieren" (M5 Kapitel 8.2). Division is always
// constructed to divide evenly (no remainders at this level).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxAbs = [6, 9, 12, 16, 20][Math.min(difficultyTier, 5) - 1];
  const bothNegativeAllowed = difficultyTier >= 3;

  const sign = (negative: boolean) => (negative ? -1 : 1);
  const makeSignedFactor = (forceNegativeChance: number) => sign(rng.next() < forceNegativeChance);

  const useDivision = rng.next() < 0.5;

  if (useDivision) {
    const divisor = rng.int(2, maxAbs) * makeSignedFactor(0.5);
    const quotient = rng.int(2, maxAbs) * makeSignedFactor(bothNegativeAllowed ? 0.5 : divisor > 0 ? 1 : 0);
    const dividend = divisor * quotient;
    return {
      question: { format: "numeric", prompt: `Berechne: ${dividend} : ${divisor}` },
      answer: { value: quotient },
      solutionSteps: [
        { label: "Vorzeichenregel", expression: "gleiche Vorzeichen → Ergebnis positiv, verschiedene Vorzeichen → Ergebnis negativ" },
        { label: "Betrag rechnen", expression: `${Math.abs(dividend)} : ${Math.abs(divisor)} = ${Math.abs(quotient)}` },
        { label: "Ergebnis", expression: `${dividend} : ${divisor} = ${quotient}` },
      ],
    };
  }

  const a = rng.int(2, maxAbs) * makeSignedFactor(0.5);
  const b = rng.int(2, maxAbs) * makeSignedFactor(bothNegativeAllowed ? 0.5 : a > 0 ? 1 : 0);
  const result = a * b;
  return {
    question: { format: "numeric", prompt: `Berechne: ${a} · ${b}` },
    answer: { value: result },
    solutionSteps: [
      { label: "Vorzeichenregel", expression: "gleiche Vorzeichen → Ergebnis positiv, verschiedene Vorzeichen → Ergebnis negativ" },
      { label: "Betrag rechnen", expression: `${Math.abs(a)} · ${Math.abs(b)} = ${Math.abs(result)}` },
      { label: "Ergebnis", expression: `${a} · ${b} = ${result}` },
    ],
  };
}
