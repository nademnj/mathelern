import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Realistic word problems combining the four basic operations -- single-step
// at tiers 1-3 (bus/station contexts), two-step at tiers 4-5 (a kiosk
// purchase: total cost, then change) (M5 Kapitel 4.9).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(difficultyTier, 5);

  if (tier <= 3) {
    const scenario = rng.pick(["bus", "bahnhof"] as const);
    if (scenario === "bus") {
      const start = rng.int(20, 60);
      const passengersIn = rng.int(10, 20 + tier * 10);
      const passengersOut = rng.int(5, passengersIn - 2);
      const result = start + passengersIn - passengersOut;
      return {
        question: {
          format: "numeric",
          prompt: `Im Schulbus sitzen ${start} Kinder. An der nächsten Haltestelle steigen ${passengersIn} Kinder ein und ${passengersOut} Kinder aus. Wie viele Kinder sitzen jetzt im Bus?`,
        },
        answer: { value: result },
        solutionSteps: [
          { label: "Einsteigen", expression: `${start} + ${passengersIn} = ${start + passengersIn}` },
          { label: "Aussteigen", expression: `${start + passengersIn} − ${passengersOut} = ${result}` },
        ],
      };
    }
    const trains = rng.int(3, 8);
    const perTrain = rng.int(40, 120);
    const result = trains * perTrain;
    return {
      question: {
        format: "numeric",
        prompt: `Am Bahnhof fahren an einem Vormittag ${trains} Züge ab. In jedem Zug sitzen etwa ${perTrain} Fahrgäste. Wie viele Fahrgäste fahren insgesamt ab?`,
      },
      answer: { value: result },
      solutionSteps: [
        { label: "Malnehmen", expression: `${trains} · ${perTrain}` },
        { label: "Ergebnis", expression: `${result}` },
      ],
    };
  }

  const price1 = rng.int(2, 9);
  const qty1 = rng.int(2, 6);
  const price2 = rng.int(1, 5);
  const qty2 = rng.int(1, 4);
  const cost1 = price1 * qty1;
  const cost2 = price2 * qty2;
  const cost = cost1 + cost2;
  const paid = cost + rng.int(1, 20);
  const change = paid - cost;

  return {
    question: {
      format: "numeric",
      prompt: `Im Bahnhofskiosk kaufst du ${qty1} Fahrkarten zu je ${price1} € und ${qty2} Zeitschriften zu je ${price2} €. Du bezahlst mit einem ${paid}-€-Schein. Wie viel Euro bekommst du zurück?`,
    },
    answer: { value: change },
    solutionSteps: [
      { label: "Kosten Fahrkarten", expression: `${qty1} · ${price1} = ${cost1}` },
      { label: "Kosten Zeitschriften", expression: `${qty2} · ${price2} = ${cost2}` },
      { label: "Gesamtkosten", expression: `${cost1} + ${cost2} = ${cost}` },
      { label: "Rückgeld", expression: `${paid} − ${cost} = ${change}` },
    ],
  };
}
