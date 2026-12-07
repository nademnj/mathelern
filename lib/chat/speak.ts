"use client";

import type { Locale } from "@/lib/i18n/types";

// Thin wrapper around the Web Speech API (free, no API key) -- used both for
// the chat tutor's spoken answers and for lessons narrating themselves aloud.
//
// The default voice `speechSynthesis` picks is whatever the OS lists first,
// which on Windows is usually a robotic SAPI voice. Browsers also expose
// much better cloud/neural voices (e.g. Chrome's "Google Deutsch") in the
// same voice list -- we just have to ask for one by name instead of taking
// voices[0]. Voices also load asynchronously on first page load, so we wait
// for them once per session instead of racing `getVoices()`.

let voicesReady: Promise<SpeechSynthesisVoice[]> | null = null;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (voicesReady) return voicesReady;
  voicesReady = new Promise((resolve) => {
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      resolve(existing);
      return;
    }
    const handleChange = () => {
      window.speechSynthesis.removeEventListener("voiceschanged", handleChange);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener("voiceschanged", handleChange);
    // Some engines never fire voiceschanged -- don't hang forever.
    setTimeout(() => resolve(window.speechSynthesis.getVoices()), 500);
  });
  return voicesReady;
}

function pickBestVoice(voices: SpeechSynthesisVoice[], locale: Locale): SpeechSynthesisVoice | null {
  const langPrefix = locale === "fr" ? "fr" : "de";
  const matching = voices.filter((v) => v.lang?.toLowerCase().startsWith(langPrefix));
  const pool = matching.length > 0 ? matching : voices;
  if (pool.length === 0) return null;

  // Chrome/Edge's cloud voices ("Google Deutsch"/"Google français", "...
  // Online (Natural)") sound dramatically more fluid than the default local
  // ones; fall back to a named local SAPI voice per language, least robotic
  // of the usual OS-shipped options, before just taking whichever is first.
  const namedFallback = locale === "fr" ? /denise|julie/i : /katja/i;
  return (
    pool.find((v) => /google/i.test(v.name)) ??
    pool.find((v) => /online.*natural|natural.*online/i.test(v.name)) ??
    pool.find((v) => /natural|neural/i.test(v.name)) ??
    pool.find((v) => namedFallback.test(v.name)) ??
    pool.find((v) => v.lang?.toLowerCase() === (locale === "fr" ? "fr-fr" : "de-de")) ??
    pool[0]
  );
}

export async function speak(text: string, locale: Locale) {
  try {
    window.speechSynthesis.cancel();
    const voices = await loadVoices();
    const voice = pickBestVoice(voices, locale);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale === "fr" ? "fr-FR" : "de-DE";
    // Slightly slower than default reads as more deliberate/natural rather
    // than rushed, and gives students with focus difficulties more time.
    utterance.rate = 0.95;
    utterance.pitch = 1;
    if (voice) utterance.voice = voice;

    window.speechSynthesis.speak(utterance);
  } catch {
    // Web Speech API unavailable (unsupported browser) -- fail silently, text is still shown.
  }
}

/** @deprecated use speak(text, "de") -- kept only to avoid touching every call site at once. */
export async function speakGerman(text: string) {
  return speak(text, "de");
}

export function stopSpeaking() {
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
