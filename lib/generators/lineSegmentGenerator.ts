import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Distance between two whole-number cm marks on a number line -- the basic
// "Strecke messen" skill before students draw with a real ruler.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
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
    solutionSteps: [
      { label: "Größeren minus kleineren Wert", expression: `${high} cm − ${low} cm` },
      { label: "Ergebnis", expression: `${distance} cm` },
    ],
  };
}
