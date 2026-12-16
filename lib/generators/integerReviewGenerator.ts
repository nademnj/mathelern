import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Light mixed review across chapter 8 (compare, Betrag, add/subtract,
// multiply) -- "Ganze Zahlen: Vermischte Übungen" (M5 Kapitel 8.4).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxAbs = [10, 15, 20, 30, 50][Math.min(difficultyTier, 5) - 1];
  const mode = rng.pick(["compare", "betrag", "addsub", "multiply"] as const);

  if (mode === "compare") {
    let a = rng.int(-maxAbs, maxAbs);
    let b = rng.int(-maxAbs, maxAbs);
    while (b === a) b = rng.int(-maxAbs, maxAbs);
    const larger = Math.max(a, b);
    return {
      question: { format: "numeric", prompt: `Welche der beiden Zahlen ist größer: ${a} oder ${b}? Gib die größere Zahl ein.` },
      answer: { value: larger },
      solutionSteps: [{ label: "Vergleich", expression: `${a} ${a > b ? ">" : "<"} ${b}` }],
    };
  }

  if (mode === "betrag") {
    const a = rng.int(-maxAbs, maxAbs) || 1;
    return {
      question: { format: "numeric", prompt: `Berechne den Betrag: |${a}|` },
      answer: { value: Math.abs(a) },
      solutionSteps: [{ label: "Betrag", expression: `|${a}| = ${Math.abs(a)}` }],
    };
  }

  if (mode === "addsub") {
    const a = rng.int(-maxAbs, maxAbs);
    const b = rng.int(-maxAbs, maxAbs) || 1;
    const useSubtraction = rng.next() < 0.5;
    const result = useSubtraction ? a - b : a + b;
    const op = useSubtraction ? "-" : "+";
    const bDisplay = b < 0 ? `(${b})` : `${b}`;
    return {
      question: { format: "numeric", prompt: `Berechne: ${a} ${op} ${bDisplay}` },
      answer: { value: result },
      solutionSteps: [{ label: "Ergebnis", expression: `${a} ${op} ${bDisplay} = ${result}` }],
    };
  }

  const a = rng.int(2, Math.max(2, Math.round(maxAbs / 2))) * (rng.next() < 0.5 ? -1 : 1);
  const b = rng.int(2, Math.max(2, Math.round(maxAbs / 2)));
  const result = a * b;
  return {
    question: { format: "numeric", prompt: `Berechne: ${a} · ${b}` },
    answer: { value: result },
    solutionSteps: [{ label: "Ergebnis", expression: `${a} · ${b} = ${result}` }],
  };
}
