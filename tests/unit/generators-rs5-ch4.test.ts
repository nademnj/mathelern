import { describe, expect, it } from "vitest";
import { generate as writtenAddSubGenerator } from "@/lib/generators/writtenAddSubGenerator";
import { generate as orderOfOperationsGenerator } from "@/lib/generators/orderOfOperationsGenerator";
import { generate as multiplyDivideBasicsGenerator } from "@/lib/generators/multiplyDivideBasicsGenerator";
import { generate as writtenMultiplicationGenerator } from "@/lib/generators/writtenMultiplicationGenerator";
import { generate as writtenDivisionGenerator } from "@/lib/generators/writtenDivisionGenerator";
import { generate as powerIntroGenerator } from "@/lib/generators/powerIntroGenerator";
import { generate as basicCombinatoricsGenerator } from "@/lib/generators/basicCombinatoricsGenerator";
import { generate as arithmeticWordProblemGenerator } from "@/lib/generators/arithmeticWordProblemGenerator";

describe("writtenAddSubGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = writtenAddSubGenerator({ difficultyTier: 3, seed: 11 });
    const b = writtenAddSubGenerator({ difficultyTier: 3, seed: 11 });
    expect(a).toEqual(b);
  });

  it("produces a non-negative integer answer at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = writtenAddSubGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe("orderOfOperationsGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = orderOfOperationsGenerator({ difficultyTier: 4, seed: 5 });
    const b = orderOfOperationsGenerator({ difficultyTier: 4, seed: 5 });
    expect(a).toEqual(b);
  });

  it("produces a positive integer answer at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = orderOfOperationsGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("multiplyDivideBasicsGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = multiplyDivideBasicsGenerator({ difficultyTier: 2, seed: 9 });
    const b = multiplyDivideBasicsGenerator({ difficultyTier: 2, seed: 9 });
    expect(a).toEqual(b);
  });

  it("produces a positive integer answer at every tier", () => {
    for (let seed = 0; seed < 150; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = multiplyDivideBasicsGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("writtenMultiplicationGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = writtenMultiplicationGenerator({ difficultyTier: 5, seed: 3 });
    const b = writtenMultiplicationGenerator({ difficultyTier: 5, seed: 3 });
    expect(a).toEqual(b);
  });

  it("produces a positive integer answer at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = writtenMultiplicationGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("writtenDivisionGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = writtenDivisionGenerator({ difficultyTier: 4, seed: 7 });
    const b = writtenDivisionGenerator({ difficultyTier: 4, seed: 7 });
    expect(a).toEqual(b);
  });

  it("tiers 1-3 always divide evenly (numeric answer, no remainder)", () => {
    for (let seed = 0; seed < 150; seed++) {
      for (const tier of [1, 2, 3]) {
        const ex = writtenDivisionGenerator({ difficultyTier: tier, seed });
        expect(ex.question.format).toBe("numeric");
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });

  it("tiers 4-5's text answers (when a remainder occurs) satisfy quotient*divisor+remainder===dividend", () => {
    for (let seed = 0; seed < 150; seed++) {
      for (const tier of [4, 5]) {
        const ex = writtenDivisionGenerator({ difficultyTier: tier, seed });
        if (ex.question.format === "text") {
          const match = ex.answer.text!.match(/^(\d+) Rest (\d+)$/);
          expect(match).not.toBeNull();
          const [, quotientStr, remainderStr] = match!;
          const quotient = Number(quotientStr);
          const remainder = Number(remainderStr);
          const divisorMatch = ex.question.prompt.match(/: (\d+)$/);
          const dividendMatch = ex.question.prompt.match(/mit Rest: (\d+) :/);
          expect(divisorMatch).not.toBeNull();
          expect(dividendMatch).not.toBeNull();
          const divisor = Number(divisorMatch![1]);
          const dividend = Number(dividendMatch![1]);
          expect(quotient * divisor + remainder).toBe(dividend);
          expect(remainder).toBeGreaterThan(0);
          expect(remainder).toBeLessThan(divisor);
        } else {
          expect(Number.isInteger(ex.answer.value)).toBe(true);
        }
      }
    }
  });
});

describe("powerIntroGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = powerIntroGenerator({ difficultyTier: 3, seed: 12 });
    const b = powerIntroGenerator({ difficultyTier: 3, seed: 12 });
    expect(a).toEqual(b);
  });

  it("produces a positive integer power at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = powerIntroGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(1);
      }
    }
  });
});

describe("basicCombinatoricsGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = basicCombinatoricsGenerator({ difficultyTier: 4, seed: 2 });
    const b = basicCombinatoricsGenerator({ difficultyTier: 4, seed: 2 });
    expect(a).toEqual(b);
  });

  it("produces a positive integer answer, and tier >= 4 may use three categories", () => {
    let sawThreeCategories = false;
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = basicCombinatoricsGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
        if (tier >= 4 && ex.solutionSteps[0].expression.includes("3")) sawThreeCategories = true;
      }
    }
    expect(sawThreeCategories).toBe(true);
  });
});

describe("arithmeticWordProblemGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = arithmeticWordProblemGenerator({ difficultyTier: 5, seed: 8 });
    const b = arithmeticWordProblemGenerator({ difficultyTier: 5, seed: 8 });
    expect(a).toEqual(b);
  });

  it("produces a non-negative integer answer at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = arithmeticWordProblemGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
