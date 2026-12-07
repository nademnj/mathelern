import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Symmetry of a pure power function (FOS11 LB1): only-even exponents are
// symmetric to the y-axis, only-odd exponents to the origin. Text-format
// answer, matched case-insensitively.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const isEven = rng.next() < 0.5;
  const a = rng.pick([1, 2, 3, -1, -2] as const);
  const degree = isEven ? rng.pick([2, 4] as const) : rng.pick([1, 3] as const);
  const funcExpr = `y = ${a}x^${degree}`;
  // Canonical answer -- always German, regardless of locale. Grading
  // normalizes a French "symétrie axiale"/"symétrie centrale" answer via
  // lib/generators/textAnswerVocabulary.ts, so this never changes.
  const answerText = isEven ? "achsensymmetrisch" : "punktsymmetrisch";

  return {
    question: {
      format: "text",
      prompt: fr
        ? `On donne ${funcExpr}. Le graphe est-il symétrique par rapport à l'axe des ordonnées (symétrie axiale) ou par rapport à l'origine (symétrie centrale) ?`
        : `Gegeben ist ${funcExpr}. Ist der Graph achsensymmetrisch (zur y-Achse) oder punktsymmetrisch (zum Ursprung)?`,
    },
    answer: { text: answerText },
    solutionSteps: fr
      ? [
          { label: "Exposant", expression: `L'exposant ${degree} est ${isEven ? "pair" : "impair"}` },
          { label: "Règle", expression: isEven ? "Exposant pair → symétrie axiale" : "Exposant impair → symétrie centrale" },
          { label: "Résultat", expression: isEven ? "symétrie axiale" : "symétrie centrale" },
        ]
      : [
          { label: "Exponent", expression: `Exponent ${degree} ist ${isEven ? "gerade" : "ungerade"}` },
          { label: "Regel", expression: isEven ? "Gerade Exponenten → achsensymmetrisch" : "Ungerade Exponenten → punktsymmetrisch" },
          { label: "Ergebnis", expression: answerText },
        ],
  };
}
