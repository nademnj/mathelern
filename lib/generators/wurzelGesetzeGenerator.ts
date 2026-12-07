import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// n-te Wurzel & Wurzelgesetze (M10 1.2) -- dedicated generator for the
// root-only topic (the power-rule content that used to share a file with
// this topic now lives exclusively in powersRootsGenerator / M10 1.1).
// Tiers 1-3: extracting an exact n-th root of a perfect n-th power.
// Tiers 4-5: the two core Wurzelgesetze, built so the result is always a
// clean integer by construction.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  if (difficultyTier === 1) {
    // Perfect square, radicand 1..225
    const root = rng.int(1, 15);
    const radicand = root * root;
    return {
      question: { format: "numeric", prompt: fr ? `Calcule : √${radicand}` : `Berechne: √${radicand}` },
      answer: { value: root },
      solutionSteps: [
        {
          label: fr ? "Question" : "Frage",
          expression: fr ? `Quel nombre au carré donne ${radicand} ?` : `Welche Zahl im Quadrat ergibt ${radicand}?`,
        },
        { label: fr ? "Vérification" : "Probe", expression: `${root}² = ${radicand}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `√${radicand} = ${root}` },
      ],
    };
  }

  if (difficultyTier === 2) {
    // Perfect cube, radicand up to 15^3
    const root = rng.int(1, 15);
    const radicand = root ** 3;
    return {
      question: { format: "numeric", prompt: fr ? `Calcule : 3√${radicand}` : `Berechne: 3√${radicand}` },
      answer: { value: root },
      solutionSteps: [
        {
          label: fr ? "Question" : "Frage",
          expression: fr ? `Quel nombre au cube donne ${radicand} ?` : `Welche Zahl hoch 3 ergibt ${radicand}?`,
        },
        { label: fr ? "Vérification" : "Probe", expression: `${root}³ = ${radicand}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `3√${radicand} = ${root}` },
      ],
    };
  }

  if (difficultyTier === 3) {
    // n-th root of a perfect n-th power, n in {2,3,4}
    const n = rng.pick([2, 3, 4] as const);
    const root = rng.int(2, 10);
    const radicand = root ** n;
    const rootSymbol = n === 2 ? "√" : `${n}√`;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Calcule la racine ${n}-ième de ${radicand} (${rootSymbol}${radicand}).`
          : `Berechne die ${n}-te Wurzel aus ${radicand} (${rootSymbol}${radicand}).`,
      },
      answer: { value: root },
      solutionSteps: [
        {
          label: fr ? "Question" : "Frage",
          expression: fr
            ? `Quel nombre à la puissance ${n} donne ${radicand} ?`
            : `Welche Zahl hoch ${n} ergibt ${radicand}?`,
        },
        { label: fr ? "Vérification" : "Probe", expression: `${root}^${n} = ${radicand}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${rootSymbol}${radicand} = ${root}` },
      ],
    };
  }

  if (difficultyTier === 4) {
    // Wurzelgesetz: √a · √b = √(a·b), a = x², b = y²
    const x = rng.int(2, 10);
    const y = rng.int(2, 10);
    const a = x * x;
    const b = y * y;
    const result = x * y;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Simplifie avec la règle √a · √b = √(a·b) : √${a} · √${b} = ?`
          : `Vereinfache mit dem Wurzelgesetz √a · √b = √(a·b): √${a} · √${b} = ?`,
      },
      answer: { value: result },
      solutionSteps: [
        { label: fr ? "Règle des racines" : "Wurzelgesetz", expression: "√a · √b = √(a·b)" },
        {
          label: fr ? "Multiplier les radicandes" : "Radikanden multiplizieren",
          expression: `√${a} · √${b} = √(${a}·${b}) = √${a * b}`,
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `√${a * b} = ${result}` },
      ],
    };
  }

  // Tier 5: Wurzelgesetz: √a ÷ √b = √(a/b), a = (x·y)², b = y² -> a/b = x²
  const x = rng.int(2, 10);
  const y = rng.int(2, 10);
  const a = (x * y) ** 2;
  const b = y * y;
  const result = x;
  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Simplifie avec la règle √a ÷ √b = √(a/b) : √${a} ÷ √${b} = ?`
        : `Vereinfache mit dem Wurzelgesetz √a ÷ √b = √(a/b): √${a} ÷ √${b} = ?`,
    },
    answer: { value: result },
    solutionSteps: [
      { label: fr ? "Règle des racines" : "Wurzelgesetz", expression: "√a ÷ √b = √(a/b)" },
      {
        label: fr ? "Diviser les radicandes" : "Radikanden dividieren",
        expression: `√${a} ÷ √${b} = √(${a}/${b}) = √${a / b}`,
      },
      { label: fr ? "Résultat" : "Ergebnis", expression: `√${a / b} = ${result}` },
    ],
  };
}
