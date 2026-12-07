import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Alternative Kriterien zur Bestimmung von Extrem- und Wendepunkten
// (FOS11 2.2.3): hinreichende Bedingungen über die 2./3. Ableitung an einer
// Stelle x0, ohne einen Vorzeichenwechsel explizit zu untersuchen.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  // answer.text stays the German canonical term regardless of locale --
  // isAnswerCorrect() accepts the matching French term via
  // lib/generators/textAnswerVocabulary.ts.
  if (difficultyTier <= 3) {
    const v = rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
    const isHochpunkt = v < 0;
    return {
      question: {
        format: "text",
        prompt: fr
          ? `Pour une fonction f, on a f'(x₀) = 0 et f''(x₀) = ${v}. x₀ est-il un maximum local ou un minimum local ?`
          : `Für eine Funktion f gilt f'(x₀) = 0 und f''(x₀) = ${v}. Handelt es sich bei x₀ um einen Hochpunkt oder einen Tiefpunkt?`,
      },
      answer: { text: isHochpunkt ? "Hochpunkt" : "Tiefpunkt" },
      solutionSteps: [
        {
          label: fr ? "Critère" : "Kriterium",
          expression: fr ? "f''(x₀) < 0 ⇒ maximum local" : "f''(x₀) < 0 ⇒ Hochpunkt (lokales Maximum)",
        },
        {
          label: fr ? "Critère" : "Kriterium",
          expression: fr ? "f''(x₀) > 0 ⇒ minimum local" : "f''(x₀) > 0 ⇒ Tiefpunkt (lokales Minimum)",
        },
        {
          label: fr ? "Application" : "Anwendung",
          expression: fr
            ? `f''(x₀) = ${v} ${isHochpunkt ? "< 0 ⇒ maximum local" : "> 0 ⇒ minimum local"}`
            : `f''(x₀) = ${v} ${isHochpunkt ? "< 0 ⇒ Hochpunkt" : "> 0 ⇒ Tiefpunkt"}`,
        },
      ],
    };
  }

  const w = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
  return {
    question: {
      format: "text",
      prompt: fr
        ? `Pour une fonction f, on a f''(x₀) = 0 et f'''(x₀) = ${w}. Y a-t-il un point d'inflexion en x₀ ? (oui/non)`
        : `Für eine Funktion f gilt f''(x₀) = 0 und f'''(x₀) = ${w}. Liegt bei x₀ ein Wendepunkt vor? (ja/nein)`,
    },
    answer: { text: "ja" },
    solutionSteps: [
      {
        label: fr ? "Critère" : "Kriterium",
        expression: fr
          ? "f''(x₀) = 0 et f'''(x₀) ≠ 0 ⇒ condition suffisante pour un point d'inflexion"
          : "f''(x₀) = 0 und f'''(x₀) ≠ 0 ⇒ hinreichend für einen Wendepunkt",
      },
      {
        label: fr ? "Application" : "Anwendung",
        expression: fr ? `f'''(x₀) = ${w} ≠ 0 ⇒ point d'inflexion en x₀` : `f'''(x₀) = ${w} ≠ 0 ⇒ Wendepunkt bei x₀`,
      },
    ],
  };
}
