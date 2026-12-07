export type Locale = "de" | "fr";

/** A string authored in only one language (legacy content) or both. */
export type LocalizedString = string | { de: string; fr: string };
export type LocalizedStringArray = string[] | { de: string[]; fr: string[] };

export function resolveLocalizedString(value: LocalizedString, locale: Locale): string {
  return typeof value === "string" ? value : value[locale] ?? value.de;
}

export function resolveLocalizedStringArray(value: LocalizedStringArray, locale: Locale): string[] {
  return Array.isArray(value) ? value : value[locale] ?? value.de;
}
