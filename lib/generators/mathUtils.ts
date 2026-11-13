export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

export interface MonicQuadratic {
  r1: number;
  r2: number;
  /** y = x^2 + p·x + q */
  p: number;
  q: number;
  /** Vertex is always an integer point since r1/r2 share parity. */
  vertexX: number;
  vertexY: number;
}

/**
 * Picks two integer roots of the same parity (so the vertex x-coordinate
 * (r1+r2)/2 is always a whole number) and builds the monic quadratic
 * y = x^2 + px + q that has exactly those roots. Shared by every generator
 * that needs a quadratic with clean, non-irrational roots/vertex.
 */
export function makeMonicQuadraticFromRoots(
  rng: { int(min: number, max: number): number },
  range: { min: number; max: number } = { min: -6, max: 6 }
): MonicQuadratic {
  const r1 = rng.int(range.min, range.max);
  let r2 = rng.int(range.min, range.max);
  while (r2 === r1 || (r2 - r1) % 2 !== 0) r2 = rng.int(range.min, range.max);
  const p = -(r1 + r2);
  const q = r1 * r2;
  const vertexX = (r1 + r2) / 2;
  const vertexY = vertexX * vertexX + p * vertexX + q;
  return { r1, r2, p, q, vertexX, vertexY };
}

export function formatQuadratic(p: number, q: number): string {
  return `y = x² ${p >= 0 ? "+" : "-"} ${Math.abs(p)}x ${q >= 0 ? "+" : "-"} ${Math.abs(q)}`;
}

export interface MonicCubic {
  r1: number;
  r2: number;
  r3: number;
  /** y = x^3 + a·x^2 + b·x + c */
  a: number;
  b: number;
  c: number;
}

/**
 * Picks three small distinct integer roots and builds the monic cubic
 * y = x^3 + a·x^2 + b·x + c = (x-r1)(x-r2)(x-r3) that has exactly those
 * roots. Used by the ganzrationale-Funktionen-höheren-Grades generators
 * (FOS11 1.4.x) so every "find the roots / sketch the graph" question has
 * clean integer roots by construction, never an irrational or decimal one.
 */
export function makeMonicCubicFromRoots(
  rng: { int(min: number, max: number): number },
  range: { min: number; max: number } = { min: -4, max: 4 }
): MonicCubic {
  const r1 = rng.int(range.min, range.max);
  let r2 = rng.int(range.min, range.max);
  while (r2 === r1) r2 = rng.int(range.min, range.max);
  let r3 = rng.int(range.min, range.max);
  while (r3 === r1 || r3 === r2) r3 = rng.int(range.min, range.max);
  const a = -(r1 + r2 + r3);
  const b = r1 * r2 + r1 * r3 + r2 * r3;
  const c = -(r1 * r2 * r3);
  return { r1, r2, r3, a, b, c };
}

export function formatCubic(a: number, b: number, c: number): string {
  return `y = x³ ${a >= 0 ? "+" : "-"} ${Math.abs(a)}x² ${b >= 0 ? "+" : "-"} ${Math.abs(b)}x ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`;
}
