import { makeRng } from "./prng";
import { makeMonicQuadraticFromRoots, formatQuadratic } from "./mathUtils";
import { t } from "@/lib/i18n/uiStrings";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Normalform <-> Scheitelpunktform (M10 LB7). Tiers 1-2: find d (vertex x).
// Tiers 3-4: find e (vertex y). Tier 5: convert back - expand vertex form
// to normal form and ask for q. All exact via the shared root-based helper.
export function generate({ difficultyTier, seed, locale = "de" }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const { p, q, vertexX, vertexY } = makeMonicQuadraticFromRoots(rng);
  const funcExpr = formatQuadratic(p, q);
  const fr = locale === "fr";
  const formula = t("label.formula", locale);
  const insert = t("label.insert", locale);

  if (difficultyTier <= 2) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne ${funcExpr}. Transforme en forme canonique : quel est d (l'abscisse du sommet) ?`
          : `Gegeben ist ${funcExpr}. Wandle in die Scheitelpunktform um: Wie lautet d (die x-Koordinate des Scheitels)?`,
      },
      answer: { value: vertexX },
      solutionSteps: [
        { label: fr ? "Forme développée" : "Normalform", expression: funcExpr },
        { label: formula, expression: "d = -p / 2" },
        { label: insert, expression: `d = -(${p}) / 2 = ${vertexX}` },
      ],
    };
  }

  if (difficultyTier <= 4) {
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `On donne ${funcExpr}. Quel est e (l'ordonnée du sommet) dans la forme canonique (x - d)² + e ?`
          : `Gegeben ist ${funcExpr}. Wie lautet e (die y-Koordinate des Scheitels) in der Scheitelpunktform (x - d)² + e?`,
      },
      answer: { value: vertexY },
      solutionSteps: [
        { label: fr ? "Forme développée" : "Normalform", expression: funcExpr },
        { label: fr ? "Sommet" : "Scheitelpunkt", expression: `S(${vertexX} | ${vertexY})` },
        { label: fr ? "Forme canonique" : "Scheitelpunktform", expression: `(x - ${vertexX})² + ${vertexY}` },
      ],
    };
  }

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `On donne la forme canonique y = (x - ${vertexX})² + ${vertexY}. Quel est q dans la forme développée y = x² + ${p}x + q ?`
        : `Gegeben ist die Scheitelpunktform y = (x - ${vertexX})² + ${vertexY}. Wie lautet q in der Normalform y = x² + ${p}x + q?`,
    },
    answer: { value: q },
    solutionSteps: [
      { label: fr ? "Forme canonique" : "Scheitelpunktform", expression: `(x - ${vertexX})² + ${vertexY}` },
      { label: fr ? "Développer" : "Ausmultiplizieren", expression: `x² - ${2 * vertexX}x + ${vertexX * vertexX} + ${vertexY}` },
      { label: fr ? "Calculer q" : "q berechnen", expression: `q = ${vertexX}² + ${vertexY} = ${q}` },
    ],
  };
}
