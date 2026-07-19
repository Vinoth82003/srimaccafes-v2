import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) {
      return new NextResponse(
        '<html><body style="font-family:Arial,sans-serif;text-align:center;padding:80px 20px;"><h2>Invalid unsubscribe link</h2><p>Please check the link and try again.</p></body></html>',
        { status: 400, headers: { 'Content-Type': 'text/html' } }
      );
    }

    const subscriber = await prisma.subscriber.findUnique({
      where: { unsubscribeToken: token },
    });

    if (!subscriber) {
      return new NextResponse(
        '<html><body style="font-family:Arial,sans-serif;text-align:center;padding:80px 20px;"><h2>Link not found</h2><p>This unsubscribe link is invalid or has already been used.</p></body></html>',
        { status: 404, headers: { 'Content-Type': 'text/html' } }
      );
    }

    if (!subscriber.subscribed) {
      return new NextResponse(
        `<html><body style="font-family:Arial,sans-serif;text-align:center;padding:80px 20px;">
          <h2 style="color:#1B4332;">Already unsubscribed</h2>
          <p>You are already unsubscribed from Srimaccafes emails.</p>
          <p style="margin-top:24px;"><a href="https://srimaccafes.com" style="color:#D4880F;">Return to website</a></p>
        </body></html>`,
        { status: 200, headers: { 'Content-Type': 'text/html' } }
      );
    }

    await prisma.subscriber.update({
      where: { unsubscribeToken: token },
      data: {
        subscribed: false,
        unsubscribedAt: new Date(),
      },
    });

    return new NextResponse(
      `<html><body style="font-family:Arial,sans-serif;text-align:center;padding:80px 20px;">
        <h2 style="color:#1B4332;">You've been unsubscribed</h2>
        <p>You will no longer receive emails from Srimaccafes.</p>
        <p style="margin-top:16px;color:#888;">Changed your mind? You can always re-subscribe from our website.</p>
        <p style="margin-top:24px;"><a href="https://srimaccafes.com" style="color:#D4880F;">Return to website</a></p>
      </body></html>`,
      { status: 200, headers: { 'Content-Type': 'text/html' } }
    );
  } catch (error) {
    console.error('Unsubscribe error:', error);
    return new NextResponse(
      '<html><body style="font-family:Arial,sans-serif;text-align:center;padding:80px 20px;"><h2>Something went wrong</h2><p>Please try again later.</p></body></html>',
      { status: 500, headers: { 'Content-Type': 'text/html' } }
    );
  }
}
