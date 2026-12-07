import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Quadratische Funktionen mit Parameter (FOS11 1.3.6). Tiers 1-4 find the k
// that places a zero at a given x0; tier 5 finds the k that gives the
// parabola a double root (the vertex touches the x-axis), via the
// discriminant condition p² - 4k = 0.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  if (difficultyTier <= 4) {
    const p = rng.int(1, 6) * rng.pick([-1, 1] as const);
    const x0 = rng.int(1, 4) * rng.pick([-1, 1] as const);
    const k = -(x0 * x0) - p * x0;
    const pTerm = `${p >= 0 ? "+" : "-"} ${Math.abs(p)}x`;

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Pour quelle valeur de k la fonction y = x² ${pTerm} + k a-t-elle une racine en x = ${x0} ?`
          : `Für welchen Wert von k hat die Funktion y = x² ${pTerm} + k eine Nullstelle bei x = ${x0}?`,
      },
      answer: { value: k },
      solutionSteps: [
        { label: fr ? "Condition de racine" : "Nullstellenbedingung", expression: `${x0}² + ${p} · ${x0} + k = 0` },
        {
          label: fr ? "Calculer" : "Berechnen",
          expression: `${x0 * x0} ${p * x0 >= 0 ? "+" : "-"} ${Math.abs(p * x0)} + k = 0`,
        },
        { label: fr ? "Résoudre pour k" : "Nach k auflösen", expression: `k = ${k}` },
      ],
    };
  }

  const p = rng.pick([-6, -4, -2, 2, 4, 6] as const);
  const k = (p * p) / 4;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Pour quelle valeur de k la parabole y = x² + ${p}x + k touche-t-elle l'axe des abscisses en un seul point (racine double) ?`
        : `Für welchen Wert von k berührt die Parabel y = x² + ${p}x + k die x-Achse in genau einem Punkt (doppelte Nullstelle)?`,
    },
    answer: { value: k },
    solutionSteps: [
      {
        label: fr ? "Condition du discriminant" : "Diskriminantenbedingung",
        expression: fr ? "p² - 4k = 0 (exactement une solution)" : "p² - 4k = 0 (genau eine Lösung)",
      },
      { label: fr ? "Substitution" : "Einsetzen", expression: `(${p})² - 4k = 0` },
      { label: fr ? "Résoudre pour k" : "Nach k auflösen", expression: `k = ${p}² / 4 = ${k}` },
    ],
  };
}
