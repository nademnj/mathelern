import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Allgemeines Zählprinzip (FOS11 LB5): k independent choices with n1, n2
// (, n3) options each multiply to the total number of combinations.
// Matches content/lessons/grade-11-fos/fos11-kombinatorik-zaehlprinzip.json.

const PAIR_CONTEXTS = [
  { subject: { de: "Outfits", fr: "tenues" }, n1: { de: "Hemden", fr: "chemises" }, n2: { de: "Hosen", fr: "pantalons" } },
  { subject: { de: "Menüs", fr: "menus" }, n1: { de: "Vorspeisen", fr: "entrées" }, n2: { de: "Hauptgerichte", fr: "plats principaux" } },
  { subject: { de: "Varianten", fr: "variantes" }, n1: { de: "Farben", fr: "couleurs" }, n2: { de: "Größen", fr: "tailles" } },
] as const;

const TRIPLE_CONTEXTS = [
  {
    subject: { de: "Menüs", fr: "menus" },
    n1: { de: "Vorspeisen", fr: "entrées" },
    n2: { de: "Hauptgerichte", fr: "plats principaux" },
    n3: { de: "Nachspeisen", fr: "desserts" },
  },
  {
    subject: { de: "Outfits", fr: "tenues" },
    n1: { de: "T-Shirt-Farben", fr: "couleurs de t-shirt" },
    n2: { de: "Größen", fr: "tailles" },
    n3: { de: "Hemdenmuster", fr: "motifs de chemise" },
  },
  {
    subject: { de: "Kombinationen", fr: "combinaisons" },
    n1: { de: "Farben", fr: "couleurs" },
    n2: { de: "Formen", fr: "formes" },
    n3: { de: "Materialien", fr: "matériaux" },
  },
] as const;

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const L = fr ? "fr" : "de";

  if (difficultyTier <= 2) {
    const n1 = rng.int(2, 5);
    const n2 = rng.int(2, 5);
    const ctx = rng.pick(PAIR_CONTEXTS);
    const total = n1 * n2;

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Tu as ${n1} ${ctx.n1.fr} différentes et ${n2} ${ctx.n2.fr} différents. Combien de combinaisons (${ctx.subject.fr}) existe-t-il au total ?`
          : `Du hast ${n1} verschiedene ${ctx.n1[L]} und ${n2} verschiedene ${ctx.n2[L]}. Wie viele verschiedene Kombinationen (${ctx.subject[L]}) gibt es insgesamt?`,
      },
      answer: { value: total },
      solutionSteps: [
        { label: fr ? "Principe de dénombrement" : "Zählprinzip", expression: fr ? "Nombre = n₁ · n₂" : "Anzahl = n₁ · n₂" },
        { label: fr ? "Substitution" : "Einsetzen", expression: `${n1} · ${n2}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${total}` },
      ],
    };
  }

  const n1 = rng.int(2, 4);
  const n2 = rng.int(2, 4);
  const n3 = rng.int(2, 4);
  const ctx = rng.pick(TRIPLE_CONTEXTS);
  const total = n1 * n2 * n3;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Tu as ${n1} ${ctx.n1.fr} différentes, ${n2} ${ctx.n2.fr} différents et ${n3} ${ctx.n3.fr} différents. Combien de combinaisons (${ctx.subject.fr}) existe-t-il au total ?`
        : `Du hast ${n1} verschiedene ${ctx.n1.de}, ${n2} verschiedene ${ctx.n2.de} und ${n3} verschiedene ${ctx.n3.de}. Wie viele verschiedene Kombinationen (${ctx.subject.de}) gibt es insgesamt?`,
    },
    answer: { value: total },
    solutionSteps: [
      { label: fr ? "Principe de dénombrement" : "Zählprinzip", expression: fr ? "Nombre = n₁ · n₂ · n₃" : "Anzahl = n₁ · n₂ · n₃" },
      { label: fr ? "Substitution" : "Einsetzen", expression: `${n1} · ${n2} · ${n3}` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `${total}` },
    ],
  };
}
