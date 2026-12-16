import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Shows 5 terms of an arithmetic sequence (tiers 1-3) or a doubling/tripling
// sequence (tiers 4-5, nodding to "Eine besondere Zahlenfolge") and asks for
// the next term -- "Zahlenmengen und Zahlenfolgen".
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const useGeometric = difficultyTier >= 4 && rng.next() < 0.5;

  if (useGeometric) {
    const start = rng.int(1, 5);
    const factor = rng.pick([2, 3] as const);
    const terms: number[] = [start];
    for (let i = 1; i < 5; i++) terms.push(terms[i - 1] * factor);
    const next = terms[4] * factor;
    return {
      question: {
        format: "numeric",
        prompt: `Setze die Zahlenfolge fort: ${terms.join(", ")}, ...? (Jede Zahl ist das ${factor}-Fache der vorherigen)`,
      },
      answer: { value: next },
      solutionSteps: [
        { label: "Muster erkennen", expression: `Jede Zahl mal ${factor}` },
        { label: "Letzte Zahl fortsetzen", expression: `${terms[4]} · ${factor}` },
        { label: "Ergebnis", expression: `${next}` },
      ],
    };
  }

  const maxStep = [5, 8, 12, 20, 30][Math.min(difficultyTier, 5) - 1];
  const step = rng.int(2, maxStep);
  const increasing = rng.next() < 0.7;
  // `base` is the sequence's smallest term. For a decreasing sequence it must
  // be at least `step` so the term AFTER the last shown one stays >= 0.
  let base = rng.int(0, [20, 40, 60, 100, 150][Math.min(difficultyTier, 5) - 1]);
  if (!increasing && base < step) base += step;
  const terms: number[] = [];
  for (let i = 0; i < 5; i++) {
    terms.push(increasing ? base + i * step : base + (4 - i) * step);
  }
  const next = increasing ? base + 5 * step : base - step;

  return {
    question: { format: "numeric", prompt: `Setze die Zahlenfolge fort: ${terms.join(", ")}, ...?` },
    answer: { value: next },
    solutionSteps: [
      { label: "Schrittweite erkennen", expression: `jeweils ${increasing ? "+" : "-"}${step}` },
      { label: "Nächste Zahl", expression: `${terms[4]} ${increasing ? "+" : "-"} ${step}` },
      { label: "Ergebnis", expression: `${next}` },
    ],
  };
}
