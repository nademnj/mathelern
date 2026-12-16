import Link from "next/link";
import { connection } from "next/server";
import { listSections } from "@/lib/content/store";
import { Bookmarks } from "@/components/Bookmarks";
import type { QuizItem } from "@/components/Quiz";

export default async function BookmarksPage() {
  await connection();
  const sections = await listSections();
  const questions: QuizItem[] = sections.flatMap((s) =>
    s.quiz.map((q) => ({ ...q, sectionId: s.id, sectionTitle: s.titleDe, key: `${s.id}/${q.id}` }))
  );

  return (
    <div className="space-y-4">
      <Link href="/" className="text-sm text-muted hover:text-text">← All sections</Link>
      <h1 className="text-2xl font-semibold">Merkliste · Bookmarks</h1>
      <p className="max-w-3xl text-sm text-muted">
        Tap ☆ Bookmark on a lesson, a paragraph, a quiz question, an oral-exam question or an animal to save it here.
        Bookmarks are stored on this device only.
      </p>
      <Bookmarks questions={questions} />
    </div>
  );
}
