'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const CATEGORIES = [
  { value: '', en: 'All', ta: 'அனைத்தும்' },
  { value: 'PLAIN', en: 'Plain', ta: 'சாதாரண' },
  { value: 'CHOCOLATE', en: 'Chocolate', ta: 'சாக்லேட்' },
  { value: 'STRAWBERRY', en: 'Strawberry', ta: 'ஸ்ட்ராபெரி' },
  { value: 'MANGO', en: 'Mango', ta: 'மாங்கோ' },
  { value: 'ORANGE', en: 'Orange', ta: 'ஆரஞ்சு' },
  { value: 'LOGO_PRINTED', en: 'Logo Printed', ta: 'லோகோ பிரிண்ட்' },
];

interface CategoryFiltersProps {
  locale: string;
  activeCategory?: string;
}

export function CategoryFilters({ locale, activeCategory }: CategoryFiltersProps) {
  const pathname = usePathname();

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
      {CATEGORIES.map((cat) => {
        const isActive = (cat.value || '') === (activeCategory || '');
        const href = cat.value
          ? `${pathname}?category=${cat.value}`
          : pathname;

        return (
          <Link
            key={cat.value}
            href={href}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              isActive
                ? 'bg-primary text-white'
                : 'bg-card text-muted-foreground border border-border hover:border-border hover:text-foreground'
            }`}
          >
            {cat[locale as 'en' | 'ta'] || cat.en}
          </Link>
        );
      })}
    </div>
  );
}
