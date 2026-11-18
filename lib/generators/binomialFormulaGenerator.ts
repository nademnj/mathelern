import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Die binomischen Formeln (M10 7.1). k is an integer 2..12.
// Tiers 1-2: 1. binomische Formel (x+k)² = x² + 2kx + k² -> coefficient of x.
// Tier 3: same expansion -> constant term.
// Tier 4: 2. binomische Formel (x-k)² = x² - 2kx + k² -> coefficient of x.
// Tier 5: 3. binomische Formel (x+k)(x-k) = x² - k² -> constant term.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const k = rng.int(2, 12);

  if (difficultyTier <= 2) {
    const coeff = 2 * k;
    return {
      question: {
        format: "numeric",
        prompt: `Multipliziere aus: (x + ${k})². Wie lautet der Koeffizient von x in der ausmultiplizierten Form?`,
      },
      answer: { value: coeff },
      solutionSteps: [
        { label: "1. binomische Formel", expression: "(a + b)² = a² + 2ab + b²" },
        { label: "Einsetzen (a = x, b = k)", expression: `(x + ${k})² = x² + 2 · ${k} · x + ${k}²` },
        { label: "Ausmultipliziert", expression: `x² + ${coeff}x + ${k * k}` },
        { label: "Koeffizient von x", expression: `${coeff}` },
      ],
    };
  }

  if (difficultyTier === 3) {
    const constant = k * k;
    const coeff = 2 * k;
    return {
      question: {
        format: "numeric",
        prompt: `Multipliziere aus: (x + ${k})². Wie lautet das konstante Glied (die Zahl ohne x) in der ausmultiplizierten Form?`,
      },
      answer: { value: constant },
      solutionSteps: [
        { label: "1. binomische Formel", expression: "(a + b)² = a² + 2ab + b²" },
        { label: "Einsetzen (a = x, b = k)", expression: `(x + ${k})² = x² + 2 · ${k} · x + ${k}²` },
        { label: "Ausmultipliziert", expression: `x² + ${coeff}x + ${constant}` },
        { label: "Konstantes Glied", expression: `${constant}` },
      ],
    };
  }

  if (difficultyTier === 4) {
    const coeff = -2 * k;
    return {
      question: {
        format: "numeric",
        prompt: `Multipliziere aus: (x - ${k})². Wie lautet der Koeffizient von x in der ausmultiplizierten Form?`,
      },
      answer: { value: coeff },
      solutionSteps: [
        { label: "2. binomische Formel", expression: "(a - b)² = a² - 2ab + b²" },
        { label: "Einsetzen (a = x, b = k)", expression: `(x - ${k})² = x² - 2 · ${k} · x + ${k}²` },
        { label: "Ausmultipliziert", expression: `x² ${coeff}x + ${k * k}` },
        { label: "Koeffizient von x", expression: `${coeff}` },
      ],
    };
  }

  const constant = -(k * k);
  return {
    question: {
      format: "numeric",
      prompt: `Multipliziere aus: (x + ${k}) · (x - ${k}). Wie lautet das konstante Glied (die Zahl ohne x) in der ausmultiplizierten Form?`,
    },
    answer: { value: constant },
    solutionSteps: [
      { label: "3. binomische Formel", expression: "(a + b)(a - b) = a² - b²" },
      { label: "Einsetzen (a = x, b = k)", expression: `(x + ${k})(x - ${k}) = x² - ${k}²` },
      { label: "Ausmultipliziert", expression: `x² + ${constant}` },
      { label: "Konstantes Glied", expression: `${constant}` },
    ],
  };
}
