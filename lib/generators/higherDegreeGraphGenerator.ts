import { makeRng } from "./prng";
import { makeMonicCubicFromRoots, formatCubic } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Ganzrationale Funktionen höheren Grades: Gleichungen und Graphen
// (FOS11 1.4.1). Tier 1 reads the y-intercept directly; tiers 2-5 evaluate
// the cubic at a small, tier-scaled x-value.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const { a, b, c } = makeMonicCubicFromRoots(rng, {
    min: -(2 + difficultyTier),
    max: 2 + difficultyTier,
  });
  const expr = formatCubic(a, b, c);

  if (difficultyTier === 1) {
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist ${expr}. Welchen y-Achsenabschnitt c hat die Funktion?`,
      },
      answer: { value: c },
      solutionSteps: [
        { label: "Funktionsgleichung", expression: expr },
        { label: "Form", expression: "y = x³ + ax² + bx + c" },
        { label: "y-Achsenabschnitt", expression: `c = ${c}` },
      ],
    };
  }

  const bound = 1 + Math.floor(difficultyTier / 2);
  let x0 = rng.int(-bound, bound);
  while (x0 === 0) x0 = rng.int(-bound, bound);
  const y0 = x0 ** 3 + a * x0 * x0 + b * x0 + c;

  return {
    question: {
      format: "numeric",
      prompt: `Gegeben ist ${expr}. Berechne y für x = ${x0}.`,
    },
    answer: { value: y0 },
    solutionSteps: [
      { label: "Funktionsgleichung", expression: expr },
      {
        label: "Einsetzen",
        expression: `y = ${x0}³ ${a >= 0 ? "+" : "-"} ${Math.abs(a)} · ${x0}² ${b >= 0 ? "+" : "-"} ${Math.abs(b)} · ${x0} ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`,
      },
      { label: "Ergebnis", expression: `y = ${y0}` },
    ],
  };
}
