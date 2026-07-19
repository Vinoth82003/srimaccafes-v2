'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { isValidLocale } from '@/lib/i18n/config';

export function LocaleHtmlLang() {
  const pathname = usePathname();

  useEffect(() => {
    const segment = pathname.split('/')[1];
    if (isValidLocale(segment)) {
      document.documentElement.lang = segment;
    } else {
      document.documentElement.lang = 'en';
    }
  }, [pathname]);

  return null;
}
