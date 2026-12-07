import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Lineare Funktionen: Schnittpunkte (FOS11 1.2.2). The intersection point
// (xStar, yStar) is chosen first, and both lines' y-intercepts are derived
// from it, so the lines are GUARANTEED to cross exactly there.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const slopes = [-3, -2, -1, 1, 2, 3] as const;
  const m1 = rng.pick(slopes);
  let m2 = rng.pick(slopes);
  while (m2 === m1) m2 = rng.pick(slopes);

  const bound = 3 + difficultyTier;
  const xStar = rng.int(-bound, bound);
  const yStar = rng.int(-bound, bound);
  const t1 = yStar - m1 * xStar;
  const t2 = yStar - m2 * xStar;

  const line1 = `y=${m1}x${t1 >= 0 ? "+" : ""}${t1}`;
  const line2 = `y=${m2}x${t2 >= 0 ? "+" : ""}${t2}`;

  const askX = difficultyTier % 2 === 1;
  const answerValue = askX ? xStar : yStar;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Calcule la coordonnée ${askX ? "x" : "y"} du point d'intersection des droites ${line1} et ${line2}.`
        : `Berechne die ${askX ? "x" : "y"}-Koordinate des Schnittpunkts der Geraden ${line1} und ${line2}.`,
    },
    answer: { value: answerValue },
    solutionSteps: fr
      ? [
          { label: "Égaliser", expression: `${m1}x ${t1 >= 0 ? "+" : "-"} ${Math.abs(t1)} = ${m2}x ${t2 >= 0 ? "+" : "-"} ${Math.abs(t2)}` },
          { label: "Résolution en x", expression: `x = ${xStar}` },
          { label: "Substitution dans une équation", expression: `y = ${m1} · ${xStar} ${t1 >= 0 ? "+" : "-"} ${Math.abs(t1)} = ${yStar}` },
          { label: "Point d'intersection", expression: `S(${xStar} | ${yStar})` },
        ]
      : [
          { label: "Gleichsetzen", expression: `${m1}x ${t1 >= 0 ? "+" : "-"} ${Math.abs(t1)} = ${m2}x ${t2 >= 0 ? "+" : "-"} ${Math.abs(t2)}` },
          { label: "Nach x auflösen", expression: `x = ${xStar}` },
          { label: "In eine Gleichung einsetzen", expression: `y = ${m1} · ${xStar} ${t1 >= 0 ? "+" : "-"} ${Math.abs(t1)} = ${yStar}` },
          { label: "Schnittpunkt", expression: `S(${xStar} | ${yStar})` },
        ],
  };
}
