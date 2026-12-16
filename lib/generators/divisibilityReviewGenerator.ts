import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

function countDivisors(n: number): number {
  let count = 0;
  for (let i = 1; i <= n; i++) if (n % i === 0) count++;
  return count;
}

function primeFactorCount(n: number): number {
  let remaining = n;
  let count = 0;
  for (let p = 2; p * p <= remaining; p++) {
    while (remaining % p === 0) {
      remaining /= p;
      count++;
    }
  }
  if (remaining > 1) count++;
  return count;
}

// Light mixed review across chapter 9 (divisibility, divisor count, prime
// factor count) -- "Teilbarkeit: Vermischte Übungen" (M5 Kapitel 9.4).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxN = [50, 80, 120, 180, 250][Math.min(difficultyTier, 5) - 1];
  const mode = rng.pick(["divisible", "divisorCount", "primeFactorCount"] as const);

  if (mode === "divisible") {
    const a = rng.int(10, maxN);
    const b = rng.pick([2, 3, 4, 5, 6, 8, 9, 10]);
    const isDivisible = a % b === 0;
    return {
      question: { format: "text", prompt: `Ist ${a} durch ${b} teilbar?` },
      answer: { text: isDivisible ? "ja" : "nein" },
      solutionSteps: [{ label: "Ergebnis", expression: isDivisible ? "ja" : "nein" }],
    };
  }

  if (mode === "divisorCount") {
    const a = rng.int(10, maxN);
    const count = countDivisors(a);
    return {
      question: { format: "numeric", prompt: `Wie viele Teiler hat die Zahl ${a}?` },
      answer: { value: count },
      solutionSteps: [{ label: "Anzahl Teiler", expression: `${a} hat ${count} Teiler` }],
    };
  }

  const a = rng.int(10, Math.min(maxN, 200));
  const count = primeFactorCount(a);
  return {
    question: { format: "numeric", prompt: `Wie viele Primfaktoren (mit Vielfachheit) hat die Zahl ${a}?` },
    answer: { value: count },
    solutionSteps: [{ label: "Anzahl Primfaktoren", expression: `${count}` }],
  };
}
