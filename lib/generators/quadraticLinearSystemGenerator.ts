import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Gleichungssysteme mit quadratischen Gleichungen (M10 7.8): a line
// intersecting a parabola. r1 < r2 are the intended intersection
// x-coordinates, chosen first; the parabola y = x² + px + q is then built so
// that parabola(x) - line(x) = (x - r1)(x - r2), which is zero exactly at
// r1 and r2. That is: p = m - (r1+r2), q = r1·r2 + c.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const r1 = rng.int(-5, 0);
  let r2 = rng.int(1, 6);
  while (r2 === r1) r2 = rng.int(1, 6);

  const m = rng.pick([-3, -2, -1, 1, 2, 3] as const);
  const c = rng.int(-5, 5);

  const p = m - (r1 + r2);
  const q = r1 * r2 + c;

  const parabola = `y = x² ${p >= 0 ? "+" : "-"} ${Math.abs(p)}x ${q >= 0 ? "+" : "-"} ${Math.abs(q)}`;
  const line = `y = ${m}x ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`;

  const pMinusM = p - m;
  const qMinusC = q - c;

  const systemIntro = `Gegeben ist das Gleichungssystem: ${parabola} und ${line}.`;

  if (difficultyTier <= 2) {
    return {
      question: {
        format: "numeric",
        prompt: `${systemIntro} Bestimme die KLEINERE x-Koordinate der beiden Schnittpunkte.`,
      },
      answer: { value: r1 },
      solutionSteps: [
        { label: "Gleichsetzen", expression: `x² ${p >= 0 ? "+" : "-"} ${Math.abs(p)}x ${q >= 0 ? "+" : "-"} ${Math.abs(q)} = ${m}x ${c >= 0 ? "+" : "-"} ${Math.abs(c)}` },
        { label: "Umgeformt", expression: `x² ${pMinusM >= 0 ? "+" : "-"} ${Math.abs(pMinusM)}x ${qMinusC >= 0 ? "+" : "-"} ${Math.abs(qMinusC)} = 0` },
        { label: "Lösungen", expression: `x₁ = ${r1}, x₂ = ${r2}` },
        { label: "Kleinere Lösung", expression: `x = ${r1}` },
      ],
    };
  }

  if (difficultyTier <= 4) {
    return {
      question: {
        format: "numeric",
        prompt: `${systemIntro} Bestimme die GRÖßERE x-Koordinate der beiden Schnittpunkte.`,
      },
      answer: { value: r2 },
      solutionSteps: [
        { label: "Gleichsetzen", expression: `x² ${p >= 0 ? "+" : "-"} ${Math.abs(p)}x ${q >= 0 ? "+" : "-"} ${Math.abs(q)} = ${m}x ${c >= 0 ? "+" : "-"} ${Math.abs(c)}` },
        { label: "Umgeformt", expression: `x² ${pMinusM >= 0 ? "+" : "-"} ${Math.abs(pMinusM)}x ${qMinusC >= 0 ? "+" : "-"} ${Math.abs(qMinusC)} = 0` },
        { label: "Lösungen", expression: `x₁ = ${r1}, x₂ = ${r2}` },
        { label: "Größere Lösung", expression: `x = ${r2}` },
      ],
    };
  }

  const yAtR2 = m * r2 + c;
  return {
    question: {
      format: "numeric",
      prompt: `${systemIntro} Bestimme die y-Koordinate des Schnittpunkts mit der GRÖßEREN x-Koordinate.`,
    },
    answer: { value: yAtR2 },
    solutionSteps: [
      { label: "Gleichsetzen", expression: `x² ${p >= 0 ? "+" : "-"} ${Math.abs(p)}x ${q >= 0 ? "+" : "-"} ${Math.abs(q)} = ${m}x ${c >= 0 ? "+" : "-"} ${Math.abs(c)}` },
      { label: "Größere x-Koordinate", expression: `x = ${r2}` },
      { label: "In die Geradengleichung einsetzen", expression: `y = ${m} · ${r2} ${c >= 0 ? "+" : "-"} ${Math.abs(c)}` },
      { label: "Ergebnis", expression: `y = ${yAtR2}` },
    ],
  };
}
