import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateOtp } from '@/lib/otp';
import { otpRequestSchema } from '@/lib/validators';
import createTransporter from '@/lib/email';
import { whatsappClient } from '@/lib/whatsapp/client';
import { checkRateLimit, OTP_RATE_LIMIT, rateLimitResponse } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') ?? 'unknown';

    const rate = await checkRateLimit(`otp:${ip}`, OTP_RATE_LIMIT);
    if (!rate.allowed) {
      return NextResponse.json(rateLimitResponse(rate.retryAfterSeconds), { status: 429 });
    }

    const body = await request.json();
    const result = otpRequestSchema.safeParse(body);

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
      return NextResponse.json({ message: 'OTP sent if account exists' });
    }

    const { code, error } = await generateOtp(identifier);

    if (error) {
      return NextResponse.json({ error }, { status: 429 });
    }

    if (identifier.includes('@')) {
      const transporter = createTransporter();
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || 'srimaccafes@gmail.com',
        to: identifier,
        subject: 'Your Srimaccafes OTP',
        text: `Your OTP is: ${code}. It expires in 5 minutes.`,
      });
    } else {
      await whatsappClient
        .sendText(
          identifier,
          `Your Srimaccafes verification code is: ${code}. It expires in 5 minutes. Do not share this code with anyone.`
        )
        .catch(() => {});
    }

    return NextResponse.json({ message: 'OTP sent successfully' });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
