import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Identify a 2D shape from a property description -- "Dreiecke und Vierecke
// benennen" (M5 Kapitel 7.1). Answer is the shape's German name, lowercase.
const SHAPE_POOL = [
  { name: "quadrat", description: "4 gleich lange Seiten, alle Winkel sind rechte Winkel (90°)" },
  { name: "rechteck", description: "gegenüberliegende Seiten sind gleich lang, alle Winkel sind rechte Winkel (90°)" },
  { name: "raute", description: "4 gleich lange Seiten, gegenüberliegende Winkel sind gleich groß, aber keine rechten Winkel" },
  { name: "parallelogramm", description: "gegenüberliegende Seiten sind paarweise gleich lang und parallel, keine rechten Winkel" },
  { name: "trapez", description: "genau ein Paar gegenüberliegender Seiten ist parallel, das andere Paar nicht" },
  { name: "gleichseitiges dreieck", description: "3 gleich lange Seiten, alle 3 Winkel sind 60° groß" },
  { name: "gleichschenkliges dreieck", description: "2 gleich lange Seiten (Schenkel), die beiden Winkel an der Basis sind gleich groß" },
  { name: "rechtwinkliges dreieck", description: "eine der drei Seiten steht im rechten Winkel (90°) zu einer anderen" },
] as const;

export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const pool = difficultyTier <= 2 ? SHAPE_POOL.slice(0, 4) : SHAPE_POOL;
  const shape = rng.pick(pool);

  return {
    question: {
      format: "text",
      prompt: `Welche Figur wird hier beschrieben? ${shape.description}.`,
    },
    answer: { text: shape.name },
    solutionSteps: [
      { label: "Eigenschaften", expression: shape.description },
      { label: "Figur", expression: shape.name },
    ],
  };
}
