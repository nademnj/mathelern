"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { generatorRegistry, isAnswerCorrect, type GeneratedAnswer } from "@/lib/generators";
import {
  applyAttempt,
  defaultMasteryState,
  type MasteryState,
} from "@/lib/adaptive/masteryModel";
import { selectNextDifficulty } from "@/lib/adaptive/selectNextDifficulty";
import { computeMasterySignal, REMEDIAL_ROUND_CAP } from "@/lib/adaptive/masterySignals";
import { STRUGGLING_THRESHOLD } from "@/lib/adaptive/masteryModel";
import { checkAndAwardMilestones } from "@/lib/milestones/checkMilestones";
import { generateExamStyleExercise } from "@/lib/chat/exerciseGenerator";
import { explainExerciseSolution, type ExplainedStep } from "@/lib/chat/solutionExplainer";
import type { Locale } from "@/lib/i18n/types";
import type { SolutionStep } from "@/lib/generators/types";

/** A prompt string stored before this feature ({de,fr} pair) shipped is just
 * a flat string -- handle both shapes so older exercise_instances rows (and
 * AI-exam-mode rows, which only ever hold one language) never crash. */
function resolvePromptText(renderedQuestion: unknown, locale: Locale): string {
  const prompt = (renderedQuestion as { prompt?: unknown })?.prompt;
  if (typeof prompt === "string") return prompt;
  if (prompt && typeof prompt === "object") {
    const pair = prompt as Partial<Record<Locale, string>>;
    return pair[locale] ?? pair.de ?? pair.fr ?? "";
  }
  return "";
}

/** Same defensive handling for solution_steps, which is now a {de,fr} pair. */
function resolveSolutionSteps(stored: unknown, locale: Locale): SolutionStep[] {
  if (Array.isArray(stored)) return stored as SolutionStep[];
  const pair = stored as Partial<Record<Locale, SolutionStep[]>> | null;
  return pair?.[locale] ?? pair?.de ?? [];
}

function toMasteryState(row: {
  mastery_score: number;
  consecutive_correct: number;
  consecutive_incorrect: number;
  last_difficulty_tier: number;
  status: MasteryState["status"];
}): MasteryState {
  return {
    masteryScore: row.mastery_score,
    consecutiveCorrect: row.consecutive_correct,
    consecutiveIncorrect: row.consecutive_incorrect,
    lastDifficultyTier: row.last_difficulty_tier,
    status: row.status,
  };
}

export interface NextExercisePayload {
  exerciseInstanceId: string;
  question: { prompt: { de: string; fr: string }; format: "numeric" | "fraction" | "text" };
  difficultyTier: number;
  isRemedial: boolean;
  masteryScore: number;
  masteryStatus: MasteryState["status"];
}

export async function getNextExercise(
  topicSlug: string
): Promise<NextExercisePayload | { error: string }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Nicht angemeldet." };
  const studentId = auth.user.id;

  const admin = createAdminClient();

  const { data: topic } = await admin
    .from("topics")
    .select("id, generator_key, is_published")
    .eq("slug", topicSlug)
    .single();
  if (!topic || !topic.is_published) return { error: "Thema nicht gefunden." };
  if (!topic.generator_key) return { error: "Für dieses Thema sind noch keine Übungen verfügbar." };

  const generatorFn = generatorRegistry[topic.generator_key];
  if (!generatorFn) return { error: "Unbekannter Übungsgenerator." };

  const { data: masteryRow } = await admin
    .from("topic_mastery")
    .select("*")
    .eq("student_id", studentId)
    .eq("topic_id", topic.id)
    .maybeSingle();
  const masteryState = masteryRow ? toMasteryState(masteryRow) : null;

  const difficultyTier = selectNextDifficulty(masteryState);
  const isRemedial = masteryState ? computeMasterySignal(masteryState).needsWorkedExamples : false;

  const { data: exerciseDef } = await admin
    .from("exercises")
    .select("id")
    .eq("topic_id", topic.id)
    .eq("difficulty_tier", difficultyTier)
    .eq("generator_key", topic.generator_key)
    .eq("mode", "generated")
    .maybeSingle();
  if (!exerciseDef) return { error: "Keine Übung für diesen Schwierigkeitsgrad gefunden." };

  // Render both languages up front -- the PRNG is seeded, so a German call
  // and a French call with the same seed produce the identical numeric
  // answer and only differ in prompt/solutionStep text. This lets the client
  // toggle locale on an already-fetched exercise with zero extra round trip,
  // and keeps the answer itself off the wire in a locale-specific way.
  const seed = Math.floor(Math.random() * 2 ** 31);
  const deExercise = generatorFn({ difficultyTier, seed, locale: "de" });
  const frExercise = generatorFn({ difficultyTier, seed, locale: "fr" });

  const { data: instance, error: instanceError } = await admin
    .from("exercise_instances")
    .insert({
      exercise_id: exerciseDef.id,
      student_id: studentId,
      seed,
      rendered_question: {
        prompt: { de: deExercise.question.prompt, fr: frExercise.question.prompt },
        format: deExercise.question.format,
      },
    })
    .select("id")
    .single();
  if (instanceError || !instance) return { error: instanceError?.message ?? "Übung konnte nicht erstellt werden." };

  const { error: answerError } = await admin.from("exercise_instance_answers").insert({
    exercise_instance_id: instance.id,
    rendered_answer: deExercise.answer,
    solution_steps: { de: deExercise.solutionSteps, fr: frExercise.solutionSteps },
  });
  if (answerError) return { error: answerError.message };

  return {
    exerciseInstanceId: instance.id,
    question: { prompt: { de: deExercise.question.prompt, fr: frExercise.question.prompt }, format: deExercise.question.format },
    difficultyTier,
    isRemedial,
    masteryScore: masteryState?.masteryScore ?? 0,
    masteryStatus: masteryState?.status ?? "not_started",
  };
}

