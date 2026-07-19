'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useTransform,
  useInView,
} from 'motion/react';
import { ArrowRight, Star } from 'lucide-react';
import { PriceDisplay } from '@/components/ui/price-display';
import { WishlistButton } from '@/components/ui/wishlist-button';

interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  images: string[];
  variants: Array<{
    id: string;
    size: string;
    pricePaise: number;
    inStock: boolean;
  }>;
  averageRating: number | null;
}

interface FeaturedProductsProps {
  products: Product[];
  locale: string;
}

function ScrubWord({
  word,
  scrollYProgress,
  start,
  end,
}: {
  word: string;
  scrollYProgress: ReturnType<typeof useScroll>['scrollYProgress'];
  start: number;
  end: number;
}) {
  const opacity = useTransform(scrollYProgress, [start, end], [0.08, 1]);
  return (
    <motion.span className="inline-block mr-[0.28em]" style={{ opacity }}>
      {word}
    </motion.span>
  );
}

function ScrubRevealText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'start 0.35'],
  });

  const words = text.split(' ');

  return (
    <div ref={ref} className={className}>
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return (
          <ScrubWord
            key={i}
            word={word}
            scrollYProgress={scrollYProgress}
            start={start}
            end={end}
          />
        );
      })}
    </div>
  );
}

const CARD_THEMES = [
  { bg: 'bg-primary', imageBg: 'bg-primary/5', accent: '155,40%,30%' },
  { bg: 'bg-[hsl(38,30%,96%)]', imageBg: 'bg-secondary/5', accent: '38,70%,50%' },
  { bg: 'bg-card', imageBg: 'bg-muted', accent: '25,45%,50%' },
  { bg: 'bg-card', imageBg: 'bg-muted', accent: '199,89%,48%' },
  { bg: 'bg-[hsl(155,20%,97%)]', imageBg: 'bg-primary/5', accent: '155,40%,25%' },
  { bg: 'bg-[hsl(38,25%,95%)]', imageBg: 'bg-secondary/5', accent: '38,60%,45%' },
];

const GRID_SPANS = [
  'col-span-1 sm:col-span-2 lg:col-span-3 row-span-1 lg:row-span-2',
  'col-span-1 sm:col-span-1 lg:col-span-3 row-span-1',
  'col-span-1 sm:col-span-1 lg:col-span-3 row-span-1',
  'col-span-1 sm:col-span-1 lg:col-span-2 row-span-1',
  'col-span-1 sm:col-span-1 lg:col-span-2 row-span-1',
  'col-span-1 sm:col-span-2 lg:col-span-2 row-span-1',
];

