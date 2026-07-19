import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { locales, defaultLocale, type Locale } from "./lib/i18n/config";
import { env } from "./config/env";

const PUBLIC_FILE = /\.(.*)$/;

// Path prefixes (locale-stripped) that require an authenticated session.
const ADMIN_PREFIX = "admin";
const B2B_PREFIX = "b2b";
const AUTHED_PREFIXES = ["account", "orders", "wishlist", "checkout", "change-password"];

function stripLocale(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (locales.includes(segments[0] as Locale)) {
    return "/" + segments.slice(1).join("/");
  }
  return pathname;
}

function getLocaleFromPathname(pathname: string): Locale | null {
  const segments = pathname.split("/");
  const firstSegment = segments[1];
  if (locales.includes(firstSegment as Locale)) {
    return firstSegment as Locale;
  }
  return null;
}

function addLocaleToPathname(pathname: string, locale: Locale): string {
  return `/${locale}${pathname}`;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip for public files, API routes, Next.js internals, and offline page
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/offline") ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  // Determine locale (prefix if missing) before any auth handling.
  const pathnameLocale = getLocaleFromPathname(pathname);
  const locale = pathnameLocale ?? defaultLocale;

  if (!pathnameLocale) {
    const newUrl = request.nextUrl.clone();
    newUrl.pathname = addLocaleToPathname(pathname, locale);
    return NextResponse.redirect(newUrl);
  }

  // Centralized route protection (defense-in-depth alongside layout guards).
  const routePath = stripLocale(pathname).replace(/^\//, "");
  const firstSegment = routePath.split("/")[0];

  const isAdminRoute = firstSegment === ADMIN_PREFIX && routePath !== `${ADMIN_PREFIX}/login`;
  const isB2bRoute = firstSegment === B2B_PREFIX && routePath !== `${B2B_PREFIX}/login`;
  const isAuthedRoute = AUTHED_PREFIXES.includes(firstSegment);

  if (isAdminRoute || isB2bRoute || isAuthedRoute) {
    const token = await getToken({
      req: request,
      secret: env.nextauthSecret,
    });

    if (!token) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = `/${locale}/${isAdminRoute ? "admin/login" : "login"}`;
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isAdminRoute && token.type !== "ADMIN") {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}`;
      return NextResponse.redirect(url);
    }

    if (isB2bRoute && token.type !== "B2B") {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}`;
      return NextResponse.redirect(url);
    }

    // Force provisioned accounts to set a new password before anything else.
    if (token.mustChangePassword && routePath !== "change-password") {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/change-password`;
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except:
    // - api (API routes)
    // - _next (Next.js internals)
    // - static files
    // - offline (PWA fallback)
    "/((?!api|_next|favicon|offline|.*\\.).*)",
  ],
};
