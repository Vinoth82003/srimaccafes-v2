'use client';

import { useRef } from 'react';
import Link from 'next/link';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'motion/react';
import { Button } from '@/components/ui/button';
import { FloatingProduct } from '@/components/storefront/floating-product';

interface HeroProps {
  locale: string;
}

function AnimatedWords({ text, className }: { text: string; className?: string }) {
  const words = text.split(' ');
  return (
    <span className={`inline ${className ?? ''}`}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden mr-[0.3em]">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.65,
              delay: 0.2 + i * 0.07,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

const TRUST_BADGES = {
  en: [
    { label: '100% Edible', x: '8%', y: '28%', delay: 0.9 },
    { label: '5 Flavors', x: '82%', y: '22%', delay: 1.05 },
    { label: 'Eco-Friendly', x: '15%', y: '72%', delay: 1.2 },
  ],
  ta: [
    { label: '100% சாப்பிடக்கூடியது', x: '8%', y: '28%', delay: 0.9 },
    { label: '5 சுவைகள்', x: '82%', y: '22%', delay: 1.05 },
    { label: 'சுற்றுச்சூழல் நட்பு', x: '15%', y: '72%', delay: 1.2 },
  ],
};

export function Hero({ locale }: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const convergenceProgress = useTransform(scrollYProgress, [0, 0.4], [0, 1]);

  // Product 1: Plain — top-left
  const p1X = useTransform(convergenceProgress, [0, 1], [-160, 0]);
  const p1Y = useTransform(convergenceProgress, [0, 1], [-100, 0]);
  const p1Scale = useTransform(convergenceProgress, [0, 1], [1, 0.7]);
  const p1Opacity = useTransform(convergenceProgress, [0, 1], [1, 0.4]);
  const p1Rotate = useTransform(convergenceProgress, [0, 1], [-8, 0]);

  // Product 2: Chocolate — right
  const p2X = useTransform(convergenceProgress, [0, 1], [180, 0]);
  const p2Y = useTransform(convergenceProgress, [0, 1], [30, 0]);
  const p2Scale = useTransform(convergenceProgress, [0, 1], [1.05, 0.7]);
  const p2Opacity = useTransform(convergenceProgress, [0, 1], [1, 0.4]);
  const p2Rotate = useTransform(convergenceProgress, [0, 1], [6, 0]);

  // Product 3: Mango — bottom-left
  const p3X = useTransform(convergenceProgress, [0, 1], [-120, 0]);
  const p3Y = useTransform(convergenceProgress, [0, 1], [120, 0]);
  const p3Scale = useTransform(convergenceProgress, [0, 1], [0.9, 0.7]);
  const p3Opacity = useTransform(convergenceProgress, [0, 1], [1, 0.4]);
  const p3Rotate = useTransform(convergenceProgress, [0, 1], [-4, 0]);

  // Product 4: Strawberry — far right, lower
  const p4X = useTransform(convergenceProgress, [0, 1], [140, 0]);
  const p4Y = useTransform(convergenceProgress, [0, 1], [100, 0]);
  const p4Scale = useTransform(convergenceProgress, [0, 1], [0.85, 0.7]);
  const p4Opacity = useTransform(convergenceProgress, [0, 1], [0.9, 0.35]);
  const p4Rotate = useTransform(convergenceProgress, [0, 1], [10, 0]);

  // Product 5: Orange — top-center-left
  const p5X = useTransform(convergenceProgress, [0, 1], [-60, 0]);
  const p5Y = useTransform(convergenceProgress, [0, 1], [-130, 0]);
  const p5Scale = useTransform(convergenceProgress, [0, 1], [0.8, 0.65]);
  const p5Opacity = useTransform(convergenceProgress, [0, 1], [0.85, 0.3]);
  const p5Rotate = useTransform(convergenceProgress, [0, 1], [-12, 0]);

  // Title parallax — moves up slightly faster than scroll
  const titleY = useTransform(scrollYProgress, [0, 0.3], [0, -60]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);

  // Background blob parallax
  const blob1Y = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const blob2Y = useTransform(scrollYProgress, [0, 1], [0, -80]);

  const content = {
    en: {
      title: 'Edible cups that speak for themselves',
      description:
        'Premium waffle cups you can eat after your drink. Five flavors, custom logo printing, delivered across India.',
      shopAll: 'View All Products',
      custom: 'Custom Logo',
    },
    ta: {
      title: 'சாப்பிடக்கூடிய கப்கள் தானே பேசும்',
      description:
        'உங்கள் பானத்தை அருந்திய பிறகு சாப்பிடக்கூடிய பிரீமியம் வாஃபிள் கப்கள். ஐந்து சுவைகள், தனிப்பயன் லோகோ, இந்தியா முழுவதும் டெலிவரி.',
      shopAll: 'அனைத்து தயாரிப்புகள்',
      custom: 'தனிப்பயன் லோகோ',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;
  const badges = TRUST_BADGES[locale as 'en' | 'ta'] || TRUST_BADGES.en;

  return (
    <section
      ref={heroRef}
      className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden"
    >
      {/* Animated gradient mesh background */}
      <div className="absolute inset-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(155,40%,92%)_0%,_hsl(var(--background))_65%)]" />

        {/* Blob 1: warm amber — top-right, drifts up on scroll */}
        <motion.div
          style={shouldReduceMotion ? {} : { y: blob1Y }}
          className="absolute -top-[20%] -right-[10%] w-[60vw] h-[60vw] rounded-full opacity-30 blur-3xl"
        >
          <div className="w-full h-full rounded-full bg-[radial-gradient(circle,_hsl(38,70%,75%)_0%,_transparent_70%)] animate-[blobDrift1_18s_ease-in-out_infinite]" />
        </motion.div>

        {/* Blob 2: soft green — bottom-left, drifts up on scroll */}
        <motion.div
          style={shouldReduceMotion ? {} : { y: blob2Y }}
          className="absolute -bottom-[15%] -left-[10%] w-[55vw] h-[55vw] rounded-full opacity-25 blur-3xl"
        >
          <div className="w-full h-full rounded-full bg-[radial-gradient(circle,_hsl(155,40%,70%)_0%,_transparent_70%)] animate-[blobDrift2_22s_ease-in-out_infinite]" />
        </motion.div>
      </div>

      {/* Grain texture */}
      <div className="absolute inset-0 opacity-[0.025] pointer-events-none bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 256 256%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E')] bg-repeat bg-[length:256px_256px]" />

      {/* ─── Floating Products ─── */}

      {/* Product 1: Plain — top-left */}
      <motion.div
        className="absolute z-[2]"
        style={{
          top: '8%',
          left: '4%',
          x: p1X,
          y: p1Y,
          scale: p1Scale,
          opacity: p1Opacity,
          rotate: p1Rotate,
        }}
      >
        <div className="relative">
          <div className="absolute inset-0 -inset-x-8 -inset-y-8 rounded-full bg-primary/8 blur-2xl" />
          <FloatingProduct
            src="/images/hero/state-c/plain-clean.png"
            alt="Plain waffle cup"
            width={200}
            height={200}
            depth={0.8}
            rotate={-5}
          />
        </div>
      </motion.div>

      {/* Product 2: Chocolate — right */}
      <motion.div
        className="absolute z-[3]"
        style={{
          top: '12%',
          right: '6%',
          x: p2X,
          y: p2Y,
          scale: p2Scale,
          opacity: p2Opacity,
          rotate: p2Rotate,
        }}
      >
        <div className="relative">
          <div className="absolute inset-0 -inset-x-10 -inset-y-10 rounded-full bg-secondary/10 blur-2xl" />
          <FloatingProduct
            src="/images/hero/state-c/chocolate-clean.png"
            alt="Chocolate waffle cup"
            width={260}
            height={260}
            depth={1.3}
            rotate={3}
          />
        </div>
      </motion.div>

      {/* Product 3: Mango — bottom-left */}
      <motion.div
        className="absolute z-[2]"
        style={{
          bottom: '10%',
          left: '10%',
          x: p3X,
          y: p3Y,
          scale: p3Scale,
          opacity: p3Opacity,
          rotate: p3Rotate,
        }}
      >
        <div className="relative">
          <div className="absolute inset-0 -inset-x-8 -inset-y-8 rounded-full bg-secondary/8 blur-2xl" />
          <FloatingProduct
            src="/images/hero/state-c/mango-clean.png"
            alt="Mango waffle cup"
            width={180}
            height={180}
            depth={0.6}
            rotate={-2}
          />
        </div>
      </motion.div>

      {/* Product 4: Strawberry — far right, lower */}
      <motion.div
        className="absolute z-[1]"
        style={{
          bottom: '18%',
          right: '12%',
          x: p4X,
          y: p4Y,
          scale: p4Scale,
          opacity: p4Opacity,
          rotate: p4Rotate,
        }}
      >
        <div className="relative">
          <div className="absolute inset-0 -inset-x-6 -inset-y-6 rounded-full bg-error/6 blur-2xl" />
          <FloatingProduct
            src="/images/hero/state-c/strawberry-clean.png"
            alt="Strawberry waffle cup"
            width={150}
            height={150}
            depth={0.5}
            rotate={8}
          />
        </div>
      </motion.div>

      {/* Product 5: Orange — top-center-left */}
      <motion.div
        className="absolute z-[1]"
        style={{
          top: '14%',
          left: '28%',
          x: p5X,
          y: p5Y,
          scale: p5Scale,
          opacity: p5Opacity,
          rotate: p5Rotate,
        }}
      >
        <div className="relative">
          <div className="absolute inset-0 -inset-x-6 -inset-y-6 rounded-full bg-secondary/6 blur-2xl" />
          <FloatingProduct
            src="/images/hero/state-c/orange-clean.png"
            alt="Orange waffle cup"
            width={130}
            height={130}
            depth={0.4}
            rotate={-10}
          />
        </div>
      </motion.div>

      {/* ─── Floating Trust Badges ─── */}
      {badges.map((badge) => (
        <motion.div
          key={badge.label}
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{
            duration: 0.5,
            delay: badge.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute z-[4] hidden md:block"
          style={{ left: badge.x, top: badge.y }}
        >
          <div className="px-3.5 py-1.5 rounded-full bg-card/70 backdrop-blur-md border border-border/40 shadow-sm">
            <span className="text-[11px] font-medium text-muted-foreground tracking-wide">
              {badge.label}
            </span>
          </div>
        </motion.div>
      ))}

      {/* ─── Center Content ─── */}
      <motion.div
        style={shouldReduceMotion ? {} : { y: titleY, opacity: titleOpacity }}
        className="relative z-10 text-center max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {/* Title — word-by-word stagger */}
        <h1 className="text-[clamp(2.5rem,5.5vw,5rem)] font-bold text-foreground font-display tracking-tight leading-[1.06] mb-7">
          <AnimatedWords text={t.title} />
        </h1>

        {/* Description — delayed fade-in */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-12"
        >
          {t.description}
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link href={`/${locale}/products`}>
            <Button
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90 px-10 py-3.5 text-base font-semibold rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300"
            >
              {t.shopAll}
            </Button>
          </Link>

          <Link href={`/${locale}/contact`}>
            <Button
              size="lg"
              variant="secondary"
              className="bg-card/80 backdrop-blur-sm text-primary border-primary/20 hover:bg-card px-10 py-3.5 text-base font-semibold rounded-xl transition-all duration-300"
            >
              {t.custom}
            </Button>
          </Link>
        </motion.div>
      </motion.div>

      {/* ─── Scroll Indicator ─── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] font-medium text-muted-foreground/60 tracking-[0.15em] uppercase">
          Scroll
        </span>
        <motion.div
          animate={shouldReduceMotion ? {} : { y: [0, 6, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-5 h-8 border-2 border-muted-foreground/30 rounded-full flex justify-center pt-1.5"
        >
          <motion.div
            animate={shouldReduceMotion ? {} : { opacity: [0.3, 1, 0.3], scaleY: [1, 1.4, 1] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            className="w-1 h-1.5 bg-muted-foreground/50 rounded-full"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}
