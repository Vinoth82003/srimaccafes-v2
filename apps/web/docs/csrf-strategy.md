# CSRF Protection Strategy

## Current Approach: SameSite Cookies (v1)

Srimaccafes uses **SameSite=Lax** cookies for session management via NextAuth.js. This provides sufficient CSRF protection for the current architecture without requiring explicit anti-CSRF tokens.

### Why SameSite=Lax is sufficient

1. **SameSite=Lax** cookies are **not sent** on cross-origin `POST`, `PUT`, `DELETE`, or `PATCH` requests — only on top-level `GET` navigations (e.g., `<a href="...">`).
2. All state-changing API routes (`POST`, `PUT`, `DELETE`) use `fetch()` from the client, which is a **cross-origin request** when triggered from a different origin. Since the browser won't attach SameSite=Lax cookies on these requests, CSRF attacks are blocked.
3. Razorpay webhooks use a **signature verification** (`razorpay_signature` HMAC) — not session cookies — so they are inherently CSRF-safe.
4. The admin panel, B2B dashboard, and account pages all use the same origin, so same-origin `fetch()` requests do attach cookies, but this is by design — the user is intentionally making these requests.

### When to upgrade to explicit CSRF tokens

Move to explicit CSRF tokens (e.g., `csrf-token` header + double-submit cookie pattern) if any of these change:

- **Third-party embedding**: If any API routes are consumed by third-party widgets or embedded iframes.
- **Subdomain expansion**: If new subdomains share the same cookie domain and make cross-origin state-changing requests.
- **Custom API clients**: If external clients (not browser-based) need cookie-based auth.

### Implementation notes

- NextAuth.js sets `SameSite=Lax` by default on session cookies.
- The `__Secure-` prefix is used for production cookies when HTTPS is enabled.
- No `SameSite=None` cookies are set (which would require CSRF tokens).

## Summary

| Property | Value |
|---|---|
| Session mechanism | NextAuth.js session cookie |
| SameSite attribute | Lax (default) |
| CSRF token middleware | Not required for v1 |
| Webhook protection | HMAC signature verification |
| Upgrade trigger | Cross-origin state-changing requests from third parties |
