import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyOtp, createOtpSessionToken } from '@/lib/otp';
import { otpVerifySchema } from '@/lib/validators';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = otpVerifySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: result.error.flatten() },
        { status: 400 }
      );
    }

    const { identifier, code } = result.data;

    // Verify OTP
    const { valid, error } = await verifyOtp(identifier, code);

    if (!valid) {
      return NextResponse.json({ error }, { status: 401 });
    }

    // Find user
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { phone: identifier }],
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Mint a single-use, short-lived token proving OTP verification.
    // The client exchanges this with NextAuth (credentials provider) to
    // establish a real session — the raw OTP is already consumed above.
    const otpToken = await createOtpSessionToken(user.id);

    return NextResponse.json({
      message: 'OTP verified successfully',
      otpToken,
      userType: user.type,
    });
  } catch (error) {
    console.error('OTP verify error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
