import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const CONTEXTS = [
  { subject: "Eisverkauf", itemA: "Montag", itemB: "Dienstag", unit: "Eis" },
  { subject: "Taschengeld", itemA: "Lena", itemB: "Tom", unit: "€" },
  { subject: "Punktzahlen", itemA: "Team A", itemB: "Team B", unit: "Punkte" },
  { subject: "Zuschauerzahlen", itemA: "Spiel 1", itemB: "Spiel 2", unit: "Zuschauer" },
] as const;

// Critical-reading skill: a diagram's y-axis doesn't start at 0, which makes
// the visual difference look bigger than it really is -- compute the TRUE
// ratio between the two bars to see past the misleading scale.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const context = rng.pick(CONTEXTS);
  const maxVal = [50, 80, 120, 200, 400][Math.min(difficultyTier, 5) - 1];
  const low = rng.int(10, maxVal);
  const high = low + rng.int(1, Math.max(1, Math.round(low * 0.4)));
  const axisDrop = rng.int(1, Math.max(1, Math.floor(low * 0.3)));
  const axisStart = Math.max(0, low - axisDrop);
  const ratio = Math.round((high / low) * 10) / 10;

  return {
    question: {
      format: "numeric",
      prompt: `Ein Balkendiagramm zu „${context.subject}" beginnt die y-Achse nicht bei 0, sondern erst bei ${axisStart} ${context.unit}. ${context.itemA} hat ${low} ${context.unit}, ${context.itemB} hat ${high} ${context.unit}. Wie oft so groß ist der Wert von ${context.itemB} im Vergleich zu ${context.itemA} wirklich (auf eine Nachkommastelle gerundet)?`,
    },
    answer: { value: ratio },
    solutionSteps: [
      { label: "Echte Werte", expression: `${context.itemA}: ${low} ${context.unit}, ${context.itemB}: ${high} ${context.unit}` },
      { label: "Verhältnis berechnen", expression: `${high} : ${low}` },
      { label: "Ergebnis (gerundet)", expression: `${ratio}` },
    ],
  };
}
