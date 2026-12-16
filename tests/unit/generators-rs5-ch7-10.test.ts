import { describe, expect, it } from "vitest";
import { generate as shapeClassificationGenerator } from "@/lib/generators/shapeClassificationGenerator";
import { generate as circleBasicsGenerator } from "@/lib/generators/circleBasicsGenerator";
import { generate as planeSolidReviewGenerator } from "@/lib/generators/planeSolidReviewGenerator";
import { generate as integerMultiplyDivideGenerator } from "@/lib/generators/integerMultiplyDivideGenerator";
import { generate as coordinateSystemFourQuadrantGenerator } from "@/lib/generators/coordinateSystemFourQuadrantGenerator";
import { generate as integerReviewGenerator } from "@/lib/generators/integerReviewGenerator";
import { generate as teilerVielfacheGenerator } from "@/lib/generators/teilerVielfacheGenerator";
import { generate as primeFactorizationGenerator } from "@/lib/generators/primeFactorizationGenerator";
import { generate as divisibilityReviewGenerator } from "@/lib/generators/divisibilityReviewGenerator";
import { generate as areaUnitConversionGenerator } from "@/lib/generators/areaUnitConversionGenerator";
import { generate as areaWordProblemGenerator } from "@/lib/generators/areaWordProblemGenerator";

const QUADRANT_LABELS = new Set(["I", "II", "III", "IV", "x-Achse", "y-Achse", "Ursprung"]);
const SHAPE_NAMES = new Set([
  "quadrat",
  "rechteck",
  "raute",
  "parallelogramm",
  "trapez",
  "gleichseitiges dreieck",
  "gleichschenkliges dreieck",
  "rechtwinkliges dreieck",
]);

function forEachTierAndSeed(fn: (tier: number, seed: number) => void, seeds = 60) {
  for (let seed = 0; seed < seeds; seed++) {
    for (let tier = 1; tier <= 5; tier++) fn(tier, seed);
  }
}

describe("shapeClassificationGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = shapeClassificationGenerator({ difficultyTier: 3, seed: 5 });
    const b = shapeClassificationGenerator({ difficultyTier: 3, seed: 5 });
    expect(a).toEqual(b);
  });

  it("always returns a known German shape name", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = shapeClassificationGenerator({ difficultyTier: tier, seed });
      expect(SHAPE_NAMES.has(ex.answer.text!)).toBe(true);
    });
  });
});

describe("circleBasicsGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = circleBasicsGenerator({ difficultyTier: 2, seed: 9 });
    const b = circleBasicsGenerator({ difficultyTier: 2, seed: 9 });
    expect(a).toEqual(b);
  });

  it("always produces a positive numeric answer", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = circleBasicsGenerator({ difficultyTier: tier, seed });
      expect(ex.answer.value).toBeGreaterThan(0);
    });
  });
});

describe("planeSolidReviewGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = planeSolidReviewGenerator({ difficultyTier: 4, seed: 1 });
    const b = planeSolidReviewGenerator({ difficultyTier: 4, seed: 1 });
    expect(a).toEqual(b);
  });

  it("produces either a numeric or a text answer", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = planeSolidReviewGenerator({ difficultyTier: tier, seed });
      expect(ex.answer.value !== undefined || ex.answer.text !== undefined).toBe(true);
    });
  });
});

describe("integerMultiplyDivideGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = integerMultiplyDivideGenerator({ difficultyTier: 3, seed: 11 });
    const b = integerMultiplyDivideGenerator({ difficultyTier: 3, seed: 11 });
    expect(a).toEqual(b);
  });

  it("produces an integer answer", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = integerMultiplyDivideGenerator({ difficultyTier: tier, seed });
      expect(Number.isInteger(ex.answer.value)).toBe(true);
    });
  });
});

describe("coordinateSystemFourQuadrantGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = coordinateSystemFourQuadrantGenerator({ difficultyTier: 5, seed: 2 });
    const b = coordinateSystemFourQuadrantGenerator({ difficultyTier: 5, seed: 2 });
    expect(a).toEqual(b);
  });

  it("always returns one of the allowed quadrant/axis labels", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = coordinateSystemFourQuadrantGenerator({ difficultyTier: tier, seed });
      expect(QUADRANT_LABELS.has(ex.answer.text!)).toBe(true);
    });
  });
});

describe("integerReviewGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = integerReviewGenerator({ difficultyTier: 2, seed: 7 });
    const b = integerReviewGenerator({ difficultyTier: 2, seed: 7 });
    expect(a).toEqual(b);
  });

  it("produces a numeric answer", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = integerReviewGenerator({ difficultyTier: tier, seed });
      expect(typeof ex.answer.value).toBe("number");
    });
  });
});

describe("teilerVielfacheGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = teilerVielfacheGenerator({ difficultyTier: 3, seed: 3 });
    const b = teilerVielfacheGenerator({ difficultyTier: 3, seed: 3 });
    expect(a).toEqual(b);
  });

  it("produces either ja/nein or a positive divisor count", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = teilerVielfacheGenerator({ difficultyTier: tier, seed });
      if (ex.answer.text !== undefined) {
        expect(["ja", "nein"]).toContain(ex.answer.text);
      } else {
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    });
  });
});

describe("primeFactorizationGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = primeFactorizationGenerator({ difficultyTier: 4, seed: 6 });
    const b = primeFactorizationGenerator({ difficultyTier: 4, seed: 6 });
    expect(a).toEqual(b);
  });

  it("always reports at least 2 prime factors (a composite number)", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = primeFactorizationGenerator({ difficultyTier: tier, seed });
      expect(ex.answer.value).toBeGreaterThanOrEqual(2);
    });
  });
});

describe("divisibilityReviewGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = divisibilityReviewGenerator({ difficultyTier: 1, seed: 4 });
    const b = divisibilityReviewGenerator({ difficultyTier: 1, seed: 4 });
    expect(a).toEqual(b);
  });

  it("produces either ja/nein or a positive numeric answer", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = divisibilityReviewGenerator({ difficultyTier: tier, seed });
      if (ex.answer.text !== undefined) {
        expect(["ja", "nein"]).toContain(ex.answer.text);
      } else {
        expect(ex.answer.value).toBeGreaterThan(0);
      }
    });
  });
});

describe("areaUnitConversionGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = areaUnitConversionGenerator({ difficultyTier: 5, seed: 8 });
    const b = areaUnitConversionGenerator({ difficultyTier: 5, seed: 8 });
    expect(a).toEqual(b);
  });

  it("produces a positive numeric answer", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = areaUnitConversionGenerator({ difficultyTier: tier, seed });
      expect(ex.answer.value).toBeGreaterThan(0);
    });
  });
});

describe("areaWordProblemGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    const a = areaWordProblemGenerator({ difficultyTier: 4, seed: 10 });
    const b = areaWordProblemGenerator({ difficultyTier: 4, seed: 10 });
    expect(a).toEqual(b);
  });

  it("produces a positive integer answer", () => {
    forEachTierAndSeed((tier, seed) => {
      const ex = areaWordProblemGenerator({ difficultyTier: tier, seed });
      expect(Number.isInteger(ex.answer.value)).toBe(true);
      expect(ex.answer.value).toBeGreaterThan(0);
    });
  });
});
