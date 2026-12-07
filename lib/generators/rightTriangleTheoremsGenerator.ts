import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Höhensatz (M10 LB3): h^2 = p·q. Segments p and q are built as perfect
// squares (p=x^2, q=y^2) so h = x·y comes out exact, no irrational heights.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const maxFactor = 2 + Math.ceil(difficultyTier / 2);
  const x = rng.int(2, maxFactor);
  const y = rng.int(2, maxFactor);
  const p = x * x;
  const q = y * y;
  const h = x * y;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Le théorème de la hauteur dans un triangle rectangle s'écrit h² = p · q. Données : p = ${p} cm, q = ${q} cm. Quelle est la longueur de la hauteur h ?`
        : `Der Höhensatz gilt in einem rechtwinkligen Dreieck: h² = p · q. Gegeben: p = ${p} cm, q = ${q} cm. Wie lang ist die Höhe h?`,
    },
    answer: { value: h },
    solutionSteps: fr
      ? [
          { label: "Théorème de la hauteur", expression: "h² = p · q" },
          { label: "Substitution", expression: `h² = ${p} · ${q} = ${h * h}` },
          { label: "Racine carrée", expression: `h = √${h * h} = ${h}` },
        ]
      : [
          { label: "Höhensatz", expression: "h² = p · q" },
          { label: "Einsetzen", expression: `h² = ${p} · ${q} = ${h * h}` },
          { label: "Wurzel ziehen", expression: `h = √${h * h} = ${h}` },
        ],
  };
}
