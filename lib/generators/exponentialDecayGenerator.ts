import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Exponentielle Abnahme & radioaktiver Zerfall (M10 2.3). Tiers 1-3:
// percentage-rate shrinkage (Bevölkerungsabnahme), same shape as
// exponentialGrowthGenerator but decreasing, rounded to 2 decimals. Tiers
// 4-5: radioactive decay via half-life, built so the elapsed time is always
// an exact multiple of the half-life -- the answer stays an exact integer,
// no rounding needed.
const UNIT_FR: Record<string, string> = { Tage: "jours", Jahre: "ans" };

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  if (difficultyTier <= 3) {
    const K0 = rng.int(2, 20) * 1000;
    const p = rng.pick([5, 10, 20] as const);
    const n = difficultyTier;

    const decayFactor = 1 - p / 100;
    const rawResult = K0 * decayFactor ** n;
    const result = Math.round(rawResult * 100) / 100;

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Une ville compte ${K0} habitants. La population diminue de ${p}% par an. Combien d'habitants la ville compte-t-elle après ${n} ans (arrondi) ?`
          : `Eine Stadt hat ${K0} Einwohner. Die Bevölkerung schrumpft jährlich um ${p}%. Wie viele Einwohner hat die Stadt nach ${n} Jahren (gerundet)?`,
      },
      answer: { value: result },
      solutionSteps: [
        { label: fr ? "Formule" : "Formel", expression: "K_n = K0 · (1 - p/100)^n" },
        { label: fr ? "Substitution" : "Einsetzen", expression: `K_${n} = ${K0} · (1 - ${p}/100)^${n}` },
        { label: fr ? "Facteur de décroissance" : "Abnahmefaktor", expression: `1 - ${p}/100 = ${decayFactor}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${result}` },
      ],
    };
  }

  // Tiers 4-5: radioaktiver Zerfall via Halbwertszeit. t = k·T is always an
  // exact multiple of T, so (1/2)^(t/T) = (1/2)^k is exact, and N0 is a
  // multiple of 2^k (k ≤ 3), so N0 / 2^k is always an exact integer.
  const T = rng.pick([2, 4, 5, 10] as const);
  const unit = rng.pick(["Tage", "Jahre"] as const);
  const unitLabel = fr ? UNIT_FR[unit] : unit;
  const k = rng.int(1, 3);
  const N0 = rng.pick([800, 1600, 3200] as const);
  const t = k * T;
  const result = N0 / 2 ** k;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Un matériau radioactif avec une demi-vie de ${T} ${unitLabel} a une quantité initiale de ${N0} g. Combien de grammes restent-ils après ${t} ${unitLabel} ?`
        : `Ein radioaktives Material mit einer Halbwertszeit von ${T} ${unit} hat eine Anfangsmenge von ${N0} g. Wie viel Gramm sind nach ${t} ${unit} noch vorhanden?`,
    },
    answer: { value: result },
    solutionSteps: [
      { label: fr ? "Demi-vie" : "Halbwertszeit", expression: `T = ${T} ${unitLabel}` },
      { label: fr ? "Nombre de demi-vies" : "Anzahl Halbierungen", expression: `${t} ÷ ${T} = ${k}` },
      { label: fr ? "Formule" : "Formel", expression: `N = N0 · (1/2)^k = ${N0} · (1/2)^${k}` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `${N0} · (1/2)^${k} = ${result} g` },
    ],
  };
}
