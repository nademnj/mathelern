import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Clock arithmetic: tiers 1-3 ask for the elapsed minutes between two times
// of day; tiers 4-5 ask for the resulting clock time after adding a duration
// -- answer.text is always a zero-padded "HH:MM" string in that case.
function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);

  if (tier <= 3) {
    const maxGapMinutes = [60, 120, 180][tier - 1];
    const startHour = rng.int(6, 20);
    const startMinute = rng.pick([0, 15, 30, 45]);
    const gap = rng.int(1, maxGapMinutes);
    const startTotal = startHour * 60 + startMinute;
    const endTotal = startTotal + gap;
    const endHour = Math.floor(endTotal / 60) % 24;
    const endMinute = endTotal % 60;

    const startStr = `${pad(startHour)}:${pad(startMinute)}`;
    const endStr = `${pad(endHour)}:${pad(endMinute)}`;

    return {
      question: {
        format: "numeric",
        prompt: `Wie viele Minuten liegen zwischen ${startStr} Uhr und ${endStr} Uhr?`,
      },
      answer: { value: gap },
      solutionSteps: [
        { label: "Startzeit in Minuten", expression: `${startHour} · 60 + ${startMinute} = ${startTotal} min` },
        { label: "Endzeit in Minuten", expression: `${endHour} · 60 + ${endMinute} = ${endTotal} min` },
        { label: "Differenz", expression: `${endTotal} − ${startTotal} = ${gap} min` },
      ],
    };
  }

  const maxDuration = tier === 4 ? 180 : 600;
  const startHour = rng.int(0, 23);
  const startMinute = rng.pick([0, 5, 10, 15, 20, 30, 40, 45, 50]);
  const duration = rng.int(10, maxDuration);
  const startTotal = startHour * 60 + startMinute;
  const endTotal = (startTotal + duration) % (24 * 60);
  const endHour = Math.floor(endTotal / 60);
  const endMinute = endTotal % 60;
  const endStr = `${pad(endHour)}:${pad(endMinute)}`;

  return {
    question: {
      format: "text",
      prompt: `Ein Film beginnt um ${pad(startHour)}:${pad(startMinute)} Uhr und dauert ${duration} Minuten. Um wie viel Uhr ist er zu Ende? (Format HH:MM)`,
    },
    answer: { text: endStr },
    solutionSteps: [
      { label: "Startzeit in Minuten", expression: `${startHour} · 60 + ${startMinute} = ${startTotal} min` },
      { label: "Dauer addieren", expression: `${startTotal} + ${duration} = ${startTotal + duration} min` },
      { label: "Zurück in Uhrzeit (mod 24h)", expression: `${endStr} Uhr` },
    ],
  };
}
