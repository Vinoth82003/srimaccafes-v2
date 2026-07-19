import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { passwordResetRequestSchema } from '@/lib/validators';
import { createResetToken } from '@/lib/reset-token';
import createTransporter from '@/lib/email';
import { checkRateLimit, PASSWORD_RESET_RATE_LIMIT, rateLimitResponse } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') ?? 'unknown';

    const rate = await checkRateLimit(`pwdreset:${ip}`, PASSWORD_RESET_RATE_LIMIT);
    if (!rate.allowed) {
      return NextResponse.json(rateLimitResponse(rate.retryAfterSeconds), { status: 429 });
    }

    const body = await request.json();
    const result = passwordResetRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { identifier } = result.data;

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }],
      },
    });

    if (!user) {
      return NextResponse.json({ message: 'Password reset link sent if account exists' });
    }

    const resetToken = await createResetToken(user.id, identifier);

    if (resetToken && identifier.includes('@')) {
      const resetUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

      const transporter = createTransporter();
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || 'srimaccafes@gmail.com',
        to: identifier,
        subject: 'Srimaccafes Password Reset',
        text: `You requested a password reset. Click the link to reset: ${resetUrl}. This link expires in 1 hour.`,
      });
    }

    return NextResponse.json({ message: 'Password reset link sent if account exists' });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
