import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Light mixed review of chapter 3's skills (place value, rounding, comparing,
// sequences) -- "Natürliche Zahlen: Vermischte Übungen". Self-contained (no
// import of the other chapter-3 generator files) to avoid fragile coupling.
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const mode = rng.pick(["placevalue", "rounding", "compare", "sequence"] as const);
  const maxDigits = [3, 4, 5, 6, 7][Math.min(difficultyTier, 5) - 1];
  const maxVal = Math.pow(10, maxDigits) - 1;

  if (mode === "placevalue") {
    const n = rng.int(Math.pow(10, maxDigits - 1), maxVal);
    const digits = String(n).length;
    const pos = rng.int(0, digits - 1); // 0 = ones place, counted from the right
    const placeValue = Math.pow(10, pos);
    const digit = Math.floor(n / placeValue) % 10;
    const value = digit * placeValue;
    return {
      question: { format: "numeric", prompt: `Welchen Stellenwert hat die Ziffer an der ${placeValue}er-Stelle in der Zahl ${n}?` },
      answer: { value },
      solutionSteps: [
        { label: "Zahl", expression: `${n}` },
        { label: "Ziffer an dieser Stelle", expression: `${digit}` },
        { label: "Stellenwert", expression: `${digit} · ${placeValue} = ${value}` },
      ],
    };
  }

  if (mode === "rounding") {
    const place = [10, 100, 1000, 1000, 10000][Math.min(difficultyTier, 5) - 1];
    const n = rng.int(place, place * 20);
    const rounded = Math.round(n / place) * place;
    return {
      question: { format: "numeric", prompt: `Runde ${n} auf ${place}er.` },
      answer: { value: rounded },
      solutionSteps: [{ label: "Ergebnis", expression: `${rounded}` }],
    };
  }

  if (mode === "compare") {
    const a = rng.int(10, maxVal);
    const b = rng.int(10, maxVal);
    const symbol = a < b ? "<" : a > b ? ">" : "=";
    return {
      question: { format: "text", prompt: `Setze das richtige Zeichen: ${a} __ ${b} (<, > oder =)` },
      answer: { text: symbol },
      solutionSteps: [{ label: "Ergebnis", expression: `${a} ${symbol} ${b}` }],
    };
  }

  // sequence
  const step = rng.int(2, 15);
  const start = rng.int(0, 50);
  const terms = [start, start + step, start + 2 * step, start + 3 * step];
  const next = start + 4 * step;
  return {
    question: { format: "numeric", prompt: `Setze fort: ${terms.join(", ")}, ...?` },
    answer: { value: next },
    solutionSteps: [
      { label: "Schrittweite", expression: `+${step}` },
      { label: "Ergebnis", expression: `${next}` },
    ],
  };
}
