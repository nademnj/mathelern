import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const CONTEXTS = [
  { item: "Hefte", unit: "€" },
  { item: "Brötchen", unit: "€" },
  { item: "Busfahrkarten", unit: "€" },
  { item: "Eier", unit: "€" },
  { item: "Liter Saft", unit: "€" },
] as const;

// Simple grade-5 Dreisatz: a known quantity/price pair scales to a new
// quantity. The per-unit rate is always a whole number so the answer is
// always exact -- no rounding needed at this level.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const maxRate = [3, 5, 8, 12, 20][tier - 1];
  const context = rng.pick(CONTEXTS);

  const rate = rng.int(1, maxRate); // price per single unit
  const baseQty = rng.int(2, 6);
  const basePrice = rate * baseQty;
  let targetQty = rng.int(2, 10);
  while (targetQty === baseQty) targetQty = rng.int(2, 10);
  const targetPrice = rate * targetQty;

  return {
    question: {
      format: "numeric",
      prompt: `${baseQty} ${context.item} kosten ${basePrice} ${context.unit}. Was kosten ${targetQty} ${context.item}?`,
    },
    answer: { value: targetPrice },
    solutionSteps: [
      { label: "Preis pro Stück", expression: `${basePrice} : ${baseQty} = ${rate} ${context.unit}` },
      { label: "Hochrechnen", expression: `${rate} · ${targetQty} = ${targetPrice} ${context.unit}` },
    ],
  };
}
