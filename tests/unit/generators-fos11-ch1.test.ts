import { describe, expect, it } from "vitest";
import { generate as functionConceptGenerator } from "@/lib/generators/functionConceptGenerator";
import { generate as linearGraphGenerator } from "@/lib/generators/linearGraphGenerator";
import { generate as lineIntersectionGenerator } from "@/lib/generators/lineIntersectionGenerator";
import { generate as linearParameterGenerator } from "@/lib/generators/linearParameterGenerator";
import { generate as quadraticGraphGenerator } from "@/lib/generators/quadraticGraphGenerator";
import { generate as quadraticInequalityGenerator } from "@/lib/generators/quadraticInequalityGenerator";
import { generate as quadraticParameterGenerator } from "@/lib/generators/quadraticParameterGenerator";
import { generate as higherDegreeGraphGenerator } from "@/lib/generators/higherDegreeGraphGenerator";
import { generate as higherDegreeRootsGenerator } from "@/lib/generators/higherDegreeRootsGenerator";
import { generate as higherDegreeInequalityGenerator } from "@/lib/generators/higherDegreeInequalityGenerator";

function checkDeterministic(fn: (args: { difficultyTier: number; seed: number }) => unknown) {
  const a = fn({ difficultyTier: 3, seed: 42 });
  const b = fn({ difficultyTier: 3, seed: 42 });
  expect(a).toEqual(b);
}

describe("functionConceptGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(functionConceptGenerator);
  });

  it("tier 4 always answers the domain gap a of k/(x-a)", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = functionConceptGenerator({ difficultyTier: 4, seed });
      expect(Number.isInteger(ex.answer.value)).toBe(true);
      expect(ex.question.prompt).toContain("NICHT definiert");
    }
  });

  it("tier 5 answers exactly 'ja' or 'nein'", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = functionConceptGenerator({ difficultyTier: 5, seed });
      expect(["ja", "nein"]).toContain(ex.answer.text);
    }
  });
});

describe("linearGraphGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(linearGraphGenerator);
  });

  it("produces an integer answer at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = linearGraphGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });
});

describe("lineIntersectionGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(lineIntersectionGenerator);
  });

  it("odd tiers ask for x, even tiers ask for y, always an integer", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = lineIntersectionGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        const expectsX = tier % 2 === 1;
        expect(ex.question.prompt.startsWith(`Berechne die ${expectsX ? "x" : "y"}-Koordinate`)).toBe(true);
      }
    }
  });
});

describe("linearParameterGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(linearParameterGenerator);
  });

  it("the returned parameter a is a non-zero integer", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = linearParameterGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
        expect(ex.answer.value).not.toBe(0);
      }
    }
  });
});

describe("quadraticGraphGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(quadraticGraphGenerator);
  });

  it("produces an integer answer at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = quadraticGraphGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });
});

describe("quadraticInequalityGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(quadraticInequalityGenerator);
  });

  it("the answer is always one of the two roots named in the solution steps", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = quadraticInequalityGenerator({ difficultyTier: tier, seed });
        const rootsStep = ex.solutionSteps.find((s) => s.label === "Nullstellen")!;
        const match = rootsStep.expression.match(/x₁ = (-?\d+), x₂ = (-?\d+)/);
        expect(match).not.toBeNull();
        const [, x1, x2] = match!;
        expect([Number(x1), Number(x2)]).toContain(ex.answer.value);
      }
    }
  });
});

describe("quadraticParameterGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(quadraticParameterGenerator);
  });

  it("tiers 1-4 produce a k that gives x0 as a genuine zero of x² + px + k", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 4; tier++) {
        const ex = quadraticParameterGenerator({ difficultyTier: tier, seed });
        const match = ex.question.prompt.match(/y = x² (\+|-) (\d+)x \+ k eine Nullstelle bei x = (-?\d+)/);
        expect(match).not.toBeNull();
        const [, sign, pAbsStr, x0Str] = match!;
        const p = (sign === "-" ? -1 : 1) * Number(pAbsStr);
        const x0 = Number(x0Str);
        const k = ex.answer.value!;
        expect(x0 * x0 + p * x0 + k).toBe(0);
      }
    }
  });

  it("tier 5 produces k = p^2 / 4 for an even p (double root)", () => {
    for (let seed = 0; seed < 100; seed++) {
      const ex = quadraticParameterGenerator({ difficultyTier: 5, seed });
      const match = ex.question.prompt.match(/y = x² \+ (-?\d+)x \+ k/);
      expect(match).not.toBeNull();
      const p = Number(match![1]);
      expect(ex.answer.value).toBe((p * p) / 4);
    }
  });
});

describe("higherDegreeGraphGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(higherDegreeGraphGenerator);
  });

  it("produces an integer answer at every tier", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = higherDegreeGraphGenerator({ difficultyTier: tier, seed });
        expect(Number.isInteger(ex.answer.value)).toBe(true);
      }
    }
  });
});

describe("higherDegreeRootsGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(higherDegreeRootsGenerator);
  });

  it("the answer is always the maximum of the three generated roots", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = higherDegreeRootsGenerator({ difficultyTier: tier, seed });
        const allRootsStep = ex.solutionSteps.find((s) => s.label === "Alle Nullstellen")!;
        const roots = allRootsStep.expression.split(",").map((s) => Number(s.trim()));
        expect(roots.length).toBe(3);
        expect(ex.answer.value).toBe(Math.max(...roots));
      }
    }
  });
});

describe("higherDegreeInequalityGenerator", () => {
  it("is deterministic for a given seed and tier", () => {
    checkDeterministic(higherDegreeInequalityGenerator);
  });

  it("the answer is always the smallest or the largest of the three roots", () => {
    for (let seed = 0; seed < 100; seed++) {
      for (let tier = 1; tier <= 5; tier++) {
        const ex = higherDegreeInequalityGenerator({ difficultyTier: tier, seed });
        const rootsStep = ex.solutionSteps.find((s) => s.label === "Nullstellen")!;
        const match = rootsStep.expression.match(/x₁ = (-?\d+), x₂ = (-?\d+), x₃ = (-?\d+)/);
        expect(match).not.toBeNull();
        const roots = [Number(match![1]), Number(match![2]), Number(match![3])];
        expect([Math.min(...roots), Math.max(...roots)]).toContain(ex.answer.value);
      }
    }
  });
});
