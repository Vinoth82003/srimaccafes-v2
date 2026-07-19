'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  List,
  X,
  ShoppingCart,
  User,
  Heart,
  CaretDown,
  SignOut,
  Package,
  GearSix,
} from '@phosphor-icons/react';
import { useWishlist } from '@/components/shared/wishlist-provider';

interface HeaderProps {
  locale: string;
}

export function Header({ locale }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { items: wishlistItems } = useWishlist();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    fetch('/api/cart')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.itemCount) setCartCount(data.itemCount);
      })
      .catch(() => {});

    fetch('/api/account/profile')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.name) {
          setIsLoggedIn(true);
          setUserName(data.name);
        } else {
          setIsLoggedIn(false);
          setUserName('');
        }
      })
      .catch(() => {});
  }, [pathname]);

  const content = {
    en: {
      products: 'Products',
      about: 'About',
      contact: 'Contact',
      cart: 'Cart',
      login: 'Login',
      account: 'Account',
      orders: 'My Orders',
      profile: 'Profile',
      logout: 'Sign Out',
      wishlist: 'Wishlist',
    },
    ta: {
      products: 'தயாரிப்புகள்',
      about: 'எங்களைப் பற்றி',
      contact: 'தொடர்பு',
      cart: 'கார்ட்',
      login: 'உள்நுழை',
      account: 'கணக்கு',
      orders: 'என் ஆர்டர்கள்',
      profile: 'சுயவிவரம்',
      logout: 'வெளியேறு',
      wishlist: 'விருப்பப் பட்டியல்',
    },
  };

  const t = content[locale as 'en' | 'ta'] || content.en;

  const navLinks = [
    { href: '/products', label: t.products },
    { href: '/about', label: t.about },
    { href: '/contact', label: t.contact },
  ];

  const otherLocale = locale === 'en' ? 'ta' : 'en';
  const otherLocaleLabel = locale === 'en' ? 'தமிழ்' : 'English';

  const L = (path: string) => `/${locale}${path}`;

  const switchedPath = pathname.replace(
    new RegExp(`^/(en|ta)(?=/|$)`),
    `/${otherLocale}`
  );

  return (
    <>
      {/* Desktop: Floating Pill Navbar */}
      <div className="hidden md:block fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-5xl px-4">
        <nav
          className={`flex items-center justify-between gap-2 px-2 py-2 rounded-full transition-all duration-500 ease-out ${
            scrolled
              ? 'bg-card/90 backdrop-blur-xl shadow-lg shadow-black/[0.04] border border-border/50'
              : 'bg-card/60 backdrop-blur-2xl border border-white/20'
          }`}
        >
          {/* Logo + Brand Name */}
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2.5 flex-shrink-0 pl-3 pr-2"
          >
            <Image
              src="/logo/logo.png"
              alt="Srimaccafes"
              width={140}
              height={40}
              className="h-8 w-auto"
              priority
            />
            <span className="text-base font-semibold tracking-tight text-foreground hidden lg:block">
              Srimaccafes
            </span>
          </Link>

          {/* Center Nav Links */}
          <div className="flex items-center gap-0.5">
            {navLinks.map((link) => {
              const localizedHref = `/${locale}${link.href}`;
              const isActive =
                pathname === localizedHref ||
                pathname.startsWith(`${localizedHref}/`);
              return (
                <Link
                  key={link.href}
                  href={localizedHref}
                  className={`relative px-4 py-2 text-[13px] font-medium rounded-full transition-all duration-200 ${
                    isActive
                      ? 'text-primary bg-primary/10'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-0.5 pr-1">
            {/* Language Switcher */}
            <Link
              href={switchedPath}
              className="flex items-center px-3 py-2 text-[12px] font-medium text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/60 transition-all duration-200 tracking-wide uppercase"
            >
              {otherLocaleLabel}
            </Link>

            {/* Wishlist */}
            <Link
              href={L('/wishlist')}
              className="relative p-2.5 rounded-full hover:bg-muted/60 transition-all duration-200"
            >
              <Heart className="w-[17px] h-[17px] text-muted-foreground" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-error text-error-foreground text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-card">
                  {wishlistItems.length > 9 ? '9+' : wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href={L('/cart')}
              className="relative p-2.5 rounded-full hover:bg-muted/60 transition-all duration-200"
            >
              <ShoppingCart className="w-[17px] h-[17px] text-muted-foreground" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-card">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* User Menu / Login */}
            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                  className="flex items-center gap-1.5 p-2 rounded-full hover:bg-muted/60 transition-all duration-200 text-muted-foreground hover:text-foreground"
                >
                  <User className="w-[17px] h-[17px]" />
                  <CaretDown
                    className={`w-3 h-3 transition-transform duration-200 ${
                      userMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {userMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-3 w-56 bg-card/95 backdrop-blur-xl rounded-2xl shadow-xl shadow-black/[0.08] border border-border/60 py-1.5 z-50 animate-scale-in origin-top-right">
                      <div className="px-4 py-2.5 border-b border-border/60">
                        <p className="text-xs text-muted-foreground">{t.account}</p>
                        <p className="text-sm font-medium text-foreground truncate">{userName}</p>
                      </div>
                      <Link
                        href={L('/account')}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-card-foreground hover:bg-muted/60 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <GearSix className="w-4 h-4 text-muted-foreground" />
                        {t.profile}
                      </Link>
                      <Link
                        href={L('/orders')}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-card-foreground hover:bg-muted/60 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Package className="w-4 h-4 text-muted-foreground" />
                        {t.orders}
                      </Link>
                      <Link
                        href={L('/wishlist')}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-card-foreground hover:bg-muted/60 transition-colors"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <Heart className="w-4 h-4 text-muted-foreground" />
                        {t.wishlist}
                      </Link>
                      <div className="border-t border-border/60 my-1.5" />
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          signOut({ callbackUrl: `/${locale}/login` });
                        }}
                        className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-card-foreground hover:bg-muted/60 transition-colors"
                      >
                        <SignOut className="w-4 h-4 text-muted-foreground" />
                        {t.logout}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href={L('/login')}
                className="p-2.5 rounded-full hover:bg-muted/60 transition-all duration-200"
              >
                <User className="w-[17px] h-[17px] text-muted-foreground" />
              </Link>
            )}
          </div>
        </nav>
      </div>

      {/* Mobile: Floating Pill */}
      <div className="md:hidden fixed top-3 left-3 right-3 z-50">
        <div
          className={`flex items-center justify-between px-1.5 py-1.5 rounded-full transition-all duration-500 ease-out ${
            scrolled
              ? 'bg-card/90 backdrop-blur-xl shadow-lg shadow-black/[0.04] border border-border/50'
              : 'bg-card/60 backdrop-blur-2xl border border-white/20'
          }`}
        >
          {/* Logo + Brand Name */}
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2 pl-3 pr-2"
          >
            <Image
              src="/logo/logo.png"
              alt="Srimaccafes"
              width={140}
              height={40}
              className="h-7 w-auto"
              priority
            />
            <span className="text-sm font-semibold tracking-tight text-foreground">
              Srimaccafes
            </span>
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-0.5 pr-1">
            <Link
              href={L('/cart')}
              className="relative p-2.5 rounded-full hover:bg-muted/60 transition-all duration-200"
            >
              <ShoppingCart className="w-[17px] h-[17px] text-muted-foreground" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-card">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            <button
              className="p-2.5 rounded-full hover:bg-muted/60 transition-all duration-200"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5 text-muted-foreground" />
              ) : (
                <List className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile: Full-Screen Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-background/98 backdrop-blur-2xl animate-fade-in">
          {/* Close button top-right */}
          <div className="fixed top-3 right-3 z-50">
            <button
              className="p-2.5 rounded-full bg-card/80 backdrop-blur-xl border border-border/50 shadow-lg"
              aria-label="Close menu"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          <nav className="flex flex-col items-center justify-center h-full gap-2 px-6">
            {navLinks.map((link, i) => {
              const localizedHref = L(link.href);
              const isActive =
                pathname === localizedHref ||
                pathname.startsWith(`${localizedHref}/`);
              return (
                <Link
                  key={link.href}
                  href={localizedHref}
                  className={`text-2xl font-semibold tracking-tight transition-all duration-300 ${
                    isActive
                      ? 'text-primary'
                      : 'text-foreground hover:text-primary'
                  }`}
                  style={{
                    animation: `slideUp 0.4s ease-out ${i * 60}ms both`,
                  }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="w-8 h-px bg-border my-4" />

            <Link
              href={L('/wishlist')}
              className="text-2xl font-semibold tracking-tight text-foreground hover:text-primary transition-all duration-300"
              style={{
                animation: `slideUp 0.4s ease-out ${navLinks.length * 60}ms both`,
              }}
              onClick={() => setMobileMenuOpen(false)}
            >
              {t.wishlist}
            </Link>

            <div className="flex items-center gap-3 mt-6"
              style={{
                animation: `slideUp 0.4s ease-out ${(navLinks.length + 1) * 60}ms both`,
              }}
            >
              <Link
                href={switchedPath}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/60 transition-all duration-200"
                onClick={() => setMobileMenuOpen(false)}
              >
                {otherLocaleLabel}
              </Link>
            </div>

            <div className="flex items-center gap-3 mt-3"
              style={{
                animation: `slideUp 0.4s ease-out ${(navLinks.length + 2) * 60}ms both`,
              }}
            >
              {isLoggedIn ? (
                <>
                  <Link
                    href={L('/account')}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-primary bg-primary/10 rounded-full hover:bg-primary/15 transition-all duration-200"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <User className="w-4 h-4" />
                    {t.profile}
                  </Link>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      signOut({ callbackUrl: `/${locale}/login` });
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/60 transition-all duration-200"
                  >
                    <SignOut className="w-4 h-4" />
                    {t.logout}
                  </button>
                </>
              ) : (
                <Link
                  href={L('/login')}
                  className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-primary-foreground bg-primary rounded-full hover:bg-primary/90 transition-all duration-200 shadow-md"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <User className="w-4 h-4" />
                  {t.login}
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
