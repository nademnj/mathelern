import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const CONTEXTS = [
  { a: "T-Shirts", b: "Hosen", c: "Paar Schuhe" },
  { a: "Suppen", b: "Hauptgerichte", c: "Desserts" },
  { a: "Pullover", b: "Mützen", c: "Schals" },
  { a: "Eissorten", b: "Waffelsorten", c: "Topping-Sorten" },
] as const;

// Counting via the multiplication principle (Zählprinzip): the number of
// combinations is the product of the choices in each independent category
// (M5 Kapitel 4.8).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const context = rng.pick(CONTEXTS);
  const threeCategories = tier >= 4;
  const maxCount = [4, 5, 6, 5, 6][tier - 1];

  const n1 = rng.int(2, maxCount);
  const n2 = rng.int(2, maxCount);
  const n3 = threeCategories ? rng.int(2, maxCount) : undefined;
  const result = n3 !== undefined ? n1 * n2 * n3 : n1 * n2;

  const prompt =
    n3 !== undefined
      ? `Du hast ${n1} verschiedene ${context.a}, ${n2} verschiedene ${context.b} und ${n3} verschiedene ${context.c}. Wie viele verschiedene Kombinationen kannst du zusammenstellen?`
      : `Du hast ${n1} verschiedene ${context.a} und ${n2} verschiedene ${context.b}. Wie viele verschiedene Kombinationen kannst du zusammenstellen?`;

  const steps =
    n3 !== undefined
      ? [
          { label: "Zählprinzip", expression: "Anzahl = (Möglichkeiten 1) · (Möglichkeiten 2) · (Möglichkeiten 3)" },
          { label: "Einsetzen", expression: `${n1} · ${n2} · ${n3}` },
          { label: "Ergebnis", expression: `${result}` },
        ]
      : [
          { label: "Zählprinzip", expression: "Anzahl = (Möglichkeiten 1) · (Möglichkeiten 2)" },
          { label: "Einsetzen", expression: `${n1} · ${n2}` },
          { label: "Ergebnis", expression: `${result}` },
        ];

  return {
    question: { format: "numeric", prompt },
    answer: { value: result },
    solutionSteps: steps,
  };
}
