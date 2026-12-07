import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Rechenregeln für Wahrscheinlichkeiten (FOS11 3.2.2): Gegenwahrscheinlichkeit
// P(Ā) = 1 - P(A), and Additionssatz P(A∪B) = P(A) + P(B) - P(A∩B), plus its
// tier-5 rearrangement for P(A∩B).

const COMPLEMENT_PROBS = [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9] as const;
const A_PROBS = [0.3, 0.4, 0.5, 0.6] as const;
const B_PROBS = [0.2, 0.3, 0.4] as const;
const INTERSECTION_PROBS = [0.05, 0.1, 0.15] as const;

function round2(x: number): number {
  return Math.round(x * 100) / 100;
}

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  if (difficultyTier <= 2) {
    const pA = rng.pick(COMPLEMENT_PROBS);
    const pNotA = round2(1 - pA);

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `P(A) = ${pA}. Quelle est P(Ā) (l'événement contraire) ?`
          : `P(A) = ${pA}. Wie groß ist P(Ā) (das Gegenereignis)?`,
      },
      answer: { value: pNotA },
      solutionSteps: [
        { label: fr ? "Probabilité contraire" : "Gegenwahrscheinlichkeit", expression: "P(Ā) = 1 - P(A)" },
        { label: fr ? "Substitution" : "Einsetzen", expression: `1 - ${pA}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${pNotA}` },
      ],
    };
  }

  const pA = rng.pick(A_PROBS);
  const pB = rng.pick(B_PROBS);
  const maxIntersection = Math.min(pA, pB) - 0.05;
  let pAB: number = rng.pick(INTERSECTION_PROBS);
  if (pAB > maxIntersection) pAB = Math.min(pAB, maxIntersection);
  pAB = round2(pAB);

  if (difficultyTier <= 4) {
    const pUnion = round2(pA + pB - pAB);

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `P(A) = ${pA}, P(B) = ${pB}, P(A∩B) = ${pAB}. Quelle est P(A∪B) ?`
          : `P(A) = ${pA}, P(B) = ${pB}, P(A∩B) = ${pAB}. Wie groß ist P(A∪B)?`,
      },
      answer: { value: pUnion },
      solutionSteps: [
        { label: fr ? "Théorème d'addition" : "Additionssatz", expression: "P(A∪B) = P(A) + P(B) - P(A∩B)" },
        { label: fr ? "Substitution" : "Einsetzen", expression: `${pA} + ${pB} - ${pAB}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${pUnion}` },
      ],
    };
  }

  const pUnion = round2(pA + pB - pAB);
  const reconstructedAB = round2(pA + pB - pUnion);

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `P(A) = ${pA}, P(B) = ${pB}, P(A∪B) = ${pUnion}. Quelle est P(A∩B) ?`
        : `P(A) = ${pA}, P(B) = ${pB}, P(A∪B) = ${pUnion}. Wie groß ist P(A∩B)?`,
    },
    answer: { value: reconstructedAB },
    solutionSteps: [
      {
        label: fr ? "Théorème d'addition (réarrangé)" : "Additionssatz (umgestellt)",
        expression: "P(A∩B) = P(A) + P(B) - P(A∪B)",
      },
      { label: fr ? "Substitution" : "Einsetzen", expression: `${pA} + ${pB} - ${pUnion}` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `${reconstructedAB}` },
    ],
  };
}
