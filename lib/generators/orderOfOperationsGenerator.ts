import { makeRng } from "./prng";
import type { Rng } from "./prng";
import type { GeneratedExercise, GeneratorArgs, SolutionStep } from "./types";

interface Built {
  prompt: string;
  result: number;
  steps: SolutionStep[];
}

// Tier 1: Punkt-vor-Strich, no brackets, 2 operators.
function tier1(rng: Rng): Built {
  const a = rng.int(2, 20);
  const b = rng.int(2, 12);
  const c = rng.int(2, 12);
  const multFirst = rng.next() < 0.5;
  if (multFirst) {
    const product = b * c;
    const result = a + product;
    return {
      prompt: `${a} + ${b} · ${c}`,
      result,
      steps: [
        { label: "Punkt vor Strich", expression: `${b} · ${c} = ${product}` },
        { label: "Dann addieren", expression: `${a} + ${product} = ${result}` },
      ],
    };
  }
  const product = a * b;
  const result = product + c;
  return {
    prompt: `${a} · ${b} + ${c}`,
    result,
    steps: [
      { label: "Punkt vor Strich", expression: `${a} · ${b} = ${product}` },
      { label: "Dann addieren", expression: `${product} + ${c} = ${result}` },
    ],
  };
}

// Tier 2: one bracket overriding Punkt-vor-Strich precedence.
function tier2(rng: Rng): Built {
  const useSubtraction = rng.next() < 0.5;
  const c = rng.int(2, 12);
  let a: number;
  let b: number;
  let inner: number;
  if (useSubtraction) {
    a = rng.int(10, 30);
    b = rng.int(2, a - 1);
    inner = a - b;
  } else {
    a = rng.int(2, 20);
    b = rng.int(2, 20);
    inner = a + b;
  }
  const op = useSubtraction ? "−" : "+";
  const result = inner * c;
  return {
    prompt: `(${a} ${op} ${b}) · ${c}`,
    result,
    steps: [
      { label: "Klammer zuerst", expression: `${a} ${op} ${b} = ${inner}` },
      { label: "Dann multiplizieren", expression: `${inner} · ${c} = ${result}` },
    ],
  };
}

// Tier 3: two independent Punkt-vor-Strich terms combined -- 3 operators, no brackets.
function tier3(rng: Rng): Built {
  const a = rng.int(2, 12);
  const b = rng.int(2, 12);
  const c = rng.int(2, 12);
  let d = rng.int(2, 12);
  const p1 = a * b;
  let p2 = c * d;
  const useSubtraction = rng.next() < 0.5;
  // Avoid a trivial "0" result when the two products happen to tie.
  if (useSubtraction && p1 === p2) {
    d = d < 12 ? d + 1 : d - 1;
    p2 = c * d;
  }
  if (useSubtraction) {
    const [big, small, bigExpr, smallExpr] =
      p1 >= p2 ? [p1, p2, `${a} · ${b}`, `${c} · ${d}`] : [p2, p1, `${c} · ${d}`, `${a} · ${b}`];
    const result = big - small;
    return {
      prompt: `${bigExpr} − ${smallExpr}`,
      result,
      steps: [
        { label: "Punkt vor Strich (beide Seiten)", expression: `${bigExpr} = ${big}, ${smallExpr} = ${small}` },
        { label: "Dann subtrahieren", expression: `${big} − ${small} = ${result}` },
      ],
    };
  }
  const result = p1 + p2;
  return {
    prompt: `${a} · ${b} + ${c} · ${d}`,
    result,
    steps: [
      { label: "Punkt vor Strich (beide Seiten)", expression: `${a} · ${b} = ${p1}, ${c} · ${d} = ${p2}` },
      { label: "Dann addieren", expression: `${p1} + ${p2} = ${result}` },
    ],
  };
}

// Tier 4: bracket, then Punkt-vor-Strich, then a final subtraction -- 3 nested steps.
function tier4(rng: Rng): Built {
  const a = rng.int(2, 12);
  const b = rng.int(2, 12);
  const c = rng.int(2, 9);
  const bracketSum = a + b;
  const term1 = bracketSum * c;
  const d = rng.int(1, Math.max(1, term1 - 1));
  const result = term1 - d;
  return {
    prompt: `(${a} + ${b}) · ${c} − ${d}`,
    result,
    steps: [
      { label: "Klammer zuerst", expression: `${a} + ${b} = ${bracketSum}` },
      { label: "Dann Punkt vor Strich", expression: `${bracketSum} · ${c} = ${term1}` },
      { label: "Zuletzt subtrahieren", expression: `${term1} − ${d} = ${result}` },
    ],
  };
}

// Tier 5: two brackets multiplied together -- the most complex precedence case.
function tier5(rng: Rng): Built {
  const a = rng.int(2, 12);
  const b = rng.int(2, 12);
  const c = rng.int(5, 15);
  const d = rng.int(2, c - 1);
  const left = a + b;
  const right = c - d;
  const result = left * right;
  return {
    prompt: `(${a} + ${b}) · (${c} − ${d})`,
    result,
    steps: [
      { label: "Erste Klammer", expression: `${a} + ${b} = ${left}` },
      { label: "Zweite Klammer", expression: `${c} − ${d} = ${right}` },
      { label: "Dann multiplizieren", expression: `${left} · ${right} = ${result}` },
    ],
  };
}

const BUILDERS = [tier1, tier2, tier3, tier4, tier5];

// Klammern + Punkt-vor-Strich precedence, and "vorteilhaft rechnen" grouping --
// each tier adds a layer of precedence complexity (M5 Kapitel 4.3).
export function generate({ difficultyTier, seed }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const tier = Math.min(Math.max(difficultyTier, 1), 5);
  const built = BUILDERS[tier - 1](rng);

  return {
    question: { format: "numeric", prompt: `Berechne: ${built.prompt}` },
    answer: { value: built.result },
    solutionSteps: built.steps,
  };
}
