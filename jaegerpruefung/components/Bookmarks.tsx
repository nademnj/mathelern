"use client";

import Link from "next/link";
import { useState } from "react";
import { removeBookmark, useProgress, type Bookmark, type BookmarkKind } from "@/lib/client/progress";
import { Quiz, type QuizItem } from "./Quiz";

const GROUPS: { kind: BookmarkKind; de: string; en: string }[] = [
  { kind: "question", de: "Quizfragen", en: "Quiz questions" },
  { kind: "lesson", de: "Lektionen", en: "Lessons" },
  { kind: "paragraph", de: "Textstellen", en: "Paragraphs" },
  { kind: "oral", de: "Mündliche Prüfung", en: "Oral exam" },
  { kind: "species", de: "Wildarten", en: "Animals" },
];

export function Bookmarks({ questions }: { questions: QuizItem[] }) {
  const { bookmarks } = useProgress();
  // The question set is fixed when practice starts, so un-starring during the round doesn't reshuffle it.
  const [practice, setPractice] = useState<QuizItem[] | null>(null);

  const entries = Object.entries(bookmarks).sort((a, b) => b[1].addedAt.localeCompare(a[1].addedAt));
  const saved = questions.filter((q) => bookmarks[`question:${q.key}`]);

  if (practice) {
    return (
      <div className="space-y-3">
        <button className="btn-ghost text-sm" onClick={() => setPractice(null)}>← Back to bookmarks</button>
        <Quiz items={practice} mode="practice" />
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="card space-y-2 p-6 text-muted">
        <p>No bookmarks yet.</p>
        <p className="text-sm">
          Open a <Link className="text-accent hover:underline" href="/">lesson</Link>, a quiz or an{" "}
          <Link className="text-accent hover:underline" href="/arten">animal</Link> and tap <span className="text-text">☆ Bookmark</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {saved.length > 0 && (
        <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <p>
            <strong>{saved.length}</strong> bookmarked quiz {saved.length === 1 ? "question" : "questions"}
          </p>
          <button className="btn-primary" onClick={() => setPractice(saved)}>Practise them</button>
        </div>
      )}
      {GROUPS.map((g) => {
        const list = entries.filter(([, b]) => b.kind === g.kind);
        if (list.length === 0) return null;
        return (
          <section key={g.kind} className="space-y-2">
            <h2 className="font-semibold">
              <span lang="de">{g.de}</span> <span className="font-normal text-muted">· {g.en} ({list.length})</span>
            </h2>
            <ul className="space-y-2">
              {list.map(([key, b]) => (
                <Row key={key} bookmarkKey={key} b={b} question={g.kind === "question" ? questions.find((q) => `question:${q.key}` === key) : undefined} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function Row({ bookmarkKey, b, question }: { bookmarkKey: string; b: Bookmark; question?: QuizItem }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="card space-y-2 p-3">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          {question ? (
            <button className="text-left font-medium hover:underline" lang="de" onClick={() => setOpen(!open)}>{b.title}</button>
          ) : (
            <Link className="font-medium hover:underline" lang="de" href={b.href}>{b.title}</Link>
          )}
          {b.subtitle && <p className="text-sm text-muted">{b.subtitle}</p>}
        </div>
        <button
          className="shrink-0 text-warn hover:underline"
          title="Remove bookmark"
          aria-label={`Remove bookmark: ${b.title}`}
          onClick={() => removeBookmark(bookmarkKey)}
        >
          ★
        </button>
      </div>
      {question && open && (
        <div className="space-y-2 rounded-lg bg-surface-2 p-3 text-sm">
          <ul className="space-y-1">
            {question.options.map((o, i) => (
              <li key={i} className={question.correct.includes(i) ? "font-medium text-ok" : "text-muted"}>
                {question.correct.includes(i) ? "✓" : "✗"} <span lang="de">{o.de}</span> <span className="text-muted">· {o.en}</span>
              </li>
            ))}
          </ul>
          <p lang="de">{question.explanationDe}</p>
          <p className="text-muted">{question.explanationEn}</p>
          {question.lessonId && (
            <Link className="text-accent hover:underline" href={`/section/${question.sectionId}/${question.lessonId}`}>Review the lesson →</Link>
          )}
        </div>
      )}
      {question === undefined && b.kind === "question" && <p className="text-xs text-muted">This question is no longer in the app.</p>}
    </li>
  );
}
