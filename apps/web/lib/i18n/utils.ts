import { Prisma } from '@prisma/client';

export function getLocalizedText(
  text: Prisma.JsonValue | null,
  locale: string,
  fallback: string = ''
): string {
  if (!text) return fallback;

  try {
    const obj = text as Record<string, string>;
    return obj[locale] || obj['en'] || fallback;
  } catch {
    return fallback;
  }
}

export function getLocalizedProductName(
  name: Prisma.JsonValue | null,
  locale: string
): string {
  return getLocalizedText(name, locale, 'Unnamed Product');
}

export function getLocalizedDescription(
  description: Prisma.JsonValue | null,
  locale: string
): string {
  return getLocalizedText(description, locale, '');
}
