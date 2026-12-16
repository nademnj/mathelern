import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

function placeName(place: number): string {
  return place === 10 ? "Zehner" : place === 100 ? "Hunderter" : place === 1000 ? "Tausender" : "Zehntausender";
}

// Rounds a number to a given place value, or (tiers 4-5) estimates a sum by
// rounding both numbers first -- "Runden und Schätzen".
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const places = [10, 100, 100, 1000, 10000];
  const place = places[Math.min(difficultyTier, 5) - 1];
  const estimateMode = difficultyTier >= 4 && rng.next() < 0.5;

  if (estimateMode) {
    const maxVal = place * 9;
    const a = rng.int(place, maxVal);
    const b = rng.int(place, maxVal);
    const roundedA = Math.round(a / place) * place;
    const roundedB = Math.round(b / place) * place;
    const estimate = roundedA + roundedB;
    return {
      question: {
        format: "numeric",
        prompt: `Schätze die Summe, indem du zuerst beide Zahlen auf ${placeName(place)} rundest: ${a} + ${b} ≈ ?`,
      },
      answer: { value: estimate },
      solutionSteps: [
        { label: `${a} runden`, expression: `${a} ≈ ${roundedA}` },
        { label: `${b} runden`, expression: `${b} ≈ ${roundedB}` },
        { label: "Gerundete Werte addieren", expression: `${roundedA} + ${roundedB}` },
        { label: "Ergebnis", expression: `${estimate}` },
      ],
    };
  }

  const maxVal = place * 20;
  const n = rng.int(place, maxVal);
  const rounded = Math.round(n / place) * place;
  return {
    question: { format: "numeric", prompt: `Runde ${n} auf ${placeName(place)}.` },
    answer: { value: rounded },
    solutionSteps: [
      { label: "Zahl", expression: `${n}` },
      { label: "Rundungsstelle", expression: `${placeName(place)} (${place}er-Stelle)` },
      { label: "Ergebnis", expression: `${rounded}` },
    ],
  };
}
