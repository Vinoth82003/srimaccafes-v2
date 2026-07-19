import { NextRequest, NextResponse } from 'next/server';
import { signIn } from '@/lib/auth';
import { loginSchema } from '@/lib/validators';
import { checkRateLimit, AUTH_RATE_LIMIT, rateLimitResponse } from '@/lib/rate-limit';
import { isLockedOut, recordFailedLogin, clearFailedLogins } from '@/lib/account-lockout';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') ?? 'unknown';

    const rate = await checkRateLimit(`login:${ip}`, AUTH_RATE_LIMIT);
    if (!rate.allowed) {
      return NextResponse.json(rateLimitResponse(rate.retryAfterSeconds), { status: 429 });
    }

    const body = await request.json();
    const result = loginSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { identifier, password } = result.data;

    const locked = await isLockedOut(identifier, 'ADMIN');
    if (locked.locked) {
      return NextResponse.json(
        { error: `Account temporarily locked. Try again in ${locked.secondsRemaining} seconds.` },
        { status: 429 }
      );
    }

    const response = await signIn('credentials', {
      identifier,
      password,
      userType: 'ADMIN',
      redirect: false,
    }).catch(() => null);

    if (!response || response.error) {
      const lockout = await recordFailedLogin(identifier, 'ADMIN');
      const msg = lockout.locked
        ? 'Account locked due to too many failed attempts.'
        : `Invalid credentials. ${lockout.attemptsRemaining} attempt(s) remaining.`;
      return NextResponse.json({ error: msg }, { status: 401 });
    }

    await clearFailedLogins(identifier, 'ADMIN');
    return NextResponse.json({ message: 'Admin login successful' });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
