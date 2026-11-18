import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Sine/cosine/tangent: direct ratios and side lengths (M10 4.1). This file
// is now the generator for ms10-sinus-kosinus-tangens ONLY -- applied word
// problems moved to their own dedicated trigWordProblemGenerator /
// ms10-trigonometrie-sachaufgaben, so this stays restricted to direct
// ratio/side-length content across all 5 tiers.
//
// Tiers 1-2: given two known sides, compute sin/cos/tan of the angle
// directly as a decimal ratio (rounded to 2 decimals, generic ±0.05
// tolerance). Tiers 3-4: given one side and a "nice" angle (30°/45°/60°),
// compute the missing side using the exact known ratio value, so the
// rounded result stays comfortably inside that tolerance. Tier 5: the
// triangle is built backward from one of those same nice angles, then the
// angle (not a side) is asked for -- so the answer is always an exact
// degree value, never a hard-to-match inverse-trig decimal.
const EXACT: Record<number, { sin: number; cos: number; tan: number }> = {
  30: { sin: 0.5, cos: Math.sqrt(3) / 2, tan: 1 / Math.sqrt(3) },
  45: { sin: Math.sqrt(2) / 2, cos: Math.sqrt(2) / 2, tan: 1 },
  60: { sin: Math.sqrt(3) / 2, cos: 0.5, tan: Math.sqrt(3) },
};

export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);

  if (difficultyTier <= 2) {
    const ratioFn = rng.pick(["sin", "cos", "tan"] as const);

    if (ratioFn === "tan") {
      const opposite = rng.int(3, 12);
      const adjacent = rng.int(3, 12);
      const value = Math.round((opposite / adjacent) * 100) / 100;
      return {
        question: {
          format: "numeric",
          prompt: `Ein rechtwinkliges Dreieck hat die Gegenkathete a = ${opposite} cm und die Ankathete b = ${adjacent} cm. Berechne tan(α). (Runde auf zwei Nachkommastellen.)`,
        },
        answer: { value },
        solutionSteps: [
          { label: "Definition", expression: "tan(α) = Gegenkathete / Ankathete" },
          { label: "Einsetzen", expression: `tan(α) = ${opposite} / ${adjacent}` },
          { label: "Ergebnis", expression: `tan(α) ≈ ${value}` },
        ],
      };
    }

    const hypotenuse = rng.int(8, 15);
    const otherLeg = rng.int(3, hypotenuse - 1);
    const sideLabel = ratioFn === "sin" ? "Gegenkathete" : "Ankathete";
    const value = Math.round((otherLeg / hypotenuse) * 100) / 100;
    return {
      question: {
        format: "numeric",
        prompt: `Ein rechtwinkliges Dreieck hat die Hypotenuse c = ${hypotenuse} cm und die ${sideLabel} = ${otherLeg} cm. Berechne ${ratioFn}(α). (Runde auf zwei Nachkommastellen.)`,
      },
      answer: { value },
      solutionSteps: [
        { label: "Definition", expression: `${ratioFn}(α) = ${sideLabel} / Hypotenuse` },
        { label: "Einsetzen", expression: `${ratioFn}(α) = ${otherLeg} / ${hypotenuse}` },
        { label: "Ergebnis", expression: `${ratioFn}(α) ≈ ${value}` },
      ],
    };
  }

  const angle = rng.pick([30, 45, 60] as const);
  const ratios = EXACT[angle];

  if (difficultyTier <= 4) {
    const ratioFn = rng.pick(["sin", "cos", "tan"] as const);
    const known = rng.int(5, 20);
    let missing: number;
    let ansatz: string;
    let given: string;

    if (ratioFn === "tan") {
      missing = Math.round(known * ratios.tan * 100) / 100;
      ansatz = "tan(α) = Gegenkathete / Ankathete";
      given = `Ankathete b = ${known} cm, gesucht: Gegenkathete a`;
    } else if (ratioFn === "sin") {
      missing = Math.round(known * ratios.sin * 100) / 100;
      ansatz = "sin(α) = Gegenkathete / Hypotenuse";
      given = `Hypotenuse c = ${known} cm, gesucht: Gegenkathete a`;
    } else {
      missing = Math.round(known * ratios.cos * 100) / 100;
      ansatz = "cos(α) = Ankathete / Hypotenuse";
      given = `Hypotenuse c = ${known} cm, gesucht: Ankathete b`;
    }

    return {
      question: {
        format: "numeric",
        prompt: `Ein rechtwinkliges Dreieck hat einen Winkel α = ${angle}°. ${given}. Wie lang ist die gesuchte Seite? (Runde auf zwei Nachkommastellen.)`,
      },
      answer: { value: missing },
      solutionSteps: [
        { label: "Ansatz", expression: ansatz },
        { label: "Einsetzen", expression: `${known} · ${ratioFn}(${angle}°)` },
        { label: "Ergebnis", expression: `≈ ${missing} cm` },
      ],
    };
  }

  // Tier 5: build the triangle backward from the chosen nice angle, then ask
  // for the angle itself.
  const adjacent = rng.int(5, 15);
  const opposite = Math.round(adjacent * ratios.tan * 100) / 100;
  return {
    question: {
      format: "numeric",
      prompt: `Ein rechtwinkliges Dreieck hat die Ankathete b = ${adjacent} cm und die Gegenkathete a ≈ ${opposite} cm. Welchen Winkel α (in Grad) schließt die Hypotenuse mit der Ankathete ein?`,
    },
    answer: { value: angle },
    solutionSteps: [
      { label: "Ansatz", expression: "tan(α) = Gegenkathete / Ankathete" },
      { label: "Einsetzen", expression: `tan(α) ≈ ${opposite} / ${adjacent}` },
      { label: "Ergebnis", expression: `α = ${angle}°` },
    ],
  };
}
