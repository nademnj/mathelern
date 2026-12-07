"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getNextExercise,
  generateAiExercise,
  submitAttempt,
  explainSolution,
  type NextExercisePayload,
  type SubmitAttemptResult,
} from "@/actions/exercises";
import type { GeneratedAnswer } from "@/lib/generators";
import type { ExplainedStep } from "@/lib/chat/solutionExplainer";
import type { LocalizedString } from "@/lib/i18n/types";
import { resolveLocalizedString } from "@/lib/i18n/types";
import { useLocale, useT } from "@/lib/i18n/LocaleContext";
import { ExerciseQuestion, type AnswerDraft } from "./ExerciseQuestion";
import { WorkedSolutionPanel } from "./WorkedSolutionPanel";
import { DetailedSolutionPanel } from "./DetailedSolutionPanel";
import { MasterySignalToast } from "./MasterySignalToast";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent } from "@/components/ui/card";
import { useCurrentScreen } from "@/lib/chat/CurrentScreenContext";

type Status = "loading" | "loadingAi" | "active" | "submitting" | "feedback" | "mastered" | "error";
type ExplainStatus = "idle" | "loading" | "loaded" | "error";

function draftToAnswer(format: "numeric" | "fraction" | "text", draft: AnswerDraft): GeneratedAnswer {
  if (format === "fraction") {
    return { numerator: Number(draft.numerator), denominator: Number(draft.denominator) };
  }
  if (format === "numeric") {
    return { value: Number(draft.value) };
  }
  return { text: draft.value ?? "" };
}

function isDraftComplete(format: "numeric" | "fraction" | "text", draft: AnswerDraft): boolean {
  if (format === "fraction") return draft.numerator !== undefined && draft.denominator !== undefined && draft.numerator !== "" && draft.denominator !== "";
  return draft.value !== undefined && draft.value !== "";
}

