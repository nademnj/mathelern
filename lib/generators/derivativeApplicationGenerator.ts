import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Erste Anwendungen der Ableitung (FOS11 2.1.3): momentane Änderungsrate /
// Momentangeschwindigkeit für f(x) = a2·x² + b2·x + c2 -> f'(x) = 2·a2·x + b2.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const a2 = rng.pick([-2, -1, 1, 2]);
  const b2 = rng.int(-6, 6);
  const c2 = rng.int(-10, 10);

  const funcExpr = `${a2}x² ${b2 >= 0 ? "+" : "-"} ${Math.abs(b2)}x ${c2 >= 0 ? "+" : "-"} ${Math.abs(c2)}`;
  const derivativeExpr = `${2 * a2}x ${b2 >= 0 ? "+" : "-"} ${Math.abs(b2)}`;

  if (difficultyTier <= 3) {
    const x0 = rng.int(-5, 5);
    const result = 2 * a2 * x0 + b2;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Quel est le taux de variation instantané (pente de la tangente) de f(x) = ${funcExpr} au point x = ${x0} ?`
          : `Wie groß ist die momentane Änderungsrate (Steigung der Tangente) von f(x) = ${funcExpr} an der Stelle x = ${x0}?`,
      },
      answer: { value: result },
      solutionSteps: [
        {
          label: fr ? "Règle de puissance + règle de la somme" : "Potenzregel + Summenregel",
          expression: `f'(x) = ${derivativeExpr}`,
        },
        {
          label: fr ? `Substitution x = ${x0}` : `Einsetzen x = ${x0}`,
          expression: `f'(${x0}) = ${2 * a2} · ${x0} ${b2 >= 0 ? "+" : "-"} ${Math.abs(b2)}`,
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${result}` },
      ],
    };
  }

  // Tiers 4-5: Sachkontext (Weg-Zeit-Funktion), c2 wird hier nicht benötigt.
  const t0 = rng.int(1, 8);
  const result = 2 * a2 * t0 + b2;
  const sExpr = `${a2}t² ${b2 >= 0 ? "+" : "-"} ${Math.abs(b2)}t`;
  const sDerivativeExpr = `${2 * a2}t ${b2 >= 0 ? "+" : "-"} ${Math.abs(b2)}`;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Un véhicule parcourt la distance s(t) = ${sExpr} mètres après t secondes. Quelle est sa vitesse instantanée à t = ${t0} secondes ?`
        : `Ein Fahrzeug legt nach t Sekunden die Strecke s(t) = ${sExpr} Meter zurück. Wie groß ist die Momentangeschwindigkeit nach t = ${t0} Sekunden?`,
    },
    answer: { value: result },
    solutionSteps: [
      {
        label: fr ? "Vitesse instantanée = dérivée de s(t)" : "Momentangeschwindigkeit = Ableitung von s(t)",
        expression: `s'(t) = ${sDerivativeExpr}`,
      },
      {
        label: fr ? `Substitution t = ${t0}` : `Einsetzen t = ${t0}`,
        expression: `s'(${t0}) = ${2 * a2} · ${t0} ${b2 >= 0 ? "+" : "-"} ${Math.abs(b2)}`,
      },
      { label: fr ? "Résultat" : "Ergebnis", expression: `${result} m/s` },
    ],
  };
}
