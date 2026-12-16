-- lessons.title was `text` -- too narrow to hold a bilingual {de,fr} title
-- for the new M10/FOS11 French content. Converted to jsonb so it can hold
-- EITHER a plain JSON string (existing/legacy lessons, read back as a plain
-- JS string by the client -- no app code changes needed for those) OR a
-- {"de": "...", "fr": "..."} object (new bilingual lessons), mirroring the
-- same union already used for every other translatable field in
-- lib/content/lessonSchema.ts.
--
-- sync-content.ts already writes bilingual titles as JSON-stringified text
-- (e.g. the literal text `{"de":"...","fr":"..."}`) into this text column,
-- since the column only accepted text before this migration. A plain
-- `to_jsonb(title)` would wrap that text as a jsonb STRING SCALAR containing
-- JSON-looking text, not parse it into a real object -- so we detect rows
-- that already look like a JSON object and parse those, and otherwise fall
-- back to to_jsonb to preserve legacy plain-string titles unchanged.
alter table lessons alter column title type jsonb using (
  case
    when title ~ '^\s*\{' then title::jsonb
    else to_jsonb(title)
  end
);
