import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Multi-digit column addition/subtraction with carrying/borrowing -- the
// "Schriftliches Addieren und Subtrahieren" written algorithm (M5 Kapitel 4.2).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const digitsA = [3, 4, 4, 5, 6][tier - 1];
  const digitsB = rng.next() < 0.5 ? digitsA : Math.max(2, digitsA - 1);

  const minA = 10 ** (digitsA - 1);
  const maxA = 10 ** digitsA - 1;
  const minB = 10 ** (digitsB - 1);
  const maxB = 10 ** digitsB - 1;

  const useSubtraction = rng.next() < 0.5;
  let a = rng.int(minA, maxA);
  let b = rng.int(minB, maxB);
  if (useSubtraction && b > a) [a, b] = [b, a];

  const op = useSubtraction ? "−" : "+";
  const result = useSubtraction ? a - b : a + b;

  const aDigits = String(a).split("").reverse().map(Number);
  const bDigits = String(b).split("").reverse().map(Number);
  let carryCount = 0;
  if (useSubtraction) {
    let borrow = 0;
    for (let i = 0; i < aDigits.length; i++) {
      const topDigit = aDigits[i] - borrow;
      const bottomDigit = bDigits[i] ?? 0;
      if (topDigit < bottomDigit) {
        carryCount++;
        borrow = 1;
      } else {
        borrow = 0;
      }
    }
  } else {
    let carry = 0;
    for (let i = 0; i < aDigits.length; i++) {
      const sum = aDigits[i] + (bDigits[i] ?? 0) + carry;
      if (sum >= 10) {
        carryCount++;
        carry = 1;
      } else {
        carry = 0;
      }
    }
  }

  const carryNote = useSubtraction
    ? carryCount > 0
      ? `Dabei musst du ${carryCount}-mal von der nächsten Stelle borgen (entbündeln).`
      : "Dabei musst du an keiner Stelle borgen."
    : carryCount > 0
      ? `Dabei entsteht ${carryCount}-mal ein Übertrag in die nächste Spalte.`
      : "Dabei entsteht kein Übertrag.";

  return {
    question: {
      format: "numeric",
      prompt: `Berechne schriftlich: ${a} ${op} ${b}`,
    },
    answer: { value: result },
    solutionSteps: [
      { label: "Stellenweise rechnen", expression: "Rechne spaltenweise von rechts (Einer) nach links." },
      { label: useSubtraction ? "Borgen" : "Übertrag", expression: carryNote },
      { label: "Ergebnis", expression: `${a} ${op} ${b} = ${result}` },
    ],
  };
}
