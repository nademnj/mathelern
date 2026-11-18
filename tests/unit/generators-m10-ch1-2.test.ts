import { describe, expect, it } from "vitest";
import { generate as powersRootsGenerator } from "@/lib/generators/powersRootsGenerator";
import { generate as wurzelGesetzeGenerator } from "@/lib/generators/wurzelGesetzeGenerator";
import { generate as growthComparisonGenerator } from "@/lib/generators/growthComparisonGenerator";
import { generate as exponentialGrowthGenerator } from "@/lib/generators/exponentialGrowthGenerator";
import { generate as exponentialDecayGenerator } from "@/lib/generators/exponentialDecayGenerator";

function checkDeterministic(fn: (args: { difficultyTier: number; seed: number }) => unknown) {
  const a = fn({ difficultyTier: 3, seed: 42 });
  const b = fn({ difficultyTier: 3, seed: 42 });
  expect(a).toEqual(b);
}

describe("powersRootsGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(powersRootsGenerator);
  });

  it("tier 1: a^m · a^n = a^(m+n), integer result", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = powersRootsGenerator({ difficultyTier: 1, seed });
      const match = ex.question.prompt.match(/Vereinfache und berechne: (\d+)\^(\d+) · \d+\^(\d+)/);
      expect(match).not.toBeNull();
      const [, baseStr, mStr, nStr] = match!;
      const base = Number(baseStr);
      const m = Number(mStr);
      const n = Number(nStr);
      expect(Number.isInteger(ex.answer.value)).toBe(true);
      expect(ex.answer.value).toBe(base ** (m + n));
    }
  });

  it("tier 2: a^m ÷ a^n = a^(m-n), integer result", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = powersRootsGenerator({ difficultyTier: 2, seed });
      const match = ex.question.prompt.match(/Vereinfache und berechne: (\d+)\^(\d+) ÷ \d+\^(\d+)/);
      expect(match).not.toBeNull();
      const [, baseStr, mStr, nStr] = match!;
      const base = Number(baseStr);
      const m = Number(mStr);
      const n = Number(nStr);
      expect(m).toBeGreaterThan(n);
      expect(ex.answer.value).toBe(base ** (m - n));
    }
  });

  it("tier 3: (a^m)^n = a^(m·n), integer result", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = powersRootsGenerator({ difficultyTier: 3, seed });
      const match = ex.question.prompt.match(/\((\d+)\^(\d+)\)\^(\d+)/);
      expect(match).not.toBeNull();
      const [, baseStr, mStr, nStr] = match!;
      const base = Number(baseStr);
      const m = Number(mStr);
      const n = Number(nStr);
      expect(ex.answer.value).toBe(base ** (m * n));
    }
  });

  it("tier 4: a^m · b^m = (a·b)^m, integer result", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = powersRootsGenerator({ difficultyTier: 4, seed });
      const match = ex.question.prompt.match(/Vereinfache und berechne: (\d+)\^(\d+) · (\d+)\^\d+/);
      expect(match).not.toBeNull();
      const [, aStr, mStr, bStr] = match!;
      const a = Number(aStr);
      const m = Number(mStr);
      const b = Number(bStr);
      expect(ex.answer.value).toBe((a * b) ** m);
    }
  });

  it("tier 5: a^(-n) as a fraction 1/a^n", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = powersRootsGenerator({ difficultyTier: 5, seed });
      const match = ex.question.prompt.match(/Vereinfache als Bruch: (\d+)\^\(-(\d+)\)/);
      expect(match).not.toBeNull();
      const [, baseStr, nStr] = match!;
      const base = Number(baseStr);
      const n = Number(nStr);
      expect(ex.answer.numerator).toBe(1);
      expect(ex.answer.denominator).toBe(base ** n);
    }
  });
});

