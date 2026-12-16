import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const CONTEXTS = ["Garten", "Zimmer", "Grundstück", "Spielfeld"] as const;

// Umfang und Fläche: Sachaufgaben (M5 Kapitel 10.3). Tiers 1-3 are a direct
// perimeter/area word problem; tiers 4-5 add a second step (derive a
// missing side from the perimeter, or sum two rectangular parts).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const context = rng.pick(CONTEXTS);
  const maxSide = [10, 14, 18, 14, 18][Math.min(difficultyTier, 5) - 1];

  if (difficultyTier <= 3) {
    const width = rng.int(3, maxSide);
    const height = rng.int(3, maxSide);
    const askPerimeter = rng.next() < 0.5;
    if (askPerimeter) {
      const perimeter = 2 * (width + height);
      return {
        question: {
          format: "numeric",
          prompt: `Ein rechteckiger ${context} ist ${width} m breit und ${height} m lang. Wie groß ist der Umfang?`,
        },
        answer: { value: perimeter },
        solutionSteps: [
          { label: "Formel", expression: "U = 2 · (Breite + Länge)" },
          { label: "Einsetzen", expression: `U = 2 · (${width} + ${height})` },
          { label: "Ergebnis", expression: `U = ${perimeter} m` },
        ],
      };
    }
    const area = width * height;
    return {
      question: {
        format: "numeric",
        prompt: `Ein rechteckiger ${context} ist ${width} m breit und ${height} m lang. Wie groß ist die Fläche?`,
      },
      answer: { value: area },
      solutionSteps: [
        { label: "Formel", expression: "A = Breite · Länge" },
        { label: "Einsetzen", expression: `A = ${width} · ${height}` },
        { label: "Ergebnis", expression: `A = ${area} m²` },
      ],
    };
  }

  const twoStepMode = rng.next() < 0.5;

  if (twoStepMode) {
    const a = rng.int(3, maxSide);
    const b = rng.int(3, maxSide);
    const perimeter = 2 * (a + b);
    const area = a * b;
    return {
      question: {
        format: "numeric",
        prompt: `Ein rechteckiger ${context} hat den Umfang ${perimeter} m. Eine Seite ist ${a} m lang. Wie groß ist die Fläche des ${context}s?`,
      },
      answer: { value: area },
      solutionSteps: [
        { label: "Andere Seite berechnen", expression: `${perimeter} : 2 - ${a} = ${b}` },
        { label: "Fläche berechnen", expression: `A = ${a} · ${b}` },
        { label: "Ergebnis", expression: `A = ${area} m²` },
      ],
    };
  }

  const w1 = rng.int(3, Math.round(maxSide * 0.6));
  const h1 = rng.int(3, Math.round(maxSide * 0.6));
  const w2 = rng.int(3, Math.round(maxSide * 0.6));
  const h2 = rng.int(3, Math.round(maxSide * 0.6));
  const totalArea = w1 * h1 + w2 * h2;
  return {
    question: {
      format: "numeric",
      prompt: `Ein ${context} besteht aus zwei rechteckigen Teilen: Teil 1 ist ${w1} m × ${h1} m, Teil 2 ist ${w2} m × ${h2} m. Wie groß ist die Gesamtfläche?`,
    },
    answer: { value: totalArea },
    solutionSteps: [
      { label: "Teil 1", expression: `${w1} · ${h1} = ${w1 * h1} m²` },
      { label: "Teil 2", expression: `${w2} · ${h2} = ${w2 * h2} m²` },
      { label: "Gesamt", expression: `${w1 * h1} + ${w2 * h2} = ${totalArea} m²` },
    ],
  };
}
