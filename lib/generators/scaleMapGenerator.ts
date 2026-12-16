import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const SCALES = [100, 1000, 25000, 50000, 100000] as const;

// Maßstab: given scale factor N (map 1cm = N real cm), convert a map
// distance to the real distance (or the reverse). cm values are chosen so
// the real distance comes out as a whole number of meters or km.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const scale = SCALES[tier - 1];
  const invert = rng.next() < 0.3;

  // Pick mapCm so scale*mapCm is a clean number of meters/km.
  const unitIsKm = scale * 1 >= 100000 || rng.next() < 0.5;
  const mapCm = unitIsKm ? rng.int(1, 10) * (scale >= 50000 ? 1 : 10) : rng.int(2, 20);
  const realCm = mapCm * scale;
  const realMeters = realCm / 100;
  const useKm = realMeters >= 1000;
  const realValue = useKm ? realMeters / 1000 : realMeters;
  const realUnit = useKm ? "km" : "m";

  if (!invert) {
    return {
      question: {
        format: "numeric",
        prompt: `Eine Karte hat den Maßstab 1:${scale}. Zwei Orte sind auf der Karte ${mapCm} cm voneinander entfernt. Wie weit sind sie in Wirklichkeit voneinander entfernt (in ${realUnit})?`,
      },
      answer: { value: Number(realValue.toFixed(3)) },
      solutionSteps: [
        { label: "Kartenstrecke in echte cm", expression: `${mapCm} cm · ${scale} = ${realCm} cm` },
        { label: "Umrechnen", expression: `${realCm} cm = ${realValue} ${realUnit}` },
      ],
    };
  }

  return {
    question: {
      format: "numeric",
      prompt: `Eine Karte hat den Maßstab 1:${scale}. Zwei Orte sind in Wirklichkeit ${realValue} ${realUnit} voneinander entfernt. Wie weit sind sie auf der Karte voneinander entfernt (in cm)?`,
    },
    answer: { value: mapCm },
    solutionSteps: [
      { label: "Echte Strecke in cm", expression: `${realValue} ${realUnit} = ${realCm} cm` },
      { label: "Durch Maßstab teilen", expression: `${realCm} cm : ${scale} = ${mapCm} cm` },
    ],
  };
}
