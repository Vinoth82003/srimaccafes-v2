import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { subscriberWelcomeEmail } from '@/lib/email-templates';
import { queues } from '@/lib/queues';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, name, locale = 'en' } = body;

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const normalized = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalized)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    // Check if subscriber exists
    const existing = await prisma.subscriber.findUnique({
      where: { email: normalized },
    });

    let subscriber;

    if (existing) {
      if (existing.subscribed) {
        return NextResponse.json({ message: 'You are already subscribed' }, { status: 200 });
      }
      // Re-subscribe
      subscriber = await prisma.subscriber.update({
        where: { email: normalized },
        data: {
          subscribed: true,
          unsubscribedAt: null,
          source: 'footer',
        },
      });
    } else {
      subscriber = await prisma.subscriber.create({
        data: {
          email: normalized,
          name: name || null,
          source: 'footer',
        },
      });
    }

    // Send welcome email via queue (retries with exponential backoff)
    const template = subscriberWelcomeEmail({
      name: subscriber.name,
      unsubscribeToken: subscriber.unsubscribeToken,
      locale,
    });

    await queues.notification.add({
      userId: subscriber.id,
      channel: 'EMAIL',
      template: 'newsletter_welcome',
      to: normalized,
      subject: template.subject,
      html: template.html,
      payload: { name: subscriber.name || 'Subscriber' },
    }).catch((err) => console.error('Failed to enqueue welcome email:', err));

    return NextResponse.json({ message: 'Subscribed successfully' }, { status: 201 });
  } catch (error) {
    console.error('Subscribe error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
