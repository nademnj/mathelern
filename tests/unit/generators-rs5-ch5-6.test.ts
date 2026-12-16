import { describe, expect, it } from "vitest";
import { generate as timeArithmeticGenerator } from "@/lib/generators/timeArithmeticGenerator";
import { generate as directProportionBasicGenerator } from "@/lib/generators/directProportionBasicGenerator";
import { generate as scaleMapGenerator } from "@/lib/generators/scaleMapGenerator";
import { generate as fermiEstimationGenerator } from "@/lib/generators/fermiEstimationGenerator";
import { generate as lineSegmentGenerator } from "@/lib/generators/lineSegmentGenerator";
import { generate as perpendicularParallelGenerator } from "@/lib/generators/perpendicularParallelGenerator";
import { generate as coordinateSystemBasicGenerator } from "@/lib/generators/coordinateSystemBasicGenerator";
import { generate as angleRelationshipsGenerator } from "@/lib/generators/angleRelationshipsGenerator";
import { generate as basicGeometryReviewGenerator } from "@/lib/generators/basicGeometryReviewGenerator";

function checkDeterministic(fn: (args: { difficultyTier: number; seed: number }) => unknown) {
  for (const tier of [1, 2, 3, 4, 5]) {
    for (const seed of [0, 1, 42, 999]) {
      const a = fn({ difficultyTier: tier, seed });
      const b = fn({ difficultyTier: tier, seed });
      expect(a).toEqual(b);
    }
  }
}

describe("timeArithmeticGenerator", () => {
  it("is deterministic for a given seed and tier", () => checkDeterministic(timeArithmeticGenerator));

  it("tiers 1-3 produce a positive numeric minute gap", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [1, 2, 3]) {
        const ex = timeArithmeticGenerator({ difficultyTier: tier, seed });
        expect(ex.question.format).toBe("numeric");
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });

  it("tiers 4-5 produce a zero-padded HH:MM text answer", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [4, 5]) {
        const ex = timeArithmeticGenerator({ difficultyTier: tier, seed });
        expect(ex.question.format).toBe("text");
        expect(ex.answer.text).toMatch(/^\d{2}:\d{2}$/);
        const [h, m] = ex.answer.text!.split(":").map(Number);
        expect(h).toBeGreaterThanOrEqual(0);
        expect(h).toBeLessThan(24);
        expect(m).toBeGreaterThanOrEqual(0);
        expect(m).toBeLessThan(60);
      }
    }
  });
});

describe("directProportionBasicGenerator", () => {
  it("is deterministic for a given seed and tier", () => checkDeterministic(directProportionBasicGenerator));

  it("always produces an exact whole-number answer", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = directProportionBasicGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("scaleMapGenerator", () => {
  it("is deterministic for a given seed and tier", () => checkDeterministic(scaleMapGenerator));

  it("produces a positive numeric answer", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = scaleMapGenerator({ difficultyTier: tier, seed });
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("fermiEstimationGenerator", () => {
  it("is deterministic for a given seed and tier", () => checkDeterministic(fermiEstimationGenerator));

  it("produces a positive integer answer", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = fermiEstimationGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("lineSegmentGenerator", () => {
  it("is deterministic for a given seed and tier", () => checkDeterministic(lineSegmentGenerator));

  it("produces a positive integer distance", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = lineSegmentGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    }
  });
});

describe("perpendicularParallelGenerator", () => {
  it("is deterministic for a given seed and tier", () => checkDeterministic(perpendicularParallelGenerator));

  it("answer text is always one of the three allowed classifications", () => {
    const allowed = new Set(["senkrecht", "parallel", "weder parallel noch senkrecht"]);
    for (let seed = 0; seed < 300; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = perpendicularParallelGenerator({ difficultyTier: tier, seed });
        expect(ex.question.format).toBe("text");
        expect(allowed.has(ex.answer.text!)).toBe(true);
      }
    }
  });
});

describe("coordinateSystemBasicGenerator", () => {
  it("is deterministic for a given seed and tier", () => checkDeterministic(coordinateSystemBasicGenerator));

  it("produces a non-negative integer answer", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = coordinateSystemBasicGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe("angleRelationshipsGenerator", () => {
  it("is deterministic for a given seed and tier", () => checkDeterministic(angleRelationshipsGenerator));

  it("produces an angle strictly between 0 and 180 degrees", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = angleRelationshipsGenerator({ difficultyTier: tier, seed });
        expect(ex.answer.value).toBeGreaterThan(0);
        expect(ex.answer.value).toBeLessThan(180);
      }
    }
  });
});

describe("basicGeometryReviewGenerator", () => {
  it("is deterministic for a given seed and tier", () => checkDeterministic(basicGeometryReviewGenerator));

  it("always produces a numeric answer", () => {
    for (let seed = 0; seed < 200; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = basicGeometryReviewGenerator({ difficultyTier: tier, seed });
        expect(ex.question.format).toBe("numeric");
        expect(typeof ex.answer.value).toBe("number");
      }
    }
  });
});
