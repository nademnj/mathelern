-- Seed data: grades 5+6 (Realschule) + grade 10 (Mittelschule M-Zug) + grade
-- 11 (FOS). Every track is now built out to full lesson+exercise depth --
-- Mittelschule M10 (17/17 topics), FOS 11's common-core + non-Technik path
-- (16/21 — the 5 Technik-only Vektoren topics stay unpublished, see the
-- FOS11 insert's comment), and Realschule 5+6 (21/21 topics, verified
-- directly against Realschule's own Fachlehrplan -- see migration 0011 for
-- the grade-5 topics this replaced). Topics are marked is_published = true
-- so they're visible to students immediately; flip to false for any topic
-- whose content isn't ready yet.
--
-- Gymnasium was removed (see migrations 0009/0010) -- this file no longer
-- seeds it, and re-running this file will not bring it back.
--
-- grades is keyed by (grade_number, school_track) — see migrations
-- 0005/0006/0009/0010 — so every topics/milestones insert below resolves
-- grade_id via a join rather than a literal integer.
--
-- Run migration 0011 (deletes the 6 unverified grade-5 placeholders) BEFORE
-- re-running this file, or their slugs will linger unpublished alongside
-- the corrected list below.

insert into grades (grade_number, label, school_track) values
  (5, '5. Klasse', 'realschule'),
  (6, '6. Klasse', 'realschule'),
  (10, '10. Klasse (M-Zug)', 'mittelschule_m'),
  (11, '11. Klasse', 'fos')
on conflict (grade_number, school_track) do nothing;

-- Grade 5 (Realschule) — "rs5-" prefix, matching the ms10-/fos11- pattern.
-- Realigned 2026-12-16 to match the book's own sub-lesson breakdown (not
-- just its 9 chapters) -- same approach as the M10/FOS11 realignments below:
-- scoped with the user first (landed on ~46 topics: the original 9 kept at
-- their existing slugs/generators, plus 37 new ones), sub-lessons teaching
-- the same skill grouped under one topic even when differently titled, and
-- exactly one merged review/word-problem topic per chapter standing in for
-- that chapter's "Vermischte Übungen"/"Grundwissen – Das kannst du schon"/
-- "Team 5 auf Mathe-Tour" pages (not one topic per occurrence). Chapter 1
-- "Wiederholung" (pure grade-4 review) is intentionally not seeded, same as
-- M10's "Prüfungsvorbereitung" and FOS11's "Grundlagen" appendix below.
-- lehrplan_ref now holds the book's own sub-section number ("Kapitel 4.5"
-- etc.), matching the M10/FOS11 "M10 2.3"/"FOS11 1.3.5" convention, instead
-- of the previous plain "Kapitel N" per chapter.
insert into topics (grade_id, slug, title, lehrplan_ref, sequence_order, generator_key, is_published)
select g.id, v.slug, v.title, v.lehrplan_ref, v.sequence_order, v.generator_key, v.is_published
from (values
  -- Chapter 2: Daten auswerten
  ('rs5-datenauswertung', 'Daten auswerten: Strichlisten und Tabellen', 'Kapitel 2.1', 1, 'dataReadingGenerator', true),
  ('rs5-diagramme-lesen', 'Umfragen in Diagrammen darstellen', 'Kapitel 2.2', 2, 'diagramReadingGenerator', true),
  ('rs5-diagramme-kritisch', 'Diagramme kritisch betrachten', 'Kapitel 2.3', 3, 'diagramCritiqueGenerator', true),
  ('rs5-daten-sachaufgaben', 'Daten auswerten: Sachaufgaben', 'Kapitel 2.4', 4, 'dataWordProblemGenerator', true),
  -- Chapter 3: Natürliche Zahlen
  ('rs5-zahlen-anordnen', 'Anordnung der natürlichen Zahlen', 'Kapitel 3.1', 5, 'numberOrderingGenerator', true),
  ('rs5-zahlenfolgen', 'Zahlenmengen und Zahlenfolgen', 'Kapitel 3.2', 6, 'numberSequenceGenerator', true),
  ('rs5-stellenwertsystem', 'Natürliche Zahlen: Das Stellenwertsystem', 'Kapitel 3.3', 7, 'placeValueGenerator', true),
  ('rs5-dualsystem', 'Das Dualsystem', 'Kapitel 3.4', 8, 'binarySystemGenerator', true),
  ('rs5-roemische-zahlen', 'Römische Zahlen', 'Kapitel 3.5', 9, 'romanNumeralGenerator', true),
  ('rs5-runden-schaetzen', 'Runden und Schätzen', 'Kapitel 3.6', 10, 'roundingEstimationGenerator', true),
  ('rs5-zahlen-vermischte-uebungen', 'Natürliche Zahlen: Vermischte Übungen', 'Kapitel 3.7', 11, 'naturalNumbersReviewGenerator', true),
  -- Chapter 4: Rechnen mit natürlichen Zahlen
  ('rs5-grundrechenarten', 'Rechnen mit natürlichen Zahlen: Kopfrechnen', 'Kapitel 4.1', 12, 'basicArithmeticGenerator', true),
  ('rs5-schriftliche-addition-subtraktion', 'Schriftliches Addieren und Subtrahieren', 'Kapitel 4.2', 13, 'writtenAddSubGenerator', true),
  ('rs5-klammern-vorteilhaft-rechnen', 'Rechnen mit Klammern und vorteilhaft rechnen', 'Kapitel 4.3', 14, 'orderOfOperationsGenerator', true),
  ('rs5-multiplikation-division-grundlagen', 'Multiplikation und Division: Grundlagen', 'Kapitel 4.4', 15, 'multiplyDivideBasicsGenerator', true),
  ('rs5-schriftliche-multiplikation', 'Schriftliches Multiplizieren', 'Kapitel 4.5', 16, 'writtenMultiplicationGenerator', true),
  ('rs5-schriftliche-division', 'Schriftliches Dividieren', 'Kapitel 4.6', 17, 'writtenDivisionGenerator', true),
  ('rs5-potenzieren-einfuehrung', 'Multiplizieren und Potenzieren', 'Kapitel 4.7', 18, 'powerIntroGenerator', true),
  ('rs5-kombinationsmoeglichkeiten', 'Kombinationsmöglichkeiten', 'Kapitel 4.8', 19, 'basicCombinatoricsGenerator', true),
  ('rs5-grundrechenarten-sachaufgaben', 'Sachaufgaben zu den Grundrechenarten', 'Kapitel 4.9', 20, 'arithmeticWordProblemGenerator', true),
  -- Chapter 5: Größen
  ('rs5-groessen', 'Größen: Einheiten und Umrechnen', 'Kapitel 5.1', 21, 'unitConversionGenerator', true),
  ('rs5-zeit-rechnen', 'Zeit: Rechnen mit Uhrzeiten und Zeitspannen', 'Kapitel 5.2', 22, 'timeArithmeticGenerator', true),
  ('rs5-dreisatz', 'Lösen von Sachaufgaben: Dreisatz', 'Kapitel 5.3', 23, 'directProportionBasicGenerator', true),
  ('rs5-massstab', 'Maßstab', 'Kapitel 5.4', 24, 'scaleMapGenerator', true),
  ('rs5-groessen-schaetzen-fermi', 'Schätzen und rechnen: Fermi-Aufgaben', 'Kapitel 5.5', 25, 'fermiEstimationGenerator', true),
  -- Chapter 6: Geometrische Grundformen
  ('rs5-strecken-geraden-abstand', 'Strecken, Geraden und Abstand messen', 'Kapitel 6.1', 26, 'lineSegmentGenerator', true),
  ('rs5-senkrecht-parallel', 'Senkrechte und parallele Geraden', 'Kapitel 6.2', 27, 'perpendicularParallelGenerator', true),
  ('rs5-koordinatensystem-1-quadrant', 'Koordinatensystem: Punkte im 1. Quadranten', 'Kapitel 6.3', 28, 'coordinateSystemBasicGenerator', true),
  ('rs5-ebene-figuren-winkel', 'Geometrische Grundformen: Winkel messen, bezeichnen und zeichnen', 'Kapitel 6.4', 29, 'angleBasicsGenerator', true),
  ('rs5-nebenwinkel-scheitelwinkel', 'Neben- und Scheitelwinkel', 'Kapitel 6.5', 30, 'angleRelationshipsGenerator', true),
  ('rs5-grundformen-vermischte-uebungen', 'Geometrische Grundformen: Vermischte Übungen', 'Kapitel 6.6', 31, 'basicGeometryReviewGenerator', true),
  -- Chapter 7: Ebene und räumliche Figuren
  ('rs5-dreiecke-vierecke', 'Dreiecke und Vierecke benennen', 'Kapitel 7.1', 32, 'shapeClassificationGenerator', true),
  ('rs5-kreis-grundlagen', 'Kreis: Radius, Durchmesser und Kreissektor', 'Kapitel 7.2', 33, 'circleBasicsGenerator', true),
  ('rs5-koerper-netze', 'Ebene und räumliche Figuren: Quader und Würfel', 'Kapitel 7.3', 34, 'solidPropertiesGenerator', true),
  ('rs5-figuren-vermischte-uebungen', 'Ebene und räumliche Figuren: Vermischte Übungen', 'Kapitel 7.4', 35, 'planeSolidReviewGenerator', true),
  -- Chapter 8: Ganze Zahlen
  ('rs5-ganze-zahlen', 'Ganze Zahlen: Vergleichen, Addieren und Subtrahieren', 'Kapitel 8.1', 36, 'integerOperationsGenerator', true),
  ('rs5-ganze-zahlen-multiplizieren-dividieren', 'Ganze Zahlen: Multiplizieren und Dividieren', 'Kapitel 8.2', 37, 'integerMultiplyDivideGenerator', true),
  ('rs5-koordinatensystem-vier-quadranten', 'Koordinatensystem mit allen vier Quadranten', 'Kapitel 8.3', 38, 'coordinateSystemFourQuadrantGenerator', true),
  ('rs5-ganze-zahlen-vermischte-uebungen', 'Ganze Zahlen: Vermischte Übungen', 'Kapitel 8.4', 39, 'integerReviewGenerator', true),
  -- Chapter 9: Teilbarkeit
  ('rs5-teiler-vielfache', 'Teiler, Vielfache und Teilbarkeitsregeln', 'Kapitel 9.1', 40, 'teilerVielfacheGenerator', true),
  ('rs5-primfaktorzerlegung', 'Primzahlen und Primfaktorzerlegung', 'Kapitel 9.2', 41, 'primeFactorizationGenerator', true),
  ('rs5-teilbarkeit-ggt-kgv', 'Teilbarkeit: ggT und kgV', 'Kapitel 9.3', 42, 'divisibilityGenerator', true),
  ('rs5-teilbarkeit-vermischte-uebungen', 'Teilbarkeit: Vermischte Übungen', 'Kapitel 9.4', 43, 'divisibilityReviewGenerator', true),
  -- Chapter 10: Umfang und Flächeninhalt
  ('rs5-umfang-flaeche-rechteck', 'Umfang und Flächeninhalt: Rechteck und Quadrat', 'Kapitel 10.1', 44, 'geometryAreaGenerator', true),
  ('rs5-flaecheneinheiten-umwandeln', 'Flächeneinheiten umwandeln', 'Kapitel 10.2', 45, 'areaUnitConversionGenerator', true),
  ('rs5-umfang-flaeche-sachaufgaben', 'Umfang und Fläche: Sachaufgaben', 'Kapitel 10.3', 46, 'areaWordProblemGenerator', true)
) as v(slug, title, lehrplan_ref, sequence_order, generator_key, is_published)
join grades g on g.grade_number = 5 and g.school_track = 'realschule'
on conflict (slug) do update set
  title = excluded.title,
  lehrplan_ref = excluded.lehrplan_ref,
  sequence_order = excluded.sequence_order,
  generator_key = excluded.generator_key,
  is_published = excluded.is_published;

