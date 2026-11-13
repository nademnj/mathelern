import { makeRng } from "./prng";
import { makeMonicCubicFromRoots, formatCubic } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Nullstellen ganzrationaler Funktionen höheren Grades (FOS11 1.4.3, new
// generator). Given one known root x1 of a cubic, the reduced quadratic
// factor x² + ux + v is already known exactly from the construction (no
// runtime polynomial division needed), and the remaining two roots follow
// from the Mitternachtsformel applied to it.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const { r1, r2, r3, a, b, c } = makeMonicCubicFromRoots(rng, {
    min: -(3 + difficultyTier),
    max: 3 + difficultyTier,
  });
  const expr = formatCubic(a, b, c);

  const u = -(r2 + r3);
  const v = r2 * r3;
  const largest = Math.max(r1, r2, r3);

  return {
    question: {
      format: "numeric",
      prompt: `Gegeben ist ${expr}. Eine Nullstelle ist x₁ = ${r1}. Bestimme die GRÖSSTE Nullstelle der Funktion.`,
    },
    answer: { value: largest },
    solutionSteps: [
      { label: "Bekannte Nullstelle", expression: `x₁ = ${r1}` },
      {
        label: "Polynomdivision",
        expression: `(${expr.replace("y = ", "")}) : (x - ${r1}) = x² ${u >= 0 ? "+" : "-"} ${Math.abs(u)}x ${v >= 0 ? "+" : "-"} ${Math.abs(v)}`,
      },
      { label: "Mitternachtsformel", expression: "x = (-u ± √(u² - 4v)) / 2" },
      { label: "Restliche Nullstellen", expression: `x₂ = ${Math.min(r2, r3)}, x₃ = ${Math.max(r2, r3)}` },
      { label: "Alle Nullstellen", expression: `${[r1, r2, r3].sort((x, y) => x - y).join(", ")}` },
      { label: "Größte Nullstelle", expression: `x = ${largest}` },
    ],
  };
}