export function ExerciseRunner({
  topicSlug,
  topicTitle,
  topicHref,
  lessonHref,
  lessonSummary,
}: {
  topicSlug: string;
  topicTitle: string;
  topicHref: string;
  lessonHref: string | null;
  lessonSummary: { title: LocalizedString; bullets: LocalizedString[] } | null;
}) {
  const router = useRouter();
  const { locale } = useLocale();
  const t = useT();
  const [status, setStatus] = useState<Status>("loading");
  const [exercise, setExercise] = useState<NextExercisePayload | null>(null);
  const [draft, setDraft] = useState<AnswerDraft>({});
  const [feedback, setFeedback] = useState<SubmitAttemptResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isExamMode, setIsExamMode] = useState(false);
  const [explainStatus, setExplainStatus] = useState<ExplainStatus>("idle");
  const [explainedSteps, setExplainedSteps] = useState<ExplainedStep[] | null>(null);
  const startedAt = useRef(Date.now());
  const { setCurrentScreen } = useCurrentScreen();

  const resolvedPrompt = exercise ? resolveLocalizedString(exercise.question.prompt, locale) : "";
  const resolvedLessonTitle = lessonSummary ? resolveLocalizedString(lessonSummary.title, locale) : "";
  const resolvedBullets = lessonSummary ? lessonSummary.bullets.map((b) => resolveLocalizedString(b, locale)) : [];
  const resolvedSolutionSteps = feedback ? feedback.solutionSteps[locale] ?? feedback.solutionSteps.de : [];

  // Keep the chat widget aware of exactly which question is on screen, and
  // whether the student just got it right or wrong -- without this, the
  // tutor only knows the topic's name, not what's actually being asked.
  useEffect(() => {
    if (!exercise) return;
    setCurrentScreen({
      kind: "exercise",
      topicSlug,
      topicTitle,
      questionPrompt: resolvedPrompt,
      questionFormat: exercise.question.format,
      lessonSummaryBullets: resolvedBullets.length > 0 ? resolvedBullets : null,
      feedback: feedback ? { isCorrect: feedback.isCorrect, solutionSteps: resolvedSolutionSteps } : null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- resolvedBullets/resolvedSolutionSteps are derived fresh each render from stable inputs already listed
  }, [exercise, feedback, topicSlug, topicTitle, resolvedPrompt, setCurrentScreen]);

  useEffect(() => {
    return () => setCurrentScreen(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- unmount-only cleanup
  }, []);

  async function loadNext() {
    setStatus("loading");
    setFeedback(null);
    setDraft({});
    setIsExamMode(false);
    setExplainStatus("idle");
    setExplainedSteps(null);
    const result = await getNextExercise(topicSlug);
    if ("error" in result) {
      setErrorMessage(result.error);
      setStatus("error");
      return;
    }
    setExercise(result);
    startedAt.current = Date.now();
    setStatus("active");
  }

  async function loadNextAiExercise() {
    setStatus("loadingAi");
    setFeedback(null);
    setDraft({});
    setIsExamMode(true);
    setExplainStatus("idle");
    setExplainedSteps(null);
    const result = await generateAiExercise(topicSlug, locale);
    if ("error" in result) {
      setErrorMessage(result.error);
      setStatus("error");
      return;
    }
    setExercise(result);
    startedAt.current = Date.now();
    setStatus("active");
  }

  useEffect(() => {
    loadNext();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicSlug]);

  async function handleSubmit() {
    if (!exercise) return;
    setStatus("submitting");
    const answer = draftToAnswer(exercise.question.format, draft);
    const result = await submitAttempt(exercise.exerciseInstanceId, answer, {
      hintUsed: false,
      timeSpentMs: Date.now() - startedAt.current,
      attemptNumber: 1,
    });
    if ("error" in result) {
      setErrorMessage(result.error);
      setStatus("error");
      return;
    }
    setFeedback(result);
    setStatus(result.masteryStatus === "mastered" ? "mastered" : "feedback");
  }

  async function handleExplain() {
    if (!exercise) return;
    setExplainStatus("loading");
    const result = await explainSolution(exercise.exerciseInstanceId, locale);
    if ("error" in result) {
      setErrorMessage(result.error);
      setExplainStatus("error");
      return;
    }
    setExplainedSteps(result.steps);
    setExplainStatus("loaded");
  }

  const topBar = (
    <div className="mb-4 flex items-center justify-between gap-2">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        {t("exercise.back")}
      </button>
      {lessonHref && (
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href={lessonHref}>{t("exercise.toLesson")}</Link>}
        />
      )}
    </div>
  );

  if (status === "error") {
    return (
      <div className="mx-auto max-w-md">
        {topBar}
        <p className="text-center text-destructive">{errorMessage}</p>
      </div>
    );
  }

  if (status === "mastered" && feedback) {
    return (
      <div className="mx-auto max-w-md space-y-4 text-center">
        {topBar}
        <h2 className="text-2xl font-semibold">{t("exercise.masteredTitle")}</h2>
        <p className="text-muted-foreground">
          {t("exercise.masteredBody", { title: topicTitle, score: Math.round(feedback.masteryScore) })}
        </p>
        <WorkedSolutionPanel steps={resolvedSolutionSteps} />
        <Button nativeButton={false} render={<Link href={topicHref}>{t("exercise.backToTopic")}</Link>} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-[1fr_280px] lg:items-start lg:gap-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        {topBar}
        <div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-xl font-semibold">
              {topicTitle} {t("exercise.titleSuffix")}
            </h1>
            {isExamMode && (
              <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                {t("exercise.examMode")}
              </span>
            )}
          </div>
          {exercise && (
            <>
              <Progress value={exercise.masteryScore} className="mt-3" />
              <p className="mt-1 text-xs text-muted-foreground">
                {t("exercise.tierProgress", { t: exercise.difficultyTier, s: Math.round(exercise.masteryScore) })}
              </p>
            </>
          )}
          {(status === "active" || status === "submitting") && (
            <button
              onClick={loadNextAiExercise}
              className="mt-2 text-xs text-primary underline hover:no-underline"
            >
              {t("exercise.generateExam")}
            </button>
          )}
        </div>

        {status === "loading" || status === "submitting" ? (
          <p className="text-center text-muted-foreground">{t("exercise.loading")}</p>
        ) : status === "loadingAi" ? (
          <p className="text-center text-muted-foreground">{t("exercise.aiCreating")}</p>
        ) : exercise && status === "active" ? (
          <Card>
            <CardContent className="pt-6">
              <ExerciseQuestion
                prompt={resolvedPrompt}
                format={exercise.question.format}
                draft={draft}
                onChange={setDraft}
              />
              <div className="mt-6 flex justify-center">
                <Button onClick={handleSubmit} disabled={!isDraftComplete(exercise.question.format, draft)}>
                  {t("exercise.checkAnswer")}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : exercise && feedback && status === "feedback" ? (
          <div className="space-y-4">
            <p
              className={`text-center text-lg font-medium ${feedback.isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}
            >
              {feedback.isCorrect ? t("exercise.correct") : t("exercise.incorrect")}
            </p>
            <WorkedSolutionPanel steps={resolvedSolutionSteps} />

            {explainStatus === "idle" && (
              <div className="text-center">
                <button
                  onClick={handleExplain}
                  className="text-xs text-primary underline hover:no-underline"
                >
                  {t("exercise.explainStepByStep")}
                </button>
              </div>
            )}
            {explainStatus === "loading" && (
              <p className="text-center text-xs text-muted-foreground">{t("exercise.aiExplaining")}</p>
            )}
            {explainStatus === "loaded" && explainedSteps && <DetailedSolutionPanel steps={explainedSteps} />}

            {feedback.needsWorkedExamples && <MasterySignalToast />}
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="outline" nativeButton={false} render={<Link href={topicHref}>{t("exercise.finish")}</Link>} />
              <Button variant="outline" onClick={loadNext}>
                {t("exercise.nextExercise")}
              </Button>
              <Button onClick={loadNextAiExercise}>{t("exercise.nextExam")}</Button>
            </div>
          </div>
        ) : null}
      </div>

      {lessonSummary && (
        <aside className="mt-8 lg:mt-14">
          <Card>
            <CardContent className="space-y-2 pt-6">
              <p className="text-xs font-semibold uppercase text-muted-foreground">{t("exercise.lessonRecapTitle")}</p>
              <p className="text-sm font-medium">{resolvedLessonTitle}</p>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                {resolvedBullets.map((b, i) => (
                  <li key={i}>• {b}</li>
                ))}
              </ul>
              {lessonHref && (
                <Link href={lessonHref} className="inline-block pt-1 text-xs text-primary underline hover:no-underline">
                  {t("exercise.reviewLesson")}
                </Link>
              )}
            </CardContent>
          </Card>
        </aside>
      )}
    </div>
  );
}
