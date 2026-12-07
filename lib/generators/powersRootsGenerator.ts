import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Potenzgesetze (M10 1.1) -- dedicated now to POWER-RULE content only across
// all 5 tiers (root-extraction moved out to wurzelGesetzeGenerator, which is
// the dedicated generator for M10 1.2, so the two topics no longer share a
// mixed question pool). Every exponent/base combination below is capped so
// the computed power never exceeds roughly 100 000.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  if (difficultyTier === 1) {
    // a^m · a^n, same base -> a^(m+n)
    const m = rng.int(1, 4);
    const n = rng.int(1, 4);
    const sum = m + n;
    const maxBase = Math.min(9, Math.floor(100000 ** (1 / sum)));
    const base = rng.int(2, Math.max(2, maxBase));
    const result = base ** sum;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Simplifie et calcule : ${base}^${m} · ${base}^${n}`
          : `Vereinfache und berechne: ${base}^${m} · ${base}^${n}`,
      },
      answer: { value: result },
      solutionSteps: [
        { label: fr ? "Règle des puissances" : "Potenzgesetz", expression: "a^m · a^n = a^(m+n)" },
        {
          label: fr ? "Additionner les exposants" : "Exponenten addieren",
          expression: `${base}^${m} · ${base}^${n} = ${base}^${sum}`,
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${base}^${sum} = ${result}` },
      ],
    };
  }

  if (difficultyTier === 2) {
    // a^m ÷ a^n, same base, m > n -> a^(m-n)
    const n = rng.int(1, 3);
    const m = n + rng.int(1, 4);
    const base = rng.int(2, 9);
    const diff = m - n;
    const result = base ** diff;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Simplifie et calcule : ${base}^${m} ÷ ${base}^${n}`
          : `Vereinfache und berechne: ${base}^${m} ÷ ${base}^${n}`,
      },
      answer: { value: result },
      solutionSteps: [
        { label: fr ? "Règle des puissances" : "Potenzgesetz", expression: "a^m ÷ a^n = a^(m-n)" },
        {
          label: fr ? "Soustraire les exposants" : "Exponenten subtrahieren",
          expression: `${base}^${m} ÷ ${base}^${n} = ${base}^${diff}`,
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${base}^${diff} = ${result}` },
      ],
    };
  }

  if (difficultyTier === 3) {
    // (a^m)^n -- Potenz einer Potenz -> a^(m·n)
    const m = rng.int(1, 3);
    const n = rng.int(1, 3);
    const product = m * n;
    const maxBase = Math.min(9, Math.floor(100000 ** (1 / product)));
    const base = rng.int(2, Math.max(2, maxBase));
    const result = base ** product;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Simplifie et calcule : (${base}^${m})^${n}`
          : `Vereinfache und berechne: (${base}^${m})^${n}`,
      },
      answer: { value: result },
      solutionSteps: [
        { label: fr ? "Règle des puissances" : "Potenzgesetz", expression: "(a^m)^n = a^(m·n)" },
        {
          label: fr ? "Multiplier les exposants" : "Exponenten multiplizieren",
          expression: `(${base}^${m})^${n} = ${base}^${product}`,
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${base}^${product} = ${result}` },
      ],
    };
  }

  if (difficultyTier === 4) {
    // a^m · b^m, same exponent (gleicher Exponent) -> (a·b)^m
    const m = rng.int(1, 3);
    const a = rng.int(2, 6);
    const b = rng.int(2, 6);
    const product = a * b;
    const result = product ** m;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Simplifie et calcule : ${a}^${m} · ${b}^${m}`
          : `Vereinfache und berechne: ${a}^${m} · ${b}^${m}`,
      },
      answer: { value: result },
      solutionSteps: [
        { label: fr ? "Règle des puissances" : "Potenzgesetz", expression: "a^m · b^m = (a·b)^m" },
        {
          label: fr ? "Multiplier les bases" : "Basen multiplizieren",
          expression: `${a}^${m} · ${b}^${m} = (${a}·${b})^${m} = ${product}^${m}`,
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${product}^${m} = ${result}` },
      ],
    };
  }

  // Tier 5: a^(-n) as a fraction -> 1/a^n
  const n = rng.int(1, 4);
  const base = rng.int(2, 9);
  const denominator = base ** n;
  return {
    question: {
      format: "fraction",
      prompt: fr ? `Simplifie sous forme de fraction : ${base}^(-${n})` : `Vereinfache als Bruch: ${base}^(-${n})`,
    },
    answer: { numerator: 1, denominator },
    solutionSteps: [
      { label: fr ? "Règle des puissances" : "Potenzgesetz", expression: "a^(-n) = 1/a^n" },
      { label: fr ? "Substitution" : "Einsetzen", expression: `${base}^(-${n}) = 1/${base}^${n}` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `1/${base}^${n} = 1/${denominator}` },
    ],
  };
}
