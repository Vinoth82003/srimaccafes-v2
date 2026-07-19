import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { B2BSidebar } from '@/components/b2b/b2b-sidebar';

export const metadata = {
  title: 'Srimaccafes — B2B Portal',
  description: 'Srimaccafes Business Partner Portal',
  robots: { index: false, follow: false },
};

export default async function B2BLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await auth();

  if (!session?.user) {
    redirect(`/${locale}/b2b/login`);
  }

  if (session.user.type !== 'B2B') {
    redirect('/');
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, businessName: true },
  });

  return (
    <div className="min-h-screen bg-muted">
        <B2BSidebar userName={user?.businessName ?? user?.name ?? null} locale={locale} />
      <div className="ml-64">
        <header className="h-16 bg-card border-b border-border flex items-center px-6">
          <h1 className="text-lg font-semibold text-foreground">Business Portal</h1>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
