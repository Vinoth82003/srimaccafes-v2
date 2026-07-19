import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { emailHelpers } from '@/lib/email';
import { subscriberNewsletterEmail } from '@/lib/email-templates';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subject, headline, htmlBody, ctaText, ctaUrl, locale = 'en' } = body;

    if (!subject || !headline || !htmlBody) {
      return NextResponse.json(
        { error: 'Subject, headline, and body are required' },
        { status: 400 }
      );
    }

    // Get all active subscribers
    const subscribers = await prisma.subscriber.findMany({
      where: { subscribed: true },
      select: { email: true, unsubscribeToken: true },
    });

    if (subscribers.length === 0) {
      return NextResponse.json({ message: 'No active subscribers', sent: 0 });
    }

    // Send emails in batches (fire and forget)
    let sent = 0;
    const promises = subscribers.map(async (sub) => {
      try {
        const template = subscriberNewsletterEmail({
          subject,
          headline,
          body: htmlBody,
          ctaText: ctaText || '',
          ctaUrl: ctaUrl || '',
          unsubscribeToken: sub.unsubscribeToken,
          locale,
        });

        await emailHelpers.sendEmail({
          to: sub.email,
          subject: template.subject,
          html: template.html,
        });
        sent++;
      } catch (err) {
        console.error(`Failed to send to ${sub.email}:`, err);
      }
    });

    await Promise.allSettled(promises);

    return NextResponse.json({
      message: `Campaign sent to ${sent} of ${subscribers.length} subscribers`,
      sent,
      total: subscribers.length,
    });
  } catch (error) {
    console.error('Broadcast error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
