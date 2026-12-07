import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Absolute vs. relative Häufigkeit (FOS11 3.2.1): h = k/n, and its inverse
// k = h*n, plus a tier-5 pooled-sample variant.

const SAMPLE_SIZES = [10, 20, 25, 40, 50] as const;
const CLEAN_SHARES = [0.1, 0.2, 0.25, 0.4, 0.5, 0.6, 0.75, 0.8] as const;

// Picks (n, h) such that k = h * n is an exact integer.
function pickCleanPair(rng: ReturnType<typeof makeRng>): { n: number; h: number; k: number } {
  for (let attempt = 0; attempt < 20; attempt++) {
    const n = rng.pick(SAMPLE_SIZES);
    const h = rng.pick(CLEAN_SHARES);
    const k = h * n;
    if (Number.isInteger(k)) return { n, h, k };
  }
  // Guaranteed fallback (n = 20, h = 0.5 always divides evenly: k = 10).
  return { n: 20, h: 0.5, k: 10 };
}

export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";

  if (difficultyTier <= 2) {
    const { n, k } = pickCleanPair(rng);
    const h = k / n;

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Sur n = ${n} essais, un événement s'est produit k = ${k} fois. Quelle est la fréquence relative (sous forme décimale) ?`
          : `Bei n = ${n} Versuchen trat ein Ereignis k = ${k} mal auf. Wie groß ist die relative Häufigkeit (als Dezimalzahl)?`,
      },
      answer: { value: h },
      solutionSteps: [
        { label: fr ? "Formule" : "Formel", expression: "h = k / n" },
        { label: fr ? "Substitution" : "Einsetzen", expression: `${k} / ${n}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${h}` },
      ],
    };
  }

  if (difficultyTier <= 4) {
    const { n, h, k } = pickCleanPair(rng);

    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Sur n = ${n} essais, la fréquence relative était h = ${h}. Combien de fois (en valeur absolue) l'événement s'est-il produit ?`
          : `Bei n = ${n} Versuchen betrug die relative Häufigkeit h = ${h}. Wie oft (absolut) trat das Ereignis auf?`,
      },
      answer: { value: k },
      solutionSteps: [
        { label: fr ? "Formule (réarrangée)" : "Formel (umgestellt)", expression: "k = h · n" },
        { label: fr ? "Substitution" : "Einsetzen", expression: `${h} · ${n}` },
        { label: fr ? "Résultat" : "Ergebnis", expression: `${k}` },
      ],
    };
  }

  const n1 = rng.pick([20, 40, 50] as const);
  const k1 = rng.int(2, Math.floor(n1 / 2));
  const n2 = rng.pick([20, 40, 50] as const);
  const k2 = rng.int(2, Math.floor(n2 / 2));
  const totalN = n1 + n2;
  const totalK = k1 + k2;
  const h = totalK / totalN;

  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Après ${n1} essais, k₁ = ${k1} succès ont été observés. Après ${n2} essais supplémentaires, k₂ = ${k2} succès de plus s'y sont ajoutés. Quelle est la fréquence relative sur TOUS les essais réunis ?`
        : `Nach ${n1} Versuchen traten k₁ = ${k1} Treffer auf. Nach weiteren ${n2} Versuchen kamen k₂ = ${k2} weitere Treffer hinzu. Wie groß ist die relative Häufigkeit über ALLE Versuche zusammen?`,
    },
    answer: { value: h },
    solutionSteps: [
      { label: fr ? "Formule" : "Formel", expression: "h = (k₁ + k₂) / (n₁ + n₂)" },
      { label: fr ? "Substitution" : "Einsetzen", expression: `(${k1} + ${k2}) / (${n1} + ${n2})` },
      { label: fr ? "Résultat" : "Ergebnis", expression: `${totalK} / ${totalN} = ${h}` },
    ],
  };
}
