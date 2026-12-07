import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Lineare Funktionen mit Parameter (FOS11 1.2.3). A point P(x0|y0) is
// computed from the real formula f(x) = C(a)·x + D for a chosen integer a,
// then the student must recover a from that point. C(a) = m·a + k.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  let a = rng.int(-4, 4);
  while (a === 0) a = rng.int(-4, 4);

  if (difficultyTier <= 2) {
    const x0 = 1;
    const y0 = a * x0 + 2;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `La fonction f(x) = a·x + 2 passe par le point P(${x0}|${y0}). Détermine le paramètre a.`
          : `Die Funktion f(x) = a·x + 2 geht durch den Punkt P(${x0}|${y0}). Bestimme den Parameter a.`,
      },
      answer: { value: a },
      solutionSteps: [
        { label: fr ? "Substitution" : "Einsetzen", expression: `a · ${x0} + 2 = ${y0}` },
        { label: fr ? "Simplifier" : "Vereinfachen", expression: `a + 2 = ${y0}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `a = ${a}` },
      ],
    };
  }

  if (difficultyTier <= 4) {
    const x0 = rng.pick([2, 3] as const);
    const y0 = (2 * a - 1) * x0 + 3;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `La fonction f(x) = (2a - 1)·x + 3 passe par le point P(${x0}|${y0}). Détermine le paramètre a.`
          : `Die Funktion f(x) = (2a - 1)·x + 3 geht durch den Punkt P(${x0}|${y0}). Bestimme den Parameter a.`,
      },
      answer: { value: a },
      solutionSteps: [
        { label: fr ? "Substitution" : "Einsetzen", expression: `(2a - 1) · ${x0} + 3 = ${y0}` },
        { label: fr ? "Développer" : "Ausmultiplizieren", expression: `${2 * x0}a - ${x0} + 3 = ${y0}` },
        { label: fr ? "Résoudre pour a" : "Nach a auflösen", expression: `a = (${y0} + ${x0} - 3) / ${2 * x0}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `a = ${a}` },
      ],
    };
  }

  const x0 = rng.pick([2, 3, 4] as const);
  const y0 = (3 * a - 2) * x0 + 4;
  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `La fonction f(x) = (3a - 2)·x + 4 passe par le point P(${x0}|${y0}). Détermine le paramètre a.`
        : `Die Funktion f(x) = (3a - 2)·x + 4 geht durch den Punkt P(${x0}|${y0}). Bestimme den Parameter a.`,
    },
    answer: { value: a },
    solutionSteps: [
      { label: fr ? "Substitution" : "Einsetzen", expression: `(3a - 2) · ${x0} + 4 = ${y0}` },
      { label: fr ? "Développer" : "Ausmultiplizieren", expression: `${3 * x0}a - ${2 * x0} + 4 = ${y0}` },
      { label: fr ? "Résoudre pour a" : "Nach a auflösen", expression: `a = (${y0} + ${2 * x0} - 4) / ${3 * x0}` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `a = ${a}` },
    ],
  };
}
