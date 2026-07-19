'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from 'motion/react';
import { Star, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

interface Review {
  id: number;
  quote: { en: string; ta: string };
  author: { en: string; ta: string };
  role: { en: string; ta: string };
  stars: number;
  flavor?: string;
}

const REVIEWS: Review[] = [
  {
    id: 1,
    quote: {
      en: 'The best eco-friendly cups I have ever used. Our customers love eating them after their coffee.',
      ta: 'நான் பயன்படுத்திய சிறந்த சுற்றுச்சூழல் நட்பு கப்கள். எங்கள் வாடிக்கையாளர்கள் காபிக்குப் பிறகு அவற்றைச் சாப்பிடுவதை விரும்புகிறார்கள்.',
    },
    author: { en: 'Priya Sharma', ta: 'பிரியா சர்மா' },
    role: { en: 'Café Owner, Chennai', ta: 'கஃபே உரிமையாளர், சென்னை' },
    stars: 5,
    flavor: 'Chocolate',
  },
  {
    id: 2,
    quote: {
      en: 'We switched from paper cups to Srimaccafes for our events. The custom logo printing is fantastic and guests actually eat the cups.',
      ta: 'எங்கள் நிகழ்வுகளுக்கு காகிதக் கப்களிலிருந்து ஸ்ரீமக்கஃபேஸுக்கு மாறினோம். தனிப்பயன் லோகோ அச்சிடுதல் அற்புதமாக இருக்கிறது.',
    },
    author: { en: 'Ankit Reddy', ta: 'அங்கித் ரெட்டி' },
    role: { en: 'Event Planner, Hyderabad', ta: 'நிகழ்வு திட்டமிடுபவர், ஹைதராபாத்' },
    stars: 5,
    flavor: 'Mango',
  },
  {
    id: 3,
    quote: {
      en: 'Finally a cup that matches our brand values. Sustainable, beautiful, and our tea tastes better in it.',
      ta: 'எங்கள் பிராண்ட் மதிப்புகளைப் பொருத்த ஒரு கப். நிலையான, அழகான, எங்கள் தேநீர் அதில் சிறப்பாக இருக்கிறது.',
    },
    author: { en: 'Meera Nair', ta: 'மீரா நாயர்' },
    role: { en: 'Tea Shop Owner, Kochi', ta: 'தேநீர் கடை உரிமையாளர், கொச்சி' },
    stars: 5,
    flavor: 'Plain',
  },
  {
    id: 4,
    quote: {
      en: 'Our Instagram went viral after we started serving in these cups. The strawberry flavor is a hit with our younger crowd.',
      ta: 'இந்தக் கப்களில் பரிமாறிய பிறகு எங்கள் இன்ஸ்டாகிராம் வைரலானது. ஸ்ட்ராபெரி சுவை எங்கள் இளைஞர்களிடையே மிகப் பிரபலமாக இருக்கிறது.',
    },
    author: { en: 'Karthik Menon', ta: 'கார்த்திக் மேனன்' },
    role: { en: 'Juice Bar Owner, Coimbatore', ta: 'பழச்சாறு கடை உரிமையாளர், கோயம்புத்தூர்' },
    stars: 5,
    flavor: 'Strawberry',
  },
  {
    id: 5,
    quote: {
      en: 'Perfect for our farm-to-table concept. Customers are amazed when they find out the cup is edible. Zero waste at last.',
      ta: 'எங்கள் பண்ணை-மேசை கருத்துக்கு ஏற்றது. கப் சாப்பிடக்கூடியது என்று வாடிக்கையாளர்கள் ஆச்சரியப்படுகிறார்கள். கடைசியாக சுன்னா கழிவு.',
    },
    author: { en: 'Deepa Krishnan', ta: 'தீபா கிருஷ்ணன்' },
    role: { en: 'Restaurant Manager, Pondicherry', ta: 'உணவக மேலாளர், பாண்டிச்சேரி' },
    stars: 5,
    flavor: 'Orange',
  },
];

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

const ACCENT_COLORS = [
  { bg: 'bg-secondary/10', text: 'text-secondary', glow: '38,70%,50%' },
  { bg: 'bg-primary/10', text: 'text-primary', glow: '155,40%,25%' },
  { bg: 'bg-accent/10', text: 'text-accent', glow: '25,45%,40%' },
  { bg: 'bg-[hsl(199,89%,48%)]/10', text: 'text-[hsl(199,89%,48%)]', glow: '199,89%,48%' },
  { bg: 'bg-[hsl(280,60%,50%)]/10', text: 'text-[hsl(280,60%,50%)]', glow: '280,60%,50%' },
];

function ReviewCard({
  review,
  index,
  isActive,
  locale,
}: {
  review: Review;
  index: number;
  isActive: boolean;
  locale: string;
}) {
  const accent = ACCENT_COLORS[index % ACCENT_COLORS.length];
  const initials = review.author.en
    .split(' ')
    .map((n) => n[0])
    .join('');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{
        opacity: isActive ? 1 : 0.3,
        scale: isActive ? 1 : 0.92,
        filter: isActive ? 'blur(0px)' : 'blur(2px)',
      }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`relative w-full flex-shrink-0 ${isActive ? 'z-10' : 'z-0'}`}
    >
      <div className="relative bg-card rounded-3xl border border-border/40 overflow-hidden">
        <div className="p-8 sm:p-10 md:p-12">
          {/* Stars */}
          <div className="flex items-center gap-1 mb-6">
            {Array.from({ length: review.stars }).map((_, i) => (
              <Star
                key={i}
                className="w-4 h-4 fill-secondary text-secondary"
              />
            ))}
          </div>

          {/* Quote */}
          <blockquote className="text-[clamp(1.15rem,2.2vw,1.65rem)] font-medium text-foreground leading-snug tracking-tight mb-8">
            &ldquo;{review.quote[locale as 'en' | 'ta'] || review.quote.en}&rdquo;
          </blockquote>

          {/* Author row */}
          <div className="flex items-center gap-4">
            {/* Avatar */}
            <div
              className={`w-11 h-11 rounded-full ${accent.bg} ${accent.text} flex items-center justify-center text-sm font-semibold flex-shrink-0`}
            >
              {initials}
            </div>

            <div className="min-w-0">
              <p className="font-semibold text-foreground text-sm leading-tight">
                {review.author[locale as 'en' | 'ta'] || review.author.en}
              </p>
              <p className="text-muted-foreground text-sm mt-0.5">
                {review.role[locale as 'en' | 'ta'] || review.role.en}
              </p>
            </div>

            {/* Flavor badge */}
            {review.flavor && (
              <div className="ml-auto hidden sm:block">
                <span className="text-xs font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
                  {review.flavor}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Ambient corner glow */}
        <div
          className="absolute -bottom-20 -right-20 w-56 h-56 rounded-full opacity-0 group-hover:opacity-100 blur-3xl transition-opacity duration-700 pointer-events-none"
          style={{ backgroundColor: `hsl(${accent.glow} / 0.08)` }}
        />
      </div>
    </motion.div>
  );
}

