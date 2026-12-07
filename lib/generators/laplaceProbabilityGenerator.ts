import { makeRng } from "./prng";
import { gcd } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Laplace probability (FOS11 LB4): P = günstige / mögliche, as a simplified
// fraction.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const total = rng.int(6, 12 + difficultyTier);
  const favorable = rng.int(1, total - 1);
  const g = gcd(favorable, total);

  return {
    question: {
      format: "fraction",
      prompt: fr
        ? `Une urne de Laplace contient ${total} boules, dont ${favorable} sont favorables. Quelle est la probabilité de tirer une boule favorable ? (sous forme de fraction irréductible)`
        : `Eine Laplace-Urne enthält ${total} Kugeln, davon sind ${favorable} günstig. Wie groß ist die Wahrscheinlichkeit, eine günstige Kugel zu ziehen? (Als gekürzter Bruch)`,
    },
    answer: { numerator: favorable / g, denominator: total / g },
    solutionSteps: [
      { label: fr ? "Formule de Laplace" : "Laplace-Formel", expression: fr ? "P = favorables / possibles" : "P = günstige / mögliche" },
      { label: fr ? "Substitution" : "Einsetzen", expression: `${favorable} / ${total}` },
      { label: fr ? "Simplifié" : "Gekürzt", expression: `${favorable / g}/${total / g}` },
    ],
  };
}
