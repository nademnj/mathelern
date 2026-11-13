import { makeRng } from "./prng";
import { makeMonicQuadraticFromRoots } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Monotonieverhalten & Extrempunkte (FOS11 2.2.1): f'(x) = 3·(x² + p·x + q)
// with two clean integer roots lo < hi (leading coefficient 3 is positive,
// so f' is positive outside [lo,hi] and negative inside it). That means f
// rises, then falls, then rises again: x = lo is always the Hochpunkt and
// x = hi is always the Tiefpunkt.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const { r1, r2, p, q } = makeMonicQuadraticFromRoots(rng, {
    min: -(3 + difficultyTier),
    max: 3 + difficultyTier,
  });
  const lo = Math.min(r1, r2);
  const hi = Math.max(r1, r2);
  const bCoef = 3 * p;
  const cCoef = 3 * q;
  const derivativeExpr = `f'(x) = 3x² ${bCoef >= 0 ? "+" : "-"} ${Math.abs(bCoef)}x ${cCoef >= 0 ? "+" : "-"} ${Math.abs(cCoef)}`;

  const baseSteps = [
    { label: "Ableitung", expression: derivativeExpr },
    { label: "Notwendige Bedingung", expression: "f'(x) = 0" },
    { label: "Lösungen (Extremstellen)", expression: `x = ${lo} und x = ${hi}` },
  ];

  if (difficultyTier === 1) {
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist ${derivativeExpr}. Wie lautet die kleinere der beiden Extremstellen von f?`,
      },
      answer: { value: lo },
      solutionSteps: baseSteps,
    };
  }

  if (difficultyTier === 2) {
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist ${derivativeExpr}. Wie lautet die größere der beiden Extremstellen von f?`,
      },
      answer: { value: hi },
      solutionSteps: baseSteps,
    };
  }

  if (difficultyTier === 3) {
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist ${derivativeExpr}. Für welchen x-Wert beginnt der fallende Bereich von f (die kleinere Extremstelle)?`,
      },
      answer: { value: lo },
      solutionSteps: [
        ...baseSteps,
        { label: "Vorzeichenwechsel von f'", expression: `f' wechselt bei x = ${lo} von + zu - ⇒ f fällt ab hier` },
      ],
    };
  }

  const signSteps = [
    ...baseSteps,
    { label: `Vorzeichenwechsel bei x = ${lo}`, expression: "f' wechselt von + zu - ⇒ Hochpunkt" },
    { label: `Vorzeichenwechsel bei x = ${hi}`, expression: "f' wechselt von - zu + ⇒ Tiefpunkt" },
  ];

  if (difficultyTier === 4) {
    return {
      question: {
        format: "text",
        prompt: `Handelt es sich bei der Extremstelle x = ${lo} um einen Hochpunkt oder einen Tiefpunkt?`,
      },
      answer: { text: "Hochpunkt" },
      solutionSteps: signSteps,
    };
  }

  return {
    question: {
      format: "text",
      prompt: `Handelt es sich bei der Extremstelle x = ${hi} um einen Hochpunkt oder einen Tiefpunkt?`,
    },
    answer: { text: "Tiefpunkt" },
    solutionSteps: signSteps,
  };
}
