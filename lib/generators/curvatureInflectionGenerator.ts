import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Krümmungsverhalten & Wendepunkte (FOS11 2.2.2): f''(x) = 6x + K = 6(x - xw)
// has its single root at xw. Leading coefficient 6 > 0, so f'' is negative
// for x < xw and positive for x > xw: f is rechtsgekrümmt (konkav) left of
// xw and linksgekrümmt (konvex) right of xw.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const xw = rng.int(-(3 + difficultyTier), 3 + difficultyTier);
  const K = -6 * xw;
  const funcExpr = `f''(x) = 6x ${K >= 0 ? "+" : "-"} ${Math.abs(K)}`;

  const solveSteps = [
    { label: "Wendestelle: f''(x) = 0", expression: `6x ${K >= 0 ? "+" : "-"} ${Math.abs(K)} = 0` },
    { label: "Auflösen", expression: `x = ${xw}` },
  ];

  if (difficultyTier <= 2) {
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist die zweite Ableitung ${funcExpr}. Bestimme die Wendestelle (x-Wert mit f''(x) = 0).`,
      },
      answer: { value: xw },
      solutionSteps: solveSteps,
    };
  }

  if (difficultyTier === 3) {
    return {
      question: {
        format: "text",
        prompt: `Gegeben ist ${funcExpr}. Welches Krümmungsverhalten liegt für x > ${xw} vor (linksgekrümmt/konvex oder rechtsgekrümmt/konkav)?`,
      },
      answer: { text: "linksgekrümmt" },
      solutionSteps: [
        ...solveSteps,
        { label: `Vorzeichen von f'' für x > ${xw}`, expression: `f''(x) = 6(x - ${xw}) > 0 ⇒ linksgekrümmt (konvex)` },
      ],
    };
  }

  if (difficultyTier === 4) {
    return {
      question: {
        format: "text",
        prompt: `Gegeben ist ${funcExpr}. Welches Krümmungsverhalten liegt für x < ${xw} vor (linksgekrümmt/konvex oder rechtsgekrümmt/konkav)?`,
      },
      answer: { text: "rechtsgekrümmt" },
      solutionSteps: [
        ...solveSteps,
        { label: `Vorzeichen von f'' für x < ${xw}`, expression: `f''(x) = 6(x - ${xw}) < 0 ⇒ rechtsgekrümmt (konkav)` },
      ],
    };
  }

  const x0 = rng.int(-6, 6);
  const result = 6 * x0 + K;
  return {
    question: { format: "numeric", prompt: `Gegeben ist ${funcExpr}. Berechne f''(${x0}).` },
    answer: { value: result },
    solutionSteps: [
      { label: "Einsetzen", expression: `f''(${x0}) = 6 · ${x0} ${K >= 0 ? "+" : "-"} ${Math.abs(K)}` },
      { label: "Ergebnis", expression: `${result}` },
    ],
  };
}
