import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Ableitungsregeln (FOS11 2.1.2): Potenzregel + Faktorregel + Summenregel
// (Ableitung einer Konstante = 0) on a cubic f(x) = a·x³ + b·x² + c·x + d
// -> f'(x) = 3a·x² + 2b·x + c. Coefficients are picked directly (not via
// makeMonicCubicFromRoots) since this topic is about the derivative rules
// themselves, not about root-finding.
function formatCubicFull(a: number, b: number, c: number, d: number): string {
  return `${a}x³ ${b >= 0 ? "+" : "-"} ${Math.abs(b)}x² ${c >= 0 ? "+" : "-"} ${Math.abs(c)}x ${d >= 0 ? "+" : "-"} ${Math.abs(d)}`;
}

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const a = rng.pick([-3, -2, -1, 1, 2, 3]);
  const b = difficultyTier === 5 ? rng.int(-10, 10) : rng.int(-6, 6);
  const c = difficultyTier === 5 ? rng.int(-12, 12) : rng.int(-8, 8);
  const d = rng.int(-8, 8);
  const funcExpr = formatCubicFull(a, b, c, d);

  const bPrime = 2 * b;
  const derivativeExpr = `${3 * a}x² ${bPrime >= 0 ? "+" : "-"} ${Math.abs(bPrime)}x ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`;

  const ruleSteps = fr
    ? [
        { label: "Règle de la puissance", expression: "d/dx(xⁿ) = n·xⁿ⁻¹" },
        {
          label: "Dériver terme à terme (règle du facteur, règle de la somme, constante → 0)",
          expression: `(${a}x³)' = ${3 * a}x²,  (${b}x²)' = ${bPrime}x,  (${c}x)' = ${c},  (${d})' = 0`,
        },
        { label: "Recomposer la dérivée", expression: `f'(x) = ${derivativeExpr}` },
      ]
    : [
        { label: "Potenzregel", expression: "d/dx(xⁿ) = n·xⁿ⁻¹" },
        {
          label: "Term für Term ableiten (Faktorregel, Summenregel, Konstante → 0)",
          expression: `(${a}x³)' = ${3 * a}x²,  (${b}x²)' = ${bPrime}x,  (${c}x)' = ${c},  (${d})' = 0`,
        },
        { label: "Ableitung zusammensetzen", expression: `f'(x) = ${derivativeExpr}` },
      ];

  if (difficultyTier === 1) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne f(x) = ${funcExpr}. Quel est le coefficient de x² dans f'(x) ?`
          : `Gegeben ist f(x) = ${funcExpr}. Wie lautet der Koeffizient von x² in f'(x)?`,
      },
      answer: { value: 3 * a },
      solutionSteps: [...ruleSteps, { label: fr ? "Coefficient de x²" : "Koeffizient von x²", expression: `${3 * a}` }],
    };
  }

  if (difficultyTier === 2) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne f(x) = ${funcExpr}. Quel est le coefficient de x dans f'(x) ?`
          : `Gegeben ist f(x) = ${funcExpr}. Wie lautet der Koeffizient von x in f'(x)?`,
      },
      answer: { value: bPrime },
      solutionSteps: [...ruleSteps, { label: fr ? "Coefficient de x" : "Koeffizient von x", expression: `${bPrime}` }],
    };
  }

  if (difficultyTier === 3) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne f(x) = ${funcExpr}. Quel est le terme constant de f'(x) ?`
          : `Gegeben ist f(x) = ${funcExpr}. Wie lautet das konstante Glied von f'(x)?`,
      },
      answer: { value: c },
      solutionSteps: [...ruleSteps, { label: fr ? "Terme constant" : "Konstantes Glied", expression: `${c}` }],
    };
  }

  // Tiers 4-5: value of the derivative at a point x0.
  const x0 = difficultyTier === 5 ? rng.int(-4, 4) : rng.int(-3, 3);
  const result = 3 * a * x0 * x0 + 2 * b * x0 + c;
  return {
    question: {
      format: "numeric",
      prompt: fr ? `On donne f(x) = ${funcExpr}. Calcule f'(${x0}).` : `Gegeben ist f(x) = ${funcExpr}. Berechne f'(${x0}).`,
    },
    answer: { value: result },
    solutionSteps: fr
      ? [
          ...ruleSteps,
          {
            label: `Substitution x = ${x0}`,
            expression: `f'(${x0}) = ${3 * a} · ${x0}² ${bPrime >= 0 ? "+" : "-"} ${Math.abs(bPrime)} · ${x0} ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`,
          },
          { label: "Résultat", expression: `${result}` },
        ]
      : [
          ...ruleSteps,
          {
            label: `Einsetzen x = ${x0}`,
            expression: `f'(${x0}) = ${3 * a} · ${x0}² ${bPrime >= 0 ? "+" : "-"} ${Math.abs(bPrime)} · ${x0} ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`,
          },
          { label: "Ergebnis", expression: `${result}` },
        ],
  };
}
