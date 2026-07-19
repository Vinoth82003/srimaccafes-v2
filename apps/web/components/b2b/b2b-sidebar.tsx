'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, MessageSquare, User, LogOut } from 'lucide-react';

interface B2BSidebarProps {
  userName: string | null;
  locale: string;
}

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/b2b', icon: LayoutDashboard },
  { label: 'Orders', href: '/b2b/orders', icon: ShoppingCart },
  { label: 'Enquiry', href: '/b2b/enquiry', icon: MessageSquare },
  { label: 'Account', href: '/b2b/account', icon: User },
];

export function B2BSidebar({ userName, locale }: B2BSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-primary flex flex-col">
      <div className="flex items-center gap-2 h-16 px-6 border-b border-white/10">
        <Link href={`/${locale}/b2b`} className="flex items-center gap-2.5">
          <Image
            src="/logo/logo.png"
            alt="Srimaccafes"
            width={100}
            height={28}
            className="h-7 w-auto brightness-0 invert"
          />
          <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">B2B</span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === '/b2b'
              ? pathname === `/${locale}/b2b` || pathname === `/${locale}/b2b/`
              : pathname.startsWith(`/${locale}${item.href}`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={`/${locale}${item.href}`}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/15 text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-white/10 space-y-2">
        <div className="px-3 text-sm text-white/60 truncate">{userName || 'Business User'}</div>
        <Link
          href={`/${locale}`}
          className="flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
        >
          ← Back to Store
        </Link>
        <form action="/api/auth/signout" method="post">
          <button
            type="submit"
            className="flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white rounded-lg hover:bg-white/10 transition-colors w-full"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
