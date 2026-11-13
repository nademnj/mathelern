import { makeRng } from "./prng";
import { makeMonicQuadraticFromRoots, formatQuadratic } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Quadratische Ungleichungen (FOS11 1.3.4). Since y = x² + px + q is an
// upward-opening (monic) parabola, it is negative strictly between its two
// roots and positive outside of them.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const { r1, r2, p, q } = makeMonicQuadraticFromRoots(rng, {
    min: -(3 + difficultyTier),
    max: 3 + difficultyTier,
  });
  const lo = Math.min(r1, r2);
  const hi = Math.max(r1, r2);
  const expr = formatQuadratic(p, q).replace("y = ", "");

  const isLessThanCase = rng.next() < 0.5;

  const rootSteps = [
    { label: "Nullstellen bestimmen", expression: "x = (-p ± √(p² - 4q)) / 2" },
    { label: "Nullstellen", expression: `x₁ = ${lo}, x₂ = ${hi}` },
  ];

  if (isLessThanCase) {
    return {
      question: {
        format: "numeric",
        prompt: `Löse die Ungleichung ${expr} < 0. Gib die kleinere Grenze des Lösungsintervalls an (dort beginnt die Lösungsmenge).`,
      },
      answer: { value: lo },
      solutionSteps: [
        ...rootSteps,
        { label: "Vorzeichen (nach oben geöffnete Parabel)", expression: "Negativ zwischen den Nullstellen, positiv außerhalb" },
        { label: "Lösungsmenge", expression: `${lo} < x < ${hi}` },
        { label: "Kleinere Grenze", expression: `x = ${lo}` },
      ],
    };
  }

  return {
    question: {
      format: "numeric",
      prompt: `Löse die Ungleichung ${expr} > 0. Gib die größere Grenze an, ab der die Lösungsmenge für große x-Werte beginnt.`,
    },
    answer: { value: hi },
    solutionSteps: [
      ...rootSteps,
      { label: "Vorzeichen (nach oben geöffnete Parabel)", expression: "Negativ zwischen den Nullstellen, positiv außerhalb" },
      { label: "Lösungsmenge", expression: `x < ${lo} oder x > ${hi}` },
      { label: "Größere Grenze", expression: `x = ${hi}` },
    ],
  };
}
