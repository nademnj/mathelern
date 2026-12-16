import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

function countDivisors(n: number): number {
  let count = 0;
  for (let i = 1; i <= n; i++) if (n % i === 0) count++;
  return count;
}

// Teiler, Vielfache und Teilbarkeitsregeln (M5 Kapitel 9.1): either a
// yes/no divisibility check, or counting all divisors of a number.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxN = [50, 100, 150, 200, 300][Math.min(difficultyTier, 5) - 1];
  const askDivisibility = rng.next() < 0.5;

  if (askDivisibility) {
    const divisorPool = difficultyTier <= 2 ? [2, 5, 10] : [2, 3, 4, 5, 6, 8, 9, 10];
    const a = rng.int(10, maxN);
    const b = rng.pick(divisorPool);
    const isDivisible = a % b === 0;
    return {
      question: { format: "text", prompt: `Ist ${a} durch ${b} teilbar?` },
      answer: { text: isDivisible ? "ja" : "nein" },
      solutionSteps: [
        { label: "Rechnung", expression: `${a} : ${b} = ${(a / b).toFixed(2)}` },
        { label: "Ergebnis", expression: isDivisible ? "ja, ohne Rest teilbar" : "nein, es bleibt ein Rest" },
      ],
    };
  }

  const a = rng.int(10, maxN);
  const divisorCount = countDivisors(a);
  return {
    question: { format: "numeric", prompt: `Wie viele Teiler hat die Zahl ${a}?` },
    answer: { value: divisorCount },
    solutionSteps: [{ label: "Alle Teiler zählen", expression: `${a} hat ${divisorCount} Teiler` }],
  };
}