describe("wurzelGesetzeGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(wurzelGesetzeGenerator);
  });

  it("tier 1: answer squared equals the radicand", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = wurzelGesetzeGenerator({ difficultyTier: 1, seed });
      const match = ex.question.prompt.match(/√(\d+)/);
      expect(match).not.toBeNull();
      const radicand = Number(match![1]);
      expect(ex.answer.value! * ex.answer.value!).toBe(radicand);
    }
  });

  it("tier 2: answer cubed equals the radicand", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = wurzelGesetzeGenerator({ difficultyTier: 2, seed });
      const match = ex.question.prompt.match(/3√(\d+)/);
      expect(match).not.toBeNull();
      const radicand = Number(match![1]);
      expect(ex.answer.value! ** 3).toBe(radicand);
    }
  });

  it("tier 3: answer^n equals the radicand for n in {2,3,4}", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = wurzelGesetzeGenerator({ difficultyTier: 3, seed });
      const match = ex.question.prompt.match(/die (\d)-te Wurzel aus (\d+)/);
      expect(match).not.toBeNull();
      const n = Number(match![1]);
      const radicand = Number(match![2]);
      expect([2, 3, 4]).toContain(n);
      expect(ex.answer.value! ** n).toBe(radicand);
    }
  });

  it("tier 4: answer*answer*b === a (√a·√b = √(a·b))", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = wurzelGesetzeGenerator({ difficultyTier: 4, seed });
      const match = ex.question.prompt.match(/√(\d+) · √(\d+)/);
      expect(match).not.toBeNull();
      const a = Number(match![1]);
      const b = Number(match![2]);
      const result = ex.answer.value!;
      expect(result * result).toBe(a * b);
    }
  });

  it("tier 5: answer*answer*b === a (√a÷√b = √(a/b))", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = wurzelGesetzeGenerator({ difficultyTier: 5, seed });
      const match = ex.question.prompt.match(/√(\d+) ÷ √(\d+)/);
      expect(match).not.toBeNull();
      const a = Number(match![1]);
      const b = Number(match![2]);
      const result = ex.answer.value!;
      expect(result * result * b).toBe(a);
    }
  });
});

describe("growthComparisonGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(growthComparisonGenerator);
  });

  it("the exponential value always exceeds the linear value, and the answer is their positive difference", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = growthComparisonGenerator({ difficultyTier: tier, seed });
        const linearStep = ex.solutionSteps.find((s) => s.label === "Linearer Wert")!;
        const expStep = ex.solutionSteps.find((s) => s.label === "Exponentieller Wert")!;
        const linearValue = Number(linearStep.expression.split("=")[1].trim());
        const exponentialValue = Number(expStep.expression.split("=")[1].trim());
        expect(exponentialValue).toBeGreaterThan(linearValue);
        expect(ex.answer.value).toBe(exponentialValue - linearValue);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("exponentialGrowthGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(exponentialGrowthGenerator);
  });

  it("answer equals K0 · (1+p/100)^n rounded to 2 decimals", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = exponentialGrowthGenerator({ difficultyTier: tier, seed });
        const einsetzenStep = ex.solutionSteps.find((s) => s.label === "Einsetzen")!;
        const match = einsetzenStep.expression.match(/K_\d+ = (\d+) · \(1 \+ (\d+)\/100\)\^(\d+)/);
        expect(match).not.toBeNull();
        const [, k0Str, pStr, nStr] = match!;
        const K0 = Number(k0Str);
        const p = Number(pStr);
        const n = Number(nStr);
        const expected = Math.round(K0 * (1 + p / 100) ** n * 100) / 100;
        expect(ex.answer.value).toBeCloseTo(expected, 2);
        expect(n).toBe(tier);
      }
    }
  });
});

describe("exponentialDecayGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(exponentialDecayGenerator);
  });

  it("tiers 1-3: answer equals K0 · (1-p/100)^n rounded to 2 decimals", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 3; tier++) {
        const ex = exponentialDecayGenerator({ difficultyTier: tier, seed });
        const einsetzenStep = ex.solutionSteps.find((s) => s.label === "Einsetzen")!;
        const match = einsetzenStep.expression.match(/K_\d+ = (\d+) · \(1 - (\d+)\/100\)\^(\d+)/);
        expect(match).not.toBeNull();
        const [, k0Str, pStr, nStr] = match!;
        const K0 = Number(k0Str);
        const p = Number(pStr);
        const n = Number(nStr);
        const expected = Math.round(K0 * (1 - p / 100) ** n * 100) / 100;
        expect(ex.answer.value).toBeCloseTo(expected, 2);
      }
    }
  });

  it("tiers 4-5: N0 is divisible by 2^k and the answer is the exact quotient", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 4; tier <= 5; tier++) {
        const ex = exponentialDecayGenerator({ difficultyTier: tier, seed });
        const formulaStep = ex.solutionSteps.find((s) => s.label === "Formel")!;
        const match = formulaStep.expression.match(/N = N0 · \(1\/2\)\^k = (\d+) · \(1\/2\)\^(\d+)/);
        expect(match).not.toBeNull();
        const [, n0Str, kStr] = match!;
        const N0 = Number(n0Str);
        const k = Number(kStr);
        expect(N0 % 2 ** k).toBe(0);
        expect(ex.answer.value).toBe(N0 / 2 ** k);
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });
});
