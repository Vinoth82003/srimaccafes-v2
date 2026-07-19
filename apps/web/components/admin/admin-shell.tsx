'use client';

import { usePathname } from 'next/navigation';
import { AdminRole } from '@prisma/client';
import { AdminSidebar } from './admin-sidebar';
import { AdminHeader } from './admin-header';

interface AdminShellProps {
  children: React.ReactNode;
  adminName: string;
  adminEmail: string;
  adminRole: AdminRole;
}

const EXCLUDED_PATHS = ['/admin/login'];

export function AdminShell({
  children,
  adminName,
  adminEmail,
  adminRole,
}: AdminShellProps) {
  const pathname = usePathname();
  const match = pathname.match(/^\/(en|ta)/);
  const localePrefix = match ? `/${match[1]}` : '/en';
  const relativePath = pathname.replace(localePrefix, '') || '/';

  const isExcluded = EXCLUDED_PATHS.some((p) => relativePath.startsWith(p));

  if (isExcluded) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-muted">
      <AdminSidebar role={adminRole} locale={localePrefix.slice(1)} />
      <div className="pl-64">
        <AdminHeader
          adminName={adminName || adminEmail}
          adminRole={adminRole}
        />
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
