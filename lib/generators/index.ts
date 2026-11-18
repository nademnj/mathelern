import { generate as fractionsGenerator } from "./fractionsGenerator";
import { generate as decimalsGenerator } from "./decimalsGenerator";
import { generate as geometryAreaGenerator } from "./geometryAreaGenerator";
import { generate as placeValueGenerator } from "./placeValueGenerator";
import { generate as linearEquationGenerator } from "./linearEquationGenerator";
import { generate as powersRootsGenerator } from "./powersRootsGenerator";
import { generate as logarithmGenerator } from "./logarithmGenerator";
import { generate as exponentialGrowthGenerator } from "./exponentialGrowthGenerator";
import { generate as similarityGenerator } from "./similarityGenerator";
import { generate as strahlensatzGenerator } from "./strahlensatzGenerator";
import { generate as rightTriangleTheoremsGenerator } from "./rightTriangleTheoremsGenerator";
import { generate as trigRatioGenerator } from "./trigRatioGenerator";
import { generate as unitCircleGenerator } from "./unitCircleGenerator";
import { generate as sphereGenerator } from "./sphereGenerator";
import { generate as treeProbabilityGenerator } from "./treeProbabilityGenerator";
import { generate as combinatoricsGenerator } from "./combinatoricsGenerator";
import { generate as linearFunctionFromPointsGenerator } from "./linearFunctionFromPointsGenerator";
import { generate as quadraticEquationGenerator } from "./quadraticEquationGenerator";
import { generate as fractionEquationGenerator } from "./fractionEquationGenerator";
import { generate as vertexFormConversionGenerator } from "./vertexFormConversionGenerator";
import { generate as endBehaviorSymmetryGenerator } from "./endBehaviorSymmetryGenerator";
import { generate as functionFromZerosGenerator } from "./functionFromZerosGenerator";
import { generate as differenceQuotientGenerator } from "./differenceQuotientGenerator";
import { generate as derivativeSlopeGenerator } from "./derivativeSlopeGenerator";
import { generate as limitGenerator } from "./limitGenerator";
import { generate as sampleSpaceGenerator } from "./sampleSpaceGenerator";
import { generate as setOperationsGenerator } from "./setOperationsGenerator";
import { generate as contingencyTableGenerator } from "./contingencyTableGenerator";
import { generate as laplaceProbabilityGenerator } from "./laplaceProbabilityGenerator";
import { generate as conditionalProbabilityGenerator } from "./conditionalProbabilityGenerator";
import { generate as integerOperationsGenerator } from "./integerOperationsGenerator";
import { generate as divisibilityGenerator } from "./divisibilityGenerator";
import { generate as angleBasicsGenerator } from "./angleBasicsGenerator";
import { generate as solidPropertiesGenerator } from "./solidPropertiesGenerator";
import { generate as unitConversionGenerator } from "./unitConversionGenerator";
import { generate as dataReadingGenerator } from "./dataReadingGenerator";
import { generate as basicArithmeticGenerator } from "./basicArithmeticGenerator";
import { generate as fractionArithmeticGenerator } from "./fractionArithmeticGenerator";
import { generate as rationalNumberGenerator } from "./rationalNumberGenerator";
import { generate as percentageGenerator } from "./percentageGenerator";
import { generate as reflectionSymmetryGenerator } from "./reflectionSymmetryGenerator";
import { generate as polygonAreaGenerator } from "./polygonAreaGenerator";
import { generate as cuboidSurfaceVolumeGenerator } from "./cuboidSurfaceVolumeGenerator";
import { generate as termEvaluationGenerator } from "./termEvaluationGenerator";
import { generate as directProportionGenerator } from "./directProportionGenerator";
import { generate as functionConceptGenerator } from "./functionConceptGenerator";
import { generate as linearGraphGenerator } from "./linearGraphGenerator";
import { generate as lineIntersectionGenerator } from "./lineIntersectionGenerator";
import { generate as linearParameterGenerator } from "./linearParameterGenerator";
import { generate as quadraticGraphGenerator } from "./quadraticGraphGenerator";
import { generate as quadraticInequalityGenerator } from "./quadraticInequalityGenerator";
import { generate as quadraticParameterGenerator } from "./quadraticParameterGenerator";
import { generate as higherDegreeGraphGenerator } from "./higherDegreeGraphGenerator";
import { generate as higherDegreeRootsGenerator } from "./higherDegreeRootsGenerator";
import { generate as higherDegreeInequalityGenerator } from "./higherDegreeInequalityGenerator";
import { generate as derivativeRulesGenerator } from "./derivativeRulesGenerator";
import { generate as derivativeApplicationGenerator } from "./derivativeApplicationGenerator";
import { generate as monotonicityExtremaGenerator } from "./monotonicityExtremaGenerator";
import { generate as curvatureInflectionGenerator } from "./curvatureInflectionGenerator";
import { generate as secondDerivativeTestGenerator } from "./secondDerivativeTestGenerator";
import { generate as curveSketchingGenerator } from "./curveSketchingGenerator";
import { generate as relativeFrequencyGenerator } from "./relativeFrequencyGenerator";
import { generate as probabilityRulesGenerator } from "./probabilityRulesGenerator";
import { generate as countingPrincipleGenerator } from "./countingPrincipleGenerator";
import { generate as samplingGenerator } from "./samplingGenerator";
import { generate as wurzelGesetzeGenerator } from "./wurzelGesetzeGenerator";
import { generate as growthComparisonGenerator } from "./growthComparisonGenerator";
import { generate as exponentialDecayGenerator } from "./exponentialDecayGenerator";
import { generate as compositeSolidGenerator } from "./compositeSolidGenerator";
import { generate as kathetensatzGenerator } from "./kathetensatzGenerator";
import { generate as trigWordProblemGenerator } from "./trigWordProblemGenerator";
import { generate as periodicSineFunctionGenerator } from "./periodicSineFunctionGenerator";
import { generate as treeWithoutReplacementGenerator } from "./treeWithoutReplacementGenerator";
import { generate as linearInterceptsGenerator } from "./linearInterceptsGenerator";
import { generate as binomialFormulaGenerator } from "./binomialFormulaGenerator";
import { generate as quadraticWordProblemGenerator } from "./quadraticWordProblemGenerator";
import { generate as quadraticLinearSystemGenerator } from "./quadraticLinearSystemGenerator";
import type { GeneratorFn } from "./types";