/**
 * Exam-prep mode: instead of the deterministic PRNG generator, an AI-authored
 * exercise is created fresh in the real Bavarian Schulaufgabe style, at the
 * same difficulty tier the adaptive ladder would pick next -- so it starts
 * easy and climbs exactly like regular practice, just exam-flavored. It is
 * persisted through the normal exercises/exercise_instances tables so
 * submitAttempt() and the mastery ladder need no changes at all.
 */
export async function generateAiExercise(
  topicSlug: string,
  locale: Locale
): Promise<NextExercisePayload | { error: string }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Nicht angemeldet." };
  const studentId = auth.user.id;

  const admin = createAdminClient();

  const { data: topic } = await admin
    .from("topics")
    .select("id, title, lehrplan_ref, is_published")
    .eq("slug", topicSlug)
    .single();
  if (!topic || !topic.is_published) return { error: "Thema nicht gefunden." };

  const { data: masteryRow } = await admin
    .from("topic_mastery")
    .select("*")
    .eq("student_id", studentId)
    .eq("topic_id", topic.id)
    .maybeSingle();
  const masteryState = masteryRow ? toMasteryState(masteryRow) : null;
  const difficultyTier = selectNextDifficulty(masteryState);
  const isRemedial = masteryState ? computeMasterySignal(masteryState).needsWorkedExamples : false;

  const { data: topicExerciseRows } = await admin.from("exercises").select("id").eq("topic_id", topic.id);
  const topicExerciseIds = (topicExerciseRows ?? []).map((r) => r.id);
  const { data: recentRows } =
    topicExerciseIds.length > 0
      ? await admin
          .from("exercise_instances")
          .select("rendered_question")
          .eq("student_id", studentId)
          .in("exercise_id", topicExerciseIds)
          .order("created_at", { ascending: false })
          .limit(5)
      : { data: [] as { rendered_question: unknown }[] };
  const avoidPrompts = (recentRows ?? []).map((r) => resolvePromptText(r.rendered_question, locale));

  let exercise;
  try {
    exercise = await generateExamStyleExercise({
      topicTitle: topic.title,
      lehrplanRef: topic.lehrplan_ref ?? topic.title,
      difficultyTier,
      avoidPrompts,
      locale,
    });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Die Prüfungsaufgabe konnte nicht erstellt werden." };
  }

  const { data: exerciseDef, error: exerciseError } = await admin
    .from("exercises")
    .insert({
      topic_id: topic.id,
      mode: "static",
      difficulty_tier: difficultyTier,
      static_payload: exercise.question,
      solution_script: exercise.solutionSteps,
      tags: ["ai_generated", "exam_style"],
    })
    .select("id")
    .single();
  if (exerciseError || !exerciseDef) return { error: exerciseError?.message ?? "Übung konnte nicht erstellt werden." };

  // AI-exam questions are only ever generated in one language (doubling the
  // Claude call just for an instant toggle isn't worth the extra latency) --
  // both locale keys get the same text, so the UI never has to special-case
  // this path; toggling afterwards just doesn't retranslate this one
  // question. Generating a fresh one post-toggle gets the new language.
  const bilingualPrompt = { de: exercise.question.prompt, fr: exercise.question.prompt };
  const bilingualSteps = { de: exercise.solutionSteps, fr: exercise.solutionSteps };

  const seed = Math.floor(Math.random() * 2 ** 31);
  const { data: instance, error: instanceError } = await admin
    .from("exercise_instances")
    .insert({
      exercise_id: exerciseDef.id,
      student_id: studentId,
      seed,
      rendered_question: { prompt: bilingualPrompt, format: exercise.question.format },
    })
    .select("id")
    .single();
  if (instanceError || !instance) return { error: instanceError?.message ?? "Übung konnte nicht erstellt werden." };

  const { error: answerError } = await admin.from("exercise_instance_answers").insert({
    exercise_instance_id: instance.id,
    rendered_answer: exercise.answer,
    solution_steps: bilingualSteps,
  });
  if (answerError) return { error: answerError.message };

  return {
    exerciseInstanceId: instance.id,
    question: { prompt: bilingualPrompt, format: exercise.question.format },
    difficultyTier,
    isRemedial,
    masteryScore: masteryState?.masteryScore ?? 0,
    masteryStatus: masteryState?.status ?? "not_started",
  };
}