-- Grade 6 (Realschule) — "rs6-" prefix. All 11 topics verified against
-- Realschule's Fachlehrplan: M6 LB1 Rationale Zahlen (~68 Std., the
-- biggest, split across 5 topics), LB2 Achsenspiegelung und Symmetrie, LB3
-- Flächeninhalt ebener Figuren, LB4 Raumgeometrie (merged with LB3's solid
-- surface area into one Quader/Würfel topic -- same solids), LB5 Terme und
-- Gleichungen (2 topics), LB6 Direkte Proportionalität.
insert into topics (grade_id, slug, title, lehrplan_ref, sequence_order, generator_key, is_published)
select g.id, v.slug, v.title, v.lehrplan_ref, v.sequence_order, v.generator_key, v.is_published
from (values
  ('rs6-bruchteile', 'Bruchteile: Erweitern und Kürzen', 'M6 LB1', 1, 'fractionsGenerator', true),
  ('rs6-brueche-rechnen', 'Rechnen mit Brüchen', 'M6 LB1', 2, 'fractionArithmeticGenerator', true),
  ('rs6-dezimalzahlen', 'Dezimalzahlen: Stellenwerte und Rechnen', 'M6 LB1', 3, 'decimalsGenerator', true),
  ('rs6-rationale-zahlen', 'Rationale Zahlen: Vergleichen und Ordnen', 'M6 LB1', 4, 'rationalNumberGenerator', true),
  ('rs6-prozentrechnung', 'Prozentrechnung', 'M6 LB1', 5, 'percentageGenerator', true),
  ('rs6-achsenspiegelung-symmetrie', 'Achsenspiegelung und Symmetrie', 'M6 LB2', 6, 'reflectionSymmetryGenerator', true),
  ('rs6-flaeche-vielecke', 'Flächeninhalt von Dreieck und Parallelogramm', 'M6 LB3', 7, 'polygonAreaGenerator', true),
  ('rs6-quader-wuerfel', 'Oberfläche und Volumen von Quader und Würfel', 'M6 LB3/LB4', 8, 'cuboidSurfaceVolumeGenerator', true),
  ('rs6-terme', 'Terme mit Variablen', 'M6 LB5', 9, 'termEvaluationGenerator', true),
  ('rs6-gleichungen', 'Gleichungen lösen', 'M6 LB5', 10, 'linearEquationGenerator', true),
  ('rs6-proportionalitaet', 'Direkte Proportionalität und Dreisatz', 'M6 LB6', 11, 'directProportionGenerator', true)
) as v(slug, title, lehrplan_ref, sequence_order, generator_key, is_published)
join grades g on g.grade_number = 6 and g.school_track = 'realschule'
on conflict (slug) do update set
  generator_key = excluded.generator_key,
  is_published = excluded.is_published;

