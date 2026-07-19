'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Check, Loader2, ArrowRight } from 'lucide-react';

interface FooterProps {
  locale: string;
}

export function Footer({ locale }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const content = {
    en: {
      tagline: 'Sip. Bite. Enjoy.',
      description: 'Premium edible waffle cups. Five flavors. Zero waste.',
      products: 'Products',
      company: 'Company',
      support: 'Support',
      about: 'About Us',
      contact: 'Contact',
      b2b: 'B2B Enquiry',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
      shipping: 'Shipping Policy',
      returns: 'Return & Replacement',
      newsletter: 'Stay in the loop',
      newsletterHint: 'New flavors, offers, and stories — straight to your inbox.',
      emailPlaceholder: 'Your email',
      subscribe: 'Subscribe',
      subscribing: 'Subscribing...',
      subscribed: 'You\'re in! Check your inbox.',
      allRights: 'All rights reserved.',
      madeWith: 'Made with care in India',
    },
    ta: {
      tagline: 'குடியுங்கள். கடியுங்கள். அனுபவியுங்கள்.',
      description: 'பிரீமியம் சாப்பிடக்கூடிய வாஃபிள் கப்கள். ஐந்து சுவைகள். சுன்னா கழிவு.',
      products: 'தயாரிப்புகள்',
      company: 'நிறுவனம்',
      support: 'ஆதரவு',
      about: 'எங்களைப் பற்றி',
      contact: 'தொடர்பு',
      b2b: 'B2B விசாரணை',
      privacy: 'தனியுரிமைக் கொள்கை',
      terms: 'விதிமுறைகள்',
      shipping: 'ஷிப்பிங் கொள்கை',
      returns: 'திரும்பி வருதல் & மாற்று',
      newsletter: 'புதுப்பிப்புகளைப் பெறுங்கள்',
      newsletterHint: 'புதிய சுவைகள், சலுகைகள் — நேரடியாக உங்கள் இன்பாக்ஸில்.',
      emailPlaceholder: 'உங்கள் மின்னஞ்சல்',
      subscribe: 'குழுசேர்',
      subscribing: 'குழுசேர்கிறது...',
      subscribed: 'நீங்கள் இணைந்துள்ளீர்கள்! உங்கள் இன்பாக்ஸைச் சரிபாருங்கள்.',
      allRights: 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
      madeWith: 'இந்தியாவில் அக்கறையுடன் தயாரிக்கப்பட்டது',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;
  const year = new Date().getFullYear();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || status === 'loading') return;

    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus('success');
        setMessage(t.subscribed);
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.error || 'Something went wrong');
      }
    } catch {
      setStatus('error');
      setMessage('Network error');
    }
  };

  return (
    <footer className="bg-[hsl(40,10%,10%)] text-[hsl(40,8%,55%)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Newsletter band */}
        <div className="py-16 md:py-20 border-b border-white/[0.06]">
          <div className="max-w-2xl">
            <h3 className="text-[clamp(1.5rem,3vw,2.2rem)] font-bold text-[hsl(40,10%,95%)] tracking-tight mb-3">
              {t.newsletter}
            </h3>
            <p className="text-sm text-[hsl(40,8%,50%)] mb-6 max-w-md">
              {t.newsletterHint}
            </p>

            {status === 'success' ? (
              <div className="flex items-center gap-2 text-sm text-[hsl(155,40%,55%)]">
                <Check className="w-4 h-4" />
                {message}
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className="flex-1 min-w-0 px-4 py-3 bg-white/[0.04] border border-white/[0.08] rounded-full text-sm text-[hsl(40,10%,95%)] placeholder:text-[hsl(40,8%,40%)] focus:outline-none focus:ring-2 focus:ring-[hsl(155,40%,50%)]/40 focus:border-[hsl(155,40%,50%)]/40 transition-all"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[hsl(38,65%,55%)] text-[hsl(40,10%,8%)] text-sm font-semibold rounded-full hover:bg-[hsl(38,65%,60%)] disabled:opacity-60 transition-all duration-300 flex-shrink-0"
                >
                  {status === 'loading' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      {t.subscribe}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {status === 'error' && (
              <p className="text-xs text-[hsl(0,65%,55%)] mt-2">{message}</p>
            )}
          </div>
        </div>

        {/* Main footer grid */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10 py-14 lg:py-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-5 lg:col-span-4">
            <Link href={`/${locale}`} className="flex items-center gap-2.5 mb-4">
              <Image
                src="/logo/logo.png"
                alt="Srimaccafes"
                width={120}
                height={36}
                className="h-9 w-auto rounded-full"
                priority
              />
            </Link>
            <p className="text-sm text-[hsl(40,8%,45%)] mb-1 font-medium">{t.tagline}</p>
            <p className="text-xs text-[hsl(40,8%,38%)] max-w-xs">{t.description}</p>

            {/* Social */}
            <div className="flex gap-2 mt-6">
              <a
                href="https://instagram.com/srimaccafes"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[hsl(40,8%,45%)] hover:text-[hsl(40,10%,95%)] transition-colors px-3 py-1.5 rounded-full border border-white/[0.06] hover:border-white/[0.12]"
              >
                Instagram
              </a>
              <a
                href="https://wa.me/919345834524"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-[hsl(40,8%,45%)] hover:text-[hsl(40,10%,95%)] transition-colors px-3 py-1.5 rounded-full border border-white/[0.06] hover:border-white/[0.12]"
              >
                WhatsApp
              </a>
            </div>
          </div>

          {/* Products */}
          <div className="col-span-1 md:col-span-3 lg:col-span-2">
            <h4 className="text-xs font-semibold text-[hsl(40,10%,80%)] uppercase tracking-wider mb-4">
              {t.products}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href={`/${locale}/products`} className="hover:text-[hsl(40,10%,95%)] transition-colors">All Products</Link></li>
              <li><Link href={`/${locale}/products?category=PLAIN`} className="hover:text-[hsl(40,10%,95%)] transition-colors">Plain</Link></li>
              <li><Link href={`/${locale}/products?category=CHOCOLATE`} className="hover:text-[hsl(40,10%,95%)] transition-colors">Chocolate</Link></li>
              <li><Link href={`/${locale}/products?category=MANGO`} className="hover:text-[hsl(40,10%,95%)] transition-colors">Mango</Link></li>
              <li><Link href={`/${locale}/products?category=STRAWBERRY`} className="hover:text-[hsl(40,10%,95%)] transition-colors">Strawberry</Link></li>
              <li><Link href={`/${locale}/products?category=ORANGE`} className="hover:text-[hsl(40,10%,95%)] transition-colors">Orange</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div className="col-span-1 md:col-span-2 lg:col-span-2">
            <h4 className="text-xs font-semibold text-[hsl(40,10%,80%)] uppercase tracking-wider mb-4">
              {t.company}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href={`/${locale}/about`} className="hover:text-[hsl(40,10%,95%)] transition-colors">{t.about}</Link></li>
              <li><Link href={`/${locale}/contact`} className="hover:text-[hsl(40,10%,95%)] transition-colors">{t.contact}</Link></li>
              <li><Link href={`/${locale}/b2b`} className="hover:text-[hsl(40,10%,95%)] transition-colors">{t.b2b}</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="col-span-2 md:col-span-2 lg:col-span-4">
            <h4 className="text-xs font-semibold text-[hsl(40,10%,80%)] uppercase tracking-wider mb-4">
              {t.support}
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <li><Link href={`/${locale}/privacy`} className="hover:text-[hsl(40,10%,95%)] transition-colors">{t.privacy}</Link></li>
              <li><Link href={`/${locale}/terms`} className="hover:text-[hsl(40,10%,95%)] transition-colors">{t.terms}</Link></li>
              <li><Link href={`/${locale}/shipping`} className="hover:text-[hsl(40,10%,95%)] transition-colors">{t.shipping}</Link></li>
              <li><Link href={`/${locale}/returns`} className="hover:text-[hsl(40,10%,95%)] transition-colors">{t.returns}</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/[0.06] py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[hsl(40,8%,40%)]">
          <p>&copy; {year} Srimaccafes. {t.allRights}</p>
          <p className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[hsl(155,40%,50%)]" />
            {t.madeWith}
          </p>
        </div>
      </div>
    </footer>
  );
}
