import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const CONTEXTS = [
  { subject: "Lieblingssportarten", categories: ["Fußball", "Schwimmen", "Tennis", "Turnen"] },
  { subject: "Lieblingsfächer", categories: ["Mathe", "Deutsch", "Sport", "Kunst"] },
  { subject: "Verkehrsmittel zur Schule", categories: ["Bus", "Fahrrad", "zu Fuß", "Auto"] },
  { subject: "Lieblingsmusik", categories: ["Pop", "Rock", "Klassik", "Hip-Hop"] },
] as const;

// Reads a value directly off a small bar-chart-style dataset, or computes the
// difference between two categories -- "Umfragen in Diagrammen darstellen".
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const context = rng.pick(CONTEXTS);
  const maxCount = [10, 15, 20, 30, 40][Math.min(difficultyTier, 5) - 1];
  const counts = context.categories.map(() => rng.int(2, maxCount));
  const rows = context.categories.map((cat, i) => `${cat}: ${counts[i]}`).join(", ");
  const askDifference = rng.next() < 0.5;

  if (askDifference) {
    const i = rng.int(0, context.categories.length - 1);
    let j = rng.int(0, context.categories.length - 1);
    while (j === i) j = rng.int(0, context.categories.length - 1);
    const higher = Math.max(counts[i], counts[j]);
    const lower = Math.min(counts[i], counts[j]);
    const diff = higher - lower;
    return {
      question: {
        format: "numeric",
        prompt: `Ein Diagramm zu „${context.subject}" zeigt: ${rows}. Wie viel mehr Personen wählten „${context.categories[i]}" als „${context.categories[j]}" (als positive Zahl)?`,
      },
      answer: { value: diff },
      solutionSteps: [
        { label: "Werte ablesen", expression: `${context.categories[i]}: ${counts[i]}, ${context.categories[j]}: ${counts[j]}` },
        { label: "Differenz berechnen", expression: `${higher} - ${lower}` },
        { label: "Ergebnis", expression: `${diff}` },
      ],
    };
  }

  const i = rng.int(0, context.categories.length - 1);
  return {
    question: {
      format: "numeric",
      prompt: `Ein Diagramm zu „${context.subject}" zeigt: ${rows}. Wie viele Personen wählten „${context.categories[i]}"?`,
    },
    answer: { value: counts[i] },
    solutionSteps: [{ label: "Im Diagramm ablesen", expression: `${context.categories[i]}: ${counts[i]}` }],
  };
}
