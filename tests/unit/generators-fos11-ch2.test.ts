import { describe, expect, it } from "vitest";
import { generate as derivativeRulesGenerator } from "@/lib/generators/derivativeRulesGenerator";
import { generate as derivativeApplicationGenerator } from "@/lib/generators/derivativeApplicationGenerator";
import { generate as monotonicityExtremaGenerator } from "@/lib/generators/monotonicityExtremaGenerator";
import { generate as curvatureInflectionGenerator } from "@/lib/generators/curvatureInflectionGenerator";
import { generate as secondDerivativeTestGenerator } from "@/lib/generators/secondDerivativeTestGenerator";
import { generate as curveSketchingGenerator } from "@/lib/generators/curveSketchingGenerator";

function checkDeterministic(fn: (args: { difficultyTier: number; seed: number }) => unknown) {
  const a = fn({ difficultyTier: 3, seed: 42 });
  const b = fn({ difficultyTier: 3, seed: 42 });
  expect(a).toEqual(b);
}

describe("derivativeRulesGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(derivativeRulesGenerator);
  });

  it("every tier produces an integer numeric answer", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = derivativeRulesGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });

  it("tier 4 answer matches f'(x0) = 3a·x0² + 2b·x0 + c recomputed from the prompt", () => {
    for (let seed = 0; seed < 200; seed++) {
      const ex = derivativeRulesGenerator({ difficultyTier: 4, seed });
      const match = ex.question.prompt.match(
        /^Gegeben ist f\(x\) = (-?\d+)x³ ([+-]) (\d+)x² ([+-]) (\d+)x ([+-]) (\d+)\. Berechne f'\((-?\d+)\)\.$/
      );
      expect(match).not.toBeNull();
      const [, aStr, bSign, bAbsStr, cSign, cAbsStr, , , x0Str] = match!;
      const a = Number(aStr);
      const b = bSign === "+" ? Number(bAbsStr) : -Number(bAbsStr);
      const c = cSign === "+" ? Number(cAbsStr) : -Number(cAbsStr);
      const x0 = Number(x0Str);
      expect(ex.answer.value).toBe(3 * a * x0 * x0 + 2 * b * x0 + c);
    }
  });
});

describe("derivativeApplicationGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(derivativeApplicationGenerator);
  });

  it("every tier produces an integer numeric answer", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = derivativeApplicationGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });

  it("tiers 4-5 frame the question as a Sachkontext with a non-negative time", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [4, 5]) {
        const ex = derivativeApplicationGenerator({ difficultyTier: tier, seed });
        expect(ex.question.prompt).toContain("Momentangeschwindigkeit");
        const match = ex.question.prompt.match(/t = (\d+) Sekunden/);
        expect(match).not.toBeNull();
        expect(Number(match![1])).toBeGreaterThanOrEqual(1);
      }
    }
  });
});

describe("monotonicityExtremaGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(monotonicityExtremaGenerator);
  });

  it("tier 4 always answers Hochpunkt", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = monotonicityExtremaGenerator({ difficultyTier: 4, seed });
      expect(ex.answer.text).toBe("Hochpunkt");
    }
  });

  it("tier 5 always answers Tiefpunkt", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = monotonicityExtremaGenerator({ difficultyTier: 5, seed });
      expect(ex.answer.text).toBe("Tiefpunkt");
    }
  });

  it("tiers 1-3 produce an integer extremum x-value", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [1, 2, 3]) {
        const ex = monotonicityExtremaGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });
});

describe("curvatureInflectionGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(curvatureInflectionGenerator);
  });

  it("tier 3 always answers linksgekrümmt", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = curvatureInflectionGenerator({ difficultyTier: 3, seed });
      expect(ex.answer.text).toBe("linksgekrümmt");
    }
  });

  it("tier 4 always answers rechtsgekrümmt", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = curvatureInflectionGenerator({ difficultyTier: 4, seed });
      expect(ex.answer.text).toBe("rechtsgekrümmt");
    }
  });

  it("tiers 1-2 and 5 produce an integer numeric answer", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [1, 2, 5]) {
        const ex = curvatureInflectionGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });
});

describe("secondDerivativeTestGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(secondDerivativeTestGenerator);
  });

  it("tiers 1-3 answer exactly one of Hochpunkt/Tiefpunkt, consistent with the sign of f''(x0) in the prompt", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [1, 2, 3]) {
        const ex = secondDerivativeTestGenerator({ difficultyTier: tier, seed });
        expect(["Hochpunkt", "Tiefpunkt"]).toContain(ex.answer.text);
        const match = ex.question.prompt.match(/f''\(x₀\) = (-?\d+)/);
        expect(match).not.toBeNull();
        const v = Number(match![1]);
        expect(ex.answer.text).toBe(v < 0 ? "Hochpunkt" : "Tiefpunkt");
      }
    }
  });

  it("tiers 4-5 always answer ja", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [4, 5]) {
        const ex = secondDerivativeTestGenerator({ difficultyTier: tier, seed });
        expect(ex.answer.text).toBe("ja");
      }
    }
  });
});

describe("curveSketchingGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(curveSketchingGenerator);
  });

  it("tier 1 always answers 3 Nullstellen", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = curveSketchingGenerator({ difficultyTier: 1, seed });
      expect(ex.answer.value).toBe(3);
    }
  });

  it("tier 4 always answers 2 Extrempunkte", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = curveSketchingGenerator({ difficultyTier: 4, seed });
      expect(ex.answer.value).toBe(2);
    }
  });

  it("tier 5 always answers exactly 1 Wendepunkt", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = curveSketchingGenerator({ difficultyTier: 5, seed });
      expect(ex.answer.value).toBe(1);
    }
  });

  it("tiers 2-3 produce an integer numeric answer", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [2, 3]) {
        const ex = curveSketchingGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });
});
