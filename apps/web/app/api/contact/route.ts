import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { emailHelpers } from '@/lib/email';
import { env } from '@/config/env';

const contactSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(10).max(2000),
  locale: z.enum(['en', 'ta']).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, email, subject, message, locale } = parsed.data;

    // Store in CMSContent for admin review
    const key = `contact:${Date.now()}`;
    await prisma.cMSContent.create({
      data: {
        key,
        content: {
          name,
          email,
          subject,
          message,
          locale: locale || 'en',
          submittedAt: new Date().toISOString(),
        },
      },
    });

    // Email admin with contact form details
    if (env.emailAdmin) {
      const adminEmailHtml = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
          <h2 style="color:#1B4332;">New Contact Form Submission</h2>
          <table style="width:100%;border-collapse:collapse;">
            <tr><td style="padding:8px 0;font-weight:bold;width:120px;">Name</td><td style="padding:8px 0;">${name}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;">Email</td><td style="padding:8px 0;"><a href="mailto:${email}">${email}</a></td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;">Subject</td><td style="padding:8px 0;">${subject}</td></tr>
            <tr><td style="padding:8px 0;font-weight:bold;vertical-align:top;">Message</td><td style="padding:8px 0;">${message.replace(/\n/g, '<br/>')}</td></tr>
          </table>
          <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;"/>
          <p style="font-size:12px;color:#888;">Submitted via srimaccafes.in contact form</p>
        </div>
      `;

      emailHelpers.sendEmail({
        to: env.emailAdmin,
        subject: `[Contact] ${subject} — ${name}`,
        html: adminEmailHtml,
      }).catch((err) => console.error('Admin contact email failed:', err));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
