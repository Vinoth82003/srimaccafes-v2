'use client';

import { useRef } from 'react';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useTransform,
  useInView,
} from 'motion/react';
import { Leaf, Coffee, Megaphone, Handshake, Cookie, ArrowRight } from 'lucide-react';

interface BrandHighlightsProps {
  locale: string;
}

const CARDS = {
  en: [
    {
      icon: Leaf,
      label: 'Eco-Friendly',
      description: 'Every cup is compostable. zero waste, full flavor.',
      accent: '142',
      accentFull: '142,71%,45%',
      image: '/images/hero/state-c/plain-clean.png',
      span: 'col-span-2 row-span-2',
      theme: 'dark' as const,
    },
    {
      icon: Coffee,
      label: 'Five Flavors',
      description: 'Plain, chocolate, mango, strawberry, orange.',
      accent: '38',
      accentFull: '38,70%,50%',
      image: '/images/hero/state-c/chocolate-clean.png',
      span: 'col-span-2 row-span-1',
      theme: 'light' as const,
    },
    {
      icon: Megaphone,
      label: 'Custom Logo',
      description: 'Your brand, printed on our cups.',
      accent: '25',
      accentFull: '25,45%,50%',
      image: '/images/hero/state-c/logo-printed-clean.png',
      span: 'col-span-2 row-span-1',
      theme: 'light' as const,
    },
    {
      icon: Handshake,
      label: 'B2B & B2C',
      description: 'Single orders or bulk. We deliver across India.',
      accent: '199',
      accentFull: '199,89%,48%',
      image: '/images/hero/state-c/custom-flavour-logo-clean.png',
      span: 'col-span-2 row-span-1',
      theme: 'light' as const,
    },
    {
      icon: Cookie,
      label: '100% Edible',
      description: 'Finish your drink, then eat the cup. It is that simple.',
      accent: '38',
      accentFull: '38,70%,45%',
      image: '/images/hero/state-c/mango-clean.png',
      span: 'col-span-3 row-span-1',
      theme: 'warm' as const,
    },
    {
      icon: Leaf,
      label: 'Made in India',
      description: 'Locally sourced, locally manufactured, locally loved.',
      accent: '155',
      accentFull: '155,40%,30%',
      image: '/images/hero/state-c/strawberry-clean.png',
      span: 'col-span-3 row-span-1',
      theme: 'warm' as const,
    },
  ],
  ta: [
    {
      icon: Leaf,
      label: 'சுற்றுச்சூழல் நட்பு',
      description: 'ஒவ்வொரு கப்பும் மக்கும். குப்பை இல்லை, முழு சுவை.',
      accent: '142',
      accentFull: '142,71%,45%',
      image: '/images/hero/state-c/plain-clean.png',
      span: 'col-span-2 row-span-2',
      theme: 'dark' as const,
    },
    {
      icon: Coffee,
      label: 'ஐந்து சுவைகள்',
      description: 'சாதாரண, சாக்லேட், மாங்கா, ஸ்ட்ராபெரி, ஆரஞ்சு.',
      accent: '38',
      accentFull: '38,70%,50%',
      image: '/images/hero/state-c/chocolate-clean.png',
      span: 'col-span-2 row-span-1',
      theme: 'light' as const,
    },
    {
      icon: Megaphone,
      label: 'தனிப்பயன் லோகோ',
      description: 'உங்கள் பிராண்ட், எங்கள் கப்களில் அச்சிடப்படும்.',
      accent: '25',
      accentFull: '25,45%,50%',
      image: '/images/hero/state-c/logo-printed-clean.png',
      span: 'col-span-2 row-span-1',
      theme: 'light' as const,
    },
    {
      icon: Handshake,
      label: 'B2B & B2C',
      description: 'ஒற்றை ஆர்டர் அல்லது மொத்தம். இந்தியா முழுவதும் டெலிவரி.',
      accent: '199',
      accentFull: '199,89%,48%',
      image: '/images/hero/state-c/custom-flavour-logo-clean.png',
      span: 'col-span-2 row-span-1',
      theme: 'light' as const,
    },
    {
      icon: Cookie,
      label: '100% சாப்பிடக்கூடியது',
      description: 'பானத்தை முடித்துவிட்டு, கப்பைச் சாப்பிடுங்கள்.',
      accent: '38',
      accentFull: '38,70%,45%',
      image: '/images/hero/state-c/mango-clean.png',
      span: 'col-span-3 row-span-1',
      theme: 'warm' as const,
    },
    {
      icon: Leaf,
      label: 'இந்தியாவில் தயாரிக்கப்பட்டது',
      description: 'உள்ளூர் பொருட்கள், உள்ளூர் உற்பத்தி, உள்ளூர் அன்பு.',
      accent: '155',
      accentFull: '155,40%,30%',
      image: '/images/hero/state-c/strawberry-clean.png',
      span: 'col-span-3 row-span-1',
      theme: 'warm' as const,
    },
  ],
};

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

