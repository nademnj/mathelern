import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Area unit chain, factor of 100 between each adjacent pair:
// mm² -> cm² -> dm² -> m² -> a -> ha -> km²
const UNITS = ["mm²", "cm²", "dm²", "m²", "a", "ha", "km²"] as const;

// Flächeneinheiten umwandeln (M5 Kapitel 10.2). The source value is always
// constructed so the converted result is a clean whole number.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const maxSteps = [1, 2, 2, 3, 4][Math.min(difficultyTier, 5) - 1];
  const fromIndex = rng.int(0, UNITS.length - 1);
  const maxForward = UNITS.length - 1 - fromIndex;
  const maxBackward = fromIndex;
  let direction = rng.next() < 0.5 ? 1 : -1;
  if (direction === 1 && maxForward === 0) direction = -1;
  if (direction === -1 && maxBackward === 0) direction = 1;
  const available = direction === 1 ? maxForward : maxBackward;
  const steps = Math.min(rng.int(1, maxSteps), available);
  const toIndex = fromIndex + direction * steps;
  const actualSteps = Math.abs(toIndex - fromIndex);

  const coefficient = rng.int(1, 20);
  const factor = Math.pow(100, actualSteps);

  let fromValue: number;
  let toValue: number;
  if (toIndex > fromIndex) {
    // Converting to a bigger unit -> value shrinks; start from a multiple
    // of the factor so the division comes out exact.
    fromValue = coefficient * factor;
    toValue = coefficient;
  } else {
    fromValue = coefficient;
    toValue = coefficient * factor;
  }

  return {
    question: {
      format: "numeric",
      prompt: `Wandle um: ${fromValue} ${UNITS[fromIndex]} = ? ${UNITS[toIndex]}`,
    },
    answer: { value: toValue },
    solutionSteps: [
      { label: "Schritte im Einheitensystem", expression: `${actualSteps} Stufe(n) à Faktor 100` },
      { label: "Umrechnungsfaktor", expression: `${factor}` },
      { label: "Ergebnis", expression: `${fromValue} ${UNITS[fromIndex]} = ${toValue} ${UNITS[toIndex]}` },
    ],
  };
}
