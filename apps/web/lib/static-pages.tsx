import { prisma } from '@/lib/prisma';
import { Metadata } from 'next';
import { MarkdownContent } from '@/components/shared/markdown-content';

async function getCmsContent(key: string, locale: string) {
  const content = await prisma.cMSContent.findUnique({ where: { key } });
  if (!content) return null;
  try {
    const obj = content.content as Record<string, string>;
    return obj[locale] || obj['en'] || null;
  } catch {
    return null;
  }
}

export function createStaticPage(pageKey: string, fallbackTitle: string) {
  async function StaticPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const content = await getCmsContent(pageKey, locale);

    return (
      <div className="min-h-screen bg-muted">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground font-display tracking-tight mb-8">
            {fallbackTitle}
          </h1>
          {content ? (
            <div className="prose prose-stone prose-headings:font-display prose-headings:text-foreground prose-p:text-muted-foreground prose-p:leading-relaxed max-w-none">
              <MarkdownContent content={content} />
            </div>
          ) : (
            <p className="text-muted-foreground">Content coming soon.</p>
          )}
        </div>
      </div>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    return {
      title: `${fallbackTitle} — Srimaccafes`,
      description: `${fallbackTitle} for Srimaccafes eco-friendly edible waffle cups.`,
      alternates: {
        languages: {
          en: `https://srimaccafes.in/en/${pageKey.split('.')[1] || pageKey}`,
          ta: `https://srimaccafes.in/ta/${pageKey.split('.')[1] || pageKey}`,
        },
      },
    };
  }

  StaticPage.generateMetadata = generateMetadata;
  return StaticPage;
}