export interface SubmitAttemptResult {
  isCorrect: boolean;
  // Both languages -- the exercise is already answered at this point, so
  // revealing both is harmless, and it lets the feedback screen's language
  // toggle work instantly with no further server round trip.
  solutionSteps: { de: SolutionStep[]; fr: SolutionStep[] };
  masteryScore: number;
  masteryStatus: MasteryState["status"];
  difficultyTier: number;
  needsWorkedExamples: boolean;
}

export async function submitAttempt(
  exerciseInstanceId: string,
  submittedAnswer: GeneratedAnswer,
  options: { hintUsed: boolean; timeSpentMs: number; attemptNumber: number }
): Promise<SubmitAttemptResult | { error: string }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Nicht angemeldet." };
  const studentId = auth.user.id;

  const admin = createAdminClient();

  const { data: instance } = await admin
    .from("exercise_instances")
    .select("id, exercise_id, student_id")
    .eq("id", exerciseInstanceId)
    .eq("student_id", studentId) // never trust a client-passed studentId
    .single();
  if (!instance) return { error: "Übung nicht gefunden." };

  const { data: answerRow } = await admin
    .from("exercise_instance_answers")
    .select("rendered_answer, solution_steps")
    .eq("exercise_instance_id", instance.id)
    .single();
  if (!answerRow) return { error: "Antwort nicht gefunden." };

  const { data: exerciseDef } = await admin
    .from("exercises")
    .select("topic_id, difficulty_tier, generator_key")
    .eq("id", instance.exercise_id)
    .single();
  if (!exerciseDef) return { error: "Übung nicht gefunden." };

  const expected = answerRow.rendered_answer as GeneratedAnswer;
  const isCorrect = isAnswerCorrect(submittedAnswer, expected);

  await admin.from("exercise_attempts").insert({
    exercise_instance_id: instance.id,
    student_id: studentId,
    submitted_answer: submittedAnswer,
    is_correct: isCorrect,
    time_spent_ms: options.timeSpentMs,
    hint_used: options.hintUsed,
    attempt_number: options.attemptNumber,
  });

  const { data: masteryRow } = await admin
    .from("topic_mastery")
    .select("*")
    .eq("student_id", studentId)
    .eq("topic_id", exerciseDef.topic_id)
    .maybeSingle();

  const currentState = masteryRow ? toMasteryState(masteryRow) : defaultMasteryState();
  // The exercise was served at exerciseDef.difficulty_tier; make sure the
  // ladder operates on that tier even if mastery drifted between fetch and submit.
  currentState.lastDifficultyTier = exerciseDef.difficulty_tier;

  const nextState = applyAttempt(currentState, {
    isCorrect,
    firstTry: options.attemptNumber === 1 && !options.hintUsed,
  });

  await admin.from("topic_mastery").upsert(
    {
      student_id: studentId,
      topic_id: exerciseDef.topic_id,
      mastery_score: nextState.masteryScore,
      consecutive_correct: nextState.consecutiveCorrect,
      consecutive_incorrect: nextState.consecutiveIncorrect,
      last_difficulty_tier: nextState.lastDifficultyTier,
      status: nextState.status,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "student_id,topic_id" }
  );

  const { data: topicRow } = await admin.from("topics").select("grade_id").eq("id", exerciseDef.topic_id).single();
  if (topicRow) await checkAndAwardMilestones(studentId, topicRow.grade_id);

  // Escalate to a parent recommendation once remedial rounds run out without recovery.
  if (
    nextState.status === "struggling" &&
    nextState.consecutiveIncorrect >= STRUGGLING_THRESHOLD + REMEDIAL_ROUND_CAP
  ) {
    const { data: existing } = await admin
      .from("parent_recommendations")
      .select("id")
      .eq("student_id", studentId)
      .eq("topic_id", exerciseDef.topic_id)
      .eq("severity", "priority")
      .is("dismissed_at", null)
      .maybeSingle();

    if (!existing) {
      await admin.from("parent_recommendations").insert({
        student_id: studentId,
        topic_id: exerciseDef.topic_id,
        severity: "priority",
        message:
          "Dein Kind hat bei diesem Thema mehrfach hintereinander Schwierigkeiten. Eine gemeinsame Wiederholung (ca. 15 Min.) könnte helfen.",
        suggested_action: { type: "review_topic", topicId: exerciseDef.topic_id },
      });
    }
  }

  const signal = computeMasterySignal(nextState);

  const storedSteps = answerRow.solution_steps;
  const solutionSteps = Array.isArray(storedSteps)
    ? { de: storedSteps as SolutionStep[], fr: storedSteps as SolutionStep[] }
    : {
        de: resolveSolutionSteps(storedSteps, "de"),
        fr: resolveSolutionSteps(storedSteps, "fr"),
      };

  return {
    isCorrect,
    solutionSteps,
    masteryScore: nextState.masteryScore,
    masteryStatus: nextState.status,
    difficultyTier: nextState.lastDifficultyTier,
    needsWorkedExamples: signal.needsWorkedExamples,
  };
}

