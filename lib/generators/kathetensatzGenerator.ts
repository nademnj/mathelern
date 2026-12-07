import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Kathetensatz (M10 3.5): a² = p·c, b² = q·c, where p and q are the
// hypotenuse segments cut by the altitude from the right angle (p adjacent
// to leg a, q adjacent to leg b, p + q = c). This is the missing half of
// rightTriangleTheoremsGenerator.ts, which only covers the Höhensatz. Unlike
// that generator, p and q are NOT forced to be perfect squares here -- the
// resulting legs are generally irrational/decimal, so answers are rounded
// to 2 decimals and rely on the generic ±0.05 numeric tolerance in
// isAnswerCorrect.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const p = rng.int(2, 9);
  const q = rng.int(2, 9);
  const c = p + q;

  if (difficultyTier <= 2) {
    const a = Math.round(Math.sqrt(p * c) * 100) / 100;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Dans un triangle rectangle, la hauteur partage l'hypoténuse c en deux segments p = ${p} cm et q = ${q} cm (c = p + q = ${c} cm). Calcule, avec le théorème du cathète, le côté a adjacent au segment p. (Arrondis à deux décimales.)`
          : `In einem rechtwinkligen Dreieck teilt die Höhe die Hypotenuse c in die Abschnitte p = ${p} cm und q = ${q} cm (c = p + q = ${c} cm). Berechne mit dem Kathetensatz die Kathete a, die an den Abschnitt p grenzt. (Runde auf zwei Nachkommastellen.)`,
      },
      answer: { value: a },
      solutionSteps: fr
        ? [
            { label: "Théorème du cathète", expression: "a² = p · c" },
            { label: "Substitution", expression: `a² = ${p} · ${c} = ${p * c}` },
            { label: "Racine carrée", expression: `a = √${p * c} ≈ ${a} cm` },
          ]
        : [
            { label: "Kathetensatz", expression: "a² = p · c" },
            { label: "Einsetzen", expression: `a² = ${p} · ${c} = ${p * c}` },
            { label: "Wurzel ziehen", expression: `a = √${p * c} ≈ ${a} cm` },
          ],
    };
  }

  if (difficultyTier <= 4) {
    const b = Math.round(Math.sqrt(q * c) * 100) / 100;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Dans un triangle rectangle, la hauteur partage l'hypoténuse c en deux segments p = ${p} cm et q = ${q} cm (c = p + q = ${c} cm). Calcule, avec le théorème du cathète, le côté b adjacent au segment q. (Arrondis à deux décimales.)`
          : `In einem rechtwinkligen Dreieck teilt die Höhe die Hypotenuse c in die Abschnitte p = ${p} cm und q = ${q} cm (c = p + q = ${c} cm). Berechne mit dem Kathetensatz die Kathete b, die an den Abschnitt q grenzt. (Runde auf zwei Nachkommastellen.)`,
      },
      answer: { value: b },
      solutionSteps: fr
        ? [
            { label: "Théorème du cathète", expression: "b² = q · c" },
            { label: "Substitution", expression: `b² = ${q} · ${c} = ${q * c}` },
            { label: "Racine carrée", expression: `b = √${q * c} ≈ ${b} cm` },
          ]
        : [
            { label: "Kathetensatz", expression: "b² = q · c" },
            { label: "Einsetzen", expression: `b² = ${q} · ${c} = ${q * c}` },
            { label: "Wurzel ziehen", expression: `b = √${q * c} ≈ ${b} cm` },
          ],
    };
  }

  // Tier 5: present the computed leg a (rounded) and the segment p as the
  // "given" quantities, and ask the student to recover c. The ground truth
  // is c = p + q by construction; a is only rounded for display, so a²/p
  // lands close to (not exactly) c -- comfortably within the generic 0.05
  // tolerance for the p, q ranges used here (see tests/unit/generators-m10-ch3-4.test.ts).
  const a = Math.round(Math.sqrt(p * c) * 100) / 100;
  const cFromRoundedA = Math.round(((a * a) / p) * 100) / 100;
  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Dans un triangle rectangle, le théorème du cathète donne a² = p · c. Données : côté a ≈ ${a} cm et segment d'hypoténuse p = ${p} cm. Calcule l'hypoténuse c. (Arrondis à deux décimales.)`
        : `In einem rechtwinkligen Dreieck gilt der Kathetensatz a² = p · c. Gegeben: Kathete a ≈ ${a} cm und Hypotenusenabschnitt p = ${p} cm. Berechne die Hypotenuse c. (Runde auf zwei Nachkommastellen.)`,
    },
    answer: { value: c },
    solutionSteps: fr
      ? [
          { label: "Théorème du cathète", expression: "a² = p · c" },
          { label: "Réarrangement", expression: "c = a² / p" },
          { label: "Substitution", expression: `c ≈ ${a}² / ${p} ≈ ${cFromRoundedA} cm` },
        ]
      : [
          { label: "Kathetensatz", expression: "a² = p · c" },
          { label: "Umstellen", expression: "c = a² / p" },
          { label: "Einsetzen", expression: `c ≈ ${a}² / ${p} ≈ ${cFromRoundedA} cm` },
        ],
  };
}
