import type { Lesson } from "./lessonSchema";
import { resolveLocalizedString, type Locale } from "@/lib/i18n/types";

/** Title + script resolved to plain strings for one locale. Storyboard beats
 * are resolved separately, inside StoryboardStepRenderer (see its own
 * comment for why) -- so this only covers the two scalar fields. */
export interface ResolvedLessonHeader {
  title: string;
  script: { beatId: string; narration: string }[];
}

export function localizeLessonHeader(
  lesson: { title: Lesson["title"]; script: Lesson["script"] },
  locale: Locale
): ResolvedLessonHeader {
  return {
    title: resolveLocalizedString(lesson.title, locale),
    script: lesson.script.map((s) => ({ beatId: s.beatId, narration: resolveLocalizedString(s.narration, locale) })),
  };
}
