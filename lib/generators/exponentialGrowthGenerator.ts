import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Exponentielles Wachstum (M10 2.2). Percentage-rate compound growth
// (Zinseszins / Bevölkerungszunahme): K_n = K0 · (1 + p/100)^n. Since this
// is not generally a clean integer multiplier, the answer is rounded to 2
// decimal places and relies on the existing numeric tolerance (±0.05).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const context = rng.pick(["kapital", "bevoelkerung"] as const);
  const K0 = context === "kapital" ? rng.int(2, 20) * 100 : rng.int(2, 20) * 1000;

  let p: number;
  if (difficultyTier <= 2) {
    p = rng.pick([10, 20] as const);
  } else if (difficultyTier <= 4) {
    p = 5;
  } else {
    p = 2;
  }
  const n = difficultyTier;

  const growthFactor = 1 + p / 100;
  const rawResult = K0 * growthFactor ** n;
  const result = Math.round(rawResult * 100) / 100;

  const prompt =
    context === "kapital"
      ? `Du legst ${K0} € an. Der Zinssatz beträgt ${p}% pro Jahr (Zinseszins). Wie viel € hast du nach ${n} Jahren?`
      : `Eine Stadt hat ${K0} Einwohner. Die Bevölkerung wächst jährlich um ${p}%. Wie viele Einwohner hat die Stadt nach ${n} Jahren (gerundet)?`;

  return {
    question: { format: "numeric", prompt },
    answer: { value: result },
    solutionSteps: [
      { label: "Formel", expression: "K_n = K0 · (1 + p/100)^n" },
      { label: "Einsetzen", expression: `K_${n} = ${K0} · (1 + ${p}/100)^${n}` },
      { label: "Wachstumsfaktor", expression: `1 + ${p}/100 = ${growthFactor}` },
      { label: "Ergebnis", expression: `${result}` },
    ],
  };
}
