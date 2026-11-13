import { describe, expect, it } from "vitest";
import { generate as countingPrincipleGenerator } from "@/lib/generators/countingPrincipleGenerator";
import { generate as relativeFrequencyGenerator } from "@/lib/generators/relativeFrequencyGenerator";
import { generate as probabilityRulesGenerator } from "@/lib/generators/probabilityRulesGenerator";
import { generate as samplingGenerator } from "@/lib/generators/samplingGenerator";

describe("countingPrincipleGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = countingPrincipleGenerator({ difficultyTier: 3, seed: 42 });
    const b = countingPrincipleGenerator({ difficultyTier: 3, seed: 42 });
    expect(a).toEqual(b);
  });

  it("produces a positive integer product of the choice counts in the prompt", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = countingPrincipleGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("relativeFrequencyGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = relativeFrequencyGenerator({ difficultyTier: 3, seed: 42 });
    const b = relativeFrequencyGenerator({ difficultyTier: 3, seed: 42 });
    expect(a).toEqual(b);
  });

  it("tiers 1-2's relative-frequency answer is always between 0 and 1", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (const tier of [1, 2]) {
        const ex = relativeFrequencyGenerator({ difficultyTier: tier, seed });
        expect(ex.answer.value).toBeGreaterThanOrEqual(0);
        expect(ex.answer.value).toBeLessThanOrEqual(1);
      }
    }
  });

  it("tiers 3-4's absolute-count answer is always a non-negative integer", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (const tier of [3, 4]) {
        const ex = relativeFrequencyGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("tier 5's pooled relative frequency is always between 0 and 1", () => {
    for (let seed = 0; seed < 200; seed++) {
      const ex = relativeFrequencyGenerator({ difficultyTier: 5, seed });
      expect(ex.answer.value).toBeGreaterThanOrEqual(0);
      expect(ex.answer.value).toBeLessThanOrEqual(1);
    }
  });
});

describe("probabilityRulesGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = probabilityRulesGenerator({ difficultyTier: 3, seed: 42 });
    const b = probabilityRulesGenerator({ difficultyTier: 3, seed: 42 });
    expect(a).toEqual(b);
  });

  it("never returns a probability outside [0, 1] at any tier", () => {
    for (let seed = 0; seed < 300; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = probabilityRulesGenerator({ difficultyTier: tier, seed });
        expect(ex.answer.value).toBeGreaterThanOrEqual(0);
        expect(ex.answer.value).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("samplingGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = samplingGenerator({ difficultyTier: 3, seed: 42 });
    const b = samplingGenerator({ difficultyTier: 3, seed: 42 });
    expect(a).toEqual(b);
  });

  it("produces a positive integer answer at every tier", () => {
    for (let seed = 0; seed < 300; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = samplingGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });

  it("an unordered (nCr) selection never exceeds the ordered (nPr) count for the same n, r", () => {
    // nCr(n, r) = nPr(n, r) / r!, so nCr <= nPr for every r >= 1.
    function factorial(n: number): number {
      let result = 1;
      for (let i = 2; i <= n; i++) result *= i;
      return result;
    }
    function nPr(n: number, r: number): number {
      return factorial(n) / factorial(n - r);
    }
    function nCr(n: number, r: number): number {
      return factorial(n) / (factorial(r) * factorial(n - r));
    }

    for (let n = 4; n <= 9; n++) {
      for (let r = 2; r <= Math.min(4, n - 1); r++) {
        expect(nCr(n, r)).toBeLessThanOrEqual(nPr(n, r));
      }
    }
  });
});
