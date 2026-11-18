import { describe, expect, it } from "vitest";
import { generate as treeWithoutReplacementGenerator } from "@/lib/generators/treeWithoutReplacementGenerator";
import { generate as linearInterceptsGenerator } from "@/lib/generators/linearInterceptsGenerator";
import { generate as binomialFormulaGenerator } from "@/lib/generators/binomialFormulaGenerator";
import { generate as quadraticWordProblemGenerator } from "@/lib/generators/quadraticWordProblemGenerator";
import { generate as quadraticLinearSystemGenerator } from "@/lib/generators/quadraticLinearSystemGenerator";
import { gcd } from "@/lib/generators/mathUtils";

function checkDeterministic(fn: (args: { difficultyTier: number; seed: number }) => unknown) {
  const a = fn({ difficultyTier: 3, seed: 42 });
  const b = fn({ difficultyTier: 3, seed: 42 });
  expect(a).toEqual(b);
}

describe("treeWithoutReplacementGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(treeWithoutReplacementGenerator);
  });

  it("produces the correct reduced-fraction probability (without replacement) at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = treeWithoutReplacementGenerator({ difficultyTier: tier, seed });
        const match = ex.question.prompt.match(/Eine Urne enthält (\d+) rote und (\d+) blaue Kugeln/);
        expect(match).not.toBeNull();
        const red = Number(match![1]);
        const blue = Number(match![2]);
        const total = red + blue;

        let expectedNumerator: number;
        let expectedDenominator: number;
        if (tier <= 2) {
          expectedNumerator = red * (red - 1);
          expectedDenominator = total * (total - 1);
        } else if (tier <= 4) {
          expectedNumerator = blue * (blue - 1);
          expectedDenominator = total * (total - 1);
        } else {
          expectedNumerator = 2 * red * blue;
          expectedDenominator = total * (total - 1);
        }

        const { numerator, denominator } = ex.answer;
        expect(numerator).toBeDefined();
        expect(denominator).toBeDefined();
        // Fraction is fully reduced.
        expect(gcd(numerator!, denominator!)).toBe(1);
        // Cross-multiplication confirms the value matches the expected probability.
        expect(numerator! * expectedDenominator).toBe(expectedNumerator * denominator!);
      }
    }
  });
});

describe("linearInterceptsGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(linearInterceptsGenerator);
  });

  it("tiers 1-2: the answer is exactly the b in the given y = mx + b", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [1, 2]) {
        const ex = linearInterceptsGenerator({ difficultyTier: tier, seed });
        const match = ex.question.prompt.match(/y = (-?\d+)x (\+|-) (\d+)/);
        expect(match).not.toBeNull();
        const [, , sign, absB] = match!;
        const b = sign === "+" ? Number(absB) : -Number(absB);
        expect(ex.answer.value).toBe(b);
      }
    }
  });

  it("tiers 3-4: the answer x satisfies m*x + b = 0", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [3, 4]) {
        const ex = linearInterceptsGenerator({ difficultyTier: tier, seed });
        const match = ex.question.prompt.match(/y = (-?\d+)x (\+|-) (\d+)/);
        expect(match).not.toBeNull();
        const [, mStr, sign, absB] = match!;
        const m = Number(mStr);
        const b = sign === "+" ? Number(absB) : -Number(absB);
        expect(m * ex.answer.value! + b).toBe(0);
      }
    }
  });

  it("tier 5: the answer b satisfies m*xIntercept + b = 0", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = linearInterceptsGenerator({ difficultyTier: 5, seed });
      const match = ex.question.prompt.match(/y = (-?\d+)x \+ b hat die Nullstelle x = (-?\d+)/);
      expect(match).not.toBeNull();
      const [, mStr, xStr] = match!;
      const m = Number(mStr);
      const xIntercept = Number(xStr);
      expect(m * xIntercept + ex.answer.value!).toBe(0);
    }
  });
});

