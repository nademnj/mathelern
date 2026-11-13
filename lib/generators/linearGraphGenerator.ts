import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Lineare Funktionen: Gleichungen und Graphen (FOS11 1.2.1). Reads off
// slope/intercept, evaluates the function, inverts it for x, and finally
// finds the x-axis intercept of y = m·x + t.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const m = rng.pick([-4, -3, -2, -1, 1, 2, 3, 4] as const);
  let t = rng.int(-10, 10);

  const lineExpr = (tt: number) => `y = ${m}x ${tt >= 0 ? "+" : "-"} ${Math.abs(tt)}`;

  if (difficultyTier === 1) {
    return {
      question: {
        format: "numeric",
        prompt: `Eine lineare Funktion lautet ${lineExpr(t)}. Welche Steigung m hat die Funktion?`,
      },
      answer: { value: m },
      solutionSteps: [
        { label: "Funktionsgleichung", expression: lineExpr(t) },
        { label: "Form", expression: "y = m · x + t" },
        { label: "Steigung", expression: `m = ${m}` },
      ],
    };
  }

  if (difficultyTier === 2) {
    return {
      question: {
        format: "numeric",
        prompt: `Eine lineare Funktion lautet ${lineExpr(t)}. Welchen y-Achsenabschnitt t hat die Funktion?`,
      },
      answer: { value: t },
      solutionSteps: [
        { label: "Funktionsgleichung", expression: lineExpr(t) },
        { label: "Form", expression: "y = m · x + t" },
        { label: "y-Achsenabschnitt", expression: `t = ${t}` },
      ],
    };
  }

  if (difficultyTier === 3) {
    const x0 = rng.int(-5, 5);
    const y0 = m * x0 + t;
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist ${lineExpr(t)}. Berechne y für x = ${x0}.`,
      },
      answer: { value: y0 },
      solutionSteps: [
        { label: "Funktionsgleichung", expression: lineExpr(t) },
        { label: "Einsetzen", expression: `y = ${m} · ${x0} ${t >= 0 ? "+" : "-"} ${Math.abs(t)}` },
        { label: "Ergebnis", expression: `y = ${y0}` },
      ],
    };
  }

  if (difficultyTier === 4) {
    let x1 = rng.int(-5, 5);
    while (x1 === 0) x1 = rng.int(-5, 5);
    const y1 = m * x1 + t;
    return {
      question: {
        format: "numeric",
        prompt: `Gegeben ist ${lineExpr(t)}. Für welchen x-Wert gilt y = ${y1}?`,
      },
      answer: { value: x1 },
      solutionSteps: [
        { label: "Gleichung", expression: `${y1} = ${m}x ${t >= 0 ? "+" : "-"} ${Math.abs(t)}` },
        { label: "Auflösen nach x", expression: `${m}x = ${y1} ${t >= 0 ? "-" : "+"} ${Math.abs(t)}` },
        { label: "Ergebnis", expression: `x = ${x1}` },
      ],
    };
  }

  // Tier 5: force the line through a chosen x-axis intercept.
  const xZero = rng.int(-6, 6);
  t = -m * xZero;

  return {
    question: {
      format: "numeric",
      prompt: `Bei welchem x-Wert schneidet die Gerade ${lineExpr(t)} die x-Achse?`,
    },
    answer: { value: xZero },
    solutionSteps: [
      { label: "Bedingung", expression: "y = 0" },
      { label: "Einsetzen", expression: `0 = ${m}x ${t >= 0 ? "+" : "-"} ${Math.abs(t)}` },
      { label: "Ergebnis", expression: `x = ${xZero}` },
    ],
  };
}
