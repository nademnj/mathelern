import { makeRng } from "./prng";
import { makeMonicQuadraticFromRoots } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Monotonieverhalten & Extrempunkte (FOS11 2.2.1): f'(x) = 3·(x² + p·x + q)
// with two clean integer roots lo < hi (leading coefficient 3 is positive,
// so f' is positive outside [lo,hi] and negative inside it). That means f
// rises, then falls, then rises again: x = lo is always the Hochpunkt and
// x = hi is always the Tiefpunkt.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const { r1, r2, p, q } = makeMonicQuadraticFromRoots(rng, {
    min: -(3 + difficultyTier),
    max: 3 + difficultyTier,
  });
  const lo = Math.min(r1, r2);
  const hi = Math.max(r1, r2);
  const bCoef = 3 * p;
  const cCoef = 3 * q;
  const derivativeExpr = `f'(x) = 3x² ${bCoef >= 0 ? "+" : "-"} ${Math.abs(bCoef)}x ${cCoef >= 0 ? "+" : "-"} ${Math.abs(cCoef)}`;

  const baseSteps = [
    { label: fr ? "Dérivée" : "Ableitung", expression: derivativeExpr },
    { label: fr ? "Condition nécessaire" : "Notwendige Bedingung", expression: "f'(x) = 0" },
    {
      label: fr ? "Solutions (points critiques)" : "Lösungen (Extremstellen)",
      expression: `x = ${lo} ${fr ? "et" : "und"} x = ${hi}`,
    },
  ];

  if (difficultyTier === 1) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne ${derivativeExpr}. Quel est le plus petit des deux points critiques de f ?`
          : `Gegeben ist ${derivativeExpr}. Wie lautet die kleinere der beiden Extremstellen von f?`,
      },
      answer: { value: lo },
      solutionSteps: baseSteps,
    };
  }

  if (difficultyTier === 2) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne ${derivativeExpr}. Quel est le plus grand des deux points critiques de f ?`
          : `Gegeben ist ${derivativeExpr}. Wie lautet die größere der beiden Extremstellen von f?`,
      },
      answer: { value: hi },
      solutionSteps: baseSteps,
    };
  }

  if (difficultyTier === 3) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne ${derivativeExpr}. À partir de quelle valeur de x f commence-t-elle à décroître (le plus petit point critique) ?`
          : `Gegeben ist ${derivativeExpr}. Für welchen x-Wert beginnt der fallende Bereich von f (die kleinere Extremstelle)?`,
      },
      answer: { value: lo },
      solutionSteps: [
        ...baseSteps,
        {
          label: fr ? "Changement de signe de f'" : "Vorzeichenwechsel von f'",
          expression: fr
            ? `f' passe de + à - en x = ${lo} ⇒ f décroît à partir de là`
            : `f' wechselt bei x = ${lo} von + zu - ⇒ f fällt ab hier`,
        },
      ],
    };
  }

  const signSteps = [
    ...baseSteps,
    {
      label: fr ? `Changement de signe en x = ${lo}` : `Vorzeichenwechsel bei x = ${lo}`,
      expression: fr ? "f' passe de + à - ⇒ maximum local" : "f' wechselt von + zu - ⇒ Hochpunkt",
    },
    {
      label: fr ? `Changement de signe en x = ${hi}` : `Vorzeichenwechsel bei x = ${hi}`,
      expression: fr ? "f' passe de - à + ⇒ minimum local" : "f' wechselt von - zu + ⇒ Tiefpunkt",
    },
  ];

  // answer.text stays the German canonical term regardless of locale --
  // isAnswerCorrect() normalizes a French-typed "maximum local"/"minimum
  // local" against it via lib/generators/textAnswerVocabulary.ts.
  if (difficultyTier === 4) {
    return {
      question: {
        format: "text",
        prompt: fr
          ? `Le point critique x = ${lo} est-il un maximum local ou un minimum local ?`
          : `Handelt es sich bei der Extremstelle x = ${lo} um einen Hochpunkt oder einen Tiefpunkt?`,
      },
      answer: { text: "Hochpunkt" },
      solutionSteps: signSteps,
    };
  }

  return {
    question: {
      format: "text",
      prompt: fr
        ? `Le point critique x = ${hi} est-il un maximum local ou un minimum local ?`
        : `Handelt es sich bei der Extremstelle x = ${hi} um einen Hochpunkt oder einen Tiefpunkt?`,
    },
    answer: { text: "Tiefpunkt" },
    solutionSteps: signSteps,
  };
}
