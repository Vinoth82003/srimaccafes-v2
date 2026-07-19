import { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { MarkdownContent } from '@/components/shared/markdown-content';
import { Leaf, UtensilsCrossed, Handshake } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us — Srimaccafes',
  description:
    'Srimaccafes crafts eco-friendly, edible waffle cups for cafes, restaurants, and events across India.',
};

async function getCmsContent(key: string, locale: string): Promise<string | null> {
  const content = await prisma.cMSContent.findUnique({ where: { key } });
  if (!content) return null;
  try {
    const obj = content.content as Record<string, string>;
    return obj[locale] || obj['en'] || null;
  } catch {
    return null;
  }
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const cmsContent = await getCmsContent('about.content', locale);

  const content = {
    en: {
      heroEyebrow: 'Our Story',
      heroTitle: 'What if your cup was as enjoyable as the drink inside it?',
      heroSubtitle: 'We craft edible waffle cups that are 100% biodegradable — eliminating single-use plastic while adding a delightful twist to every sip.',
      storyTitle: 'Our Story',
      storyP1: 'Srimaccafes was born from a simple idea: what if your cup was as enjoyable as the drink inside it? We craft edible waffle cups that are 100% biodegradable, eliminating single-use plastic waste while adding a delightful twist to every sip.',
      storyP2: 'Our waffle cups come in a range of delicious flavours — from classic Plain to Chocolate, Strawberry, Mango, and Orange. They hold hot and cold beverages, perfect for cafes, restaurants, food trucks, and events.',
      valuesEyebrow: 'Our Values',
      valuesTitle: 'What we stand for.',
      values: [
        { icon: Leaf, title: 'Sustainability', description: 'Every cup is fully edible and biodegradable. Zero waste, zero guilt.' },
        { icon: UtensilsCrossed, title: 'Quality', description: 'Made from premium ingredients, our cups are crafted to hold, not just to serve.' },
        { icon: Handshake, title: 'Partnership', description: 'We work with cafes and businesses to build a sustainable future together.' },
      ],
      ctaTitle: 'Ready to make the switch?',
      ctaSubtitle: 'Join hundreds of cafes and restaurants already using Srimaccafes.',
      ctaProducts: 'Browse Products',
      ctaContact: 'Contact Us',
    },
    ta: {
      heroEyebrow: 'எங்கள் கதை',
      heroTitle: 'உங்கள் கப் உங்கள் பானம் போல் மகிழ்ச்சியாக இருந்தால்?',
      heroSubtitle: 'நாங்கள் 100% உயிர்ச்சிதையக்கூடிய சாப்பிடக்கூடிய வாஃபிள் கப்களை உருவாக்குகிறோம் — ஒற்றைப் பயன்பாட்டு பிளாஸ்ட்டிக் கழிவை நீக்கி, ஒவ்வொரு சிப்பிலும் ஒரு இனிமையான திருப்பத்தைச் சேர்க்கிறோம்.',
      storyTitle: 'எங்கள் கதை',
      storyP1: 'ஸ்ரீமக்காஃபேஸ் ஒரு எளிய யோசனையில் இருந்து பிறந்தது: உங்கள் கப் உங்கள் பானம் போல் மகிழ்ச்சியாக இருந்தால் என்ன? நாங்கள் 100% உயிர்ச்சிதையக்கூடிய சாப்பிடக்கூடிய வாஃபிள் கப்களை உருவாக்குகிறோம், ஒற்றைப் பயன்பாட்டு பிளாஸ்ட்டிக் கழிவை நீக்கி, ஒவ்வொரு சிப்பிலும் ஒரு இனிமையான திருப்பத்தைச் சேர்க்கிறோம்.',
      storyP2: 'எங்கள் வாஃபிள் கப்கள் சுவையான சுவைகளின் வரம்பில் வருகின்றன — சாதாரண சாக்லேட், ஸ்ட்ராபெரி, மாங்கோ மற்றும் ஆரஞ்சு வரை. அவை சூடான மற்றும் குளிர்ந்த பானங்களை வைத்திருக்கின்றன, கஃபேக்கள், உணவகங்கள், உணவு டிரக்குகள் மற்றும் நிகழ்வுகளுக்கு ஏற்றது.',
      valuesEyebrow: 'எங்கள் மதிப்புகள்',
      valuesTitle: 'நாங்கள் எதற்காக நிற்கிறோம்.',
      values: [
        { icon: Leaf, title: 'நிலைத்தன்மை', description: 'ஒவ்வொரு கப்பும் முழுமையாக சாப்பிடக்கூடியது மற்றும் உயிர்ச்சிதையக்கூடியது. சுத்த கழிவு, சுத்த குற்ற உணர்வு.' },
        { icon: UtensilsCrossed, title: 'தரம்', description: 'உயர்தர பொருட்களில் இருந்து தயாரிக்கப்பட்ட, எங்கள் கப்கள் வைத்திருக்க வடிவமைக்கப்பட்டுள்ளன, வெறும் சேவை செய்ய அல்ல.' },
        { icon: Handshake, title: 'கூட்டாண்மை', description: 'நிலையான எதிர்காலத்தை உருவாக்க கஃபேக்கள் மற்றும் வணிகங்களுடன் இணைந்து பணியாற்றுகிறோம்.' },
      ],
      ctaTitle: 'மாற்றத்தை நோக்கி தயாரா?',
      ctaSubtitle: 'ஏற்கனவே ஸ்ரீமக்காஃபேஸைப் பயன்படுத்தும் நூற்றுக்கணக்கான கஃபேக்கள் மற்றும் உணவகங்களில் சேருங்கள்.',
      ctaProducts: 'தயாரிப்புகளை உலாவு',
      ctaContact: 'தொடர்பு கொள்ளுங்கள்',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  return (
    <div className="min-h-screen">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <span className="text-xs font-semibold tracking-wider uppercase text-primary mb-4 block">
                {t.heroEyebrow}
              </span>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground font-display tracking-tight leading-[1.1] mb-6">
                {t.heroTitle}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {t.heroSubtitle}
              </p>
            </div>
            <div className="relative lg:h-[400px]">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-primary-subtle to-brand-secondary-subtle rounded-3xl" />
              <div className="relative h-full flex items-center justify-center">
                <div className="text-8xl">🥤</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Story Content */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <h2 className="text-3xl font-bold text-foreground font-display tracking-tight mb-8">
          {t.storyTitle}
        </h2>
        {cmsContent ? (
          <MarkdownContent content={cmsContent} />
        ) : (
          <div className="space-y-6 text-muted-foreground leading-relaxed">
            <p>{t.storyP1}</p>
            <p>{t.storyP2}</p>
          </div>
        )}
      </section>

      {/* Values Bento */}
      <section className="bg-muted py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold tracking-wider uppercase text-primary mb-3 block">
              {t.valuesEyebrow}
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-display tracking-tight">
              {t.valuesTitle}
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {t.values.map((value, i) => {
              const Icon = value.icon;
              return (
                <div
                  key={i}
                  className="bg-card rounded-2xl border border-border p-8 text-center hover:shadow-md transition-shadow"
                >
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 mb-5">
                    <Icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {value.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-foreground font-display tracking-tight mb-4">
          {t.ctaTitle}
        </h2>
        <p className="text-lg text-muted-foreground mb-8">
          {t.ctaSubtitle}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href={`/${locale}/products`}
            className="inline-flex items-center justify-center px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            {t.ctaProducts}
          </Link>
          <Link
            href={`/${locale}/contact`}
            className="inline-flex items-center justify-center px-6 py-3 border border-border text-foreground rounded-lg font-medium hover:bg-accent transition-colors"
          >
            {t.ctaContact}
          </Link>
        </div>
      </section>
    </div>
  );
}
