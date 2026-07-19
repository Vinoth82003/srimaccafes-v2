import { Worker } from 'bullmq';
import Redis from 'ioredis';
import { prisma } from '@/lib/prisma';
import { emailHelpers } from '@/lib/email';
import { whatsappClient } from '@/lib/whatsapp/client';
import { logNotification } from '@/lib/notifications';
import { type InvoiceData } from '@/lib/invoice/template';
import { generateInvoiceNumber } from '@/lib/invoice/gst-calculator';
import type { NotificationJobData, InvoiceJobData } from '@/lib/queues';
import { env } from '@/config/env';

const REDIS_CONNECTION = new Redis(env.redisUri, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

async function processNotification(job: { data: NotificationJobData }) {
  const data = job.data;

  try {
    if (data.channel === 'EMAIL') {
      const result = await emailHelpers.sendEmail({
        to: data.to,
        subject: data.subject || data.template,
        html: data.html || '',
      });

      await logNotification({
        userId: data.userId,
        channel: 'EMAIL',
        template: data.template,
        payload: { to: data.to, success: String(result.success) } as never,
        sentAt: result.success ? new Date() : undefined,
      });
    } else if (data.channel === 'WHATSAPP') {
      const result = data.text
        ? await whatsappClient.sendText(data.to, data.text)
        : { success: false, error: 'No text body' };

      await logNotification({
        userId: data.userId,
        channel: 'WHATSAPP',
        template: data.template,
        payload: {
          to: data.to,
          success: String(result.success),
          messageId: result.messageId || '',
          error: result.error || '',
        } as never,
        sentAt: result.success ? new Date() : undefined,
      });
    }
  } catch (error) {
    console.error(`Worker notification failed (${data.template}):`, error);
    throw error; // let BullMQ retry
  }
}

async function processInvoice(job: { data: InvoiceJobData }) {
  const data = job.data;

  try {
    const invoiceData: InvoiceData = {
      invoiceNumber: generateInvoiceNumber(),
      invoiceDate: new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      orderNumber: data.orderNumber,
      businessName: data.businessName,
      gstin: data.gstin,
      billingAddress: data.billingAddress,
      items: data.items,
      subtotalPaise: data.subtotalPaise,
      shippingPaise: 0,
      totalPaise: data.totalPaise,
    };

    const invoice = await prisma.gSTInvoice.create({
      data: {
        orderId: data.orderId,
        invoiceNumber: invoiceData.invoiceNumber,
        businessName: data.businessName,
        gstin: data.gstin,
        billingAddress: data.billingAddress as never,
        pdfUrl: '',
      },
    });

    await prisma.order.update({
      where: { id: data.orderId },
      data: { gstInvoiceId: invoice.id },
    });
  } catch (error) {
    console.error(`Worker invoice failed (${data.orderNumber}):`, error);
    throw error;
  }
}

const notificationWorker = new Worker<NotificationJobData>(
  'notifications',
  (job) => processNotification(job),
  { connection: REDIS_CONNECTION, concurrency: 5 }
);

const invoiceWorker = new Worker<InvoiceJobData>(
  'invoices',
  (job) => processInvoice(job),
  { connection: REDIS_CONNECTION, concurrency: 2 }
);

notificationWorker.on('failed', (job, err) =>
  console.error(`Notification job ${job?.id} failed:`, err.message)
);
invoiceWorker.on('failed', (job, err) =>
  console.error(`Invoice job ${job?.id} failed:`, err.message)
);

async function shutdown() {
  await notificationWorker.close();
  await invoiceWorker.close();
  REDIS_CONNECTION.disconnect();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

console.log('Srimaccafes worker started — consuming notifications & invoices queues.');