function BentoCard({
  card,
  index,
}: {
  card: (typeof CARDS.en)[0];
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  const isDark = card.theme === 'dark';
  const isWarm = card.theme === 'warm';

  const bgColor = isDark
    ? 'bg-primary'
    : isWarm
      ? 'bg-[hsl(38,30%,96%)]'
      : 'bg-card';

  const textColor = isDark ? 'text-primary-foreground' : 'text-foreground';
  const descColor = isDark ? 'text-primary-foreground/70' : 'text-muted-foreground';
  const iconBg = isDark
    ? 'bg-primary-foreground/15'
    : isWarm
      ? 'bg-secondary/10'
      : `bg-[hsl(${card.accent} 40% 95%)]`;
  const iconColor = isDark
    ? 'text-primary-foreground'
    : `hsl(${card.accentFull})`;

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
      className={`group relative ${card.span} min-h-[200px] md:min-h-[240px] rounded-2xl overflow-hidden cursor-pointer`}
    >
      <div
        className={`relative w-full h-full ${bgColor} p-7 md:p-8 flex flex-col justify-between transition-all duration-500 ease-out`}
      >
        {/* Background image — hidden by default, reveals on hover */}
        {card.image && (
          <div className="absolute inset-0 z-0">
            <Image
              src={card.image}
              alt={card.label}
              fill
              className="object-contain object-center opacity-0 group-hover:opacity-[0.08] scale-90 group-hover:scale-100 transition-all duration-700 ease-out"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        )}

        {/* Ambient glow on hover */}
        <div
          className="absolute -bottom-20 -right-20 w-60 h-60 rounded-full opacity-0 group-hover:opacity-100 blur-3xl transition-opacity duration-700 z-0"
          style={{ backgroundColor: `hsl(${card.accentFull} / 0.12)` }}
        />

        {/* Top: Icon + Label */}
        <div className="relative z-10">
          <div
            className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center mb-5 transition-transform duration-500 ease-out group-hover:scale-110`}
          >
            <card.icon
              className="w-5 h-5"
              style={{ color: iconColor }}
              strokeWidth={1.5}
            />
          </div>
          <h3 className={`text-lg md:text-xl font-semibold ${textColor} leading-snug tracking-tight`}>
            {card.label}
          </h3>
        </div>

        {/* Bottom: Description + arrow */}
        <div className="relative z-10 flex items-end justify-between gap-4">
          <p className={`text-sm ${descColor} leading-relaxed max-w-[280px]`}>
            {card.description}
          </p>
          <div
            className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 opacity-0 group-hover:opacity-100 translate-x-[-8px] group-hover:translate-x-0 transition-all duration-500 ease-out ${
              isDark ? 'bg-primary-foreground/15' : 'bg-muted'
            }`}
          >
            <ArrowRight
              className={`w-4 h-4 ${isDark ? 'text-primary-foreground' : 'text-foreground'}`}
            />
          </div>
        </div>

        {/* Decorative corner accent */}
        <div
          className="absolute top-0 right-0 w-32 h-32 opacity-[0.04] pointer-events-none"
          style={{
            background: `radial-gradient(circle at top right, hsl(${card.accentFull}), transparent 70%)`,
          }}
        />
      </div>
    </motion.div>
  );
}

export function BrandHighlights({ locale }: BrandHighlightsProps) {
  const cards = CARDS[locale as 'en' | 'ta'] || CARDS.en;

  return (
    <section className="relative py-32 md:py-48 overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[90vw] h-[50vh] rounded-full bg-[radial-gradient(ellipse_at_center,_hsl(155,40%,90%)_0%,_transparent_70%)] opacity-25" />
      </div>

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Scrub-reveal headline */}
        <div className="mb-16 md:mb-24">
          <ScrubRevealText
            text="Built different. Built to last."
            className="text-[clamp(2rem,4.5vw,3.8rem)] font-bold text-foreground font-display tracking-tight leading-[1.1]"
          />
        </div>

        {/* Gapless Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 auto-rows-[minmax(200px,auto)] gap-3 md:gap-4">
          {cards.map((card, index) => (
            <BentoCard key={card.label} card={card} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