-- Grade 10 Mittelschule M-Zug (M10) — realigned 2026-11-18 to match the
-- actual table of contents of the M10 textbook (7 chapters: 1 Potenzen und
-- Wurzeln, 2 Exponentialfunktion, 3 Geometrie, 4 Trigonometrie,
-- 5 Wahrscheinlichkeiten, 6 Lineare Funktionen und Gleichungen,
-- 7 Quadratische Funktionen und Gleichungen), subsection by subsection,
-- same pattern as the FOS11 realignment above. lehrplan_ref now holds the
-- book's own section number ("M10 2.3" etc.). Chapter 8 "Prüfungsvorbereitung"
-- is pure review/exam-prep and is intentionally not seeded, same as FOS11's
-- Grundlagen appendix. 30 topics total (up from 17).
--
-- Two pre-existing bugs fixed as part of this realignment: powersRootsGenerator
-- and trigRatioGenerator each used to be the generator_key for TWO different
-- topics at once (tiers implicitly split between them), so opening either
-- topic showed a mix of both skills — each now has its own dedicated
-- generator covering its full tier 1-5 range. Also, 'Kathetensatz und
-- Höhensatz' only ever implemented Höhensatz despite its name; it's now
-- split into ms10-kathetensatz (newly implemented) and ms10-hoehensatz
-- (the old rightTriangleTheoremsGenerator, renamed/unpublished old slug
-- below) so Kathetensatz actually has working exercises.
insert into topics (grade_id, slug, title, lehrplan_ref, sequence_order, generator_key, is_published)
select g.id, v.slug, v.title, v.lehrplan_ref, v.sequence_order, v.generator_key, v.is_published
from (values
  -- Chapter 1: Potenzen und Wurzeln
  ('ms10-potenzgesetze', 'Potenzschreibweise & Potenzgesetze', 'M10 1.1', 1, 'powersRootsGenerator', true),
  ('ms10-wurzeln-wurzelgesetze', 'n-te Wurzel & Wurzelgesetze', 'M10 1.2', 2, 'wurzelGesetzeGenerator', true),
  ('ms10-logarithmus-einfuehrung', 'Logarithmus zur Exponentenermittlung', 'M10 1.3', 3, 'logarithmGenerator', true),
  -- Chapter 2: Exponentialfunktion
  ('ms10-lineares-exponentielles-wachstum-vergleichen', 'Lineares und exponentielles Wachstum vergleichen', 'M10 2.1', 4, 'growthComparisonGenerator', true),
  ('ms10-exponentielles-wachstum', 'Exponentielles Wachstum: Kapital & Bevölkerung', 'M10 2.2', 5, 'exponentialGrowthGenerator', true),
  ('ms10-exponentielle-abnahme-zerfall', 'Exponentielle Abnahme & radioaktiver Zerfall', 'M10 2.3', 6, 'exponentialDecayGenerator', true),
  -- Chapter 3: Geometrie
  ('ms10-kugel-oberflaeche-volumen', 'Kugel: Oberfläche und Volumen', 'M10 3.1', 7, 'sphereGenerator', true),
  ('ms10-zusammengesetzte-koerper', 'Größen an zusammengesetzten Körpern berechnen', 'M10 3.2', 8, 'compositeSolidGenerator', true),
  ('ms10-aehnlichkeit-zentrische-streckung', 'Ähnliche Figuren & zentrische Streckung', 'M10 3.3', 9, 'similarityGenerator', true),
  ('ms10-strahlensaetze', 'Strahlensätze', 'M10 3.4', 10, 'strahlensatzGenerator', true),
  ('ms10-kathetensatz', 'Kathetensatz', 'M10 3.5', 11, 'kathetensatzGenerator', true),
  ('ms10-hoehensatz', 'Höhensatz', 'M10 3.6', 12, 'rightTriangleTheoremsGenerator', true),
  -- Chapter 4: Trigonometrie
  ('ms10-sinus-kosinus-tangens', 'Sinus, Kosinus, Tangens im rechtwinkligen Dreieck', 'M10 4.1', 13, 'trigRatioGenerator', true),
  ('ms10-trigonometrie-sachaufgaben', 'Trigonometrische Sachaufgaben', 'M10 4.2', 14, 'trigWordProblemGenerator', true),
  ('ms10-einheitskreis-periodische-funktionen', 'Einheitskreis & periodische Vorgänge', 'M10 4.3', 15, 'unitCircleGenerator', true),
  ('ms10-periodische-vorgaenge-sinusfunktion', 'Periodische Vorgänge mit der Sinusfunktion beschreiben', 'M10 4.4', 16, 'periodicSineFunctionGenerator', true),
  -- Chapter 5: Wahrscheinlichkeiten
  ('ms10-baumdiagramme-pfadregeln', 'Baumdiagramme & Pfadregeln (mit Zurücklegen)', 'M10 5.1', 17, 'treeProbabilityGenerator', true),
  ('ms10-baumdiagramme-ohne-zuruecklegen', 'Mehrstufige Zufallsexperimente ohne Zurücklegen', 'M10 5.2', 18, 'treeWithoutReplacementGenerator', true),
  ('ms10-kombinatorik-permutationen', 'Kombinatorik: Permutationen', 'M10 5.3', 19, 'combinatoricsGenerator', true),
  -- Chapter 6: Lineare Funktionen und Gleichungen
  ('ms10-lineare-funktionen-funktionsgleichung', 'Lineare Funktionsgleichungen bestimmen', 'M10 6.1', 20, 'linearFunctionFromPointsGenerator', true),
  ('ms10-lineare-funktionen-achsenschnittpunkte', 'Achsenschnittpunkte linearer Funktionen bestimmen', 'M10 6.2', 21, 'linearInterceptsGenerator', true),
  ('ms10-lineare-funktionen-schnittpunkte', 'Schnittpunkte von linearen Funktionen bestimmen', 'M10 6.3', 22, 'lineIntersectionGenerator', true),
  -- Chapter 7: Quadratische Funktionen und Gleichungen
  ('ms10-binomische-formeln', 'Die binomischen Formeln verstehen und anwenden', 'M10 7.1', 23, 'binomialFormulaGenerator', true),
  ('ms10-quadratische-funktionen-normalform-scheitelpunktform', 'Quadratische Funktionen: Normalform ↔ Scheitelpunktform', 'M10 7.2', 24, 'vertexFormConversionGenerator', true),
  ('ms10-quadratische-gleichungen', 'Rein-/gemischtquadratische Gleichungen', 'M10 7.3', 25, 'quadraticEquationGenerator', true),
  ('ms10-bruchgleichungen', 'Bruchgleichungen', 'M10 7.4', 26, 'fractionEquationGenerator', true),
  ('ms10-quadratische-gleichungen-aufstellen', 'Quadratische Gleichungen aufstellen und lösen', 'M10 7.5', 27, 'quadraticWordProblemGenerator', true),
  ('ms10-parabel-funktionsgleichung-ermitteln', 'Funktionsgleichungen von Parabeln ermitteln', 'M10 7.6', 28, 'functionFromZerosGenerator', true),
  ('ms10-quadratische-funktionen-schnittpunkte', 'Achsenschnittpunkte und Schnittpunkte quadratischer Funktionen', 'M10 7.7', 29, 'quadraticEquationGenerator', true),
  ('ms10-quadratische-gleichungssysteme', 'Gleichungssysteme mit quadratischen Gleichungen lösen', 'M10 7.8', 30, 'quadraticLinearSystemGenerator', true)
) as v(slug, title, lehrplan_ref, sequence_order, generator_key, is_published)
join grades g on g.grade_number = 10 and g.school_track = 'mittelschule_m'
on conflict (slug) do update set
  title = excluded.title,
  lehrplan_ref = excluded.lehrplan_ref,
  sequence_order = excluded.sequence_order,
  generator_key = excluded.generator_key,
  is_published = excluded.is_published;