function ProductBentoCard({
  product,
  index,
  locale,
}: {
  product: Product;
  index: number;
  locale: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const theme = CARD_THEMES[index % CARD_THEMES.length];
  const span = GRID_SPANS[index % GRID_SPANS.length];
  const isDark = index === 0;

  const lowestPrice = Math.min(...product.variants.map((v) => v.pricePaise));
  const highestPrice = Math.max(...product.variants.map((v) => v.pricePaise));
  const content = {
    en: { from: 'From', inStock: 'In Stock', outOfStock: 'Out of Stock', sizes: 'sizes', view: 'View' },
    ta: { from: 'இருந்து', inStock: 'சரக்கு உள்ளது', outOfStock: 'சரக்கு இல்லை', sizes: 'அளவுகள்', view: 'பார்க்க' },
  };
  const t = content[locale as 'en' | 'ta'] || content.en;

  const textColor = isDark ? 'text-primary-foreground' : 'text-foreground';
  const descColor = isDark ? 'text-primary-foreground/60' : 'text-muted-foreground';

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{
        duration: 0.6,
        delay: index * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`group ${span} min-h-[280px] lg:min-h-[320px]`}
    >
      <Link href={`/products/${product.slug}`} className="block h-full">
        <div
          className={`relative h-full ${theme.bg} rounded-2xl overflow-hidden flex flex-col transition-all duration-500 ease-out hover:shadow-xl hover:shadow-black/[0.04]`}
        >
          {/* Product image */}
          <div className={`relative flex-1 ${theme.imageBg} overflow-hidden`}>
            {product.images[0] ? (
              <Image
                src={product.images[0]}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
                No Image
              </div>
            )}

            {/* Wishlist */}
            <div className="absolute top-3 right-3 z-10">
              <div
                className={`rounded-full ${
                  isDark ? 'bg-primary-foreground/15' : 'bg-card/80 backdrop-blur-sm'
                }`}
              >
                <WishlistButton productId={product.id} />
              </div>
            </div>

            {/* Rating badge */}
            {product.averageRating && (
              <div
                className={`absolute top-3 left-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                  isDark
                    ? 'bg-primary-foreground/15 text-primary-foreground'
                    : 'bg-card/80 backdrop-blur-sm text-foreground'
                }`}
              >
                <Star className="w-3 h-3 fill-current" />
                {product.averageRating.toFixed(1)}
              </div>
            )}

            {/* Hover arrow */}
            <div
              className={`absolute bottom-3 right-3 z-10 w-9 h-9 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500 ease-out ${
                isDark ? 'bg-primary-foreground/15' : 'bg-card/80 backdrop-blur-sm'
              }`}
            >
              <ArrowRight
                className={`w-4 h-4 ${
                  isDark ? 'text-primary-foreground' : 'text-foreground'
                }`}
              />
            </div>
          </div>

          {/* Info bar */}
          <div className={`px-5 py-4 ${isDark ? '' : 'border-t border-border/40'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3
                  className={`font-semibold text-[15px] leading-snug tracking-tight truncate ${textColor}`}
                >
                  {product.name}
                </h3>
                <p className={`text-xs mt-0.5 ${descColor}`}>
                  {product.variants.length} {t.sizes}
                </p>
              </div>
              <div className="flex-shrink-0 text-right">
                <span className={`text-sm font-semibold ${textColor}`}>
                  <PriceDisplay pricePaise={lowestPrice} highPricePaise={highestPrice} />
                </span>
              </div>
            </div>
          </div>

          {/* Ambient corner glow */}
          <div
            className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full opacity-0 group-hover:opacity-100 blur-3xl transition-opacity duration-700 pointer-events-none"
            style={{ backgroundColor: `hsl(${theme.accent} / 0.1)` }}
          />
        </div>
      </Link>
    </motion.div>
  );
}

export function FeaturedProducts({ products, locale }: FeaturedProductsProps) {
  if (products.length === 0) return null;

  const displayProducts = products.slice(0, 6);

  return (
    <section className="relative py-32 md:py-48 overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 w-[60vw] h-[40vh] rounded-full bg-[radial-gradient(ellipse_at_center,_hsl(38,70%,88%)_0%,_transparent_70%)] opacity-20" />
      </div>

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Scrub-reveal headline */}
        <div className="mb-16 md:mb-24 max-w-3xl">
          <ScrubRevealText
            text="Every sip deserves a second act"
            className="text-[clamp(2rem,4.5vw,3.8rem)] font-bold text-foreground font-display tracking-tight leading-[1.1]"
          />
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-lg text-muted-foreground mt-6 max-w-xl leading-relaxed"
          >
            {locale === 'ta'
              ? 'உங்கள் பானத்திற்குப் பிறகு சாப்பிடக்கூடிய பிரீமியம் வாஃபிள் கப்கள்.'
              : 'Premium waffle cups you can eat after your drink. Five flavors, custom logos, delivered across India.'}
          </motion.p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-8 auto-rows-[minmax(280px,auto)] gap-3 md:gap-4">
          {displayProducts.map((product, index) => (
            <ProductBentoCard
              key={product.id}
              product={product}
              index={index}
              locale={locale}
            />
          ))}
        </div>

        {/* View All link */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 md:mt-16"
        >
          <Link
            href={`/${locale}/products`}
            className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-300"
          >
            {locale === 'ta' ? 'அனைத்து தயாரிப்புகளையும் பார்க்க' : 'View all products'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
