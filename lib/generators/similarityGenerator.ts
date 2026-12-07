import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Zentrische Streckung / similar figures (M10 LB3). Tiers 1-3 enlarge by an
// integer factor; tiers 4-5 shrink by 1/2, with the original length always
// chosen even so the result stays a clean integer either way.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const enlarging = difficultyTier <= 3;
  const factor = enlarging ? rng.pick([2, 3] as const) : 0.5;
  const original = enlarging ? rng.int(2, 6) : rng.int(2, 8) * 2;
  const scaled = original * factor;
  const verbDe = factor >= 1 ? "vergrößert" : "verkleinert";
  const verbFr = factor >= 1 ? "agrandi" : "réduit";

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Un segment de ${original} cm est ${verbFr} avec le facteur d'homothétie ${factor}. Quelle est la longueur du nouveau segment ?`
        : `Eine Strecke von ${original} cm wird mit dem Streckungsfaktor ${factor} ${verbDe}. Wie lang ist die neue Strecke?`,
    },
    answer: { value: scaled },
    solutionSteps: fr
      ? [
          { label: "Facteur d'homothétie", expression: `k = ${factor}` },
          { label: "Formule", expression: "nouvelle longueur = ancienne longueur · k" },
          { label: "Substitution", expression: `${original} · ${factor} = ${scaled}` },
        ]
      : [
          { label: "Streckungsfaktor", expression: `k = ${factor}` },
          { label: "Formel", expression: "neue Länge = alte Länge · k" },
          { label: "Einsetzen", expression: `${original} · ${factor} = ${scaled}` },
        ],
  };
}
