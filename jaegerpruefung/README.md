# Jägerprüfung Trainer

A study app for the German hunting licence exam (Jägerprüfung). It is built for a learner who reads German slowly:

- **Sections**: the six written-exam subject areas (Sachgebiete). Each has lessons and a quiz.
- **Bilingual lessons**: the German original and an aligned English translation, paragraph by paragraph. There are four reading modes: side by side, German first (tap to reveal the English), German only, and English only. Key terms are underlined (hover for the English), and you can listen to the German.
- **Tutor chat**: Claude, with the lesson or quiz question you are on as context. Click "Ask the tutor about this" on any paragraph.
- **Quiz**: exam-style multiple choice where more than one answer can be correct. Questions you haven't seen or got wrong come first. The **mock exam** draws questions from every section and gives no feedback until you hand in.
- **Collector agent**: Claude with web search and web fetch. For one section it finds material (laws, the Landesjagdverband, DJV, FLI and similar sources), writes new German lessons with an English translation and source links, and adds quiz questions.

- **Bookmarks (`/merkliste`)**: tap ☆ Bookmark on a lesson, a paragraph, a quiz question, an oral-exam question or an animal. The bookmarks page lists them and lets you practise the bookmarked quiz questions.

Progress is stored in your browser (localStorage). Content lives in `content/sections/*.json`.

## Setup

```bash
cd jaegerpruefung
npm install
cp .env.local.example .env.local   # add ANTHROPIC_API_KEY
npm run dev                        # http://localhost:3100
```

Lessons and quizzes work without a key. The tutor chat and the agent need `ANTHROPIC_API_KEY`.

## Animal guide and oral exam

- **Animal guide (`/arten`)**: 59 game species, each with a photo and a German/English fact sheet: identification, size, habitat, food, reproduction, hunters' vocabulary, an exam tip, and its Bavarian open season (from § 19 AVBayJG). In "Identify mode" the names are hidden, which is good practice for the specimens shown in the oral exam. Data: `content/species.json`. Photos: `public/arten/`.
- **Photo credits**: the photos come from iNaturalist and are under Creative Commons licences (CC0, BY, BY-SA, BY-NC or BY-NC-SA). The photographer and licence are shown under every photo. Several are licensed **non-commercial**, so if the app is ever used commercially, those photos must be replaced.
- **Oral exam (`/muendlich`)**: 66 typical examiner questions across the six subject areas, with model answers in German and English, flashcards with self-rating, and an **AI examiner**. The examiner asks one question at a time in German, gives feedback and a model answer, and ends with a rating on the official scale. You can answer by voice with the 🎤 button (browser speech recognition, German or English). Data: `content/oral.json`. Bavaria publishes no official oral question list; the questions follow § 13 JFPO and the catalogue topics.

## Putting it on your phone

The app is a Progressive Web App (PWA): you can install it on your home screen, it opens full-screen like a normal app, and **all lessons and quizzes are saved on the phone**, so they work without internet. Your progress is also stored on the phone. Only the tutor chat needs a connection.

A phone can only install it from an HTTPS address, so host it once:

1. Push this repository to GitHub.
2. In [Vercel](https://vercel.com/new), import the repository. Set **Root Directory** to `jaegerpruefung` and add the environment variable `ANTHROPIC_API_KEY`. Netlify, Render, or your own server with `npm run build && npm start` also work.
3. Open the deployed address on your phone:
   - **iPhone (Safari):** Share button, then *Add to Home Screen*.
   - **Android (Chrome):** menu ⋮, then *Install app* (or *Add to Home screen*).
4. Open it once while online. The footer shows "All lessons and quizzes saved on this device" when the download is finished.

When new content is deployed, the app downloads it automatically the next time it is opened online. The service worker is in `public/sw.js`, and `/api/offline-pages` lists the pages to download.

On a serverless host like Vercel, the in-app **Collector agent** page can't save files. Run `npm run collect` on your computer, commit the new `content/sections/*.json`, and redeploy. The phone then picks the new lessons up.

## Collecting material with the agent

From the terminal:

```bash
npm run collect -- --section wildtierkunde --state Bayern --lessons 2
npm run collect -- --section waffen --focus "Ballistik und Zielfernrohre"
npm run collect -- --all --state Niedersachsen
```

You can also run it from the **Collector agent** page in the app. That page only works when `ALLOW_WEB_COLLECTOR=true` is set, because it writes files on the server. Leave it off on any public deployment. The page also needs a server with a writable disk, such as `npm run dev` or a self-hosted `npm start`; serverless hosts will not keep the new files.

Section ids: `wildtierkunde`, `jagdbetrieb`, `waffen`, `jagdhunde`, `wildbrethygiene`, `jagdrecht`.

How the agent works (`lib/agent/collector.ts`):

1. The agent receives the section, its research topics, the lessons that already exist, and your federal state.
2. It uses the server-side `web_search` and `web_fetch` tools to find and read sources.
3. It calls `save_lesson`, then `save_quiz_questions`. Their schemas are strict, and every input is checked again with zod before anything is written.
4. A lesson with an existing id replaces the old one. Quiz questions whose German text duplicates an existing question are skipped. Each write is atomic.

On copyright: statutes are public domain in Germany (§ 5 UrhG), so the agent quotes them verbatim and marks them as such. For every other source it writes its own German study text and links the original.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server on port 3100 |
| `npm run build` / `npm start` | Production build / server |
| `npm run collect -- …` | Run the collector agent |
| `npm run validate` | Validate all content files |
| `npm test` | Unit tests (quiz scoring, merge logic, agent loop with a mocked client, content files) |

## Content: built around the Bavarian exam

The six sections are the six subject areas (Sachgebiete) of the Bavarian Jägerprüfung (JFPO § 10). Each section lists every sub-topic of the official Bavarian question catalogue (edition 11 November 2026, published by the Landesamt für Maß und Gewicht), with the number of official questions on that topic, and links the lessons that cover it. All 41 topics have at least one lesson: 71 lessons and 445 practice questions in total.

- The practice questions are written for this app; they are not copied from the catalogue. The official PDFs are copy-protected, so they were used as a map of what the exam asks. Practise with the original questions on the [LMG website](https://www.lmg.bayern.de/aufgaben_leistungen/jaegerpruefung/index.html), linked from the app's "The exam" page.
- The mock exam follows § 12 JFPO: 16 questions each from areas 1–5, 20 from area 6, and a pass mark of 75% fully correct answers.
- Bavarian law is used where it differs from federal law (hunting seasons from § 19 AVBayJG, minimum district sizes, night hunting, cull plans, game damage). Statutes are summarised; check them against the official text before relying on legal details.
- Topics and depth were cross-checked against free study articles on waidwissen.com. No text, mnemonics or questions were copied; every lesson is written for this app and checked against the statutes. Where those articles were out of date (the Bavarian night-sight and suppressor rules), the current Art. 29 BayJG (in force since 1 April 2026) was followed.
