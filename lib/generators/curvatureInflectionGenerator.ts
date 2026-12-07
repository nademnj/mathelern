import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Krümmungsverhalten & Wendepunkte (FOS11 2.2.2): f''(x) = 6x + K = 6(x - xw)
// has its single root at xw. Leading coefficient 6 > 0, so f'' is negative
// for x < xw and positive for x > xw: f is rechtsgekrümmt (konkav) left of
// xw and linksgekrümmt (konvex) right of xw.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const xw = rng.int(-(3 + difficultyTier), 3 + difficultyTier);
  const K = -6 * xw;
  const funcExpr = `f''(x) = 6x ${K >= 0 ? "+" : "-"} ${Math.abs(K)}`;

  const solveSteps = [
    {
      label: fr ? "Point d'inflexion : f''(x) = 0" : "Wendestelle: f''(x) = 0",
      expression: `6x ${K >= 0 ? "+" : "-"} ${Math.abs(K)} = 0`,
    },
    { label: fr ? "Résolution" : "Auflösen", expression: `x = ${xw}` },
  ];

  if (difficultyTier <= 2) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne la dérivée seconde ${funcExpr}. Détermine le point d'inflexion (valeur de x avec f''(x) = 0).`
          : `Gegeben ist die zweite Ableitung ${funcExpr}. Bestimme die Wendestelle (x-Wert mit f''(x) = 0).`,
      },
      answer: { value: xw },
      solutionSteps: solveSteps,
    };
  }

  // answer.text stays the German canonical term ("linksgekrümmt"/
  // "rechtsgekrümmt") regardless of locale -- isAnswerCorrect() accepts the
  // matching French term ("convexe"/"concave") via textAnswerVocabulary.ts.
  if (difficultyTier === 3) {
    return {
      question: {
        format: "text",
        prompt: fr
          ? `On donne ${funcExpr}. Quelle est la courbure pour x > ${xw} (convexe ou concave) ?`
          : `Gegeben ist ${funcExpr}. Welches Krümmungsverhalten liegt für x > ${xw} vor (linksgekrümmt/konvex oder rechtsgekrümmt/konkav)?`,
      },
      answer: { text: "linksgekrümmt" },
      solutionSteps: [
        ...solveSteps,
        {
          label: fr ? `Signe de f'' pour x > ${xw}` : `Vorzeichen von f'' für x > ${xw}`,
          expression: fr
            ? `f''(x) = 6(x - ${xw}) > 0 ⇒ convexe`
            : `f''(x) = 6(x - ${xw}) > 0 ⇒ linksgekrümmt (konvex)`,
        },
      ],
    };
  }

  if (difficultyTier === 4) {
    return {
      question: {
        format: "text",
        prompt: fr
          ? `On donne ${funcExpr}. Quelle est la courbure pour x < ${xw} (convexe ou concave) ?`
          : `Gegeben ist ${funcExpr}. Welches Krümmungsverhalten liegt für x < ${xw} vor (linksgekrümmt/konvex oder rechtsgekrümmt/konkav)?`,
      },
      answer: { text: "rechtsgekrümmt" },
      solutionSteps: [
        ...solveSteps,
        {
          label: fr ? `Signe de f'' pour x < ${xw}` : `Vorzeichen von f'' für x < ${xw}`,
          expression: fr
            ? `f''(x) = 6(x - ${xw}) < 0 ⇒ concave`
            : `f''(x) = 6(x - ${xw}) < 0 ⇒ rechtsgekrümmt (konkav)`,
        },
      ],
    };
  }

  const x0 = rng.int(-6, 6);
  const result = 6 * x0 + K;
  return {
    question: {
      format: "numeric",
      prompt: fr ? `On donne ${funcExpr}. Calcule f''(${x0}).` : `Gegeben ist ${funcExpr}. Berechne f''(${x0}).`,
    },
    answer: { value: result },
    solutionSteps: [
      {
        label: fr ? "Substitution" : "Einsetzen",
        expression: `f''(${x0}) = 6 · ${x0} ${K >= 0 ? "+" : "-"} ${Math.abs(K)}`,
      },
      { label: fr ? "Résultat" : "Ergebnis", expression: `${result}` },
    ],
  };
}
