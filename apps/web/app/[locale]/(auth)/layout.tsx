import type { Metadata } from 'next';
import Image from 'next/image';
import { GeistSans } from 'geist/font/sans';

export const metadata: Metadata = {
  title: 'Srimaccafes - Authentication',
  description: 'Sign in or create an account to access Srimaccafes',
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${GeistSans.className} font-sans`}>
      <div className="min-h-screen flex items-center justify-center bg-muted py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <Image
              src="/logo/logo.png"
              alt="Srimaccafes"
              width={120}
              height={40}
              className="mx-auto mb-4 h-10 w-auto"
            />
            <p className="text-sm text-muted-foreground">
              Premium edible waffle cups
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
