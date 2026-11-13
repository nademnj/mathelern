import { makeRng } from "./prng";
import { makeMonicCubicFromRoots } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Ungleichungen bei Funktionen höheren Grades (FOS11 1.4.4) - the direct
// follow-up application of the Verhalten-im-Unendlichen rule: a monic
// (leading coefficient +1) odd-degree polynomial goes to -∞ as x → -∞ and
// to +∞ as x → +∞, so beyond the outermost root the sign is fixed forever
// in that direction.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const { r1, r2, r3 } = makeMonicCubicFromRoots(rng, {
    min: -(3 + difficultyTier),
    max: 3 + difficultyTier,
  });
  const [ra, rb, rc] = [r1, r2, r3].sort((x, y) => x - y);
  const factor = (r: number) => `(x ${r >= 0 ? "-" : "+"} ${Math.abs(r)})`;
  const expr = `${factor(ra)}·${factor(rb)}·${factor(rc)}`;

  const askUpper = rng.next() < 0.5;

  if (askUpper) {
    return {
      question: {
        format: "numeric",
        prompt: `Ab welchem x-Wert ist ${expr} für ALLE größeren x-Werte positiv (> 0)?`,
      },
      answer: { value: rc },
      solutionSteps: [
        { label: "Nullstellen", expression: `x₁ = ${ra}, x₂ = ${rb}, x₃ = ${rc}` },
        { label: "Verhalten im Unendlichen", expression: "Ganzrationale Funktion ungeraden Grades mit positivem Leitkoeffizienten: für x → +∞ geht y → +∞" },
        { label: "Folgerung", expression: `Rechts von der größten Nullstelle bleibt die Funktion dauerhaft positiv` },
        { label: "Ergebnis", expression: `x = ${rc}` },
      ],
    };
  }

  return {
    question: {
      format: "numeric",
      prompt: `Bis zu welchem x-Wert ist ${expr} für ALLE kleineren x-Werte negativ (< 0)?`,
    },
    answer: { value: ra },
    solutionSteps: [
      { label: "Nullstellen", expression: `x₁ = ${ra}, x₂ = ${rb}, x₃ = ${rc}` },
      { label: "Verhalten im Unendlichen", expression: "Ganzrationale Funktion ungeraden Grades mit positivem Leitkoeffizienten: für x → -∞ geht y → -∞" },
      { label: "Folgerung", expression: `Links von der kleinsten Nullstelle bleibt die Funktion dauerhaft negativ` },
      { label: "Ergebnis", expression: `x = ${ra}` },
    ],
  };
}