describe("binomialFormulaGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(binomialFormulaGenerator);
  });

  it("produces the correct coefficient/constant for the binomial formula at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = binomialFormulaGenerator({ difficultyTier: tier, seed });

        if (tier <= 2) {
          const match = ex.question.prompt.match(/\(x \+ (\d+)\)²/);
          expect(match).not.toBeNull();
          const k = Number(match![1]);
          expect(ex.answer.value).toBe(2 * k);
        } else if (tier === 3) {
          const match = ex.question.prompt.match(/\(x \+ (\d+)\)²/);
          expect(match).not.toBeNull();
          const k = Number(match![1]);
          expect(ex.answer.value).toBe(k * k);
        } else if (tier === 4) {
          const match = ex.question.prompt.match(/\(x - (\d+)\)²/);
          expect(match).not.toBeNull();
          const k = Number(match![1]);
          expect(ex.answer.value).toBe(-2 * k);
        } else {
          const match = ex.question.prompt.match(/\(x \+ (\d+)\) · \(x - (\d+)\)/);
          expect(match).not.toBeNull();
          const k = Number(match![1]);
          expect(Number(match![2])).toBe(k);
          expect(ex.answer.value).toBe(-(k * k));
        }
      }
    }
  });
});

describe("quadraticWordProblemGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(quadraticWordProblemGenerator);
  });

  it("tiers 1-3: the larger number times (larger-1) equals the given product", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [1, 2, 3]) {
        const ex = quadraticWordProblemGenerator({ difficultyTier: tier, seed });
        const match = ex.question.prompt.match(/ist (\d+)\. Wie/);
        expect(match).not.toBeNull();
        const product = Number(match![1]);
        const larger = ex.answer.value!;
        expect((larger - 1) * larger).toBe(product);
      }
    }
  });

  it("tiers 4-5: the width times (width + d) equals the given area", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (const tier of [4, 5]) {
        const ex = quadraticWordProblemGenerator({ difficultyTier: tier, seed });
        const match = ex.question.prompt.match(/um (\d+) cm länger als breit\. Die Fläche beträgt (\d+) cm²/);
        expect(match).not.toBeNull();
        const d = Number(match![1]);
        const area = Number(match![2]);
        const width = ex.answer.value!;
        expect(width * (width + d)).toBe(area);
      }
    }
  });
});

describe("quadraticLinearSystemGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(quadraticLinearSystemGenerator);
  });

  function parseSystem(prompt: string) {
    const match = prompt.match(
      /y = x² (\+|-) (\d+)x (\+|-) (\d+) und y = (-?\d+)x (\+|-) (\d+)/
    );
    expect(match).not.toBeNull();
    const [, pSign, pAbs, qSign, qAbs, mStr, cSign, cAbs] = match!;
    const p = pSign === "+" ? Number(pAbs) : -Number(pAbs);
    const q = qSign === "+" ? Number(qAbs) : -Number(qAbs);
    const m = Number(mStr);
    const c = cSign === "+" ? Number(cAbs) : -Number(cAbs);
    return { p, q, m, c };
  }

  const EPS = 1e-9;

  it("tiers 1-4: the claimed intersection x gives matching y on both the parabola and the line", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 4; tier++) {
        const ex = quadraticLinearSystemGenerator({ difficultyTier: tier, seed });
        const { p, q, m, c } = parseSystem(ex.question.prompt);
        const x = ex.answer.value!;
        const parabolaY = x * x + p * x + q;
        const lineY = m * x + c;
        expect(Math.abs(parabolaY - lineY)).toBeLessThan(EPS);
      }
    }
  });

  it("tier 5: the claimed y-coordinate matches the line and the parabola at the larger intersection x", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = quadraticLinearSystemGenerator({ difficultyTier: 5, seed });
      const { p, q, m, c } = parseSystem(ex.question.prompt);
      const xStep = ex.solutionSteps.find((s) => s.label === "Größere x-Koordinate")!;
      const xMatch = xStep.expression.match(/x = (-?\d+)/);
      expect(xMatch).not.toBeNull();
      const r2 = Number(xMatch![1]);

      const parabolaY = r2 * r2 + p * r2 + q;
      const lineY = m * r2 + c;
      expect(Math.abs(parabolaY - lineY)).toBeLessThan(EPS);
      expect(Math.abs(ex.answer.value! - lineY)).toBeLessThan(EPS);
    }
  });
});
