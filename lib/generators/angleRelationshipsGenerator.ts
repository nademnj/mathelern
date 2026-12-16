import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Nebenwinkel (supplementary, sum 180°) most of the time; occasionally
// Scheitelwinkel (vertical angle, exactly equal) so students see it's the
// same measure, not a computed one.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const step = tier <= 2 ? 5 : 1;
  const steps = Math.floor(178 / step);
  const degrees = (rng.int(1, steps)) * step; // 1..178 range, avoids 0/180 edge cases

  const askScheitelwinkel = rng.next() < 0.25;

  if (askScheitelwinkel) {
    return {
      question: {
        format: "numeric",
        prompt: `Zwei Geraden schneiden sich. Ein Winkel misst ${degrees}°. Wie groß ist sein Scheitelwinkel?`,
      },
      answer: { value: degrees },
      solutionSteps: [
        { label: "Regel", expression: "Scheitelwinkel sind gleich groß" },
        { label: "Ergebnis", expression: `${degrees}°` },
      ],
    };
  }

  const supplement = 180 - degrees;
  return {
    question: {
      format: "numeric",
      prompt: `Zwei Geraden schneiden sich. Ein Winkel misst ${degrees}°. Wie groß ist sein Nebenwinkel?`,
    },
    answer: { value: supplement },
    solutionSteps: [
      { label: "Regel", expression: "Nebenwinkel ergänzen sich zu 180°" },
      { label: "Rechnung", expression: `180° − ${degrees}° = ${supplement}°` },
    ],
  };
}
