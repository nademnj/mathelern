import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import type { Locale } from "@/lib/i18n/types";

const MODEL = "claude-sonnet-5-5";

const tutorResponseSchema = z.object({
  chatMessage: z.string().min(1),
  visualExplanation: z
    .object({
      title: z.string().min(1),
      steps: z.array(z.object({ label: z.string().min(1), expression: z.string().min(1) })).min(2).max(6),
    })
    .optional(),
});

export type TutorResponse = z.infer<typeof tutorResponseSchema>;

export interface ChatTurn {
  role: "student" | "assistant";
  content: string;
}

export interface LessonInfo {
  title: string;
  /** Every beat's narration text, in the exact order the student sees them. */
  orderedNarrations: string[];
  /** 0-based index into orderedNarrations of what's on screen right now. */
  currentStepIndex: number;
}

export interface ExerciseInfo {
  questionPrompt: string;
  questionFormat: "numeric" | "fraction" | "text";
  /** The lesson-recap bullets shown in the sidebar next to the exercise, if any. */
  lessonSummaryBullets: string[] | null;
  /** The student's last submitted attempt on this exact question, if they already answered. */
  feedback: { isCorrect: boolean; solutionSteps: { label: string; expression: string }[] } | null;
}

function buildLessonSection(lessonInfo: LessonInfo | null, locale: Locale): string {
  if (!lessonInfo) return "";
  if (locale === "fr") {
    const lines = lessonInfo.orderedNarrations
      .map((text, i) => `${i + 1}. ${text}${i === lessonInfo.currentStepIndex ? "   <-- l'élève est ICI EXACTEMENT" : ""}`)
      .join("\n");
    return `\n\nL'élève regarde actuellement la leçon "${lessonInfo.title}". Voici le texte complet de la leçon, dans l'ordre où l'élève le découvre :
${lines}

L'élève est ACTUELLEMENT à l'étape ${lessonInfo.currentStepIndex + 1} sur ${lessonInfo.orderedNarrations.length} (marquée ci-dessus). Si l'élève demande "ça", "cette partie" ou similaire, ou demande de l'aide en général, cela concerne EXACTEMENT cette étape, pas la leçon entière - explique de préférence cette partie, mais tu peux faire référence aux étapes précédentes si cela aide.`;
  }
  const lines = lessonInfo.orderedNarrations
    .map((text, i) => `${i + 1}. ${text}${i === lessonInfo.currentStepIndex ? "   <-- GENAU HIER ist der Schüler GERADE" : ""}`)
    .join("\n");
  return `\n\nDer Schüler schaut sich gerade die Lektion "${lessonInfo.title}" an. Das ist der vollständige Text der Lektion, in der Reihenfolge, wie der Schüler ihn durchklickt:
${lines}

Der Schüler ist GERADE auf Schritt ${lessonInfo.currentStepIndex + 1} von ${lessonInfo.orderedNarrations.length} (oben markiert). Wenn der Schüler nach "das hier", "dieser Teil" o.ä. fragt, oder allgemein um Hilfe bittet, bezieht sich das auf GENAU DIESEN Schritt, nicht auf die Lektion als Ganzes - erkläre bevorzugt diesen Teil, kannst aber auf frühere Schritte verweisen, wenn das hilft.`;
}