/**
 * The on-demand "explain step by step" panel: takes the terse
 * label/expression solution steps already shown after every attempt and
 * has the AI expand each one with why/how, optionally linking a step to
 * another topic in the same grade when it genuinely depends on it. Slugs
 * are only ever accepted from a server-fetched candidate list, so a
 * hallucinated link can never reach the UI.
 */
export async function explainSolution(
  exerciseInstanceId: string,
  locale: Locale
): Promise<{ steps: ExplainedStep[] } | { error: string }> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return { error: "Nicht angemeldet." };
  const studentId = auth.user.id;

  const admin = createAdminClient();

  const { data: instance } = await admin
    .from("exercise_instances")
    .select("id, exercise_id, rendered_question, student_id")
    .eq("id", exerciseInstanceId)
    .eq("student_id", studentId)
    .single();
  if (!instance) return { error: "Übung nicht gefunden." };

  const { data: answerRow } = await admin
    .from("exercise_instance_answers")
    .select("solution_steps")
    .eq("exercise_instance_id", instance.id)
    .single();
  if (!answerRow) return { error: "Lösung nicht gefunden." };

  const { data: exerciseDef } = await admin
    .from("exercises")
    .select("topic_id")
    .eq("id", instance.exercise_id)
    .single();
  if (!exerciseDef) return { error: "Übung nicht gefunden." };

  const { data: topic } = await admin
    .from("topics")
    .select("title, grade_id")
    .eq("id", exerciseDef.topic_id)
    .single();
  if (!topic) return { error: "Thema nicht gefunden." };

  const { data: siblingTopics } = await admin
    .from("topics")
    .select("slug, title")
    .eq("grade_id", topic.grade_id)
    .eq("is_published", true)
    .neq("id", exerciseDef.topic_id)
    .limit(25);

  const basicSteps = resolveSolutionSteps(answerRow.solution_steps, locale);
  if (basicSteps.length === 0) return { error: "Für diese Übung gibt es keinen Lösungsweg." };

  try {
    const steps = await explainExerciseSolution({
      questionPrompt: resolvePromptText(instance.rendered_question, locale),
      basicSteps,
      topicTitle: topic.title,
      candidateTopics: siblingTopics ?? [],
      locale,
    });
    return { steps };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Die Erklärung konnte nicht erstellt werden." };
  }
}