export const generatorRegistry: Record<string, GeneratorFn> = {
  fractionsGenerator,
  decimalsGenerator,
  geometryAreaGenerator,
  placeValueGenerator,
  linearEquationGenerator,
  powersRootsGenerator,
  logarithmGenerator,
  exponentialGrowthGenerator,
  similarityGenerator,
  strahlensatzGenerator,
  rightTriangleTheoremsGenerator,
  trigRatioGenerator,
  unitCircleGenerator,
  sphereGenerator,
  treeProbabilityGenerator,
  combinatoricsGenerator,
  linearFunctionFromPointsGenerator,
  quadraticEquationGenerator,
  fractionEquationGenerator,
  vertexFormConversionGenerator,
  endBehaviorSymmetryGenerator,
  functionFromZerosGenerator,
  differenceQuotientGenerator,
  derivativeSlopeGenerator,
  limitGenerator,
  sampleSpaceGenerator,
  setOperationsGenerator,
  contingencyTableGenerator,
  laplaceProbabilityGenerator,
  conditionalProbabilityGenerator,
  integerOperationsGenerator,
  divisibilityGenerator,
  angleBasicsGenerator,
  solidPropertiesGenerator,
  unitConversionGenerator,
  dataReadingGenerator,
  basicArithmeticGenerator,
  fractionArithmeticGenerator,
  rationalNumberGenerator,
  percentageGenerator,
  reflectionSymmetryGenerator,
  polygonAreaGenerator,
  cuboidSurfaceVolumeGenerator,
  termEvaluationGenerator,
  directProportionGenerator,
  functionConceptGenerator,
  linearGraphGenerator,
  lineIntersectionGenerator,
  linearParameterGenerator,
  quadraticGraphGenerator,
  quadraticInequalityGenerator,
  quadraticParameterGenerator,
  higherDegreeGraphGenerator,
  higherDegreeRootsGenerator,
  higherDegreeInequalityGenerator,
  derivativeRulesGenerator,
  derivativeApplicationGenerator,
  monotonicityExtremaGenerator,
  curvatureInflectionGenerator,
  secondDerivativeTestGenerator,
  curveSketchingGenerator,
  relativeFrequencyGenerator,
  probabilityRulesGenerator,
  countingPrincipleGenerator,
  samplingGenerator,
  wurzelGesetzeGenerator,
  growthComparisonGenerator,
  exponentialDecayGenerator,
  compositeSolidGenerator,
  kathetensatzGenerator,
  trigWordProblemGenerator,
  periodicSineFunctionGenerator,
  treeWithoutReplacementGenerator,
  linearInterceptsGenerator,
  binomialFormulaGenerator,
  quadraticWordProblemGenerator,
  quadraticLinearSystemGenerator,
};

export type { GeneratedExercise, GeneratedAnswer, SolutionStep, GeneratorArgs } from "./types";
export { isAnswerCorrect } from "./types";
