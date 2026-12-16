import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Radius/Durchmesser conversion, or the angle of an equal circle sector --
// "Kreis: Radius, Durchmesser und Kreissektor" (M5 Kapitel 7.2).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const askSector = rng.next() < 0.5;

  if (askSector) {
    const fractionPool = difficultyTier <= 2 ? [2, 4] : [2, 3, 4, 6, 8];
    const n = rng.pick(fractionPool);
    const angle = 360 / n;
    return {
      question: {
        format: "numeric",
        prompt: `Ein Kreis wird in ${n} gleich große Teile geteilt. Wie viele Grad hat ein Teil (Kreissektor)?`,
      },
      answer: { value: angle },
      solutionSteps: [
        { label: "Vollwinkel", expression: "360°" },
        { label: "Formel", expression: `360° : ${n}` },
        { label: "Ergebnis", expression: `${angle}°` },
      ],
    };
  }

  const maxRadius = [10, 20, 30, 50, 80][Math.min(difficultyTier, 5) - 1];
  const radius = rng.int(2, maxRadius);
  const askDiameter = rng.next() < 0.5;

  if (askDiameter) {
    const diameter = radius * 2;
    return {
      question: { format: "numeric", prompt: `Ein Kreis hat den Radius ${radius} cm. Wie groß ist der Durchmesser?` },
      answer: { value: diameter },
      solutionSteps: [
        { label: "Formel", expression: "d = 2 · r" },
        { label: "Einsetzen", expression: `d = 2 · ${radius}` },
        { label: "Ergebnis", expression: `d = ${diameter} cm` },
      ],
    };
  }

  const diameter = radius * 2;
  return {
    question: { format: "numeric", prompt: `Ein Kreis hat den Durchmesser ${diameter} cm. Wie groß ist der Radius?` },
    answer: { value: radius },
    solutionSteps: [
      { label: "Formel", expression: "r = d : 2" },
      { label: "Einsetzen", expression: `r = ${diameter} : 2` },
      { label: "Ergebnis", expression: `r = ${radius} cm` },
    ],
  };
}
