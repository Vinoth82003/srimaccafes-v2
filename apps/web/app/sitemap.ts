import { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://srimaccafes.in';

  const locales = ['en', 'ta'];

  const publicPages = [
    { path: '', changeFrequency: 'weekly' as const, priority: 1 },
    { path: '/products', changeFrequency: 'daily' as const, priority: 0.9 },
    { path: '/about', changeFrequency: 'monthly' as const, priority: 0.6 },
    { path: '/contact', changeFrequency: 'monthly' as const, priority: 0.5 },
    { path: '/terms', changeFrequency: 'yearly' as const, priority: 0.3 },
    { path: '/privacy', changeFrequency: 'yearly' as const, priority: 0.3 },
    { path: '/shipping', changeFrequency: 'yearly' as const, priority: 0.3 },
    { path: '/returns', changeFrequency: 'yearly' as const, priority: 0.3 },
    { path: '/refund', changeFrequency: 'yearly' as const, priority: 0.3 },
    { path: '/cancellation', changeFrequency: 'yearly' as const, priority: 0.3 },
    { path: '/disclaimer', changeFrequency: 'yearly' as const, priority: 0.2 },
    { path: '/food-safety-disclaimer', changeFrequency: 'yearly' as const, priority: 0.2 },
    { path: '/cod-policy', changeFrequency: 'yearly' as const, priority: 0.2 },
  ];

  const staticPages: MetadataRoute.Sitemap = publicPages.flatMap((page) =>
    locales.map((locale) => ({
      url: `${baseUrl}/${locale}${page.path}`,
      lastModified: new Date(),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    }))
  );

  // Dynamic product pages
  const products = await prisma.product.findMany({
    where: { active: true },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  });

  const productPages: MetadataRoute.Sitemap = products.flatMap((p) => [
    { url: `${baseUrl}/en/products/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.8 },
    { url: `${baseUrl}/ta/products/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly' as const, priority: 0.8 },
  ]);

  return [...staticPages, ...productPages];
}
