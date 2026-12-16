import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

function primeFactors(n: number): number[] {
  const factors: number[] = [];
  let remaining = n;
  for (let p = 2; p * p <= remaining; p++) {
    while (remaining % p === 0) {
      factors.push(p);
      remaining /= p;
    }
  }
  if (remaining > 1) factors.push(remaining);
  return factors;
}

const SMALL_PRIMES = [2, 3, 5, 7, 11, 13];

// Primzahlen und Primfaktorzerlegung (M5 Kapitel 9.2): build a composite
// number from 2-5 small primes and ask how many prime factors it has,
// counted with multiplicity (e.g. 12 = 2·2·3 → 3).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxN = [50, 100, 200, 500, 1000][Math.min(difficultyTier, 5) - 1];
  const targetFactorCount = [2, 2, 3, 4, 5][Math.min(difficultyTier, 5) - 1];

  let n = 1;
  let used = 0;
  for (let i = 0; i < targetFactorCount; i++) {
    const candidates = SMALL_PRIMES.filter((p) => n * p <= maxN);
    if (candidates.length === 0) break;
    const p = rng.pick(candidates);
    n *= p;
    used++;
  }
  if (used < 2) {
    // Fallback guarantees a composite number even if the loop above ran out
    // of room (very small maxN on tier 1).
    n = 2 * 2;
  }

  const factors = primeFactors(n);
  return {
    question: {
      format: "numeric",
      prompt: `Wie viele Primfaktoren (mit Vielfachheit gezählt) hat die Zahl ${n}?`,
    },
    answer: { value: factors.length },
    solutionSteps: [
      { label: "Primfaktorzerlegung", expression: `${n} = ${factors.join(" · ")}` },
      { label: "Anzahl Primfaktoren", expression: `${factors.length}` },
    ],
  };
}
