import { makeRng } from "./prng";
import { makeMonicQuadraticFromRoots, formatQuadratic } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Quadratische Funktionen: Gleichungen und Graphen (FOS11 1.3.1). Reads the
// y-intercept, evaluates the function, and locates the vertex of
// y = x² + px + q.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const { p, q, vertexX, vertexY } = makeMonicQuadraticFromRoots(rng, {
    min: -(4 + difficultyTier),
    max: 4 + difficultyTier,
  });
  const expr = formatQuadratic(p, q);

  if (difficultyTier === 1) {
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist ${expr}. Welchen y-Achsenabschnitt q hat die Funktion?`,
      },
      answer: { value: q },
      solutionSteps: [
        { label: "Funktionsgleichung", expression: expr },
        { label: "Form", expression: "y = x² + px + q" },
        { label: "y-Achsenabschnitt", expression: `q = ${q}` },
      ],
    };
  }

  if (difficultyTier === 2 || difficultyTier === 5) {
    const x0 = difficultyTier === 2 ? rng.int(-3, 3) : rng.int(-5, 5);
    const y0 = x0 * x0 + p * x0 + q;
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist ${expr}. Berechne y für x = ${x0}.`,
      },
      answer: { value: y0 },
      solutionSteps: [
        { label: "Funktionsgleichung", expression: expr },
        { label: "Einsetzen", expression: `y = ${x0}² ${p >= 0 ? "+" : "-"} ${Math.abs(p)} · ${x0} ${q >= 0 ? "+" : "-"} ${Math.abs(q)}` },
        { label: "Ergebnis", expression: `y = ${y0}` },
      ],
    };
  }

  if (difficultyTier === 3) {
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist ${expr}. Berechne die x-Koordinate des Scheitelpunkts.`,
      },
      answer: { value: vertexX },
      solutionSteps: [
        { label: "Scheitelpunktformel", expression: "x_s = -p / 2" },
        { label: "Einsetzen", expression: `x_s = -(${p}) / 2` },
        { label: "Ergebnis", expression: `x_s = ${vertexX}` },
      ],
    };
  }

  // Tier 4
  return {
    question: {
      format: "numeric",
      prompt: `Gegeben ist ${expr}. Berechne die y-Koordinate des Scheitelpunkts.`,
    },
    answer: { value: vertexY },
    solutionSteps: [
      { label: "Scheitelpunkt x-Koordinate", expression: `x_s = -p / 2 = ${vertexX}` },
      { label: "Einsetzen", expression: `y_s = ${vertexX}² ${p >= 0 ? "+" : "-"} ${Math.abs(p)} · ${vertexX} ${q >= 0 ? "+" : "-"} ${Math.abs(q)}` },
      { label: "Ergebnis", expression: `y_s = ${vertexY}` },
    ],
  };
}