-- The old combined Kathetensatz+Höhensatz topic this realignment split apart
-- no longer appears in the values() list above, so unpublish it explicitly
-- (same approach as the FOS11 realignment) rather than letting it linger.
update topics set is_published = false
where slug in (
  'ms10-kathetensatz-hoehensatz'
);

-- The milestones insert below is guarded by NOT EXISTS on title, so it won't
-- update an already-seeded "Höhensatz gemeistert" row's topicSlug — fix it
-- explicitly here for environments that were seeded before this realignment.
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "ms10-hoehensatz"}'::jsonb
where title = 'Höhensatz gemeistert'
  and unlock_rule->>'topicSlug' = 'ms10-kathetensatz-hoehensatz';

-- Grade 11 FOS — realigned 2026-11-13 to match the actual table of
-- contents of the FOS11 textbook (3 chapters: 1 Ganzrationale Funktionen,
-- 2 Differenzialrechnung bei ganzrationalen Funktionen, 3 Stochastik),
-- subsection by subsection, instead of the coarser LehrplanPLUS
-- Lernbereich grouping used before. lehrplan_ref now holds the book's own
-- section number ("FOS11 1.2.3" etc.) so it's directly useful for
-- homework cross-reference, matching the rs5/grade-5 convention. 33 topics
-- total (up from 16) for the non-Technik path (the path ~6 of 7
-- Ausbildungsrichtungen actually take); the 5 Technik-only Vektoren topics
-- stay unpublished for the same reason as before (no students.fos_branch
-- column / fos_technik school_track yet) and are simply renumbered to
-- sequence_order 34-38.
--
-- Three topics kept their slug unchanged from before this realignment
-- because their lesson+generator content already matched the new
-- subsection exactly: fos11-funktionsterme-aus-eigenschaften-ermitteln
-- (1.3.5), fos11-verhalten-im-unendlichen-symmetrie (1.4.2), and
-- fos11-kombinatorik-zaehlprinzip (3.3.1 — this one's generator_key was
-- previously 'countingPrincipleGenerator' pointing at a file that was
-- never actually written, a pre-existing bug now fixed by adding that
-- generator). The three old combined topics this replaced —
-- fos11-lineare-quadratische-funktionen,
-- fos11-funktionsgraphen-skizzieren-ungleichungen, and
-- fos11-monotonie-kruemmung-extrempunkte-wendepunkte — are dropped
-- entirely (not reinserted, so they disappear from the topic list on
-- re-seed) since their content is now split across the finer-grained
-- topics below.
insert into topics (grade_id, slug, title, lehrplan_ref, sequence_order, generator_key, is_published)
select g.id, v.slug, v.title, v.lehrplan_ref, v.sequence_order, v.generator_key, v.is_published
from (values
  -- Chapter 1: Ganzrationale Funktionen
  ('fos11-funktionsbegriff', 'Funktionsbegriff: Definition und Darstellung', 'FOS11 1.1', 1, 'functionConceptGenerator', true),
  ('fos11-lineare-funktionen-graphen', 'Lineare Funktionen: Gleichungen und Graphen', 'FOS11 1.2.1', 2, 'linearGraphGenerator', true),
  ('fos11-lineare-funktionen-schnittpunkte', 'Lineare Funktionen: Schnittpunkte', 'FOS11 1.2.2', 3, 'lineIntersectionGenerator', true),
  ('fos11-lineare-funktionen-parameter', 'Lineare Funktionen mit Parameter', 'FOS11 1.2.3', 4, 'linearParameterGenerator', true),
  ('fos11-quadratische-funktionen-graphen', 'Quadratische Funktionen: Gleichungen und Graphen', 'FOS11 1.3.1', 5, 'quadraticGraphGenerator', true),
  ('fos11-scheitelpunktform-allgemeine-form', 'Scheitelpunktform und allgemeine Form', 'FOS11 1.3.2', 6, 'vertexFormConversionGenerator', true),
  ('fos11-quadratische-funktionen-schnittpunkte', 'Quadratische Funktionen: Schnittpunkte', 'FOS11 1.3.3', 7, 'quadraticEquationGenerator', true),
  ('fos11-quadratische-ungleichungen', 'Quadratische Ungleichungen', 'FOS11 1.3.4', 8, 'quadraticInequalityGenerator', true),
  ('fos11-funktionsterme-aus-eigenschaften-ermitteln', 'Funktionsterm aus Eigenschaften ermitteln', 'FOS11 1.3.5', 9, 'functionFromZerosGenerator', true),
  ('fos11-quadratische-funktionen-parameter', 'Quadratische Funktionen mit Parameter', 'FOS11 1.3.6', 10, 'quadraticParameterGenerator', true),
  ('fos11-hoehere-funktionen-graphen', 'Ganzrationale Funktionen höheren Grades: Gleichungen und Graphen', 'FOS11 1.4.1', 11, 'higherDegreeGraphGenerator', true),
  ('fos11-verhalten-im-unendlichen-symmetrie', 'Verhalten im Unendlichen & Symmetrie', 'FOS11 1.4.2', 12, 'endBehaviorSymmetryGenerator', true),
  ('fos11-nullstellen-ganzrationaler-funktionen', 'Nullstellen ganzrationaler Funktionen höheren Grades', 'FOS11 1.4.3', 13, 'higherDegreeRootsGenerator', true),
  ('fos11-hoehere-funktionen-ungleichungen', 'Ungleichungen bei Funktionen höheren Grades', 'FOS11 1.4.4', 14, 'higherDegreeInequalityGenerator', true),
  -- Chapter 2: Differenzialrechnung bei ganzrationalen Funktionen
  ('fos11-differenzenquotient-sekantensteigung', 'Differenzenquotient & Sekantensteigung', 'FOS11 2.1.1', 15, 'differenceQuotientGenerator', true),
  ('fos11-differenzialquotient-tangentensteigung', 'Differenzialquotient & Tangentensteigung', 'FOS11 2.1.1', 16, 'derivativeSlopeGenerator', true),
  ('fos11-grenzwert-differenzierbarkeit', 'Grenzwert & Differenzierbarkeit', 'FOS11 2.1.1', 17, 'limitGenerator', true),
  ('fos11-ableitungsregeln', 'Ableitungsregeln für ganzrationale Funktionen', 'FOS11 2.1.2', 18, 'derivativeRulesGenerator', true),
  ('fos11-ableitung-erste-anwendungen', 'Erste Anwendungen der Ableitung', 'FOS11 2.1.3', 19, 'derivativeApplicationGenerator', true),
  ('fos11-monotonie-extrempunkte', 'Monotonieverhalten und Extrempunkte', 'FOS11 2.2.1', 20, 'monotonicityExtremaGenerator', true),
  ('fos11-kruemmung-wendepunkte', 'Krümmungsverhalten und Wendepunkte', 'FOS11 2.2.2', 21, 'curvatureInflectionGenerator', true),
  ('fos11-alternative-kriterien-extrem-wendepunkte', 'Alternative Kriterien zur Bestimmung von Extrem- und Wendepunkten', 'FOS11 2.2.3', 22, 'secondDerivativeTestGenerator', true),
  ('fos11-kurvendiskussion', 'Kurvendiskussion ganzrationaler Funktionen', 'FOS11 2.2.4', 23, 'curveSketchingGenerator', true),
  -- Chapter 3: Stochastik (non-Technik branches: ABU, G, S, W, GH, IW)
  ('fos11-zufallsexperiment-ergebnisraum', 'Zufallsexperiment & Ergebnisraum', 'FOS11 3.1.1', 24, 'sampleSpaceGenerator', true),
  ('fos11-ereignisse-mengenoperationen', 'Ereignisse & Mengenoperationen', 'FOS11 3.1.2', 25, 'setOperationsGenerator', true),
  ('fos11-absolute-relative-haeufigkeit', 'Absolute und relative Häufigkeit', 'FOS11 3.2.1', 26, 'relativeFrequencyGenerator', true),
  ('fos11-wahrscheinlichkeiten-von-ereignissen', 'Wahrscheinlichkeiten von Ereignissen: Rechenregeln', 'FOS11 3.2.2', 27, 'probabilityRulesGenerator', true),
  ('fos11-laplace-wahrscheinlichkeit', 'Laplace-Wahrscheinlichkeit', 'FOS11 3.2.3', 28, 'laplaceProbabilityGenerator', true),
  ('fos11-mehrstufige-zufallsexperimente-baumdiagramme', 'Mehrstufige Zufallsexperimente & Baumdiagramme', 'FOS11 3.2.4', 29, 'treeProbabilityGenerator', true),
  ('fos11-vierfeldertafel-haeufigkeiten', 'Vierfeldertafel & relative Häufigkeiten', 'FOS11 3.2.5', 30, 'contingencyTableGenerator', true),
  ('fos11-bedingte-wahrscheinlichkeit-unabhaengigkeit', 'Bedingte Wahrscheinlichkeit & Unabhängigkeit', 'FOS11 3.2.5', 31, 'conditionalProbabilityGenerator', true),
  ('fos11-kombinatorik-zaehlprinzip', 'Kombinatorik: Zählprinzip', 'FOS11 3.3.1', 32, 'countingPrincipleGenerator', true),
  ('fos11-geordnete-ungeordnete-stichproben', 'Geordnete und ungeordnete Stichproben', 'FOS11 3.3.2', 33, 'samplingGenerator', true),
  -- Technik branch only: Vektoren/LGS — unpublished, see comment above.
  ('fos11-t-vektoren-addition-subtraktion-skalarmultiplikation', 'Vektoren: Addition, Subtraktion, Skalarmultiplikation', 'FOS11(T) LB3', 34, null, false),
  ('fos11-t-lineare-abhaengigkeit-basis', 'Lineare (Un-)Abhängigkeit & Basis', 'FOS11(T) LB3', 35, null, false),
  ('fos11-t-lineare-gleichungssysteme-gauss', 'Lineare Gleichungssysteme & Gauß-Verfahren', 'FOS11(T) LB3', 36, null, false),
  ('fos11-t-skalarprodukt-winkel', 'Skalarprodukt & Winkel zwischen Vektoren', 'FOS11(T) LB4', 37, null, false),
  ('fos11-t-vektorprodukt-flaecheninhalt', 'Vektorprodukt & Flächeninhalt', 'FOS11(T) LB4', 38, null, false)
) as v(slug, title, lehrplan_ref, sequence_order, generator_key, is_published)
join grades g on g.grade_number = 11 and g.school_track = 'fos'
on conflict (slug) do update set
  title = excluded.title,
  lehrplan_ref = excluded.lehrplan_ref,
  sequence_order = excluded.sequence_order,
  generator_key = excluded.generator_key,
  is_published = excluded.is_published;

