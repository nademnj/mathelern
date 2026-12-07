import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Funktionsbegriff (FOS11 1.1): what a function is and how to evaluate one.
// Tiers 1-2 evaluate a linear function, tier 3 a simple shifted parabola,
// tier 4 probes the domain gap of a rational function, and tier 5 tests the
// definition of "function" itself on a small x/y relation.
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  if (difficultyTier === 1 || difficultyTier === 2) {
    const m = rng.pick([-3, -2, -1, 1, 2, 3] as const);
    const t = difficultyTier === 1 ? rng.int(-8, 8) : rng.int(-10, 10);
    const x0 = difficultyTier === 1 ? rng.int(-5, 5) : rng.int(-6, 6);
    const result = m * x0 + t;
    const funcExpr = `f(x) = ${m}x ${t >= 0 ? "+" : "-"} ${Math.abs(t)}`;

    return {
      question: {
        format: "numeric",
        prompt: fr ? `On donne ${funcExpr}. Calcule f(${x0}).` : `Gegeben ist ${funcExpr}. Berechne f(${x0}).`,
      },
      answer: { value: result },
      solutionSteps: [
        { label: fr ? "Équation de la fonction" : "Funktionsgleichung", expression: funcExpr },
        {
          label: fr ? "Substitution" : "Einsetzen",
          expression: `f(${x0}) = ${m} · ${x0} ${t >= 0 ? "+" : "-"} ${Math.abs(t)}`,
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `f(${x0}) = ${result}` },
      ],
    };
  }

  if (difficultyTier === 3) {
    const c = rng.int(-5, 5);
    const x0 = rng.int(-4, 4);
    const result = x0 * x0 + c;
    const funcExpr = `f(x) = x² ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`;

    return {
      question: {
        format: "numeric",
        prompt: fr ? `On donne ${funcExpr}. Calcule f(${x0}).` : `Gegeben ist ${funcExpr}. Berechne f(${x0}).`,
      },
      answer: { value: result },
      solutionSteps: [
        { label: fr ? "Équation de la fonction" : "Funktionsgleichung", expression: funcExpr },
        {
          label: fr ? "Substitution" : "Einsetzen",
          expression: `f(${x0}) = ${x0}² ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`,
        },
        { label: fr ? "Résultat" : "Ergebnis", expression: `f(${x0}) = ${result}` },
      ],
    };
  }

  if (difficultyTier === 4) {
    const a = rng.int(-5, 5);
    const k = rng.pick([2, 3] as const);

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Pour quelle valeur de x la fonction f(x) = ${k}/(x - ${a}) n'est-elle PAS définie ?`
          : `Für welchen x-Wert ist die Funktion f(x) = ${k}/(x - ${a}) NICHT definiert?`,
      },
      answer: { value: a },
      solutionSteps: [
        {
          label: fr ? "Domaine de définition" : "Definitionslücke",
          expression: fr ? `Le dénominateur ne doit pas être 0 : x - ${a} ≠ 0` : `Der Nenner darf nicht 0 sein: x - ${a} ≠ 0`,
        },
        { label: fr ? "Résoudre" : "Auflösen", expression: `x ≠ ${a}` },
        {
          label: fr ? "Résultat" : "Ergebnis",
          expression: fr ? `La fonction n'est pas définie en x = ${a}` : `Die Funktion ist bei x = ${a} nicht definiert`,
        },
      ],
    };
  }

  // Tier 5: decide whether a small relation of 4 pairs is a function.
  const isFunction = rng.next() < 0.5;
  const xs = [1, 2, 3, 4];
  let ys: number[];

  if (isFunction) {
    ys = xs.map(() => rng.int(1, 9));
  } else {
    const dupFrom = rng.int(0, 3);
    let dupTo = rng.int(0, 3);
    while (dupTo === dupFrom) dupTo = rng.int(0, 3);
    xs[dupTo] = xs[dupFrom];
    ys = xs.map(() => rng.int(1, 9));
    while (ys[dupTo] === ys[dupFrom]) ys[dupTo] = rng.int(1, 9);
  }

  const pairs = xs.map((x, i) => `(${x}|${ys[i]})`).join(", ");
  // answer.text is ALWAYS the German canonical term, regardless of locale --
  // grading normalizes "ja"/"oui" and "nein"/"non" via textAnswerVocabulary.ts.
  const answerText = isFunction ? "ja" : "nein";

  return {
    question: {
      format: "text",
      prompt: fr
        ? `La correspondance suivante est-elle une fonction ? ${pairs}`
        : `Ist die folgende Zuordnung eine Funktion? ${pairs}`,
    },
    answer: { text: answerText },
    solutionSteps: [
      {
        label: fr ? "Définition" : "Definition",
        expression: fr
          ? "Une correspondance est une fonction si et seulement si chaque valeur de x est associée à exactement une valeur de y"
          : "Eine Zuordnung ist genau dann eine Funktion, wenn jedem x-Wert genau ein y-Wert zugeordnet ist",
      },
      { label: fr ? "Vérification" : "Prüfung", expression: fr ? `Valeurs de x : ${xs.join(", ")}` : `x-Werte: ${xs.join(", ")}` },
      { label: fr ? "Résultat" : "Ergebnis", expression: fr ? (isFunction ? "oui" : "non") : answerText },
    ],
  };
}
