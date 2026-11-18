import { describe, expect, it } from "vitest";
import { generate as compositeSolidGenerator } from "@/lib/generators/compositeSolidGenerator";
import { generate as kathetensatzGenerator } from "@/lib/generators/kathetensatzGenerator";
import { generate as trigRatioGenerator } from "@/lib/generators/trigRatioGenerator";
import { generate as trigWordProblemGenerator } from "@/lib/generators/trigWordProblemGenerator";
import { generate as periodicSineFunctionGenerator } from "@/lib/generators/periodicSineFunctionGenerator";

function checkDeterministic(fn: (args: { difficultyTier: number; seed: number }) => unknown) {
  const a = fn({ difficultyTier: 3, seed: 42 });
  const b = fn({ difficultyTier: 3, seed: 42 });
  expect(a).toEqual(b);
}

describe("compositeSolidGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(compositeSolidGenerator);
  });

  it("tiers 1-3 (volume) and 4-5 (surface) always produce a positive rounded value", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = compositeSolidGenerator({ difficultyTier: tier, seed });
        expect(ex.answer.value).toBeGreaterThan(0);
        // Rounded to 2 decimals.
        expect(Math.round(ex.answer.value! * 100) / 100).toBeCloseTo(ex.answer.value!, 10);
      }
    }
  });

  it("tier 1-3 volume matches the cylinder+hemisphere formula read off the prompt", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 3; tier++) {
        const ex = compositeSolidGenerator({ difficultyTier: tier, seed });
        const match = ex.question.prompt.match(/Radius r = (\d+) m, Höhe h = (\d+) m/);
        expect(match).not.toBeNull();
        const r = Number(match![1]);
        const h = Number(match![2]);
        const expected = Math.round((Math.PI * r * r * h + (2 / 3) * Math.PI * r ** 3) * 100) / 100;
        expect(ex.answer.value).toBeCloseTo(expected, 2);
      }
    }
  });
});

describe("kathetensatzGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(kathetensatzGenerator);
  });

  it("tiers 1-4 satisfy the Kathetensatz relationship within tolerance", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 4; tier++) {
        const ex = kathetensatzGenerator({ difficultyTier: tier, seed });
        const value = ex.answer.value!;
        expect(value).toBeGreaterThan(0);

        if (tier <= 2) {
          const match = ex.question.prompt.match(/p = (\d+) cm und q = (\d+) cm \(c = p \+ q = (\d+) cm\)/);
          expect(match).not.toBeNull();
          const p = Number(match![1]);
          const c = Number(match![3]);
          expect(value).toBeCloseTo(Math.sqrt(p * c), 1);
        } else {
          const match = ex.question.prompt.match(/p = (\d+) cm und q = (\d+) cm \(c = p \+ q = (\d+) cm\)/);
          expect(match).not.toBeNull();
          const q = Number(match![2]);
          const c = Number(match![3]);
          expect(value).toBeCloseTo(Math.sqrt(q * c), 1);
        }
      }
    }
  });

  it("tier 5 recovers c = p + q, consistent with a² / p within tolerance", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = kathetensatzGenerator({ difficultyTier: 5, seed });
      const match = ex.question.prompt.match(/a ≈ (-?[\d.]+) cm und Hypotenusenabschnitt p = (\d+) cm/);
      expect(match).not.toBeNull();
      const a = Number(match![1]);
      const p = Number(match![2]);
      const c = ex.answer.value!;
      expect(Number.isInteger(c)).toBe(true);
      // a is only rounded for display, so a^2/p is a close (not exact) match to c.
      expect(Math.abs((a * a) / p - c)).toBeLessThan(0.05);
    }
  });
});

describe("trigRatioGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(trigRatioGenerator);
  });

  it("tiers 1-4 always produce a finite numeric answer", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 4; tier++) {
        const ex = trigRatioGenerator({ difficultyTier: tier, seed });
        expect(Number.isFinite(ex.answer.value)).toBe(true);
      }
    }
  });

  it("tier 5 always answers an exact nice angle (30, 45, or 60)", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = trigRatioGenerator({ difficultyTier: 5, seed });
      expect([30, 45, 60]).toContain(ex.answer.value);
    }
  });

  it("tiers 3-4 use only nice angles in the prompt", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [3, 4]) {
        const ex = trigRatioGenerator({ difficultyTier: tier, seed });
        const match = ex.question.prompt.match(/α = (\d+)°/);
        expect(match).not.toBeNull();
        expect([30, 45, 60]).toContain(Number(match![1]));
      }
    }
  });
});

describe("trigWordProblemGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(trigWordProblemGenerator);
  });

  it("tiers 1-3 produce a finite positive length", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 3; tier++) {
        const ex = trigWordProblemGenerator({ difficultyTier: tier, seed });
        expect(Number.isFinite(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });

  it("tiers 4-5 always answer an exact nice angle (30, 45, or 60)", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [4, 5]) {
        const ex = trigWordProblemGenerator({ difficultyTier: tier, seed });
        expect([30, 45, 60]).toContain(ex.answer.value);
      }
    }
  });
});

describe("periodicSineFunctionGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(periodicSineFunctionGenerator);
  });

  it("the answer is always exactly one of {0, A, 2A} depending on the tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = periodicSineFunctionGenerator({ difficultyTier: tier, seed });
        const match = ex.question.prompt.match(/Radius A = (\d+) m/);
        expect(match).not.toBeNull();
        const A = Number(match![1]);

        if (tier <= 2) {
          expect(ex.answer.value).toBe(A);
        } else if (tier === 3) {
          expect(ex.answer.value).toBe(2 * A);
        } else if (tier === 4) {
          expect(ex.answer.value).toBe(A);
        } else {
          expect(ex.answer.value).toBe(0);
        }
      }
    }
  });
});
