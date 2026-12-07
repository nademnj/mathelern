import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Periodic motion via h(t) = A·sin(2π·t / T) + M (M10 4.4), framed as a
// Riesenrad (Ferris wheel) of radius A and midline height M = A completing
// one revolution every T minutes. Only t values that are exact multiples of
// T/4 are asked about, so the angle 2π·t/T is always a multiple of 90° and
// sin is exactly 0, 1, or -1 -- looked up directly rather than computed via
// Math.sin, so there's no floating-point rounding to worry about.
// Tiers 1-2: t = 0 (sin = 0, back at the midline height). Tier 3: t = T/4
// (sin = 1, the highest point). Tier 4: t = T/2 (sin = 0 again, back to the
// midline after half a revolution). Tier 5: t = 3T/4 (sin = -1, the lowest
// point, ground level since M = A).
const AMPLITUDES = [5, 10, 15, 20] as const;
const PERIODS = [12, 24, 30, 60] as const;
const SIN_AT_FRACTION: Record<number, number> = { 0: 0, 0.25: 1, 0.5: 0, 0.75: -1 };

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const A = rng.pick(AMPLITUDES);
  const T = rng.pick(PERIODS);
  const M = A;

  const fraction = difficultyTier <= 2 ? 0 : difficultyTier === 3 ? 0.25 : difficultyTier === 4 ? 0.5 : 0.75;
  const t = Math.round(T * fraction * 100) / 100;
  const degree = fraction * 360;
  const sinValue = SIN_AT_FRACTION[fraction];
  const h = A * sinValue + M;

  const phaseLabel = fr
    ? difficultyTier <= 2
      ? "au début du tour (t = 0)"
      : difficultyTier === 3
        ? "après un quart de tour, au point le plus haut"
        : difficultyTier === 4
          ? "après un demi-tour, de nouveau à hauteur moyenne"
          : "après trois quarts de tour, au point le plus bas"
    : difficultyTier <= 2
      ? "zum Start der Fahrt (t = 0)"
      : difficultyTier === 3
        ? "nach einem Viertel der Umdrehung, am höchsten Punkt"
        : difficultyTier === 4
          ? "nach einer halben Umdrehung, wieder auf mittlerer Höhe"
          : "nach drei Vierteln der Umdrehung, am niedrigsten Punkt";

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Une grande roue a un rayon A = ${A} m et met T = ${T} minutes pour faire un tour complet. La hauteur au-dessus du sol est donnée par h(t) = ${A} · sin(2π·t / ${T}) + ${M} (t en minutes). À quelle hauteur se trouve une nacelle à t = ${t} minutes (${phaseLabel}) ?`
        : `Ein Riesenrad hat den Radius A = ${A} m und braucht T = ${T} Minuten für eine volle Umdrehung. Die Höhe über dem Boden wird durch h(t) = ${A} · sin(2π·t / ${T}) + ${M} beschrieben (t in Minuten). Wie hoch befindet sich eine Gondel bei t = ${t} Minuten (${phaseLabel})?`,
    },
    answer: { value: h },
    solutionSteps: fr
      ? [
          { label: "Fonction", expression: `h(t) = ${A} · sin(2π·t / ${T}) + ${M}` },
          { label: "Substitution", expression: `h(${t}) = ${A} · sin(${degree}°) + ${M}` },
          { label: "Résultat", expression: `h(${t}) = ${A} · ${sinValue} + ${M} = ${h} m` },
        ]
      : [
          { label: "Funktion", expression: `h(t) = ${A} · sin(2π·t / ${T}) + ${M}` },
          { label: "Einsetzen", expression: `h(${t}) = ${A} · sin(${degree}°) + ${M}` },
          { label: "Ergebnis", expression: `h(${t}) = ${A} · ${sinValue} + ${M} = ${h} m` },
        ],
  };
}
