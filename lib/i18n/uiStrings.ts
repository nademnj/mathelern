import type { Locale } from "./types";

// Plain data + a pure lookup function -- no "use client", no React -- so the
// SAME dictionary is importable both from client components (via useT() in
// LocaleContext.tsx) and from server-side generator functions that need the
// handful of recurring short solution-step labels (Gegeben/Ergebnis/...)
// without pulling React into lib/generators/*.ts.

export const UI_STRINGS = {
  "nav.lessons": { de: "Lektionen", fr: "Leçons" },
  "nav.progress": { de: "Fortschritt", fr: "Progrès" },
  "nav.logout": { de: "Abmelden", fr: "Déconnexion" },
  "nav.gradeLabel": { de: "{n}. Klasse", fr: "{n}e année" },

  "track.mittelschule_m": { de: "Mittelschule M-Zug", fr: "Mittelschule (filière M)" },
  "track.fos": { de: "FOS", fr: "FOS" },
  "track.realschule": { de: "Realschule", fr: "Realschule" },

  "dashboard.welcome": { de: "Willkommen, {name}!", fr: "Bienvenue, {name} !" },
  "dashboard.chooseLesson": { de: "– Lektionen wählen", fr: "– Choisir une leçon" },
  "dashboard.noLessons": {
    de: "Für deine Klasse sind noch keine Lektionen veröffentlicht. Schau bald wieder vorbei!",
    fr: "Pour ta classe, aucune leçon n'est encore publiée. Reviens bientôt !",
  },
  "dashboard.parentInviteTitle": { de: "Einladungscode für Eltern", fr: "Code d'invitation pour les parents" },
  "dashboard.parentInviteBody": {
    de: "Gib diesen Code deinen Eltern, damit sie deinen Fortschritt sehen können:",
    fr: "Donne ce code à tes parents pour qu'ils puissent voir tes progrès :",
  },

  "topic.lessons": { de: "Lektionen", fr: "Leçons" },
  "topic.episode": { de: "Folge {n}:", fr: "Épisode {n} :" },
  "topic.minutesSuffix": { de: "Min.", fr: "min" },
  "topic.noLessonsPublished": {
    de: "Für dieses Thema ist noch keine Lektion veröffentlicht.",
    fr: "Pour ce thème, aucune leçon n'est encore publiée.",
  },
  "topic.exercises": { de: "Übungen", fr: "Exercices" },
  "topic.startExercises": { de: "Übungen starten", fr: "Commencer les exercices" },
  "gradeRoadmap.noTopics": { de: "Noch keine Themen veröffentlicht.", fr: "Aucun thème publié pour l'instant." },
  "mastery.notStarted": { de: "Noch nicht begonnen", fr: "Pas encore commencé" },
  "mastery.inProgress": { de: "In Bearbeitung", fr: "En cours" },
  "mastery.struggling": { de: "Braucht Übung", fr: "Besoin de pratique" },
  "mastery.mastered": { de: "Gemeistert", fr: "Maîtrisé" },
  "mastery.signalToast": {
    de: "Kein Problem – wir üben das nochmal etwas einfacher, Schritt für Schritt.",
    fr: "Pas de problème – on va réviser ça un peu plus simplement, étape par étape.",
  },

  "lesson.muteNarration": { de: "Vorlesen stummschalten", fr: "Couper la lecture à voix haute" },
  "lesson.unmuteNarration": { de: "Vorlesen einschalten", fr: "Activer la lecture à voix haute" },
  "lesson.stepOf": { de: "Schritt {i} von {n}", fr: "Étape {i} sur {n}" },
  "lesson.saving": { de: "Wird gespeichert…", fr: "Enregistrement…" },
  "lesson.finish": { de: "Lektion abschließen", fr: "Terminer la leçon" },
  "lesson.next": { de: "Weiter", fr: "Suivant" },
  "lesson.replay": { de: "🔊 Nochmal hören", fr: "🔊 Réécouter" },

  "exercise.back": { de: "← Zurück", fr: "← Retour" },
  "exercise.toLesson": { de: "📖 Zur Lektion", fr: "📖 Voir la leçon" },
  "exercise.masteredTitle": { de: "🎉 Thema gemeistert!", fr: "🎉 Thème maîtrisé !" },
  "exercise.masteredBody": {
    de: "Du beherrschst „{title}“ jetzt richtig gut. Mastery-Score: {score}/100",
    fr: "Tu maîtrises bien « {title} » maintenant. Score de maîtrise : {score}/100",
  },
  "exercise.backToTopic": { de: "Zurück zum Thema", fr: "Retour au thème" },
  "exercise.titleSuffix": { de: "– Übung", fr: "– Exercice" },
  "exercise.examMode": { de: "📝 Prüfungsmodus", fr: "📝 Mode examen" },
  "exercise.tierProgress": {
    de: "Stufe {t} von 5 · Fortschritt {s}/100",
    fr: "Niveau {t} sur 5 · Progression {s}/100",
  },
  "exercise.generateExam": {
    de: "📝 Prüfungsaufgabe generieren (KI, steigende Schwierigkeit)",
    fr: "📝 Générer un exercice d'examen (IA, difficulté croissante)",
  },
  "exercise.loading": { de: "Lädt…", fr: "Chargement…" },
  "exercise.aiCreating": {
    de: "📝 KI erstellt eine Prüfungsaufgabe im Stil einer echten Schulaufgabe…",
    fr: "📝 L'IA crée un exercice dans le style d'un vrai contrôle…",
  },
  "exercise.checkAnswer": { de: "Antwort prüfen", fr: "Vérifier la réponse" },
  "exercise.correct": { de: "Richtig! 🎉", fr: "Correct ! 🎉" },
  "exercise.incorrect": { de: "Noch nicht ganz richtig.", fr: "Pas tout à fait correct." },
  "exercise.explainStepByStep": {
    de: "📋 Ergebnis zeigen: Schritt für Schritt erklärt (KI)",
    fr: "📋 Voir le résultat : expliqué étape par étape (IA)",
  },
  "exercise.aiExplaining": { de: "KI erklärt jeden Schritt…", fr: "L'IA explique chaque étape…" },
  "exercise.finish": { de: "Beenden", fr: "Terminer" },
  "exercise.nextExercise": { de: "Nächste Übung", fr: "Exercice suivant" },
  "exercise.nextExam": { de: "📝 Nächste Prüfungsaufgabe", fr: "📝 Exercice d'examen suivant" },
  "exercise.lessonRecapTitle": { de: "📘 Lektion zur Erinnerung", fr: "📘 Leçon pour rappel" },
  "exercise.reviewLesson": { de: "Lektion nochmal ansehen", fr: "Revoir la leçon" },

  "solution.title": { de: "Lösungsweg", fr: "Solution détaillée" },
  "detailedSolution.title": { de: "📋 Schritt für Schritt erklärt", fr: "📋 Expliqué étape par étape" },
  "detailedSolution.related": { de: "🔗 Hängt zusammen mit:", fr: "🔗 En lien avec :" },

  "equationStep.back": { de: "Zurück", fr: "Retour" },
  "equationStep.stepOf": { de: "Schritt {current} von {total}", fr: "Étape {current} sur {total}" },
  "equationStep.next": { de: "Nächster Schritt", fr: "Étape suivante" },

  "chat.closeTutor": { de: "Mathe-Tutor schließen", fr: "Fermer le tuteur de maths" },
  "chat.openTutor": { de: "Mathe-Tutor öffnen", fr: "Ouvrir le tuteur de maths" },
  "chat.title": { de: "Mathe-Tutor", fr: "Tuteur de maths" },
  "chat.muteSpeech": { de: "Sprachausgabe stummschalten", fr: "Couper la synthèse vocale" },
  "chat.unmuteSpeech": { de: "Sprachausgabe einschalten", fr: "Activer la synthèse vocale" },
  "chat.seeingLesson": { de: "📍 sieht gerade: {title} (Schritt {n})", fr: "📍 regarde actuellement : {title} (étape {n})" },
  "chat.seeingExercise": {
    de: "📍 sieht gerade: {title} – „{prompt}“",
    fr: "📍 regarde actuellement : {title} – « {prompt} »",
  },
  "chat.emptyState": {
    de: "Frag mich etwas zu deiner aktuellen Aufgabe!",
    fr: "Pose-moi une question sur ton exercice actuel !",
  },
  "chat.typing": { de: "Tutor tippt…", fr: "Le tuteur écrit…" },
  "chat.placeholder": { de: "Frag etwas…", fr: "Pose une question…" },
  "chat.send": { de: "Senden", fr: "Envoyer" },
  "chat.listen": { de: "🔊 Vorlesen", fr: "🔊 Écouter" },

  "progress.title": { de: "Fortschritt – {grade}", fr: "Progrès – {grade}" },
  "progress.overall": { de: "Gesamtfortschritt", fr: "Progrès global" },
  "progress.summary": {
    de: "{m} von {n} Themen gemeistert ({p}%)",
    fr: "{m} thèmes maîtrisés sur {n} ({p} %)",
  },
  "progress.topics": { de: "Themen", fr: "Thèmes" },
  "progress.milestones": { de: "Meilensteine", fr: "Jalons" },
  "progress.noMilestones": {
    de: "Noch keine Meilensteine verfügbar.",
    fr: "Aucun jalon disponible pour l'instant.",
  },

  // Recurring short labels reused across dozens of generator solutionSteps /
  // EquationStepReveal beats -- kept here so M10/FOS11 generators can import
  // `t("label.given", locale)` instead of needing per-lesson translation.
  "label.given": { de: "Gegeben", fr: "Donné" },
  "label.result": { de: "Ergebnis", fr: "Résultat" },
  "label.formula": { de: "Formel", fr: "Formule" },
  "label.rule": { de: "Merksatz", fr: "Règle à retenir" },
  "label.example": { de: "Beispiel", fr: "Exemple" },
  "label.calculation": { de: "Rechnung", fr: "Calcul" },
  "label.step": { de: "Schritt {n}", fr: "Étape {n}" },
  "label.insert": { de: "Einsetzen", fr: "Substitution" },
  "label.answer": { de: "Antwort", fr: "Réponse" },
} as const satisfies Record<string, { de: string; fr: string }>;

export type UiStringKey = keyof typeof UI_STRINGS;

/** Looks up a key and resolves {placeholder} interpolations against `vars`. */
export function t(key: UiStringKey, locale: Locale, vars?: Record<string, string | number>): string {
  const template = UI_STRINGS[key][locale];
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? String(vars[name]) : match));
}
