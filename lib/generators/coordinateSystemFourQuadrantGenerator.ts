import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Classify a point P(x|y) into one of the four quadrants (or an axis/the
// origin) -- "Koordinatensystem mit allen vier Quadranten" (M5 Kapitel 8.3).
function classify(x: number, y: number): string {
  if (x === 0 && y === 0) return "Ursprung";
  if (y === 0) return "x-Achse";
  if (x === 0) return "y-Achse";
  if (x > 0 && y > 0) return "I";
  if (x < 0 && y > 0) return "II";
  if (x < 0 && y < 0) return "III";
  return "IV";
}

export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxCoord = [5, 8, 12, 20, 30][Math.min(difficultyTier, 5) - 1];
  const wantsEdgeCase = rng.next() < 0.15;

  let x: number;
  let y: number;
  if (wantsEdgeCase) {
    x = rng.next() < 0.5 ? 0 : rng.int(-maxCoord, maxCoord) || 1;
    y = rng.next() < 0.5 ? 0 : rng.int(-maxCoord, maxCoord) || 1;
  } else {
    x = rng.int(1, maxCoord) * (rng.next() < 0.5 ? -1 : 1);
    y = rng.int(1, maxCoord) * (rng.next() < 0.5 ? -1 : 1);
  }

  const quadrant = classify(x, y);
  const label =
    quadrant === "Ursprung" || quadrant === "x-Achse" || quadrant === "y-Achse"
      ? `In welchem Bereich des Koordinatensystems liegt der Punkt P(${x}|${y})?`
      : `In welchem Quadranten liegt der Punkt P(${x}|${y})?`;

  return {
    question: { format: "text", prompt: label },
    answer: { text: quadrant },
    solutionSteps: [
      { label: "Vorzeichen x", expression: x === 0 ? "x = 0" : x > 0 ? "x positiv" : "x negativ" },
      { label: "Vorzeichen y", expression: y === 0 ? "y = 0" : y > 0 ? "y positiv" : "y negativ" },
      { label: "Ergebnis", expression: quadrant },
    ],
  };
}
