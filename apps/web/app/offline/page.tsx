'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-md text-center">
        <Image
          src="/logo/logo.png"
          alt="Srimaccafes"
          width={80}
          height={80}
          className="mx-auto mb-6 h-16 w-auto"
        />
        <h1 className="mb-3 text-3xl font-bold text-foreground font-display tracking-tight">
          You are offline
        </h1>
        <p className="mb-8 text-lg text-muted-foreground leading-relaxed">
          It looks like you have lost your internet connection. Please check your network and try again.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-primary px-6 py-3 font-medium text-white hover:bg-primary/90 transition-colors"
        >
          Try Again
        </button>
        <p className="mt-6 text-sm text-muted-foreground">
          <Link href="/en" className="text-primary hover:text-primary/80 transition-colors">
            Go to Homepage
          </Link>
        </p>
      </div>
    </div>
  );
}
