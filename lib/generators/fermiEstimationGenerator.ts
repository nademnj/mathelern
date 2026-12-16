import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const CONTEXTS = [
  { subject: "Ein Elefant", unit: "kg", approxValue: 5000, plural: "Elefanten" },
  { subject: "Ein Schulbus", unit: "kg", approxValue: 12000, plural: "Schulbusse" },
  { subject: "Ein Fahrrad", unit: "kg", approxValue: 15, plural: "Fahrräder" },
  { subject: "Ein Schulranzen", unit: "kg", approxValue: 6, plural: "Schulranzen" },
  { subject: "Eine Klasse", unit: "Schüler", approxValue: 25, plural: "Klassen" },
] as const;

// Fermi-style estimation: given a rounded, stated approximate value, scale it
// up by a whole-number multiplier (tier 1-3), or do a two-step estimate --
// scale up, then compare to a round limit -- at tier 4-5.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const context = rng.pick(CONTEXTS);
  const maxMultiplier = [10, 20, 40, 60, 100][tier - 1];
  const multiplier = rng.int(3, maxMultiplier);
  const total = context.approxValue * multiplier;

  if (tier <= 3) {
    return {
      question: {
        format: "numeric",
        prompt: `${context.subject} wiegt (bzw. umfasst) ungefähr ${context.approxValue} ${context.unit}. Wie viel sind das ungefähr bei ${multiplier} ${context.plural}?`,
      },
      answer: { value: total },
      solutionSteps: [
        { label: "Rundwert", expression: `${context.approxValue} ${context.unit}` },
        { label: "Hochrechnen", expression: `${context.approxValue} · ${multiplier} = ${total} ${context.unit}` },
      ],
    };
  }

  // Two-step: compare the total to a round limit, ask how many more units
  // are needed to reach or exceed it.
  const limitSteps = rng.int(2, 6);
  const limit = total + limitSteps * context.approxValue;
  const neededMore = limit - total;
  const unitsNeeded = Math.ceil(neededMore / context.approxValue);

  return {
    question: {
      format: "numeric",
      prompt: `${context.subject} wiegt (bzw. umfasst) ungefähr ${context.approxValue} ${context.unit}. Du hast schon ${multiplier} ${context.plural} (zusammen ${total} ${context.unit}). Wie viele weitere ${context.plural} braucht man ungefähr, um mindestens ${limit} ${context.unit} zu erreichen?`,
    },
    answer: { value: unitsNeeded },
    solutionSteps: [
      { label: "Bereits vorhanden", expression: `${multiplier} · ${context.approxValue} = ${total} ${context.unit}` },
      { label: "Noch fehlend", expression: `${limit} − ${total} = ${neededMore} ${context.unit}` },
      { label: "In Einheiten umrechnen (aufrunden)", expression: `${neededMore} : ${context.approxValue} ≈ ${unitsNeeded}` },
    ],
  };
}
