import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const NAMES = ["Anna", "Ben", "Clara", "David", "Emma", "Felix", "Greta"];

// Permutations (M10 LB6): n! for a small group of named people, n capped at
// 7 (5040) so the result stays a manageable integer.
const NAMES_FR = ["Anna", "Ben", "Clara", "David", "Emma", "Félix", "Greta"];

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const n = Math.min(2 + Math.floor(difficultyTier * 0.8), 7);
  const names = (fr ? NAMES_FR : NAMES).slice(0, n);

  let factorial = 1;
  for (let i = 2; i <= n; i++) factorial *= i;

  const factorString = Array.from({ length: n }, (_, i) => n - i).join(" · ");

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `De combien de façons peut-on aligner ${n} personnes (${names.join(", ")}) en une rangée ?`
        : `Auf wie viele Arten können ${n} Personen (${names.join(", ")}) in einer Reihe aufgestellt werden?`,
    },
    answer: { value: factorial },
    solutionSteps: fr
      ? [
          { label: "Formule des permutations", expression: "Nombre = n!" },
          { label: "Substitution", expression: `${n}! = ${factorString}` },
          { label: "Résultat", expression: `${factorial}` },
        ]
      : [
          { label: "Permutationsformel", expression: "Anzahl = n!" },
          { label: "Einsetzen", expression: `${n}! = ${factorString}` },
          { label: "Ergebnis", expression: `${factorial}` },
        ],
  };
}
