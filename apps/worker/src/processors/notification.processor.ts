import { Worker, Job } from 'bullmq';
import { getRedisConnection } from '../lib/redis';
import { prisma } from '../lib/prisma';
import { sendEmail } from '../lib/email';
import { sendWhatsAppText } from '../lib/whatsapp';
import { renderTemplate, type WhatsAppTemplateKey } from './whatsapp-templates';
import type { NotificationJobData } from '../queues/notification.queue';

function buildEmailHtml(
  template: string,
  params: Record<string, string>
): string {
  const customerName = params.customerName || 'Customer';
  const orderNumber = params.orderNumber || '';
  const status = params.status || '';
  const totalAmount = params.totalAmount || '';
  const note = params.note || '';
  const trackingId = params.trackingId || '';

  const templates: Record<string, string> = {
    order_placed: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#1B4332;">Order Confirmed!</h2>
        <p>Dear ${customerName},</p>
        <p>Your order <strong>${orderNumber}</strong> has been confirmed.</p>
        <p><strong>Amount:</strong> ${totalAmount}</p>
        <p>We're preparing your order with care.</p>
        <p style="color:#D4880F;">Sip. Bite. Enjoy.</p>
      </div>`,
    order_confirmed: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#1B4332;">Order Confirmed</h2>
        <p>Dear ${customerName},</p>
        <p>Your order <strong>${orderNumber}</strong> has been confirmed.</p>
        <p style="color:#D4880F;">Sip. Bite. Enjoy.</p>
      </div>`,
    order_shipped: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#1B4332;">Order Shipped</h2>
        <p>Dear ${customerName},</p>
        <p>Your order <strong>${orderNumber}</strong> has been shipped.</p>
        ${trackingId ? `<p><strong>Tracking:</strong> ${trackingId}</p>` : ''}
        <p style="color:#D4880F;">Sip. Bite. Enjoy.</p>
      </div>`,
    order_delivered: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#1B4332;">Order Delivered</h2>
        <p>Dear ${customerName},</p>
        <p>Your order <strong>${orderNumber}</strong> has been delivered!</p>
        <p>We'd love your feedback.</p>
        <p style="color:#D4880F;">Sip. Bite. Enjoy.</p>
      </div>`,
    order_status_update: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
        <h2 style="color:#1B4332;">Order Status Update</h2>
        <p>Dear ${customerName},</p>
        <p>Your order <strong>${orderNumber}</strong> status: <strong>${status}</strong></p>
        ${note ? `<p><strong>Note:</strong> ${note}</p>` : ''}
        <p style="color:#D4880F;">Sip. Bite. Enjoy.</p>
      </div>`,
  };

  return templates[template] || `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;">
      <p>Dear ${customerName},</p>
      <p>Your order <strong>${orderNumber}</strong> has been updated.</p>
      <p style="color:#D4880F;">Sip. Bite. Enjoy.</p>
    </div>`;
}

function buildWhatsAppMessage(
  template: string,
  params: Record<string, string>
): string {
  const message = renderTemplate(template as WhatsAppTemplateKey, params);
  if (message) return message;

  const customerName = params.customerName || 'Customer';
  const orderNumber = params.orderNumber || '';
  const status = (params.status || '').replace(/_/g, ' ');

  return `Hi ${customerName}! Your order ${orderNumber} has been updated. Status: ${status}. Track at srimaccafes.in/orders`;
}

export function startNotificationWorker(): Worker<NotificationJobData> {
  const worker = new Worker<NotificationJobData>(
    'notifications',
    async (job: Job<NotificationJobData>) => {
      const { userId, channel, template, to, subject, html, text, payload } = job.data;

      if (channel === 'EMAIL') {
        const emailSubject = subject || `Order Update - ${payload.orderNumber || ''}`;
        const emailHtml = html || buildEmailHtml(template, payload);
        const result = await sendEmail({ to, subject: emailSubject, html: emailHtml });

        await prisma.notification.create({
          data: {
            userId,
            channel: 'EMAIL',
            template,
            payload: { to, success: result.success, messageId: result.messageId },
            sentAt: result.success ? new Date() : undefined,
          },
        });

        return result;
      }

      if (channel === 'WHATSAPP') {
        const message = text || buildWhatsAppMessage(template, payload);
        const result = await sendWhatsAppText(to, message);

        await prisma.notification.create({
          data: {
            userId,
            channel: 'WHATSAPP',
            template,
            payload: { to, success: result.success, messageId: result.messageId, error: result.error },
            sentAt: result.success ? new Date() : undefined,
          },
        });

        return result;
      }
    },
    {
      connection: getRedisConnection(),
      concurrency: 5,
      limiter: {
        max: 30,
        duration: 60000,
      },
    }
  );

  worker.on('completed', (job) => {
    console.log(`Notification job ${job.id} completed: ${job.data.template} -> ${job.data.channel}`);
  });

  worker.on('failed', (job, err) => {
    console.error(`Notification job ${job?.id} failed:`, err.message);
  });

  return worker;
}
