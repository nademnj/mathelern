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

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  if (difficultyTier <= 2) {
    const ratioFn = rng.pick(["sin", "cos", "tan"] as const);

    if (ratioFn === "tan") {
      const opposite = rng.int(3, 12);
      const adjacent = rng.int(3, 12);
      const value = Math.round((opposite / adjacent) * 100) / 100;
      return {
        question: {
          format: "numeric",
          prompt: fr
            ? `Un triangle rectangle a un côté opposé a = ${opposite} cm et un côté adjacent b = ${adjacent} cm. Calcule tan(α). (Arrondis à deux décimales.)`
            : `Ein rechtwinkliges Dreieck hat die Gegenkathete a = ${opposite} cm und die Ankathete b = ${adjacent} cm. Berechne tan(α). (Runde auf zwei Nachkommastellen.)`,
        },
        answer: { value },
        solutionSteps: fr
          ? [
              { label: "Définition", expression: "tan(α) = côté opposé / côté adjacent" },
              { label: "Substitution", expression: `tan(α) = ${opposite} / ${adjacent}` },
              { label: "Résultat", expression: `tan(α) ≈ ${value}` },
            ]
          : [
              { label: "Definition", expression: "tan(α) = Gegenkathete / Ankathete" },
              { label: "Einsetzen", expression: `tan(α) = ${opposite} / ${adjacent}` },
              { label: "Ergebnis", expression: `tan(α) ≈ ${value}` },
            ],
      };
    }

    const hypotenuse = rng.int(8, 15);
    const otherLeg = rng.int(3, hypotenuse - 1);
    const sideLabel = ratioFn === "sin" ? "Gegenkathete" : "Ankathete";
    const sideLabelFr = ratioFn === "sin" ? "côté opposé" : "côté adjacent";
    const value = Math.round((otherLeg / hypotenuse) * 100) / 100;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Un triangle rectangle a une hypoténuse c = ${hypotenuse} cm et un ${sideLabelFr} = ${otherLeg} cm. Calcule ${ratioFn}(α). (Arrondis à deux décimales.)`
          : `Ein rechtwinkliges Dreieck hat die Hypotenuse c = ${hypotenuse} cm und die ${sideLabel} = ${otherLeg} cm. Berechne ${ratioFn}(α). (Runde auf zwei Nachkommastellen.)`,
      },
      answer: { value },
      solutionSteps: fr
        ? [
            { label: "Définition", expression: `${ratioFn}(α) = ${sideLabelFr} / hypoténuse` },
            { label: "Substitution", expression: `${ratioFn}(α) = ${otherLeg} / ${hypotenuse}` },
            { label: "Résultat", expression: `${ratioFn}(α) ≈ ${value}` },
          ]
        : [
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
    let ansatzFr: string;
    let given: string;
    let givenFr: string;

    if (ratioFn === "tan") {
      missing = Math.round(known * ratios.tan * 100) / 100;
      ansatz = "tan(α) = Gegenkathete / Ankathete";
      ansatzFr = "tan(α) = côté opposé / côté adjacent";
      given = `Ankathete b = ${known} cm, gesucht: Gegenkathete a`;
      givenFr = `côté adjacent b = ${known} cm, cherché : côté opposé a`;
    } else if (ratioFn === "sin") {
      missing = Math.round(known * ratios.sin * 100) / 100;
      ansatz = "sin(α) = Gegenkathete / Hypotenuse";
      ansatzFr = "sin(α) = côté opposé / hypoténuse";
      given = `Hypotenuse c = ${known} cm, gesucht: Gegenkathete a`;
      givenFr = `hypoténuse c = ${known} cm, cherché : côté opposé a`;
    } else {
      missing = Math.round(known * ratios.cos * 100) / 100;
      ansatz = "cos(α) = Ankathete / Hypotenuse";
      ansatzFr = "cos(α) = côté adjacent / hypoténuse";
      given = `Hypotenuse c = ${known} cm, gesucht: Ankathete b`;
      givenFr = `hypoténuse c = ${known} cm, cherché : côté adjacent b`;
    }

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Un triangle rectangle a un angle α = ${angle}°. ${givenFr}. Quelle est la longueur du côté cherché ? (Arrondis à deux décimales.)`
          : `Ein rechtwinkliges Dreieck hat einen Winkel α = ${angle}°. ${given}. Wie lang ist die gesuchte Seite? (Runde auf zwei Nachkommastellen.)`,
      },
      answer: { value: missing },
      solutionSteps: fr
        ? [
            { label: "Approche", expression: ansatzFr },
            { label: "Substitution", expression: `${known} · ${ratioFn}(${angle}°)` },
            { label: "Résultat", expression: `≈ ${missing} cm` },
          ]
        : [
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
      prompt: fr
        ? `Un triangle rectangle a un côté adjacent b = ${adjacent} cm et un côté opposé a ≈ ${opposite} cm. Quel angle α (en degrés) l'hypoténuse forme-t-elle avec le côté adjacent ?`
        : `Ein rechtwinkliges Dreieck hat die Ankathete b = ${adjacent} cm und die Gegenkathete a ≈ ${opposite} cm. Welchen Winkel α (in Grad) schließt die Hypotenuse mit der Ankathete ein?`,
    },
    answer: { value: angle },
    solutionSteps: fr
      ? [
          { label: "Approche", expression: "tan(α) = côté opposé / côté adjacent" },
          { label: "Substitution", expression: `tan(α) ≈ ${opposite} / ${adjacent}` },
          { label: "Résultat", expression: `α = ${angle}°` },
        ]
      : [
          { label: "Ansatz", expression: "tan(α) = Gegenkathete / Ankathete" },
          { label: "Einsetzen", expression: `tan(α) ≈ ${opposite} / ${adjacent}` },
          { label: "Ergebnis", expression: `α = ${angle}°` },
        ],
  };
}
