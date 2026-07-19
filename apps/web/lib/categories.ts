import { ProductCategory } from '@prisma/client';

type Locale = 'en' | 'ta';

interface CategoryMeta {
  name: { en: string; ta: string };
  slug: string;
}

export const CATEGORY_META: Record<ProductCategory, CategoryMeta> = {
  PLAIN: { name: { en: 'Plain', ta: 'எளிய' }, slug: 'plain' },
  CHOCOLATE: { name: { en: 'Chocolate', ta: 'சாக்லேட்' }, slug: 'chocolate' },
  STRAWBERRY: { name: { en: 'Strawberry', ta: 'ஸ்ட்ராபெர்ரி' }, slug: 'strawberry' },
  MANGO: { name: { en: 'Mango', ta: 'மாம்பழம்' }, slug: 'mango' },
  ORANGE: { name: { en: 'Orange', ta: 'ஆரஞ்சு' }, slug: 'orange' },
  CUSTOM_FLAVOUR: { name: { en: 'Custom Flavour', ta: 'தனிப்பயன் சுவை' }, slug: 'custom-flavour' },
  LOGO_PRINTED: { name: { en: 'Logo Printed', ta: 'லோகோ பிரிண்டட்' }, slug: 'logo-printed' },
  CUSTOM_FLAVOUR_LOGO: {
    name: { en: 'Custom Flavour + Logo', ta: 'தனிப்பயன் சுவை + லோகோ' },
    slug: 'custom-flavour-logo',
  },
};

export function getCategoryName(category: string, locale: string = 'en'): string {
  const meta = CATEGORY_META[category as ProductCategory];
  if (!meta) return category;
  return meta.name[(locale as Locale) === 'ta' ? 'ta' : 'en'];
}

export function categoryToSlug(category: string): string {
  const meta = CATEGORY_META[category as ProductCategory];
  return meta?.slug ?? category.toLowerCase().replace(/_/g, '-');
}

export function slugToCategory(slug: string): ProductCategory | null {
  const entry = Object.entries(CATEGORY_META).find(([, meta]) => meta.slug === slug);
  return entry ? (entry[0] as ProductCategory) : null;
}

export function getAllCategories(
  locale: string = 'en'
): Array<{ id: ProductCategory; name: string; slug: string }> {
  return (Object.keys(CATEGORY_META) as ProductCategory[]).map((key) => ({
    id: key,
    name: getCategoryName(key, locale),
    slug: CATEGORY_META[key].slug,
  }));
}
