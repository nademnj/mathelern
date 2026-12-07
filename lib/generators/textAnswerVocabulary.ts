// The generators whose correct answer is itself a natural-language word (not
// a number) compare the student's raw text directly. That breaks the moment
// the question is shown in French: the generator still returns the German
// term as the canonical `answer.text` (grading contract unchanged -- see
// each generator's own comment for exactly which term it returns), but a
// French-displayed question needs a French student answer accepted too.
// This table maps every such term to a locale-independent code and back, so
// isAnswerCorrect() can normalize both sides before comparing, regardless of
// which locale is currently displayed. Verified against the exact strings
// each generator returns (not guessed) -- see curvatureInflectionGenerator,
// secondDerivativeTestGenerator, monotonicityExtremaGenerator,
// functionConceptGenerator, endBehaviorSymmetryGenerator.
//
// Not included: reflectionSymmetryGenerator's answer is a coordinate pair
// like "3|-2" -- locale-agnostic, needs no vocabulary entry.
export const TEXT_ANSWER_VOCABULARY: Record<string, { de: string; fr: string }> = {
  convex: { de: "linksgekrümmt", fr: "convexe" },
  concave: { de: "rechtsgekrümmt", fr: "concave" },
  local_max: { de: "hochpunkt", fr: "maximum local" },
  local_min: { de: "tiefpunkt", fr: "minimum local" },
  axis_symmetric: { de: "achsensymmetrisch", fr: "symétrie axiale" },
  point_symmetric: { de: "punktsymmetrisch", fr: "symétrie centrale" },
  yes: { de: "ja", fr: "oui" },
  no: { de: "nein", fr: "non" },
};

/** The code a given German or French term maps to, or null if it's not in the table. */
export function textAnswerCodeFor(term: string): string | null {
  const normalized = term.trim().toLowerCase();
  for (const [code, { de, fr }] of Object.entries(TEXT_ANSWER_VOCABULARY)) {
    if (de.toLowerCase() === normalized || fr.toLowerCase() === normalized) return code;
  }
  return null;
}
