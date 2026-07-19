import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/password';
import { registerSchema } from '@/lib/validators';
import { checkRateLimit, AUTH_RATE_LIMIT, rateLimitResponse } from '@/lib/rate-limit';
import { signIn } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') ?? 'unknown';

    const rate = await checkRateLimit(`register:${ip}`, AUTH_RATE_LIMIT);
    if (!rate.allowed) {
      return NextResponse.json(rateLimitResponse(rate.retryAfterSeconds), { status: 429 });
    }

    const body = await request.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { name, email, phone, password, preferredLang } = result.data;

    const orConditions: Array<{ email?: string; phone?: string }> = [];
    if (email) orConditions.push({ email });
    if (phone) orConditions.push({ phone });

    const existingUser = await prisma.user.findFirst({
      where: orConditions.length > 0 ? { OR: orConditions } : undefined,
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email or phone already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        type: 'B2C',
        name,
        email,
        phone,
        passwordHash,
        preferredLang,
      },
    });

    const identifier = email || phone;
    if (identifier) {
      await signIn('credentials', {
        identifier,
        password,
        userType: 'B2C',
        redirect: false,
      }).catch(() => {});
    }

    return NextResponse.json(
      { message: 'Registration successful', userId: user.id },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
