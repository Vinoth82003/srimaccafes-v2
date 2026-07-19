import { type Locale, defaultLocale } from "./config";
import en from "./translations/en.json";
import ta from "./translations/ta.json";

const translations: Record<Locale, typeof en> = {
  en,
  ta,
};

/**
 * Get a nested value from an object using a dot-notation path
 */
function getNestedValue(obj: Record<string, unknown>, path: string): string | undefined {
  return path.split(".").reduce<unknown>((current, key) => {
    return current && typeof current === "object" && key in current
      ? (current as Record<string, unknown>)[key]
      : undefined;
  }, obj) as string | undefined;
}

/**
 * Interpolate variables in a translation string
 * Example: "Hello {name}" with { name: "World" } → "Hello World"
 */
function interpolate(
  template: string,
  params: Record<string, string | number> = {}
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    return params[key] !== undefined ? String(params[key]) : `{${key}}`;
  });
}

/**
 * Get a translation by key path with optional interpolation
 */
export function t(
  key: string,
  locale: Locale = defaultLocale,
  params: Record<string, string | number> = {}
): string {
  const value = getNestedValue(translations[locale], key);
  if (value === undefined) {
    // Fallback to English if translation not found
    const fallback = getNestedValue(translations[defaultLocale], key);
    if (fallback === undefined) {
      return key;
    }
    return interpolate(fallback, params);
  }
  return interpolate(value, params);
}

/**
 * Get all translations for a locale
 */
export function getTranslations(locale: Locale): typeof en {
  return translations[locale] || translations[defaultLocale];
}

/**
 * Check if a locale is valid
 */
export { isValidLocale, locales, type Locale, defaultLocale } from "./config";
