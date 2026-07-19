import { env } from '../config/env';

const SITE_URL = env.nextauthUrl || process.env.NEXTAUTH_URL || 'https://srimaccafes.com';

function brandHeader(): string {
  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#1B4332;padding:32px 0;">
      <tr>
        <td align="center">
          <a href="${SITE_URL}" style="text-decoration:none;">
            <span style="font-family:Arial,sans-serif;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">
              Srimaccafes
            </span>
          </a>
        </td>
      </tr>
    </table>
  `;
}

function brandFooter(unsubscribeToken?: string): string {
  const unsubUrl = unsubscribeToken
    ? `${SITE_URL}/api/newsletter/unsubscribe?token=${unsubscribeToken}`
    : `${SITE_URL}/unsubscribe`;
  const year = new Date().getFullYear();

  return `
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#1a1a1a;padding:32px 0;">
      <tr>
        <td align="center" style="padding:0 24px;">
          <p style="font-family:Arial,sans-serif;font-size:13px;color:#888;margin:0 0 16px 0;">
            Sip. Bite. Enjoy.
          </p>
          <p style="font-family:Arial,sans-serif;font-size:12px;color:#666;margin:0 0 8px 0;">
            Srimaccafes &mdash; Premium Edible Waffle Cups
          </p>
          <p style="font-family:Arial,sans-serif;font-size:12px;color:#666;margin:0 0 20px 0;">
            <a href="${SITE_URL}" style="color:#888;text-decoration:underline;">Website</a>
            &nbsp;&nbsp;&middot;&nbsp;&nbsp;
            <a href="https://instagram.com/srimaccafes" style="color:#888;text-decoration:underline;">Instagram</a>
            &nbsp;&nbsp;&middot;&nbsp;&nbsp;
            <a href="https://wa.me/919345834524" style="color:#888;text-decoration:underline;">WhatsApp</a>
          </p>
          <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #333;">
            <tr>
              <td style="padding:16px 0;">
                <p style="font-family:Arial,sans-serif;font-size:11px;color:#555;margin:0;">
                  &copy; ${year} Srimaccafes. All rights reserved.
                </p>
                <p style="font-family:Arial,sans-serif;font-size:11px;color:#555;margin:6px 0 0 0;">
                  You received this because you subscribed at srimaccafes.com.
                  <a href="${unsubUrl}" style="color:#888;text-decoration:underline;">Unsubscribe</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  `;
}

export function wrapWithBrandTemplate({
  title,
  body,
  unsubscribeToken,
}: {
  title: string;
  body: string;
  unsubscribeToken?: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background-color:#f5f5f0;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:24px 16px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.06);">
          <tr>
            <td>
              ${brandHeader()}
              <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 32px;">
                <tr>
                  <td style="font-family:Arial,sans-serif;font-size:15px;color:#333;line-height:1.7;">
                    ${body}
                  </td>
                </tr>
              </table>
              ${brandFooter(unsubscribeToken)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export function subscriberWelcomeEmail({
  name,
  unsubscribeToken,
  locale = 'en',
}: {
  name?: string | null;
  unsubscribeToken: string;
  locale?: string;
}): { subject: string; html: string } {
  const greeting = name ? `Hi ${name}` : 'Hi there';
  const isEn = locale === 'en';

  const subject = isEn
    ? 'Welcome to the Srimaccafes family'
    : 'ஸ்ரீமக்கஃபேஸ் குடும்பத்திற்கு வரவேற்கிறோம்';

  const body = isEn
    ? `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:#1B4332;margin:0 0 20px 0;">
        ${greeting},
      </h2>
      <p style="margin:0 0 16px 0;">
        Welcome to <strong>Srimaccafes</strong>. You just joined hundreds of cafés, restaurants, and event spaces across India who serve sustainable, edible waffle cups.
      </p>
      <p style="margin:0 0 16px 0;">
        Here&apos;s what you can expect:
      </p>
      <ul style="margin:0 0 20px 0;padding-left:20px;">
        <li style="margin-bottom:8px;"><strong>New flavors &amp; drops</strong> &mdash; be the first to know.</li>
        <li style="margin-bottom:8px;"><strong>Exclusive offers</strong> &mdash; subscriber-only deals.</li>
        <li style="margin-bottom:8px;"><strong>Stories from the community</strong> &mdash; cafés, events, and more.</li>
      </ul>
      <p style="margin:0 0 24px 0;">
        Explore our collection:
      </p>
      <table cellpadding="0" cellspacing="0">
        <tr>
          <td style="background-color:#D4880F;border-radius:999px;">
            <a href="${SITE_URL}/products" style="display:inline-block;padding:12px 28px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;color:#1a1000;text-decoration:none;">
              Browse Products &rarr;
            </a>
          </td>
        </tr>
      </table>
    `
    : `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:#1B4332;margin:0 0 20px 0;">
        ${greeting},
      </h2>
      <p style="margin:0 0 16px 0;">
        <strong>ஸ்ரீமக்கஃபேஸ்</strong>-க்கு வரவேற்கிறோம். இந்தியா முழுவதும் நூற்றுக்கணக்கான கஃபேக்கள், உணவகங்கள் மற்றும் நிகழ்வு இடங்களுடன் நீங்கள் இப்போது இணைந்துள்ளீர்கள்.
      </p>
      <p style="margin:0 0 16px 0;">
        நீங்கள் எதை எதிர்பார்க்கலாம்:
      </p>
      <ul style="margin:0 0 20px 0;padding-left:20px;">
        <li style="margin-bottom:8px;"><strong>புதிய சுவைகள்</strong> &mdash; முதலில் அறிக.</li>
        <li style="margin-bottom:8px;"><strong>பிரத்தியேக சலுகைகள்</strong> &mdash; சந்தாதாரர்களுக்கு மட்டும்.</li>
        <li style="margin-bottom:8px;"><strong>சமூகக் கதைகள்</strong> &mdash; கஃபேக்கள், நிகழ்வுகள் மற்றும் பல.</li>
      </ul>
      <table cellpadding="0" cellspacing="0">
        <tr>
          <td style="background-color:#D4880F;border-radius:999px;">
            <a href="${SITE_URL}/products" style="display:inline-block;padding:12px 28px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;color:#1a1000;text-decoration:none;">
              தயாரிப்புகளைப் பார்க்க &rarr;
            </a>
          </td>
        </tr>
      </table>
    `;

  return {
    subject,
    html: wrapWithBrandTemplate({ title: subject, body, unsubscribeToken }),
  };
}

export function subscriberNewsletterEmail({
  subject,
  headline,
  body,
  ctaText,
  ctaUrl,
  unsubscribeToken,
}: {
  subject: string;
  headline: string;
  body: string;
  ctaText: string;
  ctaUrl: string;
  unsubscribeToken: string;
  locale?: string;
}): { subject: string; html: string } {
  const htmlBody = `
    <h2 style="font-family:Arial,sans-serif;font-size:22px;color:#1B4332;margin:0 0 20px 0;">
      ${headline}
    </h2>
    <div style="font-family:Arial,sans-serif;font-size:15px;color:#333;line-height:1.7;">
      ${body}
    </div>
    ${ctaText && ctaUrl ? `
    <table cellpadding="0" cellspacing="0" style="margin-top:24px;">
      <tr>
        <td style="background-color:#1B4332;border-radius:999px;">
          <a href="${ctaUrl}" style="display:inline-block;padding:12px 28px;font-family:Arial,sans-serif;font-size:14px;font-weight:700;color:#ffffff;text-decoration:none;">
            ${ctaText} &rarr;
          </a>
        </td>
      </tr>
    </table>
    ` : ''}
  `;

  return {
    subject,
    html: wrapWithBrandTemplate({ title: subject, body: htmlBody, unsubscribeToken }),
  };
}

// ─── Transactional email builders (used by notifications.ts) ────────────────

export function buildOrderPlacedEmail(
  locale: string | undefined,
  params: {
    customerName: string;
    orderNumber: string;
    totalAmount: string;
    paymentMethod: string;
  }
): { subject: string; html: string } {
  const isEn = locale === 'en';
  const subject = isEn
    ? `Order Confirmed — ${params.orderNumber}`
    : `ஆர்டர் உறுதிசெய்யப்பட்டது — ${params.orderNumber}`;

  const body = isEn
    ? `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:#1B4332;margin:0 0 20px 0;">
        Order Confirmed!
      </h2>
      <p>Hi ${params.customerName},</p>
      <p>Your order <strong>${params.orderNumber}</strong> has been placed successfully.</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
        <tr><td style="font-size:14px;color:#666;padding:6px 0;">Order Number</td><td style="font-size:14px;font-weight:600;text-align:right;">${params.orderNumber}</td></tr>
        <tr><td style="font-size:14px;color:#666;padding:6px 0;">Payment</td><td style="font-size:14px;font-weight:600;text-align:right;">${params.paymentMethod}</td></tr>
        <tr><td style="font-size:14px;color:#666;padding:6px 0;">Total</td><td style="font-size:14px;font-weight:600;text-align:right;color:#1B4332;">${params.totalAmount}</td></tr>
      </table>
      <p>Thank you for choosing Srimaccafes!</p>
    `
    : `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:#1B4332;margin:0 0 20px 0;">
        ஆர்டர் உறுதிசெய்யப்பட்டது!
      </h2>
      <p>வணக்கம் ${params.customerName},</p>
      <p>உங்கள் ஆர்டர் <strong>${params.orderNumber}</strong> வெற்றிகரமாக வைக்கப்பட்டது.</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;">
        <tr><td style="font-size:14px;color:#666;padding:6px 0;">ஆர்டர் எண்</td><td style="font-size:14px;font-weight:600;text-align:right;">${params.orderNumber}</td></tr>
        <tr><td style="font-size:14px;color:#666;padding:6px 0;">பணம் செலுத்துதல்</td><td style="font-size:14px;font-weight:600;text-align:right;">${params.paymentMethod}</td></tr>
        <tr><td style="font-size:14px;color:#666;padding:6px 0;">மொத்தம்</td><td style="font-size:14px;font-weight:600;text-align:right;color:#1B4332;">${params.totalAmount}</td></tr>
      </table>
      <p>ஸ்ரீமக்கஃபேஸ்-ஐ தேர்ந்தெடுத்ததற்கு நன்றி!</p>
    `;

  return { subject, html: wrapWithBrandTemplate({ title: subject, body }) };
}

export function buildStatusUpdateEmail(
  locale: string | undefined,
  params: {
    orderNumber: string;
    status: string;
    note?: string;
  }
): { subject: string; html: string } {
  const isEn = locale === 'en';
  const statusLabel = params.status.replace(/_/g, ' ');
  const subject = isEn
    ? `Order Update — ${params.orderNumber}`
    : `ஆர்டர் புதுப்பிப்பு — ${params.orderNumber}`;

  const body = isEn
    ? `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:#1B4332;margin:0 0 20px 0;">
        Order Status Update
      </h2>
      <p>Your order <strong>${params.orderNumber}</strong> status has been updated to:</p>
      <p style="font-size:18px;font-weight:700;color:#1B4332;margin:16px 0;">${statusLabel}</p>
      ${params.note ? `<p style="color:#666;margin:12px 0;"><strong>Note:</strong> ${params.note}</p>` : ''}
      <p>Thank you for choosing Srimaccafes!</p>
    `
    : `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:#1B4332;margin:0 0 20px 0;">
        ஆர்டர் நிலை புதுப்பிப்பு
      </h2>
      <p>உங்கள் ஆர்டர் <strong>${params.orderNumber}</strong> நிலை புதுப்பிக்கப்பட்டது:</p>
      <p style="font-size:18px;font-weight:700;color:#1B4332;margin:16px 0;">${statusLabel}</p>
      ${params.note ? `<p style="color:#666;margin:12px 0;"><strong>குறிப்பு:</strong> ${params.note}</p>` : ''}
      <p>ஸ்ரீமக்கஃபேஸ்-ஐ தேர்ந்தெடுத்ததற்கு நன்றி!</p>
    `;

  return { subject, html: wrapWithBrandTemplate({ title: subject, body }) };
}

export function buildLogoDecisionEmail(
  locale: string | undefined,
  params: {
    orderNumber: string;
    status: 'approved' | 'rejected';
    note?: string;
  }
): { subject: string; html: string } {
  const isEn = locale === 'en';
  const statusWord = params.status.charAt(0).toUpperCase() + params.status.slice(1);
  const subject = isEn
    ? `Logo Artwork ${statusWord} — ${params.orderNumber}`
    : `லோகோ கலைப்படை ${statusWord === 'Approved' ? 'ஏற்கப்பட்டது' : 'நிராகரிக்கப்பட்டது'} — ${params.orderNumber}`;

  const body = isEn
    ? `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:${params.status === 'approved' ? '#16A34A' : '#DC2626'};margin:0 0 20px 0;">
        Logo Artwork ${statusWord}
      </h2>
      <p>Your logo artwork for order <strong>${params.orderNumber}</strong> has been ${params.status}.</p>
      ${params.note ? `<p><strong>Note:</strong> ${params.note}</p>` : ''}
      <p>Thank you for choosing Srimaccafes!</p>
    `
    : `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:${params.status === 'approved' ? '#16A34A' : '#DC2626'};margin:0 0 20px 0;">
        லோகோ கலைப்படை ${params.status === 'approved' ? 'ஏற்கப்பட்டது' : 'நிராகரிக்கப்பட்டது'}
      </h2>
      <p>உங்கள் ஆர்டர் <strong>${params.orderNumber}</strong> லோகோ கலைப்படை ${params.status === 'approved' ? 'ஏற்கப்பட்டது' : 'நிராகரிக்கப்பட்டது'}.</p>
      ${params.note ? `<p><strong>குறிப்பு:</strong> ${params.note}</p>` : ''}
      <p>ஸ்ரீமக்கஃபேஸ்-ஐ தேர்ந்தெடுத்ததற்கு நன்றி!</p>
    `;

  return { subject, html: wrapWithBrandTemplate({ title: subject, body }) };
}

export function buildReplacementDecisionEmail(
  locale: string | undefined,
  params: {
    orderNumber: string;
    status: 'approved' | 'rejected';
    note?: string;
  }
): { subject: string; html: string } {
  const isEn = locale === 'en';
  const statusWord = params.status.charAt(0).toUpperCase() + params.status.slice(1);
  const subject = isEn
    ? `Replacement ${statusWord} — ${params.orderNumber}`
    : `மாற்று ${statusWord === 'Approved' ? 'ஏற்கப்பட்டது' : 'நிராகரிக்கப்பட்டது'} — ${params.orderNumber}`;

  const body = isEn
    ? `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:${params.status === 'approved' ? '#16A34A' : '#DC2626'};margin:0 0 20px 0;">
        Replacement Request ${statusWord}
      </h2>
      <p>Your replacement request for order <strong>${params.orderNumber}</strong> has been ${params.status}.</p>
      ${params.note ? `<p><strong>Note:</strong> ${params.note}</p>` : ''}
      <p>Thank you for choosing Srimaccafes!</p>
    `
    : `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:${params.status === 'approved' ? '#16A34A' : '#DC2626'};margin:0 0 20px 0;">
        மாற்று கோரிக்கை ${params.status === 'approved' ? 'ஏற்கப்பட்டது' : 'நிராகரிக்கப்பட்டது'}
      </h2>
      <p>உங்கள் ஆர்டர் <strong>${params.orderNumber}</strong> மாற்று கோரிக்கை ${params.status === 'approved' ? 'ஏற்கப்பட்டது' : 'நிராகரிக்கப்பட்டது'}.</p>
      ${params.note ? `<p><strong>குறிப்பு:</strong> ${params.note}</p>` : ''}
      <p>ஸ்ரீமக்கஃபேஸ்-ஐ தேர்ந்தெடுத்ததற்கு நன்றி!</p>
    `;

  return { subject, html: wrapWithBrandTemplate({ title: subject, body }) };
}

export function buildB2BCredentialsEmail(
  locale: string | undefined,
  params: {
    businessName: string;
    email: string;
    tempPassword: string;
  }
): { subject: string; html: string } {
  const isEn = (locale || 'en') === 'en';
  const subject = isEn ? 'Your B2B Account is Ready' : 'உங்கள் B2B கணக்கு தயாராக உள்ளது';

  const body = isEn
    ? `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:#1B4332;margin:0 0 20px 0;">
        Welcome, ${params.businessName}!
      </h2>
      <p>Your B2B account has been created successfully.</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;background:#f9f9f6;border-radius:8px;padding:20px;">
        <tr><td style="font-size:14px;color:#666;padding:4px 0;">Email</td><td style="font-size:14px;font-weight:600;text-align:right;">${params.email}</td></tr>
        <tr><td style="font-size:14px;color:#666;padding:4px 0;">Temporary Password</td><td style="font-size:14px;font-weight:600;text-align:right;">${params.tempPassword}</td></tr>
      </table>
      <p>Please log in and change your password immediately.</p>
    `
    : `
      <h2 style="font-family:Arial,sans-serif;font-size:22px;color:#1B4332;margin:0 0 20px 0;">
        வரவேற்கிறோம், ${params.businessName}!
      </h2>
      <p>உங்கள் B2B கணக்கு வெற்றிகரமாக உருவாக்கப்பட்டது.</p>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;background:#f9f9f6;border-radius:8px;padding:20px;">
        <tr><td style="font-size:14px;color:#666;padding:4px 0;">மின்னஞ்சல்</td><td style="font-size:14px;font-weight:600;text-align:right;">${params.email}</td></tr>
        <tr><td style="font-size:14px;color:#666;padding:4px 0;">தற்காலிக கடவுச்சொல்</td><td style="font-size:14px;font-weight:600;text-align:right;">${params.tempPassword}</td></tr>
      </table>
      <p>உடனே உள்நுழைந்து உங்கள் கடவுச்சொல்லை மாற்றுங்கள்.</p>
    `;

  return { subject, html: wrapWithBrandTemplate({ title: subject, body }) };
}