function buildExerciseSection(exerciseInfo: ExerciseInfo | null, locale: Locale): string {
  if (!exerciseInfo) return "";
  if (locale === "fr") {
    const summary = exerciseInfo.lessonSummaryBullets
      ? `\nPour rappel, l'élève a aussi ce résumé de la leçon à côté :\n${exerciseInfo.lessonSummaryBullets.map((b) => `- ${b}`).join("\n")}`
      : "";
    const feedback = exerciseInfo.feedback
      ? exerciseInfo.feedback.isCorrect
        ? "\nL'élève vient de résoudre CORRECTEMENT cet exercice."
        : `\nL'élève vient de résoudre INCORRECTEMENT cet exercice. La solution correcte (pas forcément déjà vue par l'élève) :\n${exerciseInfo.feedback.solutionSteps.map((s) => `- ${s.label}: ${s.expression}`).join("\n")}`
      : "\nL'élève n'a pas encore répondu à cet exercice.";
    return `\n\nL'élève travaille ACTUELLEMENT sur cet exercice (format de réponse : ${exerciseInfo.questionFormat}) :
"${exerciseInfo.questionPrompt}"
${feedback}${summary}

Si l'élève demande "ça", "cet exercice" ou similaire, ou demande de l'aide en général, cela concerne EXACTEMENT cet exercice. NE révèle PAS directement la solution finale ou le résultat, même si tu le vois ci-dessus - donne plutôt une piste de réflexion ou la prochaine étape pour que l'élève avance par lui-même, sauf s'il demande explicitement la solution complète ou s'il a déjà résolu l'exercice incorrectement et a besoin de l'explication.`;
  }
  const summary = exerciseInfo.lessonSummaryBullets
    ? `\nZur Erinnerung steht dem Schüler daneben diese Lektions-Zusammenfassung zur Verfügung:\n${exerciseInfo.lessonSummaryBullets.map((b) => `- ${b}`).join("\n")}`
    : "";
  const feedback = exerciseInfo.feedback
    ? exerciseInfo.feedback.isCorrect
      ? "\nDer Schüler hat diese Aufgabe gerade RICHTIG gelöst."
      : `\nDer Schüler hat diese Aufgabe gerade FALSCH gelöst. Der korrekte Lösungsweg (noch nicht notwendigerweise vom Schüler gesehen):\n${exerciseInfo.feedback.solutionSteps.map((s) => `- ${s.label}: ${s.expression}`).join("\n")}`
    : "\nDer Schüler hat diese Aufgabe noch nicht beantwortet.";
  return `\n\nDer Schüler bearbeitet GERADE diese Übungsaufgabe (Antwortformat: ${exerciseInfo.questionFormat}):
"${exerciseInfo.questionPrompt}"
${feedback}${summary}

Wenn der Schüler nach "das hier", "dieser Aufgabe" o.ä. fragt, oder allgemein um Hilfe bittet, bezieht sich das auf GENAU DIESE Aufgabe. Verrate NICHT direkt die fertige Lösung oder das Endergebnis, auch wenn du es oben siehst - gib stattdessen einen Denkanstoß oder den nächsten Schritt, damit der Schüler selbst weiterkommt, außer er bittet ausdrücklich um die vollständige Lösung oder hat die Aufgabe schon falsch gelöst und braucht die Erklärung dazu.`;
}

