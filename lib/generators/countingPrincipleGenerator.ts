import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Allgemeines Zählprinzip (FOS11 LB5): k independent choices with n1, n2
// (, n3) options each multiply to the total number of combinations.
// Matches content/lessons/grade-11-fos/fos11-kombinatorik-zaehlprinzip.json.

const PAIR_CONTEXTS = [
  { subject: "Outfits", n1: "Hemden", n2: "Hosen" },
  { subject: "Menüs", n1: "Vorspeisen", n2: "Hauptgerichte" },
  { subject: "Varianten", n1: "Farben", n2: "Größen" },
] as const;

const TRIPLE_CONTEXTS = [
  { subject: "Menüs", n1: "Vorspeisen", n2: "Hauptgerichte", n3: "Nachspeisen" },
  { subject: "Outfits", n1: "T-Shirt-Farben", n2: "Größen", n3: "Hemdenmuster" },
  { subject: "Kombinationen", n1: "Farben", n2: "Formen", n3: "Materialien" },
] as const;

export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);

  if (difficultyTier <= 2) {
    const n1 = rng.int(2, 5);
    const n2 = rng.int(2, 5);
    const ctx = rng.pick(PAIR_CONTEXTS);
    const total = n1 * n2;

    return {
      question: {
        format: "numeric",
        prompt: `Du hast ${n1} verschiedene ${ctx.n1} und ${n2} verschiedene ${ctx.n2}. Wie viele verschiedene Kombinationen (${ctx.subject}) gibt es insgesamt?`,
      },
      answer: { value: total },
      solutionSteps: [
        { label: "Zählprinzip", expression: "Anzahl = n₁ · n₂" },
        { label: "Einsetzen", expression: `${n1} · ${n2}` },
        { label: "Ergebnis", expression: `${total}` },
      ],
    };
  }

  const n1 = rng.int(2, 4);
  const n2 = rng.int(2, 4);
  const n3 = rng.int(2, 4);
  const ctx = rng.pick(TRIPLE_CONTEXTS);
  const total = n1 * n2 * n3;

  return {
    question: {
      format: "numeric",
      prompt: `Du hast ${n1} verschiedene ${ctx.n1}, ${n2} verschiedene ${ctx.n2} und ${n3} verschiedene ${ctx.n3}. Wie viele verschiedene Kombinationen (${ctx.subject}) gibt es insgesamt?`,
    },
    answer: { value: total },
    solutionSteps: [
      { label: "Zählprinzip", expression: "Anzahl = n₁ · n₂ · n₃" },
      { label: "Einsetzen", expression: `${n1} · ${n2} · ${n3}` },
      { label: "Ergebnis", expression: `${total}` },
    ],
  };
}
