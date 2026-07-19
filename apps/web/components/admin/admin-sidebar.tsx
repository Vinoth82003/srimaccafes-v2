'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AdminRole } from '@prisma/client';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Palette,
  RefreshCw,
  MessageSquare,
  FileText,
  Settings,
  Shield,
  Star,
  Mail,
} from 'lucide-react';

interface AdminSidebarProps {
  role: AdminRole;
  locale: string;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permissions: string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
    permissions: [],
  },
  {
    label: 'Orders',
    href: '/admin/orders',
    icon: ShoppingCart,
    permissions: ['view_orders'],
  },
  {
    label: 'Products',
    href: '/admin/products',
    icon: Package,
    permissions: ['product_crud'],
  },
  {
    label: 'Customers',
    href: '/admin/customers',
    icon: Users,
    permissions: ['view_orders'],
  },
  {
    label: 'Logo Artwork',
    href: '/admin/logo-artwork',
    icon: Palette,
    permissions: ['approve_logo'],
  },
  {
    label: 'Replacements',
    href: '/admin/replacements',
    icon: RefreshCw,
    permissions: ['review_replacements'],
  },
  {
    label: 'Enquiries',
    href: '/admin/enquiries',
    icon: MessageSquare,
    permissions: ['view_enquiries'],
  },
  {
    label: 'Reviews',
    href: '/admin/reviews',
    icon: Star,
    permissions: ['moderate_reviews'],
  },
  {
    label: 'Subscribers',
    href: '/admin/subscribers',
    icon: Mail,
    permissions: ['edit_cms'],
  },
  {
    label: 'CMS',
    href: '/admin/cms',
    icon: FileText,
    permissions: ['edit_cms'],
  },
  {
    label: 'Staff',
    href: '/admin/staff',
    icon: Shield,
    permissions: ['manage_staff'],
  },
  {
    label: 'Settings',
    href: '/admin/settings',
    icon: Settings,
    permissions: ['edit_config'],
  },
];

const ROLE_PERMISSIONS: Record<AdminRole, string[]> = {
  SUPER_ADMIN: [
    'view_orders',
    'product_crud',
    'approve_logo',
    'review_replacements',
    'view_enquiries',
    'edit_cms',
    'manage_staff',
    'edit_config',
    'moderate_reviews',
  ],
  ORDER_MANAGER: ['view_orders', 'review_replacements', 'view_enquiries'],
  LOGO_REVIEWER: ['approve_logo'],
  CONTENT_MANAGER: ['edit_cms'],
};

export function AdminSidebar({ role, locale }: AdminSidebarProps) {
  const pathname = usePathname();
  const allowedPermissions = ROLE_PERMISSIONS[role] || [];

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (item.permissions.length === 0) return true;
    return item.permissions.some((p) => allowedPermissions.includes(p));
  });

  return (
    <aside className="fixed inset-y-0 left-0 z-50 w-64 bg-primary flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2 h-16 px-6 border-b border-white/10">
        <Link href={`/${locale}/admin`} className="flex items-center gap-2.5">
          <Image
            src="/logo/logo.png"
            alt="Srimaccafes"
            width={100}
            height={28}
            className="h-7 w-auto brightness-0 invert"
          />
          <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
            Admin
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {visibleItems.map((item) => {
          const isActive =
            item.href === '/admin'
              ? pathname === `/${locale}/admin` || pathname === `/${locale}/admin/`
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

      {/* Footer */}
      <div className="px-3 py-4 border-t border-white/10">
        <Link
          href={`/${locale}`}
          className="flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
        >
          ← Back to Store
        </Link>
      </div>
    </aside>
  );
}
