export const locales = ["en", "ta"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  ta: "தமிழ்",
};

export const localeFlags: Record<Locale, string> = {
  en: "🇬🇧",
  ta: "🇮🇳",
};

export function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}

export function getLocaleFromPath(pathname: string): Locale {
  const segments = pathname.split("/");
  const firstSegment = segments[1];
  if (isValidLocale(firstSegment)) {
    return firstSegment;
  }
  return defaultLocale;
}

export function removeLocaleFromPath(pathname: string): string {
  const segments = pathname.split("/");
  const firstSegment = segments[1];
  if (isValidLocale(firstSegment)) {
    return "/" + segments.slice(2).join("/");
  }
  return pathname;
}
