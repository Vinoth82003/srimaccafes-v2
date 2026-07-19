'use client';

import { useRef } from 'react';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useTransform,
  useInView,
} from 'motion/react';
import { ShoppingBag, Paintbrush, Sprout, ArrowRight } from 'lucide-react';

interface HowItWorksProps {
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

const STEP_THEMES = [
  {
    bg: 'bg-[hsl(38,25%,95%)]',
    accent: '38,70%,50%',
    iconBg: 'bg-secondary/15',
    iconColor: 'text-secondary',
    numberColor: 'text-secondary/10',
    imageAlt: 'Waffle cup flavors',
  },
  {
    bg: 'bg-primary',
    accent: '155,40%,30%',
    iconBg: 'bg-primary-foreground/15',
    iconColor: 'text-primary-foreground',
    numberColor: 'text-primary-foreground/10',
    imageAlt: 'Custom logo printing',
  },
  {
    bg: 'bg-[hsl(25,20%,95%)]',
    accent: '25,45%,40%',
    iconBg: 'bg-accent/15',
    iconColor: 'text-accent',
    numberColor: 'text-accent/10',
    imageAlt: 'Compostable waffle cup',
  },
];

function StepCard({
  step,
  index,
  total,
  locale,
}: {
  step: { number: string; icon: typeof ShoppingBag; title: string; description: string };
  index: number;
  total: number;
  locale: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  const theme = STEP_THEMES[index];
  const isDark = index === 1;

  const textColor = isDark ? 'text-primary-foreground' : 'text-foreground';
  const descColor = isDark ? 'text-primary-foreground/60' : 'text-muted-foreground';

  const images = [
    '/images/mango-waffle-cup.png',
    '/images/branded-cup-1.png',
    '/images/plain-waffle-cup.png',
  ];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{
        duration: 0.7,
        delay: 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative"
    >
      <div className={`relative ${theme.bg} rounded-3xl overflow-hidden`}>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] min-h-[420px] lg:min-h-[480px]">
          {/* Content side */}
          <div className="relative flex flex-col justify-center px-8 py-12 sm:px-12 lg:px-16">
            {/* Step number watermark */}
            <span
              className={`absolute top-8 right-8 lg:top-auto lg:right-auto lg:bottom-12 lg:right-12 text-[clamp(5rem,10vw,9rem)] font-bold leading-none select-none ${theme.numberColor}`}
            >
              {step.number}
            </span>

            {/* Icon */}
            <div className={`w-14 h-14 rounded-2xl ${theme.iconBg} flex items-center justify-center mb-6`}>
              <step.icon className={`w-7 h-7 ${theme.iconColor}`} strokeWidth={1.5} />
            </div>

            {/* Title */}
            <h3 className={`text-[clamp(1.5rem,3vw,2.2rem)] font-bold leading-[1.15] tracking-tight mb-4 ${textColor}`}>
              {step.title}
            </h3>

            {/* Description */}
            <p className={`text-base leading-relaxed max-w-md ${descColor}`}>
              {step.description}
            </p>

            {/* CTA */}
            <div className="mt-8">
              <span
                className={`inline-flex items-center gap-2 text-sm font-medium ${textColor} opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-500 ease-out`}
              >
                {locale === 'ta' ? 'மேலும் அறிக' : 'Learn more'}
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Image side */}
          <div className="relative overflow-hidden hidden lg:block">
            {/* Ambient glow */}
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
              style={{
                background: `radial-gradient(ellipse at center, hsl(${theme.accent} / 0.12) 0%, transparent 70%)`,
              }}
            />

            {/* Product image — fades in at low opacity on hover */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
              <Image
                src={images[index]}
                alt={theme.imageAlt}
                fill
                sizes="(max-width: 1024px) 0px, 50vw"
                className="object-cover scale-105 group-hover:scale-100 transition-transform duration-700 ease-out"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Connecting line */}
      {index < total - 1 && (
        <div className="hidden lg:flex justify-center py-4">
          <motion.div
            initial={{ scaleY: 0 }}
            animate={isInView ? { scaleY: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-px h-12 bg-border/50 origin-top"
          />
        </div>
      )}
    </motion.div>
  );
}

export function HowItWorks({ locale }: HowItWorksProps) {
  const content = {
    en: {
      headline: 'Zero effort. Zero waste. Maximum flavor.',
      steps: [
        {
          number: '01',
          icon: ShoppingBag,
          title: 'Choose Your Cups',
          description:
            'Browse five delicious flavors — plain, chocolate, mango, strawberry, or orange. Each cup is baked fresh and designed to hold your drink without going soggy.',
        },
        {
          number: '02',
          icon: Paintbrush,
          title: 'Customize (Optional)',
          description:
            'Add your logo for a personalized touch. We print on-demand with food-safe inks — perfect for cafés, events, and gifting.',
        },
        {
          number: '03',
          icon: Sprout,
          title: 'Enjoy & Compost',
          description:
            'Serve your drink, eat the cup, or compost it. Zero waste, full flavor. Every cup returns to the earth.',
        },
      ],
    },
    ta: {
      headline: 'சுலபம். கழிவு இல்லை. அதிகபட்ச சுவை.',
      steps: [
        {
          number: '01',
          icon: ShoppingBag,
          title: 'உங்கள் கப்களைத் தேர்ந்தெடுக்கவும்',
          description:
            'ஐந்து சுவையான சுவைகளில் எங்கள் தொகுப்பை உலாவுங்கள் — சாதாரண, சாக்லேட், மாங்கா, ஸ்ட்ராபெரி அல்லது ஆரஞ்சு. ஒவ்வொரு கப்பும் புதியதாக வறுத்து, உங்கள் பானத்தை ஈரமாக்காமல் வடிவமைக்கப்பட்டுள்ளது.',
        },
        {
          number: '02',
          icon: Paintbrush,
          title: 'தனிப்பயனாக்குங்கள் (விரும்பினால்)',
          description:
            'தனிப்பயன் தொடுதலுக்கு உங்கள் லோகோவைச் சேர்க்கவும். உணவு-பாதுகாப்பு மைகளுடன் ஆன்-டிமாண்ட் அச்சிடுகிறோம் — கஃபேக்கள், நிகழ்வுகள் மற்றும் பரிசுகளுக்கு ஏற்றது.',
        },
        {
          number: '03',
          icon: Sprout,
          title: 'அனுபவியுங்கள் & மக்கச் செய்யுங்கள்',
          description:
            'உங்கள் பானத்தைப் பரிமாறுங்கள், கப்பைச் சாப்பிடுங்கள் அல்லது மக்கச் செய்யுங்கள். சுத்தமான சுவை. ஒவ்வொரு கப்பும் பூமிக்குத் திரும்புகிறது.',
        },
      ],
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  return (
    <section className="relative py-32 md:py-48 overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 right-0 w-[40vw] h-[40vh] rounded-full bg-[radial-gradient(ellipse_at_center,_hsl(155,40%,85%)_0%,_transparent_70%)] opacity-15" />
      </div>

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Scrub-reveal headline */}
        <div className="mb-16 md:mb-24 max-w-3xl">
          <ScrubRevealText
            text={t.headline}
            className="text-[clamp(2rem,4.5vw,3.8rem)] font-bold text-foreground font-display tracking-tight leading-[1.1]"
          />
        </div>

        {/* Step cards */}
        <div className="flex flex-col">
          {t.steps.map((step, index) => (
            <StepCard
              key={step.number}
              step={step}
              index={index}
              total={t.steps.length}
              locale={locale}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
