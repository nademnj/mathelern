import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Achsenschnittpunkte linearer Funktionen (M10 6.2): y = m·x + b.
// Tiers 1-2: y-Achsenabschnitt (x = 0 einsetzen).
// Tiers 3-4: Nullstelle / x-Achsenabschnitt (y = 0 einsetzen); b is built as
// a multiple of m so x = -b/m is always a clean integer.
// Tier 5: reverse direction -- given the x-intercept and m, find b.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const slopes = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5] as const;
  const m = rng.pick(slopes);

  if (difficultyTier <= 2) {
    let b = rng.int(-10, 10);
    while (b === 0) b = rng.int(-10, 10);
    const line = `y = ${m}x ${b >= 0 ? "+" : "-"} ${Math.abs(b)}`;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Soit la fonction affine ${line}. Détermine l'ordonnée à l'origine (le point où la droite coupe l'axe des ordonnées).`
          : `Gegeben ist die lineare Funktion ${line}. Bestimme den y-Achsenabschnitt (den Punkt, an dem die Gerade die y-Achse schneidet).`,
      },
      answer: { value: b },
      solutionSteps: fr
        ? [
            { label: "Condition", expression: "poser x = 0" },
            { label: "Substitution", expression: `y = ${m} · 0 ${b >= 0 ? "+" : "-"} ${Math.abs(b)}` },
            { label: "Ordonnée à l'origine", expression: `y = ${b}` },
          ]
        : [
            { label: "Bedingung", expression: "x = 0 einsetzen" },
            { label: "Einsetzen", expression: `y = ${m} · 0 ${b >= 0 ? "+" : "-"} ${Math.abs(b)}` },
            { label: "y-Achsenabschnitt", expression: `y = ${b}` },
          ],
    };
  }

  if (difficultyTier <= 4) {
    let k = rng.int(-6, 6);
    while (k === 0) k = rng.int(-6, 6);
    const b = m * k;
    const xIntercept = -k;
    const line = `y = ${m}x ${b >= 0 ? "+" : "-"} ${Math.abs(b)}`;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Soit la fonction affine ${line}. Détermine le zéro de la fonction (l'abscisse à l'origine).`
          : `Gegeben ist die lineare Funktion ${line}. Bestimme die Nullstelle (den x-Achsenabschnitt).`,
      },
      answer: { value: xIntercept },
      solutionSteps: fr
        ? [
            { label: "Condition", expression: "poser y = 0" },
            { label: "Substitution", expression: `0 = ${m}x ${b >= 0 ? "+" : "-"} ${Math.abs(b)}` },
            { label: "Résolution en x", expression: `x = ${xIntercept}` },
          ]
        : [
            { label: "Bedingung", expression: "y = 0 setzen" },
            { label: "Einsetzen", expression: `0 = ${m}x ${b >= 0 ? "+" : "-"} ${Math.abs(b)}` },
            { label: "Nach x auflösen", expression: `x = ${xIntercept}` },
          ],
    };
  }

  let xIntercept = rng.int(-8, 8);
  while (xIntercept === 0) xIntercept = rng.int(-8, 8);
  const b = -m * xIntercept;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Une fonction affine y = ${m}x + b a pour zéro x = ${xIntercept}. Détermine b.`
        : `Eine lineare Funktion y = ${m}x + b hat die Nullstelle x = ${xIntercept}. Bestimme b.`,
    },
    answer: { value: b },
    solutionSteps: fr
      ? [
          { label: "Condition", expression: `y = 0 pour x = ${xIntercept}` },
          { label: "Substitution", expression: `0 = ${m} · ${xIntercept} + b` },
          { label: "Résolution en b", expression: `b = ${b}` },
        ]
      : [
          { label: "Bedingung", expression: `y = 0 bei x = ${xIntercept}` },
          { label: "Einsetzen", expression: `0 = ${m} · ${xIntercept} + b` },
          { label: "Nach b auflösen", expression: `b = ${b}` },
        ],
  };
}
