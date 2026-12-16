import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Reading a point P(x|y) in the first quadrant only (both coords >= 0) --
// asks for x, y, or x+y, chosen at random each call.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const maxCoord = [10, 15, 20, 35, 50][tier - 1];

  const x = rng.int(0, maxCoord);
  const y = rng.int(0, maxCoord);
  const mode = rng.pick(["x", "y", "sum"] as const);

  const value = mode === "x" ? x : mode === "y" ? y : x + y;
  const question =
    mode === "x"
      ? `Der Punkt P(${x}|${y}) liegt im Koordinatensystem. Welche x-Koordinate hat P?`
      : mode === "y"
        ? `Der Punkt P(${x}|${y}) liegt im Koordinatensystem. Welche y-Koordinate hat P?`
        : `Der Punkt P(${x}|${y}) liegt im Koordinatensystem. Wie groß ist die Summe aus x-Koordinate und y-Koordinate?`;

  return {
    question: { format: "numeric", prompt: question },
    answer: { value },
    solutionSteps: [
      { label: "Punkt", expression: `P(${x}|${y})` },
      { label: "Gesucht", expression: mode === "sum" ? `${x} + ${y} = ${value}` : `${value}` },
    ],
  };
}
