import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Geordnete / ungeordnete Stichproben ohne Wiederholung (FOS11 3.3.2):
// nPr = n! / (n-r)! for ordered selections, nCr = n! / (r! (n-r)!) for
// unordered ones.

function factorial(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function nPr(n: number, r: number): number {
  return factorial(n) / factorial(n - r);
}

function nCr(n: number, r: number): number {
  return factorial(n) / (factorial(r) * factorial(n - r));
}

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  if (difficultyTier <= 2) {
    const n = rng.int(4, 7);
    const r = rng.int(2, Math.min(3, n - 1));
    const result = nPr(n, r);

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `De combien de façons peut-on choisir ${r} éléments parmi ${n}, de manière ORDONNÉE (sans répétition) ?`
          : `Wie viele Möglichkeiten gibt es, aus ${n} Elementen ${r} Elemente GEORDNET auszuwählen (ohne Zurücklegen)?`,
      },
      answer: { value: result },
      solutionSteps: [
        {
          label: fr ? "Formule (ordonné, sans répétition)" : "Formel (geordnet, ohne Wiederholung)",
          expression: "n! / (n - r)!",
        },
        { label: fr ? "Substitution" : "Einsetzen", expression: `${n}! / ${n - r}!` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${result}` },
      ],
    };
  }

  if (difficultyTier <= 4) {
    const n = rng.int(5, 8);
    const r = rng.int(2, Math.min(4, n - 1));
    const result = nCr(n, r);

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `De combien de façons peut-on choisir ${r} éléments parmi ${n}, de manière NON ORDONNÉE ?`
          : `Wie viele Möglichkeiten gibt es, aus ${n} Elementen ${r} Elemente UNGEORDNET auszuwählen?`,
      },
      answer: { value: result },
      solutionSteps: [
        {
          label: fr ? "Formule (non ordonné, sans répétition)" : "Formel (ungeordnet, ohne Wiederholung)",
          expression: "n! / (r! · (n - r)!)",
        },
        { label: fr ? "Substitution" : "Einsetzen", expression: `${n}! / (${r}! · ${n - r}!)` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${result}` },
      ],
    };
  }

  const n = rng.int(6, 9);
  const r = rng.int(2, 4);
  const result = nCr(n, r);

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Dans un groupe de ${n} personnes, ${r} personnes doivent être sélectionnées pour une équipe. L'ordre n'a pas d'importance. Combien d'équipes différentes sont possibles ?`
        : `Aus einer Gruppe von ${n} Personen sollen ${r} Personen für ein Team ausgewählt werden. Die Reihenfolge spielt keine Rolle. Wie viele verschiedene Teams sind möglich?`,
    },
    answer: { value: result },
    solutionSteps: [
      {
        label: fr ? "Formule (non ordonné, sans répétition)" : "Formel (ungeordnet, ohne Wiederholung)",
        expression: "n! / (r! · (n - r)!)",
      },
      { label: fr ? "Substitution" : "Einsetzen", expression: `${n}! / (${r}! · ${n - r}!)` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `${result}` },
    ],
  };
}
