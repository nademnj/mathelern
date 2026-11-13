import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Alternative Kriterien zur Bestimmung von Extrem- und Wendepunkten
// (FOS11 2.2.3): hinreichende Bedingungen über die 2./3. Ableitung an einer
// Stelle x0, ohne einen Vorzeichenwechsel explizit zu untersuchen.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);

  if (difficultyTier <= 3) {
    const v = rng.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
    const isHochpunkt = v < 0;
    return {
      question: {
        format: "text",
        prompt: `Für eine Funktion f gilt f'(x₀) = 0 und f''(x₀) = ${v}. Handelt es sich bei x₀ um einen Hochpunkt oder einen Tiefpunkt?`,
      },
      answer: { text: isHochpunkt ? "Hochpunkt" : "Tiefpunkt" },
      solutionSteps: [
        { label: "Kriterium", expression: "f''(x₀) < 0 ⇒ Hochpunkt (lokales Maximum)" },
        { label: "Kriterium", expression: "f''(x₀) > 0 ⇒ Tiefpunkt (lokales Minimum)" },
        {
          label: "Anwendung",
          expression: `f''(x₀) = ${v} ${isHochpunkt ? "< 0 ⇒ Hochpunkt" : "> 0 ⇒ Tiefpunkt"}`,
        },
      ],
    };
  }

  const w = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
  return {
    question: {
      format: "text",
      prompt: `Für eine Funktion f gilt f''(x₀) = 0 und f'''(x₀) = ${w}. Liegt bei x₀ ein Wendepunkt vor? (ja/nein)`,
    },
    answer: { text: "ja" },
    solutionSteps: [
      { label: "Kriterium", expression: "f''(x₀) = 0 und f'''(x₀) ≠ 0 ⇒ hinreichend für einen Wendepunkt" },
      { label: "Anwendung", expression: `f'''(x₀) = ${w} ≠ 0 ⇒ Wendepunkt bei x₀` },
    ],
  };
}
