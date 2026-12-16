import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

type Dir = { dx: number; dy: number; desc: string };

const BASIC_DIRS: Dir[] = [
  { dx: 1, dy: 0, desc: "verläuft waagrecht (1 Kästchen nach rechts)" },
  { dx: 0, dy: 1, desc: "verläuft senkrecht (1 Kästchen nach oben)" },
  { dx: -1, dy: 0, desc: "verläuft waagrecht (1 Kästchen nach links)" },
  { dx: 0, dy: -1, desc: "verläuft senkrecht (1 Kästchen nach unten)" },
];

const DIAGONAL_DIRS: Dir[] = [
  { dx: 1, dy: 1, desc: "verläuft diagonal (1 Kästchen nach rechts, 1 nach oben)" },
  { dx: 1, dy: -1, desc: "verläuft diagonal (1 Kästchen nach rechts, 1 nach unten)" },
  { dx: 2, dy: 1, desc: "verläuft schräg (2 Kästchen nach rechts, 1 nach oben)" },
  { dx: 1, dy: 2, desc: "verläuft schräg (1 Kästchen nach rechts, 2 nach oben)" },
  { dx: 2, dy: -1, desc: "verläuft schräg (2 Kästchen nach rechts, 1 nach unten)" },
];

function classify(a: Dir, b: Dir): "senkrecht" | "parallel" | "weder parallel noch senkrecht" {
  const dot = a.dx * b.dx + a.dy * b.dy;
  if (dot === 0) return "senkrecht";
  const cross = a.dx * b.dy - a.dy * b.dx;
  if (cross === 0) return "parallel";
  return "weder parallel noch senkrecht";
}

// Classifies two lines (given as grid direction vectors) as senkrecht,
// parallel, or neither -- via dot product (perpendicular iff 0) and cross
// product (parallel iff 0, i.e. one direction is a multiple of the other).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);
  const pool = tier <= 2 ? BASIC_DIRS : [...BASIC_DIRS, ...DIAGONAL_DIRS];

  const a = rng.pick(pool);
  const b = rng.pick(pool);
  const result = classify(a, b);

  return {
    question: {
      format: "text",
      prompt: `Gerade a ${a.desc}. Gerade b ${b.desc}. Wie liegen die beiden Geraden zueinander: senkrecht, parallel oder weder parallel noch senkrecht?`,
    },
    answer: { text: result },
    solutionSteps: [
      { label: "Richtungsvektor a", expression: `(${a.dx} | ${a.dy})` },
      { label: "Richtungsvektor b", expression: `(${b.dx} | ${b.dy})` },
      { label: "Skalarprodukt (0 = senkrecht)", expression: `${a.dx}·${b.dx} + ${a.dy}·${b.dy} = ${a.dx * b.dx + a.dy * b.dy}` },
      { label: "Ergebnis", expression: result },
    ],
  };
}
