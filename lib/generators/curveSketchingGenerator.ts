import { makeRng } from "./prng";
import { makeMonicCubicFromRoots, formatCubic } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Kurvendiskussion ganzrationaler Funktionen (FOS11 2.2.4): the synthesis
// topic tying together Nullstellen, Extrempunkte (via den Satz von Rolle)
// und Wendepunkte for a cubic with three distinct integer roots.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const { r1, r2, r3, a, b, c } = makeMonicCubicFromRoots(rng, {
    min: -(2 + difficultyTier),
    max: 2 + difficultyTier,
  });
  const expr = formatCubic(a, b, c);
  const roots = [r1, r2, r3].sort((x, y) => x - y);

  if (difficultyTier === 1) {
    return {
      question: { format: "numeric", prompt: `Wie viele Nullstellen hat die Funktion ${expr}?` },
      answer: { value: 3 },
      solutionSteps: [
        { label: "Konstruktion", expression: `${expr} = (x - ${roots[0]})(x - ${roots[1]})(x - ${roots[2]})` },
        { label: "Nullstellen", expression: "3 verschiedene reelle Nullstellen" },
      ],
    };
  }

  if (difficultyTier === 2) {
    return {
      question: { format: "numeric", prompt: `Welches ist die kleinste Nullstelle der Funktion ${expr}?` },
      answer: { value: roots[0] },
      solutionSteps: [
        { label: "Nullstellen (aufsteigend sortiert)", expression: `x = ${roots[0]}, x = ${roots[1]}, x = ${roots[2]}` },
        { label: "Kleinste Nullstelle", expression: `${roots[0]}` },
      ],
    };
  }

  if (difficultyTier === 3) {
    return {
      question: { format: "numeric", prompt: `Welchen y-Achsenabschnitt hat die Funktion ${expr}?` },
      answer: { value: c },
      solutionSteps: [
        { label: "y-Achsenabschnitt", expression: "f(0) einsetzen" },
        { label: "Ergebnis", expression: `f(0) = ${c}` },
      ],
    };
  }

  if (difficultyTier === 4) {
    return {
      question: { format: "numeric", prompt: `Wie viele Extrempunkte besitzt die Funktion ${expr} insgesamt?` },
      answer: { value: 2 },
      solutionSteps: [
        { label: "Satz von Rolle", expression: "Zwischen zwei Nullstellen liegt mindestens ein Extrempunkt" },
        { label: "3 Nullstellen ⇒ 2 Zwischenräume", expression: "⇒ genau 2 Extrempunkte" },
      ],
    };
  }

  return {
    question: {
      format: "numeric",
      prompt: "Wie viele Wendepunkte besitzt eine ganzrationale Funktion 3. Grades (mit a ≠ 0) grundsätzlich immer?",
    },
    answer: { value: 1 },
    solutionSteps: [
      { label: "f''(x) einer Funktion 3. Grades", expression: "f''(x) ist linear mit Steigung ≠ 0" },
      { label: "Lineare Funktion mit Steigung ≠ 0", expression: "hat genau eine Nullstelle ⇒ genau 1 Wendepunkt" },
    ],
  };
}
