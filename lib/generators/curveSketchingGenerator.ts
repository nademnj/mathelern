import { makeRng } from "./prng";
import { makeMonicCubicFromRoots, formatCubic } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Kurvendiskussion ganzrationaler Funktionen (FOS11 2.2.4): the synthesis
// topic tying together Nullstellen, Extrempunkte (via den Satz von Rolle)
// und Wendepunkte for a cubic with three distinct integer roots.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const { r1, r2, r3, a, b, c } = makeMonicCubicFromRoots(rng, {
    min: -(2 + difficultyTier),
    max: 2 + difficultyTier,
  });
  const expr = formatCubic(a, b, c);
  const roots = [r1, r2, r3].sort((x, y) => x - y);

  if (difficultyTier === 1) {
    return {
      question: {
        format: "numeric",
        prompt: fr ? `Combien de zéros possède la fonction ${expr} ?` : `Wie viele Nullstellen hat die Funktion ${expr}?`,
      },
      answer: { value: 3 },
      solutionSteps: [
        {
          label: fr ? "Construction" : "Konstruktion",
          expression: `${expr} = (x - ${roots[0]})(x - ${roots[1]})(x - ${roots[2]})`,
        },
        {
          label: fr ? "Zéros" : "Nullstellen",
          expression: fr ? "3 zéros réels distincts" : "3 verschiedene reelle Nullstellen",
        },
      ],
    };
  }

  if (difficultyTier === 2) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Quel est le plus petit zéro de la fonction ${expr} ?`
          : `Welches ist die kleinste Nullstelle der Funktion ${expr}?`,
      },
      answer: { value: roots[0] },
      solutionSteps: [
        {
          label: fr ? "Zéros (ordre croissant)" : "Nullstellen (aufsteigend sortiert)",
          expression: `x = ${roots[0]}, x = ${roots[1]}, x = ${roots[2]}`,
        },
        { label: fr ? "Plus petit zéro" : "Kleinste Nullstelle", expression: `${roots[0]}` },
      ],
    };
  }

  if (difficultyTier === 3) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Quelle est l'ordonnée à l'origine de la fonction ${expr} ?`
          : `Welchen y-Achsenabschnitt hat die Funktion ${expr}?`,
      },
      answer: { value: c },
      solutionSteps: [
        {
          label: fr ? "Ordonnée à l'origine" : "y-Achsenabschnitt",
          expression: fr ? "Calculer f(0)" : "f(0) einsetzen",
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `f(0) = ${c}` },
      ],
    };
  }

  if (difficultyTier === 4) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Combien d'extremums possède au total la fonction ${expr} ?`
          : `Wie viele Extrempunkte besitzt die Funktion ${expr} insgesamt?`,
      },
      answer: { value: 2 },
      solutionSteps: [
        {
          label: fr ? "Théorème de Rolle" : "Satz von Rolle",
          expression: fr
            ? "Entre deux zéros se trouve au moins un extremum"
            : "Zwischen zwei Nullstellen liegt mindestens ein Extrempunkt",
        },
        {
          label: fr ? "3 zéros ⇒ 2 intervalles" : "3 Nullstellen ⇒ 2 Zwischenräume",
          expression: fr ? "⇒ exactement 2 extremums" : "⇒ genau 2 Extrempunkte",
        },
      ],
    };
  }

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? "Combien de points d'inflexion possède toujours une fonction polynomiale de degré 3 (avec a ≠ 0) ?"
        : "Wie viele Wendepunkte besitzt eine ganzrationale Funktion 3. Grades (mit a ≠ 0) grundsätzlich immer?",
    },
    answer: { value: 1 },
    solutionSteps: [
      {
        label: fr ? "f''(x) d'une fonction de degré 3" : "f''(x) einer Funktion 3. Grades",
        expression: fr ? "f''(x) est linéaire avec une pente ≠ 0" : "f''(x) ist linear mit Steigung ≠ 0",
      },
      {
        label: fr ? "Fonction linéaire avec pente ≠ 0" : "Lineare Funktion mit Steigung ≠ 0",
        expression: fr ? "a exactement un zéro ⇒ exactement 1 point d'inflexion" : "hat genau eine Nullstelle ⇒ genau 1 Wendepunkt",
      },
    ],
  };
}