export function Testimonial({ locale }: { locale: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const total = REVIEWS.length;

  const next = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goTo = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  // Auto-advance
  useEffect(() => {
    if (!isPlaying) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(next, 5000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, next]);

  // Pause on hover
  const sectionRef = useRef<HTMLElement>(null);
  const handleMouseEnter = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);
  const handleMouseLeave = useCallback(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(next, 5000);
    }
  }, [isPlaying, next]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [next, prev]);

  // Touch/swipe
  const touchStartX = useRef(0);
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  }, []);
  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) next();
        else prev();
      }
    },
    [next, prev]
  );

  const headline =
    locale === 'ta'
      ? 'மக்கள் என்ன சொல்கிறார்கள்'
      : 'Trusted by cafés across India';

  return (
    <section
      ref={sectionRef}
      className="relative py-32 md:py-48 overflow-hidden"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60vw] h-[30vh] rounded-full bg-[radial-gradient(ellipse_at_center,_hsl(38,70%,90%)_0%,_transparent_70%)] opacity-20" />
      </div>

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12 md:mb-16">
          <div className="max-w-xl">
            <ScrubRevealText
              text={headline}
              className="text-[clamp(2rem,4.5vw,3.8rem)] font-bold text-foreground font-display tracking-tight leading-[1.1]"
            />
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="text-lg text-muted-foreground mt-4"
            >
              {locale === 'ta'
                ? 'இந்தியா முழுவதும் கஃபேக்கள் ஏன் எங்களை நம்புகின்றன.'
                : 'Real words from the cafés, juice bars, and restaurants that serve them.'}
            </motion.p>
          </div>

          {/* Controls */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex items-center gap-2"
          >
            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-card border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-border transition-all duration-300"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>

            <div className="w-px h-6 bg-border/60 mx-1" />

            {/* Prev */}
            <button
              onClick={prev}
              className="w-10 h-10 rounded-full bg-card border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-border transition-all duration-300"
              aria-label="Previous review"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Next */}
            <button
              onClick={next}
              className="w-10 h-10 rounded-full bg-card border border-border/60 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-border transition-all duration-300"
              aria-label="Next review"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        {/* Carousel */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <ReviewCard
              key={REVIEWS[activeIndex].id}
              review={REVIEWS[activeIndex]}
              index={activeIndex}
              isActive={true}
              locale={locale}
            />
          </AnimatePresence>
        </div>

        {/* Dots + counter */}
        <div className="flex items-center justify-between mt-8 md:mt-10">
          {/* Dots */}
          <div className="flex items-center gap-2">
            {REVIEWS.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`h-2 rounded-full transition-all duration-500 ease-out ${
                  i === activeIndex
                    ? 'w-8 bg-foreground'
                    : 'w-2 bg-border hover:bg-muted-foreground/40'
                }`}
                aria-label={`Go to review ${i + 1}`}
              />
            ))}
          </div>

          {/* Counter */}
          <span className="text-sm font-medium text-muted-foreground tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </div>
      </div>
    </section>
  );
}
