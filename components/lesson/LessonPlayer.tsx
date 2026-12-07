"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Lesson } from "@/lib/content/lessonSchema";
import { localizeLessonHeader } from "@/lib/content/localizeLesson";
import { StoryboardStepRenderer } from "@/components/lesson/StoryboardStepRenderer";
import { ScriptCaptionBar } from "@/components/lesson/ScriptCaptionBar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { markLessonStarted, markLessonCompleted } from "@/actions/progress";
import { useCurrentScreen } from "@/lib/chat/CurrentScreenContext";
import { speak, stopSpeaking } from "@/lib/chat/speak";
import { useLocale, useT } from "@/lib/i18n/LocaleContext";

interface LessonPlayerProps {
  lessonId: string;
  title: Lesson["title"];
  storyboard: Lesson["storyboard"];
  script: Lesson["script"];
  videoUrl: string | null;
  nextHref: string;
}

export function LessonPlayer({ lessonId, title, storyboard, script, videoUrl, nextHref }: LessonPlayerProps) {
  const router = useRouter();
  const { locale } = useLocale();
  const t = useT();
  const [index, setIndex] = useState(0);
  const [completing, setCompleting] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const startedAt = useRef(Date.now());
  const { setCurrentScreen } = useCurrentScreen();

  const resolved = useMemo(() => localizeLessonHeader({ title, script }, locale), [title, script, locale]);

  useEffect(() => {
    markLessonStarted(lessonId);
  }, [lessonId]);

  // Keep the chat widget aware of exactly which step is on screen.
  useEffect(() => {
    setCurrentScreen({ kind: "lesson", lessonId, lessonTitle: resolved.title, currentStepIndex: index });
  }, [lessonId, resolved.title, index, setCurrentScreen]);

  useEffect(() => {
    return () => {
      setCurrentScreen(null);
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- unmount-only cleanup
  }, []);

  const beat = storyboard[index];
  const narration = resolved.script.find((s) => s.beatId === beat.narrationRef)?.narration ?? "";
  const isLast = index === storyboard.length - 1;

  // Read each step aloud as it appears, like a teacher narrating the lesson.
  useEffect(() => {
    if (voiceOn && narration) speak(narration, locale);
    return () => stopSpeaking();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-run only when the visible step/text/language changes
  }, [narration, index, locale]);

  async function handleNext() {
    if (!isLast) {
      setIndex((i) => i + 1);
      return;
    }
    setCompleting(true);
    await markLessonCompleted(lessonId, Date.now() - startedAt.current);
    router.push(nextHref);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">{resolved.title}</h1>
          <button
            onClick={() => {
              if (voiceOn) {
                stopSpeaking();
                setVoiceOn(false);
              } else {
                setVoiceOn(true);
                if (narration) speak(narration, locale);
              }
            }}
            className="text-xs text-muted-foreground hover:text-foreground"
            aria-label={voiceOn ? t("lesson.muteNarration") : t("lesson.unmuteNarration")}
            title={voiceOn ? t("lesson.muteNarration") : t("lesson.unmuteNarration")}
          >
            {voiceOn ? "🔊" : "🔇"}
          </button>
        </div>
        <Progress value={((index + 1) / storyboard.length) * 100} className="mt-3" />
        <p className="mt-1 text-xs text-muted-foreground">
          {t("lesson.stepOf", { i: index + 1, n: storyboard.length })}
        </p>
      </div>

      {videoUrl ? (
        // eslint-disable-next-line jsx-a11y/media-has-caption -- captions come from a future transcript track once real video is authored.
        <video src={videoUrl} controls className="w-full rounded-md border border-border" />
      ) : (
        <div className="space-y-4 rounded-lg border border-border p-6">
          <StoryboardStepRenderer beat={beat} />
          <ScriptCaptionBar narration={narration} onReplay={() => speak(narration, locale)} />
        </div>
      )}

      <div className="flex justify-end">
        <Button onClick={handleNext} disabled={completing}>
          {isLast ? (completing ? t("lesson.saving") : t("lesson.finish")) : t("lesson.next")}
        </Button>
      </div>
    </div>
  );
}
