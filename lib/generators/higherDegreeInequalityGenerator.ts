import { makeRng } from "./prng";
import { makeMonicCubicFromRoots } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Ungleichungen bei Funktionen höheren Grades (FOS11 1.4.4) - the direct
// follow-up application of the Verhalten-im-Unendlichen rule: a monic
// (leading coefficient +1) odd-degree polynomial goes to -∞ as x → -∞ and
// to +∞ as x → +∞, so beyond the outermost root the sign is fixed forever
// in that direction.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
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
        prompt: fr
          ? `À partir de quelle valeur de x est-ce que ${expr} est positif (> 0) pour TOUTES les valeurs de x plus grandes ?`
          : `Ab welchem x-Wert ist ${expr} für ALLE größeren x-Werte positiv (> 0)?`,
      },
      answer: { value: rc },
      solutionSteps: fr
        ? [
            { label: "Racines", expression: `x₁ = ${ra}, x₂ = ${rb}, x₃ = ${rc}` },
            { label: "Comportement à l'infini", expression: "Fonction polynomiale de degré impair à coefficient dominant positif : quand x → +∞, y → +∞" },
            { label: "Conséquence", expression: "À droite de la plus grande racine, la fonction reste durablement positive" },
            { label: "Résultat", expression: `x = ${rc}` },
          ]
        : [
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
      prompt: fr
        ? `Jusqu'à quelle valeur de x est-ce que ${expr} est négatif (< 0) pour TOUTES les valeurs de x plus petites ?`
        : `Bis zu welchem x-Wert ist ${expr} für ALLE kleineren x-Werte negativ (< 0)?`,
    },
    answer: { value: ra },
    solutionSteps: fr
      ? [
          { label: "Racines", expression: `x₁ = ${ra}, x₂ = ${rb}, x₃ = ${rc}` },
          { label: "Comportement à l'infini", expression: "Fonction polynomiale de degré impair à coefficient dominant positif : quand x → -∞, y → -∞" },
          { label: "Conséquence", expression: "À gauche de la plus petite racine, la fonction reste durablement négative" },
          { label: "Résultat", expression: `x = ${ra}` },
        ]
      : [
          { label: "Nullstellen", expression: `x₁ = ${ra}, x₂ = ${rb}, x₃ = ${rc}` },
          { label: "Verhalten im Unendlichen", expression: "Ganzrationale Funktion ungeraden Grades mit positivem Leitkoeffizienten: für x → -∞ geht y → -∞" },
          { label: "Folgerung", expression: `Links von der kleinsten Nullstelle bleibt die Funktion dauerhaft negativ` },
          { label: "Ergebnis", expression: `x = ${ra}` },
        ],
  };
}
