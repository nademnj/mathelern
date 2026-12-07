-- lessons.title was `text` -- too narrow to hold a bilingual {de,fr} title
-- for the new M10/FOS11 French content. Converted to jsonb so it can hold
-- EITHER a plain JSON string (existing/legacy lessons, read back as a plain
-- JS string by the client -- no app code changes needed for those) OR a
-- {"de": "...", "fr": "..."} object (new bilingual lessons), mirroring the
-- same union already used for every other translatable field in
-- lib/content/lessonSchema.ts. `to_jsonb(title)` on the existing text values
-- turns each into a jsonb string scalar, so nothing currently published
-- changes behavior.
alter table lessons alter column title type jsonb using to_jsonb(title);
