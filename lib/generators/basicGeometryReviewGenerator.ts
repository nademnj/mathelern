import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Light mixed review of chapter 6 (Geometrische Grundformen): picks one of
// three inline mini-skills each call -- segment distance, Nebenwinkel, or
// coordinate reading. Logic duplicated in small form rather than importing
// the dedicated generators, to keep this file self-contained.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const mode = rng.pick(["segment", "angle", "coordinate"] as const);

  if (mode === "segment") {
    const maxMark = [10, 15, 20, 30, 50][tier - 1];
    let a = rng.int(0, maxMark);
    let b = rng.int(0, maxMark);
    while (a === b) b = rng.int(0, maxMark);
    const [low, high] = a < b ? [a, b] : [b, a];
    const distance = high - low;
    return {
      question: {
        format: "numeric",
        prompt: `Punkt A liegt bei ${a} cm und Punkt B liegt bei ${b} cm auf einem Zahlenstrahl. Wie lang ist die Strecke AB?`,
      },
      answer: { value: distance },
      solutionSteps: [{ label: "Differenz", expression: `${high} cm − ${low} cm = ${distance} cm` }],
    };
  }

  if (mode === "angle") {
    const step = tier <= 2 ? 5 : 1;
    const steps = Math.floor(178 / step);
    const degrees = rng.int(1, steps) * step;
    const supplement = 180 - degrees;
    return {
      question: {
        format: "numeric",
        prompt: `Ein Winkel misst ${degrees}°. Wie groß ist sein Nebenwinkel?`,
      },
      answer: { value: supplement },
      solutionSteps: [{ label: "Rechnung", expression: `180° − ${degrees}° = ${supplement}°` }],
    };
  }

  const maxCoord = [10, 15, 20, 35, 50][tier - 1];
  const x = rng.int(0, maxCoord);
  const y = rng.int(0, maxCoord);
  return {
    question: {
      format: "numeric",
      prompt: `Der Punkt P(${x}|${y}) liegt im Koordinatensystem. Wie groß ist die Summe aus x-Koordinate und y-Koordinate?`,
    },
    answer: { value: x + y },
    solutionSteps: [{ label: "Summe", expression: `${x} + ${y} = ${x + y}` }],
  };
}
