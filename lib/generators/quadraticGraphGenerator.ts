import { makeRng } from "./prng";
import { makeMonicQuadraticFromRoots, formatQuadratic } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Quadratische Funktionen: Gleichungen und Graphen (FOS11 1.3.1). Reads the
// y-intercept, evaluates the function, and locates the vertex of
// y = x² + px + q.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const { p, q, vertexX, vertexY } = makeMonicQuadraticFromRoots(rng, {
    min: -(4 + difficultyTier),
    max: 4 + difficultyTier,
  });
  const expr = formatQuadratic(p, q);

  if (difficultyTier === 1) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne ${expr}. Quelle est l'ordonnée à l'origine q de la fonction ?`
          : `Gegeben ist ${expr}. Welchen y-Achsenabschnitt q hat die Funktion?`,
      },
      answer: { value: q },
      solutionSteps: [
        { label: fr ? "Équation de la fonction" : "Funktionsgleichung", expression: expr },
        { label: fr ? "Forme" : "Form", expression: "y = x² + px + q" },
        { label: fr ? "Ordonnée à l'origine" : "y-Achsenabschnitt", expression: `q = ${q}` },
      ],
    };
  }

  if (difficultyTier === 2 || difficultyTier === 5) {
    const x0 = difficultyTier === 2 ? rng.int(-3, 3) : rng.int(-5, 5);
    const y0 = x0 * x0 + p * x0 + q;
    return {
      question: {
        format: "numeric",
        prompt: fr ? `On donne ${expr}. Calcule y pour x = ${x0}.` : `Gegeben ist ${expr}. Berechne y für x = ${x0}.`,
      },
      answer: { value: y0 },
      solutionSteps: [
        { label: fr ? "Équation de la fonction" : "Funktionsgleichung", expression: expr },
        {
          label: fr ? "Substitution" : "Einsetzen",
          expression: `y = ${x0}² ${p >= 0 ? "+" : "-"} ${Math.abs(p)} · ${x0} ${q >= 0 ? "+" : "-"} ${Math.abs(q)}`,
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `y = ${y0}` },
      ],
    };
  }

  if (difficultyTier === 3) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne ${expr}. Calcule l'abscisse du sommet.`
          : `Gegeben ist ${expr}. Berechne die x-Koordinate des Scheitelpunkts.`,
      },
      answer: { value: vertexX },
      solutionSteps: [
        { label: fr ? "Formule du sommet" : "Scheitelpunktformel", expression: "x_s = -p / 2" },
        { label: fr ? "Substitution" : "Einsetzen", expression: `x_s = -(${p}) / 2` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `x_s = ${vertexX}` },
      ],
    };
  }

  // Tier 4
  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `On donne ${expr}. Calcule l'ordonnée du sommet.`
        : `Gegeben ist ${expr}. Berechne die y-Koordinate des Scheitelpunkts.`,
    },
    answer: { value: vertexY },
    solutionSteps: [
      { label: fr ? "Abscisse du sommet" : "Scheitelpunkt x-Koordinate", expression: `x_s = -p / 2 = ${vertexX}` },
      {
        label: fr ? "Substitution" : "Einsetzen",
        expression: `y_s = ${vertexX}² ${p >= 0 ? "+" : "-"} ${Math.abs(p)} · ${vertexX} ${q >= 0 ? "+" : "-"} ${Math.abs(q)}`,
      },
      { label: fr ? "Résultat" : "Ergebnis", expression: `y_s = ${vertexY}` },
    ],
  };
}
