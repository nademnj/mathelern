import { makeRng } from "./prng";
import { makeMonicQuadraticFromRoots, formatQuadratic } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Quadratische Ungleichungen (FOS11 1.3.4). Since y = x² + px + q is an
// upward-opening (monic) parabola, it is negative strictly between its two
// roots and positive outside of them.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const { r1, r2, p, q } = makeMonicQuadraticFromRoots(rng, {
    min: -(3 + difficultyTier),
    max: 3 + difficultyTier,
  });
  const lo = Math.min(r1, r2);
  const hi = Math.max(r1, r2);
  const expr = formatQuadratic(p, q).replace("y = ", "");

  const isLessThanCase = rng.next() < 0.5;

  const rootSteps = [
    {
      label: fr ? "Déterminer les racines" : "Nullstellen bestimmen",
      expression: "x = (-p ± √(p² - 4q)) / 2",
    },
    { label: fr ? "Racines" : "Nullstellen", expression: `x₁ = ${lo}, x₂ = ${hi}` },
  ];

  if (isLessThanCase) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Résous l'inéquation ${expr} < 0. Donne la borne inférieure de l'intervalle solution (là où commence l'ensemble des solutions).`
          : `Löse die Ungleichung ${expr} < 0. Gib die kleinere Grenze des Lösungsintervalls an (dort beginnt die Lösungsmenge).`,
      },
      answer: { value: lo },
      solutionSteps: [
        ...rootSteps,
        {
          label: fr ? "Signe (parabole ouverte vers le haut)" : "Vorzeichen (nach oben geöffnete Parabel)",
          expression: fr
            ? "Négatif entre les racines, positif à l'extérieur"
            : "Negativ zwischen den Nullstellen, positiv außerhalb",
        },
        { label: fr ? "Ensemble des solutions" : "Lösungsmenge", expression: `${lo} < x < ${hi}` },
        { label: fr ? "Borne inférieure" : "Kleinere Grenze", expression: `x = ${lo}` },
      ],
    };
  }

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Résous l'inéquation ${expr} > 0. Donne la borne supérieure à partir de laquelle l'ensemble des solutions commence pour les grandes valeurs de x.`
        : `Löse die Ungleichung ${expr} > 0. Gib die größere Grenze an, ab der die Lösungsmenge für große x-Werte beginnt.`,
    },
    answer: { value: hi },
    solutionSteps: [
      ...rootSteps,
      {
        label: fr ? "Signe (parabole ouverte vers le haut)" : "Vorzeichen (nach oben geöffnete Parabel)",
        expression: fr
          ? "Négatif entre les racines, positif à l'extérieur"
          : "Negativ zwischen den Nullstellen, positiv außerhalb",
      },
      { label: fr ? "Ensemble des solutions" : "Lösungsmenge", expression: fr ? `x < ${lo} ou x > ${hi}` : `x < ${lo} oder x > ${hi}` },
      { label: fr ? "Borne supérieure" : "Größere Grenze", expression: `x = ${hi}` },
    ],
  };
}
