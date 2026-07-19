"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { t, type Locale, defaultLocale, isValidLocale } from "./index";

interface I18nContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  switchLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

interface I18nProviderProps {
  children: ReactNode;
  initialLocale?: Locale;
}

export function I18nProvider({ children, initialLocale = defaultLocale }: I18nProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  // Sync state only — used when a page derives the active locale from the URL.
  // Does NOT persist to cookie, so navigation can't accidentally flip the locale.
  const setLocale = useCallback((newLocale: Locale) => {
    if (isValidLocale(newLocale)) {
      setLocaleState(newLocale);
    }
  }, []);

  // Explicit user action (e.g. language switcher) — persists the choice.
  const switchLocale = useCallback((newLocale: Locale) => {
    if (isValidLocale(newLocale)) {
      setLocaleState(newLocale);
      document.cookie = `locale=${newLocale};path=/;max-age=31536000`;
      document.documentElement.lang = newLocale;
    }
  }, []);

  const translate = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      return t(key, locale, params);
    },
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, switchLocale, t: translate }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}

/**
 * Hook to get a translation by key
 */
export function useTranslation(key: string, params?: Record<string, string | number>) {
  const { locale } = useI18n();
  return t(key, locale, params);
}