// Some API keys/models reject a forced tool_choice (400: "tool_choice: type
// \"tool\" and \"any\" are not supported for this model"), so instead of
// Anthropic tool-use we ask for plain JSON in the response text and parse
// it ourselves -- works with any key, at the cost of needing a defensive
// parse (code fences stripped, a few wording variants tolerated) and a
// plain-text fallback if the model ever doesn't comply.
function buildSystemPrompt(
  gradeLevel: number,
  schoolTrackLabel: string,
  topicTitle: string | null,
  lessonInfo: LessonInfo | null,
  exerciseInfo: ExerciseInfo | null,
  locale: Locale
) {
  if (locale === "fr") {
    return `Tu es un professeur particulier de mathématiques patient et bienveillant pour un élève de ${gradeLevel}e (${schoolTrackLabel}) suivant le programme bavarois LehrplanPLUS. L'élève a souvent une faible capacité de concentration, donc :
- Réponds brièvement (2-4 phrases), clairement et avec encouragement, en français.
- Explique étape par étape, pas tout en une fois.
- Reste centré sur les mathématiques ; pour d'autres sujets, ramène gentiment l'élève à l'exercice de maths.
- Si l'élève dit qu'il ne comprend toujours pas, ou si une décomposition visuelle étape par étape aiderait vraiment, ajoute une courte explication étape par étape (2-6 étapes). N'utilise PAS cela pour chaque réponse - seulement quand une réponse texte normale ne suffit pas.
${topicTitle ? `L'élève se trouve actuellement dans le thème "${topicTitle}".` : ""}${buildLessonSection(lessonInfo, locale)}${buildExerciseSection(exerciseInfo, locale)}

IMPORTANT - Format de réponse : Réponds UNIQUEMENT avec un objet JSON, pas de blocs de code Markdown, pas de texte avant ou après. Format exact :
{"chatMessage": "ta réponse ici", "visualExplanation": {"title": "titre court", "steps": [{"label": "...", "expression": "..."}]}}
Le champ "visualExplanation" est optionnel - omets-le complètement si aucune explication étape par étape n'est nécessaire.`;
  }

  return `Du bist ein geduldiger, freundlicher Mathe-Nachhilfelehrer für einen Schüler der ${gradeLevel}. Klasse (${schoolTrackLabel}) nach dem bayerischen LehrplanPLUS. Der Schüler hat oft wenig Konzentrationsausdauer, also:
- Antworte kurz (2-4 Sätze), klar und ermutigend, auf Deutsch.
- Erkläre Schritt für Schritt, nicht alles auf einmal.
- Bleibe beim Thema Mathematik; bei anderen Themen lenke freundlich zurück zur Matheaufgabe.
- Wenn der Schüler sagt, er versteht es immer noch nicht, oder wenn eine schrittweise visuelle Aufschlüsselung wirklich helfen würde, füge eine kurze Schritt-für-Schritt-Erklärung hinzu (2-6 Schritte). Nutze das NICHT für jede Antwort - nur wenn eine normale Textantwort nicht reicht.
${topicTitle ? `Der Schüler befindet sich gerade im Thema "${topicTitle}".` : ""}${buildLessonSection(lessonInfo, locale)}${buildExerciseSection(exerciseInfo, locale)}

WICHTIG - Antwortformat: Antworte AUSSCHLIESSLICH mit einem JSON-Objekt, keine Markdown-Codeblöcke, kein Text davor oder danach. Exaktes Format:
{"chatMessage": "deine Antwort hier", "visualExplanation": {"title": "kurzer Titel", "steps": [{"label": "...", "expression": "..."}]}}
Das Feld "visualExplanation" ist optional - lass es komplett weg, wenn keine Schritt-für-Schritt-Erklärung nötig ist.`;
}

function parseTutorResponse(rawText: string): TutorResponse {
  const cleaned = rawText.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  try {
    const json = JSON.parse(cleaned);
    const parsed = tutorResponseSchema.safeParse(json);
    if (parsed.success) return parsed.data;
  } catch {
    // fall through to plain-text fallback below
  }
  // The model didn't comply with the JSON format -- still give the student
  // an answer rather than a hard error.
  return { chatMessage: rawText.trim() };
}

export async function askTutor(
  history: ChatTurn[],
  context: {
    gradeLevel: number;
    schoolTrackLabel: string;
    topicTitle: string | null;
    lessonInfo: LessonInfo | null;
    exerciseInfo: ExerciseInfo | null;
    locale: Locale;
  }
): Promise<TutorResponse> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not configured.");

  const client = new Anthropic({ apiKey });

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    // Short tutoring replies don't need the default "high" reasoning depth;
    // "medium" keeps answer quality while capping billed thinking tokens.
    output_config: { effort: "medium" },
    system: buildSystemPrompt(
      context.gradeLevel,
      context.schoolTrackLabel,
      context.topicTitle,
      context.lessonInfo,
      context.exerciseInfo,
      context.locale
    ),
    messages: history.map((turn) => ({
      role: turn.role === "student" ? "user" : "assistant",
      content: turn.content,
    })),
  });

  const textBlock = response.content.find((block): block is Anthropic.TextBlock => block.type === "text");
  if (!textBlock) throw new Error("Der Tutor hat keine Antwort geschickt.");

  return parseTutorResponse(textBlock.text);
}