-- The 3 old combined FOS11 topics this realignment split apart no longer
-- appear in the values() list above, so on a fresh re-seed they'd
-- otherwise linger as orphaned rows (seed.sql only inserts/updates, it
-- never deletes). Explicitly unpublish+rename them out of the way so they
-- stop showing to students without touching any FK'd exercise/attempt
-- history; a later migration can drop them outright once confirmed unused.
update topics set is_published = false
where slug in (
  'fos11-lineare-quadratische-funktionen',
  'fos11-funktionsgraphen-skizzieren-ungleichungen',
  'fos11-monotonie-kruemmung-extrempunkte-wendepunkte'
);

-- Exercise catalog: one "generated" exercise definition per (topic, tier 1-5)
-- for the published pilot topics. Each row is just a pointer at a generator
-- + tier; the actual question is rendered per-student at runtime by
-- lib/generators/*.ts (see actions/exercises.ts).
insert into exercises (topic_id, mode, difficulty_tier, generator_key, generator_params, solution_script)
select t.id, 'generated', tier, t.generator_key, '{}'::jsonb, '[]'::jsonb
from topics t
cross join generate_series(1, 5) as tier
where t.generator_key is not null
  and t.is_published = true
  and not exists (
    select 1 from exercises e where e.topic_id = t.id and e.difficulty_tier = tier
  );

-- Milestones (see lib/milestones/checkMilestones.ts for the unlock_rule shapes
-- it understands: lesson_completed by lessonSlug, topic_mastered by topicSlug).
-- No natural unique key on this table, so guard re-running seed.sql with NOT EXISTS.
insert into milestones (grade_id, title, icon_key, sequence_order, unlock_rule)
select g.id, v.title, v.icon_key, v.sequence_order, v.unlock_rule
from (values
  (5, 'realschule', 'Erste Lektion: Daten auswerten', 'book-open', 1, '{"type": "lesson_completed", "lessonSlug": "rs5-datenauswertung-ep1"}'::jsonb),
  (5, 'realschule', 'Datenauswertung gemeistert', 'trophy', 2, '{"type": "topic_mastered", "topicSlug": "rs5-daten-sachaufgaben"}'::jsonb),
  (5, 'realschule', 'Stellenwertsystem gemeistert', 'trophy', 3, '{"type": "topic_mastered", "topicSlug": "rs5-zahlen-vermischte-uebungen"}'::jsonb),
  (5, 'realschule', 'Grundrechenarten gemeistert', 'trophy', 4, '{"type": "topic_mastered", "topicSlug": "rs5-grundrechenarten-sachaufgaben"}'::jsonb),
  (5, 'realschule', 'Größen gemeistert', 'trophy', 5, '{"type": "topic_mastered", "topicSlug": "rs5-groessen-schaetzen-fermi"}'::jsonb),
  (5, 'realschule', 'Winkel gemeistert', 'trophy', 6, '{"type": "topic_mastered", "topicSlug": "rs5-grundformen-vermischte-uebungen"}'::jsonb),
  (5, 'realschule', 'Körper gemeistert', 'trophy', 7, '{"type": "topic_mastered", "topicSlug": "rs5-figuren-vermischte-uebungen"}'::jsonb),
  (5, 'realschule', 'Ganze Zahlen gemeistert', 'trophy', 8, '{"type": "topic_mastered", "topicSlug": "rs5-ganze-zahlen-vermischte-uebungen"}'::jsonb),
  (5, 'realschule', 'ggT und kgV gemeistert', 'trophy', 9, '{"type": "topic_mastered", "topicSlug": "rs5-teilbarkeit-vermischte-uebungen"}'::jsonb),
  (5, 'realschule', 'Umfang und Fläche gemeistert', 'trophy', 10, '{"type": "topic_mastered", "topicSlug": "rs5-umfang-flaeche-sachaufgaben"}'::jsonb),
  (6, 'realschule', 'Erste Lektion: Bruchteile', 'book-open', 1, '{"type": "lesson_completed", "lessonSlug": "rs6-bruchteile-ep1"}'::jsonb),
  (6, 'realschule', 'Bruchteile gemeistert', 'trophy', 2, '{"type": "topic_mastered", "topicSlug": "rs6-bruchteile"}'::jsonb),
  (6, 'realschule', 'Bruchrechnen gemeistert', 'trophy', 3, '{"type": "topic_mastered", "topicSlug": "rs6-brueche-rechnen"}'::jsonb),
  (6, 'realschule', 'Dezimalzahlen gemeistert', 'trophy', 4, '{"type": "topic_mastered", "topicSlug": "rs6-dezimalzahlen"}'::jsonb),
  (6, 'realschule', 'Rationale Zahlen gemeistert', 'trophy', 5, '{"type": "topic_mastered", "topicSlug": "rs6-rationale-zahlen"}'::jsonb),
  (6, 'realschule', 'Prozentrechnung gemeistert', 'trophy', 6, '{"type": "topic_mastered", "topicSlug": "rs6-prozentrechnung"}'::jsonb),
  (6, 'realschule', 'Achsenspiegelung gemeistert', 'trophy', 7, '{"type": "topic_mastered", "topicSlug": "rs6-achsenspiegelung-symmetrie"}'::jsonb),
  (6, 'realschule', 'Flächeninhalt gemeistert', 'trophy', 8, '{"type": "topic_mastered", "topicSlug": "rs6-flaeche-vielecke"}'::jsonb),
  (6, 'realschule', 'Quader und Würfel gemeistert', 'trophy', 9, '{"type": "topic_mastered", "topicSlug": "rs6-quader-wuerfel"}'::jsonb),
  (6, 'realschule', 'Terme gemeistert', 'trophy', 10, '{"type": "topic_mastered", "topicSlug": "rs6-terme"}'::jsonb),
  (6, 'realschule', 'Gleichungen gemeistert', 'trophy', 11, '{"type": "topic_mastered", "topicSlug": "rs6-gleichungen"}'::jsonb),
  (6, 'realschule', 'Proportionalität gemeistert', 'trophy', 12, '{"type": "topic_mastered", "topicSlug": "rs6-proportionalitaet"}'::jsonb),
  (10, 'mittelschule_m', 'Erste Lektion: Potenzgesetze', 'book-open', 1, '{"type": "lesson_completed", "lessonSlug": "ms10-potenzgesetze-ep1"}'::jsonb),
  (10, 'mittelschule_m', 'Potenzgesetze gemeistert', 'trophy', 2, '{"type": "topic_mastered", "topicSlug": "ms10-potenzgesetze"}'::jsonb),
  (10, 'mittelschule_m', 'Wurzeln gemeistert', 'trophy', 3, '{"type": "topic_mastered", "topicSlug": "ms10-wurzeln-wurzelgesetze"}'::jsonb),
  (10, 'mittelschule_m', 'Logarithmus gemeistert', 'trophy', 4, '{"type": "topic_mastered", "topicSlug": "ms10-logarithmus-einfuehrung"}'::jsonb),
  (10, 'mittelschule_m', 'Exponentielles Wachstum gemeistert', 'trophy', 5, '{"type": "topic_mastered", "topicSlug": "ms10-exponentielles-wachstum"}'::jsonb),
  (10, 'mittelschule_m', 'Ähnlichkeit gemeistert', 'trophy', 6, '{"type": "topic_mastered", "topicSlug": "ms10-aehnlichkeit-zentrische-streckung"}'::jsonb),
  (10, 'mittelschule_m', 'Strahlensätze gemeistert', 'trophy', 7, '{"type": "topic_mastered", "topicSlug": "ms10-strahlensaetze"}'::jsonb),
  (10, 'mittelschule_m', 'Höhensatz gemeistert', 'trophy', 8, '{"type": "topic_mastered", "topicSlug": "ms10-hoehensatz"}'::jsonb),
  (10, 'mittelschule_m', 'Trigonometrie gemeistert', 'trophy', 9, '{"type": "topic_mastered", "topicSlug": "ms10-sinus-kosinus-tangens"}'::jsonb),
  (10, 'mittelschule_m', 'Trigonometrische Sachaufgaben gemeistert', 'trophy', 10, '{"type": "topic_mastered", "topicSlug": "ms10-trigonometrie-sachaufgaben"}'::jsonb),
  (10, 'mittelschule_m', 'Einheitskreis gemeistert', 'trophy', 11, '{"type": "topic_mastered", "topicSlug": "ms10-einheitskreis-periodische-funktionen"}'::jsonb),
  (10, 'mittelschule_m', 'Kugel gemeistert', 'trophy', 12, '{"type": "topic_mastered", "topicSlug": "ms10-kugel-oberflaeche-volumen"}'::jsonb),
  (10, 'mittelschule_m', 'Baumdiagramme gemeistert', 'trophy', 13, '{"type": "topic_mastered", "topicSlug": "ms10-baumdiagramme-pfadregeln"}'::jsonb),
  (10, 'mittelschule_m', 'Kombinatorik gemeistert', 'trophy', 14, '{"type": "topic_mastered", "topicSlug": "ms10-kombinatorik-permutationen"}'::jsonb),
  (10, 'mittelschule_m', 'Lineare Funktionsgleichungen gemeistert', 'trophy', 15, '{"type": "topic_mastered", "topicSlug": "ms10-lineare-funktionen-funktionsgleichung"}'::jsonb),
  (10, 'mittelschule_m', 'Quadratische Gleichungen gemeistert', 'trophy', 16, '{"type": "topic_mastered", "topicSlug": "ms10-quadratische-gleichungen"}'::jsonb),
  (10, 'mittelschule_m', 'Bruchgleichungen gemeistert', 'trophy', 17, '{"type": "topic_mastered", "topicSlug": "ms10-bruchgleichungen"}'::jsonb),
  (10, 'mittelschule_m', 'Scheitelpunktform gemeistert', 'trophy', 18, '{"type": "topic_mastered", "topicSlug": "ms10-quadratische-funktionen-normalform-scheitelpunktform"}'::jsonb),
  (10, 'mittelschule_m', 'Wachstumsvergleich gemeistert', 'trophy', 19, '{"type": "topic_mastered", "topicSlug": "ms10-lineares-exponentielles-wachstum-vergleichen"}'::jsonb),
  (10, 'mittelschule_m', 'Exponentielle Abnahme gemeistert', 'trophy', 20, '{"type": "topic_mastered", "topicSlug": "ms10-exponentielle-abnahme-zerfall"}'::jsonb),
  (10, 'mittelschule_m', 'Zusammengesetzte Körper gemeistert', 'trophy', 21, '{"type": "topic_mastered", "topicSlug": "ms10-zusammengesetzte-koerper"}'::jsonb),
  (10, 'mittelschule_m', 'Kathetensatz gemeistert', 'trophy', 22, '{"type": "topic_mastered", "topicSlug": "ms10-kathetensatz"}'::jsonb),
  (10, 'mittelschule_m', 'Periodische Vorgänge gemeistert', 'trophy', 23, '{"type": "topic_mastered", "topicSlug": "ms10-periodische-vorgaenge-sinusfunktion"}'::jsonb),
  (10, 'mittelschule_m', 'Baumdiagramme ohne Zurücklegen gemeistert', 'trophy', 24, '{"type": "topic_mastered", "topicSlug": "ms10-baumdiagramme-ohne-zuruecklegen"}'::jsonb),
  (10, 'mittelschule_m', 'Achsenschnittpunkte gemeistert', 'trophy', 25, '{"type": "topic_mastered", "topicSlug": "ms10-lineare-funktionen-achsenschnittpunkte"}'::jsonb),
  (10, 'mittelschule_m', 'Schnittpunkte linearer Funktionen gemeistert', 'trophy', 26, '{"type": "topic_mastered", "topicSlug": "ms10-lineare-funktionen-schnittpunkte"}'::jsonb),
  (10, 'mittelschule_m', 'Binomische Formeln gemeistert', 'trophy', 27, '{"type": "topic_mastered", "topicSlug": "ms10-binomische-formeln"}'::jsonb),
  (10, 'mittelschule_m', 'Quadratische Gleichungen aufstellen gemeistert', 'trophy', 28, '{"type": "topic_mastered", "topicSlug": "ms10-quadratische-gleichungen-aufstellen"}'::jsonb),
  (10, 'mittelschule_m', 'Parabel-Funktionsgleichung gemeistert', 'trophy', 29, '{"type": "topic_mastered", "topicSlug": "ms10-parabel-funktionsgleichung-ermitteln"}'::jsonb),
  (10, 'mittelschule_m', 'Schnittpunkte quadratischer Funktionen gemeistert', 'trophy', 30, '{"type": "topic_mastered", "topicSlug": "ms10-quadratische-funktionen-schnittpunkte"}'::jsonb),
  (10, 'mittelschule_m', 'Quadratische Gleichungssysteme gemeistert', 'trophy', 31, '{"type": "topic_mastered", "topicSlug": "ms10-quadratische-gleichungssysteme"}'::jsonb),
  (11, 'fos', 'Erste Lektion: Funktionsbegriff', 'book-open', 1, '{"type": "lesson_completed", "lessonSlug": "fos11-funktionsbegriff-ep1"}'::jsonb),
  (11, 'fos', 'Funktionsbegriff gemeistert', 'trophy', 2, '{"type": "topic_mastered", "topicSlug": "fos11-funktionsbegriff"}'::jsonb),
  (11, 'fos', 'Lineare Funktionen: Graphen gemeistert', 'trophy', 3, '{"type": "topic_mastered", "topicSlug": "fos11-lineare-funktionen-graphen"}'::jsonb),
  (11, 'fos', 'Lineare Schnittpunkte gemeistert', 'trophy', 4, '{"type": "topic_mastered", "topicSlug": "fos11-lineare-funktionen-schnittpunkte"}'::jsonb),
  (11, 'fos', 'Lineare Funktionen mit Parameter gemeistert', 'trophy', 5, '{"type": "topic_mastered", "topicSlug": "fos11-lineare-funktionen-parameter"}'::jsonb),
  (11, 'fos', 'Quadratische Funktionen: Graphen gemeistert', 'trophy', 6, '{"type": "topic_mastered", "topicSlug": "fos11-quadratische-funktionen-graphen"}'::jsonb),
  (11, 'fos', 'Scheitelpunktform gemeistert', 'trophy', 7, '{"type": "topic_mastered", "topicSlug": "fos11-scheitelpunktform-allgemeine-form"}'::jsonb),
  (11, 'fos', 'Quadratische Schnittpunkte gemeistert', 'trophy', 8, '{"type": "topic_mastered", "topicSlug": "fos11-quadratische-funktionen-schnittpunkte"}'::jsonb),
  (11, 'fos', 'Quadratische Ungleichungen gemeistert', 'trophy', 9, '{"type": "topic_mastered", "topicSlug": "fos11-quadratische-ungleichungen"}'::jsonb),
  (11, 'fos', 'Funktionsterme gemeistert', 'trophy', 10, '{"type": "topic_mastered", "topicSlug": "fos11-funktionsterme-aus-eigenschaften-ermitteln"}'::jsonb),
  (11, 'fos', 'Quadratische Funktionen mit Parameter gemeistert', 'trophy', 11, '{"type": "topic_mastered", "topicSlug": "fos11-quadratische-funktionen-parameter"}'::jsonb),
  (11, 'fos', 'Höhere Funktionen: Graphen gemeistert', 'trophy', 12, '{"type": "topic_mastered", "topicSlug": "fos11-hoehere-funktionen-graphen"}'::jsonb),
  (11, 'fos', 'Symmetrie gemeistert', 'trophy', 13, '{"type": "topic_mastered", "topicSlug": "fos11-verhalten-im-unendlichen-symmetrie"}'::jsonb),
  (11, 'fos', 'Nullstellen höheren Grades gemeistert', 'trophy', 14, '{"type": "topic_mastered", "topicSlug": "fos11-nullstellen-ganzrationaler-funktionen"}'::jsonb),
  (11, 'fos', 'Ungleichungen höheren Grades gemeistert', 'trophy', 15, '{"type": "topic_mastered", "topicSlug": "fos11-hoehere-funktionen-ungleichungen"}'::jsonb),
  (11, 'fos', 'Differenzenquotient gemeistert', 'trophy', 16, '{"type": "topic_mastered", "topicSlug": "fos11-differenzenquotient-sekantensteigung"}'::jsonb),
  (11, 'fos', 'Differenzialquotient gemeistert', 'trophy', 17, '{"type": "topic_mastered", "topicSlug": "fos11-differenzialquotient-tangentensteigung"}'::jsonb),
  (11, 'fos', 'Grenzwerte gemeistert', 'trophy', 18, '{"type": "topic_mastered", "topicSlug": "fos11-grenzwert-differenzierbarkeit"}'::jsonb),
  (11, 'fos', 'Ableitungsregeln gemeistert', 'trophy', 19, '{"type": "topic_mastered", "topicSlug": "fos11-ableitungsregeln"}'::jsonb),
  (11, 'fos', 'Erste Anwendungen der Ableitung gemeistert', 'trophy', 20, '{"type": "topic_mastered", "topicSlug": "fos11-ableitung-erste-anwendungen"}'::jsonb),
  (11, 'fos', 'Monotonie & Extrempunkte gemeistert', 'trophy', 21, '{"type": "topic_mastered", "topicSlug": "fos11-monotonie-extrempunkte"}'::jsonb),
  (11, 'fos', 'Krümmung & Wendepunkte gemeistert', 'trophy', 22, '{"type": "topic_mastered", "topicSlug": "fos11-kruemmung-wendepunkte"}'::jsonb),
  (11, 'fos', 'Alternative Kriterien gemeistert', 'trophy', 23, '{"type": "topic_mastered", "topicSlug": "fos11-alternative-kriterien-extrem-wendepunkte"}'::jsonb),
  (11, 'fos', 'Kurvendiskussion gemeistert', 'trophy', 24, '{"type": "topic_mastered", "topicSlug": "fos11-kurvendiskussion"}'::jsonb),
  (11, 'fos', 'Ergebnisraum gemeistert', 'trophy', 25, '{"type": "topic_mastered", "topicSlug": "fos11-zufallsexperiment-ergebnisraum"}'::jsonb),
  (11, 'fos', 'Mengenoperationen gemeistert', 'trophy', 26, '{"type": "topic_mastered", "topicSlug": "fos11-ereignisse-mengenoperationen"}'::jsonb),
  (11, 'fos', 'Absolute & relative Häufigkeit gemeistert', 'trophy', 27, '{"type": "topic_mastered", "topicSlug": "fos11-absolute-relative-haeufigkeit"}'::jsonb),
  (11, 'fos', 'Wahrscheinlichkeitsregeln gemeistert', 'trophy', 28, '{"type": "topic_mastered", "topicSlug": "fos11-wahrscheinlichkeiten-von-ereignissen"}'::jsonb),
  (11, 'fos', 'Laplace-Wahrscheinlichkeit gemeistert', 'trophy', 29, '{"type": "topic_mastered", "topicSlug": "fos11-laplace-wahrscheinlichkeit"}'::jsonb),
  (11, 'fos', 'Baumdiagramme gemeistert', 'trophy', 30, '{"type": "topic_mastered", "topicSlug": "fos11-mehrstufige-zufallsexperimente-baumdiagramme"}'::jsonb),
  (11, 'fos', 'Vierfeldertafel gemeistert', 'trophy', 31, '{"type": "topic_mastered", "topicSlug": "fos11-vierfeldertafel-haeufigkeiten"}'::jsonb),
  (11, 'fos', 'Bedingte Wahrscheinlichkeit gemeistert', 'trophy', 32, '{"type": "topic_mastered", "topicSlug": "fos11-bedingte-wahrscheinlichkeit-unabhaengigkeit"}'::jsonb),
  (11, 'fos', 'Zählprinzip gemeistert', 'trophy', 33, '{"type": "topic_mastered", "topicSlug": "fos11-kombinatorik-zaehlprinzip"}'::jsonb),
  (11, 'fos', 'Stichproben gemeistert', 'trophy', 34, '{"type": "topic_mastered", "topicSlug": "fos11-geordnete-ungeordnete-stichproben"}'::jsonb)
) as v(grade_number, school_track, title, icon_key, sequence_order, unlock_rule)
join grades g on g.grade_number = v.grade_number and g.school_track = v.school_track::school_track
where not exists (
  select 1 from milestones m where m.grade_id = g.id and m.title = v.title
);

-- The insert above is guarded by NOT EXISTS on title, so it won't update an
-- already-seeded grade-5 trophy's topicSlug now that the chapter-realignment
-- above repoints each one at its chapter's new capstone topic (the chapter's
-- old single topic is now just that chapter's first sub-topic) -- same fix
-- pattern as the ms10-hoehensatz repoint above.
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "rs5-daten-sachaufgaben"}'::jsonb
where title = 'Datenauswertung gemeistert' and unlock_rule->>'topicSlug' = 'rs5-datenauswertung';
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "rs5-zahlen-vermischte-uebungen"}'::jsonb
where title = 'Stellenwertsystem gemeistert' and unlock_rule->>'topicSlug' = 'rs5-stellenwertsystem';
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "rs5-grundrechenarten-sachaufgaben"}'::jsonb
where title = 'Grundrechenarten gemeistert' and unlock_rule->>'topicSlug' = 'rs5-grundrechenarten';
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "rs5-groessen-schaetzen-fermi"}'::jsonb
where title = 'Größen gemeistert' and unlock_rule->>'topicSlug' = 'rs5-groessen';
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "rs5-grundformen-vermischte-uebungen"}'::jsonb
where title = 'Winkel gemeistert' and unlock_rule->>'topicSlug' = 'rs5-ebene-figuren-winkel';
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "rs5-figuren-vermischte-uebungen"}'::jsonb
where title = 'Körper gemeistert' and unlock_rule->>'topicSlug' = 'rs5-koerper-netze';
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "rs5-ganze-zahlen-vermischte-uebungen"}'::jsonb
where title = 'Ganze Zahlen gemeistert' and unlock_rule->>'topicSlug' = 'rs5-ganze-zahlen';
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "rs5-teilbarkeit-vermischte-uebungen"}'::jsonb
where title = 'ggT und kgV gemeistert' and unlock_rule->>'topicSlug' = 'rs5-teilbarkeit-ggt-kgv';
update milestones set unlock_rule = '{"type": "topic_mastered", "topicSlug": "rs5-umfang-flaeche-sachaufgaben"}'::jsonb
where title = 'Umfang und Fläche gemeistert' and unlock_rule->>'topicSlug' = 'rs5-umfang-flaeche-rechteck';
