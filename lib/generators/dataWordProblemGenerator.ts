import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

const CONTEXTS = [
  { subject: "Noten in der Mathearbeit", unit: "Schüler", categories: ["Note 1", "Note 2", "Note 3"] },
  { subject: "Verkaufte Eissorten", unit: "Kugeln", categories: ["Vanille", "Schokolade", "Erdbeere"] },
  { subject: "Punkte in drei Spielen", unit: "Punkte", categories: ["Spiel 1", "Spiel 2", "Spiel 3"] },
] as const;

// Word-problem applications of chapter 2's data skills: total, missing
// category, or a clean-dividing average -- "Daten auswerten: Sachaufgaben".
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const context = rng.pick(CONTEXTS);
  const maxVal = [10, 15, 20, 30, 40][Math.min(difficultyTier, 5) - 1];
  const mode = rng.pick(["total", "missing", "average"] as const);

  if (mode === "total") {
    const counts = context.categories.map(() => rng.int(2, maxVal));
    const total = counts.reduce((s, c) => s + c, 0);
    const rows = context.categories.map((c, i) => `${c}: ${counts[i]}`).join(", ");
    return {
      question: { format: "numeric", prompt: `Bei „${context.subject}" wurden gezählt: ${rows}. Wie viele ${context.unit} sind das insgesamt?` },
      answer: { value: total },
      solutionSteps: [
        { label: "Werte", expression: rows },
        { label: "Addieren", expression: counts.join(" + ") },
        { label: "Ergebnis", expression: `${total}` },
      ],
    };
  }

  if (mode === "missing") {
    const counts = context.categories.map(() => rng.int(2, maxVal));
    const knownSum = counts.reduce((s, c) => s + c, 0);
    const missing = rng.int(2, maxVal);
    const total = knownSum + missing;
    const knownRows = context.categories.map((c, i) => `${c}: ${counts[i]}`).join(", ");
    return {
      question: {
        format: "numeric",
        prompt: `Bei „${context.subject}" wurden insgesamt ${total} ${context.unit} gezählt. Davon: ${knownRows}. Eine weitere Kategorie fehlt noch in der Liste -- wie viele ${context.unit} fehlen?`,
      },
      answer: { value: missing },
      solutionSteps: [
        { label: "Bekannte Werte addieren", expression: counts.join(" + ") },
        { label: "Von Gesamtzahl abziehen", expression: `${total} - ${knownSum}` },
        { label: "Ergebnis", expression: `${missing}` },
      ],
    };
  }

  // average -- construct values that divide evenly
  const n = context.categories.length;
  const avg = rng.int(3, maxVal);
  const spread = Math.max(1, Math.floor(avg * 0.5));
  const counts: number[] = [];
  let remaining = avg * n;
  for (let i = 0; i < n - 1; i++) {
    const v = Math.max(1, avg + rng.int(-spread, spread));
    counts.push(v);
    remaining -= v;
  }
  counts.push(remaining);
  const safeCounts = counts.every((c) => c > 0) ? counts : context.categories.map(() => avg);
  const rows = context.categories.map((c, i) => `${c}: ${safeCounts[i]}`).join(", ");
  const sum = safeCounts.reduce((s, c) => s + c, 0);
  return {
    question: { format: "numeric", prompt: `Bei „${context.subject}" wurden gezählt: ${rows}. Wie groß ist der Durchschnitt (das arithmetische Mittel)?` },
    answer: { value: sum / n },
    solutionSteps: [
      { label: "Werte addieren", expression: `${safeCounts.join(" + ")} = ${sum}` },
      { label: "Durch Anzahl teilen", expression: `${sum} : ${n}` },
      { label: "Ergebnis", expression: `${sum / n}` },
    ],
  };
}
