"use client";

import { toggleBookmark, useProgress, type Bookmark } from "@/lib/client/progress";

/** A star that saves or removes a bookmark. Bookmarks live in this browser only. */
export function BookmarkButton({
  bookmarkKey,
  entry,
  variant = "link",
}: {
  bookmarkKey: string;
  entry: Omit<Bookmark, "addedAt">;
  variant?: "link" | "button";
}) {
  const saved = Boolean(useProgress().bookmarks[bookmarkKey]);
  const label = saved ? "Bookmarked" : "Bookmark";
  return (
    <button
      type="button"
      aria-pressed={saved}
      title={saved ? "Remove bookmark" : "Save to your bookmarks"}
      onClick={() => toggleBookmark(bookmarkKey, entry)}
      className={
        variant === "button"
          ? `btn-ghost shrink-0 text-sm ${saved ? "text-warn" : ""}`
          : `inline-flex items-center gap-1 hover:underline ${saved ? "text-warn" : "text-accent"}`
      }
    >
      <span aria-hidden>{saved ? "★" : "☆"}</span>
      {label}
    </button>
  );
}
