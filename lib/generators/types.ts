import type { Locale } from "@/lib/i18n/types";
import { textAnswerCodeFor } from "./textAnswerVocabulary";

export interface GeneratedQuestion {
  prompt: string;
  format: "numeric" | "fraction" | "text";
}

export interface GeneratedAnswer {
  value?: number;
  numerator?: number;
  denominator?: number;
  text?: string;
}

export interface SolutionStep {
  label: string;
  expression: string;
}

export interface GeneratedExercise {
  question: GeneratedQuestion;
  answer: GeneratedAnswer;
  solutionSteps: SolutionStep[];
}

// `locale` is optional and only M10/FOS11 generators branch on it -- every
// other generator ignores the field and keeps returning German, so this is
// additive and doesn't touch generators outside that scope.
export type GeneratorArgs = { difficultyTier: number; seed: number; locale?: Locale };
export type GeneratorFn = (args: GeneratorArgs) => GeneratedExercise;

/** True if a submitted answer matches the generated answer (loose numeric tolerance). */
export function isAnswerCorrect(submitted: GeneratedAnswer, expected: GeneratedAnswer): boolean {
  if (expected.numerator !== undefined && expected.denominator !== undefined) {
    return submitted.numerator === expected.numerator && submitted.denominator === expected.denominator;
  }
  if (expected.value !== undefined) {
    // Wide enough to absorb a student's own pi/calculator rounding (e.g.
    // sphereGenerator's surface/volume answers) without weakening exact
    // integer checks in any meaningful way.
    return typeof submitted.value === "number" && Math.abs(submitted.value - expected.value) < 0.05;
  }
  if (expected.text !== undefined) {
    const submittedText = submitted.text?.trim().toLowerCase() ?? "";
    const expectedText = expected.text.trim().toLowerCase();
    if (submittedText === expectedText) return true;
    // Accept the matching term in either language (e.g. a French-typed
    // "convexe" for a German-canonical "linksgekrümmt" answer) regardless of
    // which locale the question is currently displayed in.
    const submittedCode = textAnswerCodeFor(submittedText);
    const expectedCode = textAnswerCodeFor(expectedText);
    return submittedCode !== null && submittedCode === expectedCode;
  }
  return false;
}
