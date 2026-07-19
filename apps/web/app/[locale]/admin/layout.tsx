import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { AdminShell } from '@/components/admin/admin-shell';

export const metadata = {
  title: 'Srimaccafes — Admin Panel',
  description: 'Srimaccafes Admin Panel',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    return children;
  }

  if (session.user.type !== 'ADMIN') {
    redirect('/');
  }

  const admin = await prisma.adminStaff.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, role: true, active: true },
  });

  if (!admin || !admin.active) {
    redirect('/');
  }

  return (
    <AdminShell
      adminName={admin.name}
      adminEmail={admin.email}
      adminRole={admin.role}
    >
      {children}
    </AdminShell>
  );
}
