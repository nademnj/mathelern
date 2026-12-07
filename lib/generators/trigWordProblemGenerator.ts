import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Applied trigonometry word problems (M10 4.2). Dedicated generator for
// ms10-trigonometrie-sachaufgaben, which used to share trigRatioGenerator
// with ms10-sinus-kosinus-tangens (a confusing mix of direct-ratio and
// applied content on both topics). Covers ladder-against-wall,
// tree-and-shadow, and ramp-incline scenes, all built on the same
// tan(Winkel) = Gegenkathete / Ankathete relationship with different flavor
// text and variable names.
//
// Tiers 1-3: given the angle (always 30°/45°/60°, so the exact tan value is
// known) and one length, compute the other length, rounded to 2 decimals
// (generic ±0.05 tolerance). Tiers 4-5: the same triangle is built backward
// from one of those nice angles, then the angle (not a length) is asked
// for, so the answer is always an exact degree value.
const EXACT_TAN: Record<number, number> = {
  30: 1 / Math.sqrt(3),
  45: 1,
  60: Math.sqrt(3),
};

const TEMPLATES = [
  {
    knownLabel: "Abstand der Leiterfüße zur Wand",
    unknownLabel: "Höhe an der Wand",
    knownLabelFr: "distance entre le pied de l'échelle et le mur",
    unknownLabelFr: "hauteur atteinte sur le mur",
    lengthPrompt: (angle: number, known: number) =>
      `Eine Leiter lehnt im Winkel von ${angle}° an einer Wand. Der Abstand der Leiterfüße zur Wand beträgt ${known} m. Wie hoch reicht die Leiter an der Wand? (Runde auf zwei Nachkommastellen.)`,
    lengthPromptFr: (angle: number, known: number) =>
      `Une échelle est appuyée contre un mur avec un angle de ${angle}°. La distance entre le pied de l'échelle et le mur est de ${known} m. À quelle hauteur l'échelle touche-t-elle le mur ? (Arrondis à deux décimales.)`,
    anglePrompt: (known: number, unknown: number) =>
      `Eine Leiter lehnt an einer Wand. Der Abstand der Leiterfüße zur Wand beträgt ${known} m, die Leiter reicht ${unknown} m hoch an der Wand. In welchem Winkel α (in Grad) lehnt die Leiter an der Wand?`,
    anglePromptFr: (known: number, unknown: number) =>
      `Une échelle est appuyée contre un mur. La distance entre le pied de l'échelle et le mur est de ${known} m, et l'échelle touche le mur à ${unknown} m de hauteur. Quel angle α (en degrés) l'échelle forme-t-elle avec le mur ?`,
  },
  {
    knownLabel: "Schattenlänge",
    unknownLabel: "Baumhöhe",
    knownLabelFr: "longueur de l'ombre",
    unknownLabelFr: "hauteur de l'arbre",
    lengthPrompt: (angle: number, known: number) =>
      `Die Sonne steht im Winkel von ${angle}° über dem Horizont. Ein Baum wirft einen Schatten von ${known} m Länge. Wie hoch ist der Baum? (Runde auf zwei Nachkommastellen.)`,
    lengthPromptFr: (angle: number, known: number) =>
      `Le soleil est à ${angle}° au-dessus de l'horizon. Un arbre projette une ombre de ${known} m de long. Quelle est la hauteur de l'arbre ? (Arrondis à deux décimales.)`,
    anglePrompt: (known: number, unknown: number) =>
      `Ein Baum ist ${unknown} m hoch und wirft einen Schatten von ${known} m Länge. In welchem Winkel α (in Grad) steht die Sonne über dem Horizont?`,
    anglePromptFr: (known: number, unknown: number) =>
      `Un arbre mesure ${unknown} m de haut et projette une ombre de ${known} m de long. À quel angle α (en degrés) le soleil est-il au-dessus de l'horizon ?`,
  },
  {
    knownLabel: "waagrechte Grundlinie der Rampe",
    unknownLabel: "Höhe der Rampe",
    knownLabelFr: "base horizontale de la rampe",
    unknownLabelFr: "hauteur de la rampe",
    lengthPrompt: (angle: number, known: number) =>
      `Eine Rampe steigt im Winkel von ${angle}° an. Die waagrechte Grundlinie der Rampe ist ${known} m lang. Wie hoch ist das obere Ende der Rampe? (Runde auf zwei Nachkommastellen.)`,
    lengthPromptFr: (angle: number, known: number) =>
      `Une rampe monte avec un angle de ${angle}°. Sa base horizontale mesure ${known} m. Quelle est la hauteur de l'extrémité supérieure de la rampe ? (Arrondis à deux décimales.)`,
    anglePrompt: (known: number, unknown: number) =>
      `Eine Rampe hat eine waagrechte Grundlinie von ${known} m und eine Höhe von ${unknown} m. In welchem Winkel α (in Grad) steigt die Rampe an?`,
    anglePromptFr: (known: number, unknown: number) =>
      `Une rampe a une base horizontale de ${known} m et une hauteur de ${unknown} m. Avec quel angle α (en degrés) la rampe monte-t-elle ?`,
  },
] as const;

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const template = rng.pick(TEMPLATES);
  const angle = rng.pick([30, 45, 60] as const);
  const known = rng.int(3, 12);
  const unknown = Math.round(known * EXACT_TAN[angle] * 100) / 100;

  if (difficultyTier <= 3) {
    return {
      question: {
        format: "numeric",
        prompt: fr ? template.lengthPromptFr(angle, known) : template.lengthPrompt(angle, known),
      },
      answer: { value: unknown },
      solutionSteps: fr
        ? [
            { label: "Approche", expression: "tan(angle) = côté opposé / côté adjacent" },
            { label: "Réarrangement", expression: `${template.unknownLabelFr} = ${template.knownLabelFr} · tan(angle)` },
            { label: "Substitution", expression: `${known} · tan(${angle}°) ≈ ${unknown}` },
          ]
        : [
            { label: "Ansatz", expression: "tan(Winkel) = Gegenkathete / Ankathete" },
            { label: "Umstellen", expression: `${template.unknownLabel} = ${template.knownLabel} · tan(Winkel)` },
            { label: "Einsetzen", expression: `${known} · tan(${angle}°) ≈ ${unknown}` },
          ],
    };
  }

  return {
    question: {
      format: "numeric",
      prompt: fr ? template.anglePromptFr(known, unknown) : template.anglePrompt(known, unknown),
    },
    answer: { value: angle },
    solutionSteps: fr
      ? [
          { label: "Approche", expression: "tan(angle) = côté opposé / côté adjacent" },
          { label: "Substitution", expression: `tan(angle) ≈ ${unknown} / ${known}` },
          { label: "Résultat", expression: `angle = ${angle}°` },
        ]
      : [
          { label: "Ansatz", expression: "tan(Winkel) = Gegenkathete / Ankathete" },
          { label: "Einsetzen", expression: `tan(Winkel) ≈ ${unknown} / ${known}` },
          { label: "Ergebnis", expression: `Winkel = ${angle}°` },
        ],
  };
}
