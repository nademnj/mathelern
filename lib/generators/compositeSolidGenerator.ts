import { makeRng } from "./prng";
import type { GeneratedExercise, GeneratorArgs } from "./types";

// Composite solid: a cylinder with a hemisphere of the same radius on top
// (M10 3.2) -- framed as a grain silo. Results involve pi so they're rounded
// to 2 decimals, within the generic 0.05 answer tolerance. Tiers 1-3 ask for
// the volume (cylinder + hemisphere), tiers 4-5 for the surface area
// (cylinder lateral + cylinder base circle + hemisphere's curved surface --
// no bottom hemisphere circle, since it's covered by the cylinder top, and
// no top cylinder circle, since it's covered by the hemisphere).
export function generate({ difficultyTier, seed, locale }: GeneratorArgs): GeneratedExercise {
  const rng = makeRng(seed);
  const fr = locale === "fr";
  const r = rng.int(2, 6);
  const h = rng.int(3, 10);

  if (difficultyTier <= 3) {
    const cylinderVolume = Math.PI * r * r * h;
    const hemisphereVolume = (2 / 3) * Math.PI * r ** 3;
    const volume = Math.round((cylinderVolume + hemisphereVolume) * 100) / 100;
    return {
      question: {
        format: "numeric",
        prompt: fr
          ? `Un silo est formé d'un cylindre (rayon r = ${r} m, hauteur h = ${h} m) surmonté d'une demi-sphère (même rayon r). Quel est le volume du silo ? (Arrondis à deux décimales, π ≈ 3,14159)`
          : `Ein Silo besteht aus einem Zylinder (Radius r = ${r} m, Höhe h = ${h} m) mit einer aufgesetzten Halbkugel (gleicher Radius r). Wie groß ist das Volumen des Silos? (Runde auf zwei Nachkommastellen, π ≈ 3,14159)`,
      },
      answer: { value: volume },
      solutionSteps: fr
        ? [
            { label: "Volume du cylindre", expression: `V_cylindre = π · r² · h = π · ${r}² · ${h}` },
            { label: "Volume de la demi-sphère", expression: `V_demi-sphère = (2/3) · π · r³ = (2/3) · π · ${r}³` },
            { label: "Somme", expression: `V = V_cylindre + V_demi-sphère ≈ ${volume} m³` },
          ]
        : [
            { label: "Zylindervolumen", expression: `V_Zylinder = π · r² · h = π · ${r}² · ${h}` },
            { label: "Halbkugelvolumen", expression: `V_Halbkugel = (2/3) · π · r³ = (2/3) · π · ${r}³` },
            { label: "Summe", expression: `V = V_Zylinder + V_Halbkugel ≈ ${volume} m³` },
          ],
    };
  }

  const lateral = 2 * Math.PI * r * h;
  const baseCircle = Math.PI * r * r;
  const hemisphereSurface = 2 * Math.PI * r * r;
  const surface = Math.round((lateral + baseCircle + hemisphereSurface) * 100) / 100;
  return {
    question: {
      format: "numeric",
      prompt: fr
        ? `Un silo est formé d'un cylindre (rayon r = ${r} m, hauteur h = ${h} m) surmonté d'une demi-sphère (même rayon r). Quelle est l'aire totale du silo (surface latérale du cylindre + base + surface courbe de la demi-sphère, sans couvercle car recouvert par la demi-sphère) ? (Arrondis à deux décimales, π ≈ 3,14159)`
        : `Ein Silo besteht aus einem Zylinder (Radius r = ${r} m, Höhe h = ${h} m) mit einer aufgesetzten Halbkugel (gleicher Radius r). Wie groß ist die Oberfläche des Silos (Zylindermantel + Boden + gewölbte Halbkugelfläche, kein Deckel, da von der Halbkugel bedeckt)? (Runde auf zwei Nachkommastellen, π ≈ 3,14159)`,
    },
    answer: { value: surface },
    solutionSteps: fr
      ? [
          { label: "Surface latérale", expression: `M = 2 · π · r · h = 2 · π · ${r} · ${h}` },
          { label: "Base", expression: `A_base = π · r² = π · ${r}²` },
          { label: "Surface de la demi-sphère", expression: `A_demi-sphère = 2 · π · r² = 2 · π · ${r}²` },
          { label: "Somme", expression: `A = M + A_base + A_demi-sphère ≈ ${surface} m²` },
        ]
      : [
          { label: "Zylindermantel", expression: `M = 2 · π · r · h = 2 · π · ${r} · ${h}` },
          { label: "Boden", expression: `A_Boden = π · r² = π · ${r}²` },
          { label: "Halbkugelfläche", expression: `A_Halbkugel = 2 · π · r² = 2 · π · ${r}²` },
          { label: "Summe", expression: `O = M + A_Boden + A_Halbkugel ≈ ${surface} m²` },
        ],
  };
}
