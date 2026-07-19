'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { ArrowRight } from 'lucide-react';

function Word({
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
  const opacity = useTransform(scrollYProgress, [start, end], [0.1, 1]);
  const y = useTransform(scrollYProgress, [start, end], [18, 0]);
  return (
    <motion.span className="inline-block mr-[0.28em]" style={{ opacity, y }}>
      {word}
    </motion.span>
  );
}

function AnimatedWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'start 0.45'],
  });

  const words = text.split(' ');

  return (
    <div ref={ref} className={className}>
      {words.map((word, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return (
          <Word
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

function FloatingAccent({
  src,
  alt,
  sizes,
  className,
  scrollYProgress,
  yRange,
}: {
  src: string;
  alt: string;
  sizes: string;
  className: string;
  scrollYProgress: ReturnType<typeof useScroll>['scrollYProgress'];
  yRange: [number, number];
}) {
  const y = useTransform(scrollYProgress, [0, 1], yRange);
  return (
    <motion.div className={className} style={{ y }}>
      <Image src={src} alt={alt} fill sizes={sizes} className="object-contain drop-shadow-xl" />
    </motion.div>
  );
}

export function CtaSection({ locale }: { locale: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const imageRotate = useTransform(scrollYProgress, [0, 1], [-3, 3]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

  const content = {
    en: {
      headline: 'Your brand deserves better than paper',
      body: 'Serving hundreds of cafés, restaurants, and event spaces across India. Custom logos. Five flavors. Zero waste.',
      primary: 'Explore all products',
      secondary: 'Get a custom quote',
    },
    ta: {
      headline: 'உங்கள் பிராண்டுக்கு காகிதத்தைவிட சிறந்தது தேவை',
      body: 'இந்தியா முழுவதும் நூற்றுக்கணக்கான கஃபேக்கள், உணவகங்கள் மற்றும் நிகழ்வு இடங்களுக்கு சேவை செய்கிறோம். தனிப்பயன் லோகோக்கள். ஐந்து சுவைகள். சுன்னா கழிவு.',
      primary: 'அனைத்து தயாரிப்புகளையும் ஆராயுங்கள்',
      secondary: 'தனிப்பயன் மேற்கோள் பெறுங்கள்',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[80dvh] flex items-center overflow-hidden"
    >
      {/* Dark base */}
      <div className="absolute inset-0 bg-[hsl(155,40%,18%)]" />

      {/* Ambient gradients */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ opacity: bgOpacity }}
      >
        <div className="absolute top-0 right-0 w-[50vw] h-[60vh] rounded-full bg-[radial-gradient(ellipse_at_center,_hsl(38,70%,40%)_0%,_transparent_70%)] opacity-20" />
        <div className="absolute bottom-0 left-0 w-[40vw] h-[50vh] rounded-full bg-[radial-gradient(ellipse_at_center,_hsl(155,40%,30%)_0%,_transparent_70%)] opacity-30" />
      </motion.div>

      {/* Grain */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 256 256%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n%22/%3E%3C/svg%3E')] bg-repeat bg-[length:256px_256px]" />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-20 md:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-12 lg:gap-20 items-center">
          {/* Left — editorial headline + CTAs */}
          <div>
            <AnimatedWords
              text={t.headline}
              className="text-[clamp(2.2rem,5vw,4.2rem)] font-bold text-white font-display tracking-tight leading-[1.08] mb-6"
            />

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="text-lg md:text-xl text-white/60 leading-relaxed max-w-lg mb-10"
            >
              {t.body}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link
                href={`/${locale}/products`}
                className="group inline-flex items-center justify-center gap-2.5 bg-white text-[hsl(155,40%,18%)] px-8 py-4 rounded-full text-[15px] font-semibold hover:bg-white/90 transition-all duration-300 hover:shadow-lg hover:shadow-black/20"
              >
                {t.primary}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </Link>

              <Link
                href={`/${locale}/contact`}
                className="group inline-flex items-center justify-center gap-2.5 bg-transparent text-white border border-white/20 px-8 py-4 rounded-full text-[15px] font-semibold hover:bg-white/10 hover:border-white/30 transition-all duration-300"
              >
                {t.secondary}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </Link>
            </motion.div>

            {/* Trust stats */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-8 mt-12 pt-8 border-t border-white/10"
            >
              {[
                { value: '500+', label: locale === 'ta' ? 'கஃபேக்கள்' : 'Cafés' },
                { value: '5', label: locale === 'ta' ? 'சுவைகள்' : 'Flavors' },
                { value: '0', label: locale === 'ta' ? 'கழிவு' : 'Waste' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl md:text-3xl font-bold text-white">{stat.value}</p>
                  <p className="text-sm text-white/40 mt-1">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right — floating product composition */}
          <motion.div
            className="relative hidden lg:flex items-center justify-center"
            style={{ y: imageY, rotate: imageRotate }}
          >
            {/* Ambient glow behind product */}
            <div className="absolute w-72 h-72 rounded-full bg-secondary/20 blur-[80px]" />

            {/* Main product */}
            <div className="relative w-80 h-80">
              <Image
                src="/images/hero/state-c/hero-product-clean.png"
                alt="Srimaccafes waffle cup"
                fill
                sizes="320px"
                className="object-contain drop-shadow-2xl"
                priority
              />
            </div>

            <FloatingAccent
              src="/images/hero/state-c/mango-clean.png"
              alt="Mango waffle cup"
              sizes="96px"
              className="absolute -top-6 -right-6 w-24 h-24"
              scrollYProgress={scrollYProgress}
              yRange={[10, -10]}
            />

            <FloatingAccent
              src="/images/hero/state-c/chocolate-clean.png"
              alt="Chocolate waffle cup"
              sizes="80px"
              className="absolute -bottom-4 -left-8 w-20 h-20"
              scrollYProgress={scrollYProgress}
              yRange={[-8, 8]}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
