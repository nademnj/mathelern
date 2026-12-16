import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Light mixed review across chapter 7 (shapes, solids, circles) --
// "Ebene und räumliche Figuren: Vermischte Übungen" (M5 Kapitel 7.4).
const SOLID_FACTS = [
  { solid: "Würfel", attribute: "Kanten", value: 12 },
  { solid: "Würfel", attribute: "Ecken", value: 8 },
  { solid: "Würfel", attribute: "Flächen", value: 6 },
  { solid: "Quader", attribute: "Kanten", value: 12 },
  { solid: "Quader", attribute: "Ecken", value: 8 },
  { solid: "Quader", attribute: "Flächen", value: 6 },
] as const;

const SIMPLE_SHAPES = [
  { name: "quadrat", description: "4 gleich lange Seiten, alle Winkel 90°" },
  { name: "rechteck", description: "gegenüberliegende Seiten gleich lang, alle Winkel 90°" },
  { name: "dreieck", description: "3 Seiten und 3 Ecken, keine rechten Winkel nötig" },
  { name: "kreis", description: "alle Punkte sind gleich weit vom Mittelpunkt entfernt" },
] as const;

export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const mode = rng.pick(["solid", "shape", "circle"] as const);

  if (mode === "solid") {
    const fact = rng.pick(SOLID_FACTS);
    return {
      question: { format: "numeric", prompt: `Wie viele ${fact.attribute} hat ein ${fact.solid}?` },
      answer: { value: fact.value },
      solutionSteps: [{ label: "Merksatz", expression: `Ein ${fact.solid} hat ${fact.value} ${fact.attribute}.` }],
    };
  }

  if (mode === "shape") {
    const shape = rng.pick(SIMPLE_SHAPES);
    return {
      question: { format: "text", prompt: `Welche Figur wird hier beschrieben? ${shape.description}.` },
      answer: { text: shape.name },
      solutionSteps: [{ label: "Figur", expression: shape.name }],
    };
  }

  const maxRadius = [10, 20, 30, 50, 80][Math.min(difficultyTier, 5) - 1];
  const radius = rng.int(2, maxRadius);
  const diameter = radius * 2;
  return {
    question: { format: "numeric", prompt: `Ein Kreis hat den Radius ${radius} cm. Wie groß ist der Durchmesser?` },
    answer: { value: diameter },
    solutionSteps: [
      { label: "Formel", expression: "d = 2 · r" },
      { label: "Ergebnis", expression: `d = ${diameter} cm` },
    ],
  };
}
