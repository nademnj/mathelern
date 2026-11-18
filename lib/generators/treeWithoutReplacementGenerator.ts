import { makeRng } from "./prng";
import { gcd } from "./mathUtils";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Mehrstufige Zufallsexperimente OHNE Zurücklegen (M10 5.2). An urn with r
// red and b blue balls; drawing twice without replacement shrinks both the
// numerator (if the same color is drawn again) and the denominator for the
// second draw. Tiers 1-2: both red. Tiers 3-4: both blue. Tier 5: one of
// each color, either order (two complementary paths, so the paths add up).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const red = rng.int(2, 6);
  const blue = rng.int(2, 6);
  const total = red + blue;

  const prompt = `Eine Urne enthält ${red} rote und ${blue} blaue Kugeln. Du ziehst zweimal hintereinander, ohne die erste Kugel zurückzulegen.`;

  if (difficultyTier <= 2) {
    const numerator = red * (red - 1);
    const denominator = total * (total - 1);
    const g = gcd(numerator, denominator);
    return {
      question: {
        format: "fraction",
        prompt: `${prompt} Wie groß ist die Wahrscheinlichkeit, dass beide Kugeln rot sind? (Als gekürzter Bruch)`,
      },
      answer: { numerator: numerator / g, denominator: denominator / g },
      solutionSteps: [
        { label: "1. Ziehung: rot", expression: `P(rot) = ${red}/${total}` },
        { label: "2. Ziehung: rot (eine rote Kugel weniger)", expression: `P(rot) = ${red - 1}/${total - 1}` },
        { label: "Pfadregel (multiplizieren)", expression: `P = ${red}/${total} · ${red - 1}/${total - 1}` },
        { label: "Gekürzt", expression: `${numerator / g}/${denominator / g}` },
      ],
    };
  }

  if (difficultyTier <= 4) {
    const numerator = blue * (blue - 1);
    const denominator = total * (total - 1);
    const g = gcd(numerator, denominator);
    return {
      question: {
        format: "fraction",
        prompt: `${prompt} Wie groß ist die Wahrscheinlichkeit, dass beide Kugeln blau sind? (Als gekürzter Bruch)`,
      },
      answer: { numerator: numerator / g, denominator: denominator / g },
      solutionSteps: [
        { label: "1. Ziehung: blau", expression: `P(blau) = ${blue}/${total}` },
        { label: "2. Ziehung: blau (eine blaue Kugel weniger)", expression: `P(blau) = ${blue - 1}/${total - 1}` },
        { label: "Pfadregel (multiplizieren)", expression: `P = ${blue}/${total} · ${blue - 1}/${total - 1}` },
        { label: "Gekürzt", expression: `${numerator / g}/${denominator / g}` },
      ],
    };
  }

  const numerator = 2 * red * blue;
  const denominator = total * (total - 1);
  const g = gcd(numerator, denominator);
  return {
    question: {
      format: "fraction",
      prompt: `${prompt} Wie groß ist die Wahrscheinlichkeit, dass die beiden Kugeln unterschiedliche Farben haben? (Als gekürzter Bruch)`,
    },
    answer: { numerator: numerator / g, denominator: denominator / g },
    solutionSteps: [
      { label: "Pfad 'rot, dann blau'", expression: `P = ${red}/${total} · ${blue}/${total - 1}` },
      { label: "Pfad 'blau, dann rot'", expression: `P = ${blue}/${total} · ${red}/${total - 1}` },
      { label: "Pfade addieren (zwei passende Wege)", expression: `P = 2 · ${red}/${total} · ${blue}/${total - 1}` },
      { label: "Gekürzt", expression: `${numerator / g}/${denominator / g}` },
    ],
  };
}
