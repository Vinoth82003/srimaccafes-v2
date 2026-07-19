import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/api/', '/cart/', '/checkout/', '/account/', '/orders/'],
      },
    ],
    sitemap: 'https://srimaccafes.in/sitemap.xml',
  };
}
