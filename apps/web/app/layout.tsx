import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { Noto_Sans_Tamil } from 'next/font/google';
import { AuthProvider } from '@/components/auth/auth-provider';
import { WishlistProvider } from '@/components/shared/wishlist-provider';
import { BackToTop } from '@/components/ui/back-to-top';
import { ServiceWorkerRegistration } from '@/components/shared/service-worker-registration';
import { LocaleHtmlLang } from '@/components/shared/locale-html-lang';
import { env } from '@/config/env';
import './globals.css';

const notoSansTamil = Noto_Sans_Tamil({
  variable: '--font-tamil',
  subsets: ['latin', 'tamil'],
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  metadataBase: new URL(env.publicBaseUrl),
  title: {
    default: 'Srimaccafes — Eco-Friendly Edible Waffle Cups | Sip. Bite. Enjoy.',
    template: '%s | Srimaccafes',
  },
  description:
    'Shop eco-friendly edible waffle cups — plain, flavored, custom logo-printed. Pan India delivery. B2B & B2C. Order online at srimaccafes.in',
  keywords: [
    'edible waffle cups',
    'eco-friendly cups',
    'custom logo cups',
    'B2B waffle cups',
    'waffle cups India',
    'srimaccafes',
  ],
  authors: [{ name: 'Srimaccafes' }],
  creator: 'Srimaccafes',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://srimaccafes.in',
    siteName: 'Srimaccafes',
    title: 'Srimaccafes — Eco-Friendly Edible Waffle Cups',
    description:
      'Shop eco-friendly edible waffle cups — plain, flavored, custom logo-printed. Pan India delivery.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Srimaccafes — Eco-Friendly Edible Waffle Cups',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Srimaccafes — Eco-Friendly Edible Waffle Cups',
    description:
      'Shop eco-friendly edible waffle cups — plain, flavored, custom logo-printed. Pan India delivery.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: 'https://srimaccafes.in',
    languages: {
      en: 'https://srimaccafes.in/en',
      ta: 'https://srimaccafes.in/ta',
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${GeistSans.className} ${GeistMono.className} ${notoSansTamil.variable} h-full antialiased`}
    >
      <head>
        <link rel="icon" href="/logo/logo-32x32.png" sizes="32x32" />
        <link rel="icon" href="/logo/logo.png" sizes="any" />
        <link rel="apple-touch-icon" href="/logo/logo-48x48.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#1B4332" />
      </head>
       <body className="min-h-full flex flex-col bg-background font-sans text-foreground">
        <LocaleHtmlLang />
        <AuthProvider><WishlistProvider>{children}</WishlistProvider></AuthProvider>
        <BackToTop />
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
