import { Prisma } from '@prisma/client';
import { prisma } from './prisma';
import { renderTemplate, statusToTemplateMap, type WhatsAppTemplateKey } from './whatsapp/templates';
import { queues } from './queues';
import { formatPrice } from './admin-utils';
import {
  buildOrderPlacedEmail,
  buildStatusUpdateEmail,
  buildLogoDecisionEmail,
  buildReplacementDecisionEmail,
  buildB2BCredentialsEmail,
} from './email-templates';
import type { OrderStatus } from '@prisma/client';

type Locale = 'en' | 'ta';

interface NotificationContext {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  totalPaise: number;
  paymentMethod?: string;
  trackingId?: string;
  note?: string;
  status?: OrderStatus;
  locale?: Locale;
}

interface EnqueueArgs {
  userId: string;
  channel: 'EMAIL' | 'WHATSAPP';
  template: string;
  to: string;
  subject?: string;
  html?: string;
  text?: string;
  payload: Record<string, string>;
}

/**
 * Enqueue a notification job. The worker service (apps/web/worker) performs the
 * actual delivery (email/WhatsApp) with retry, and writes the Notification record.
 * Failures here never break the calling request.
 */
async function enqueueNotification(args: EnqueueArgs) {
  try {
    await queues.notification.add(args);
  } catch (error) {
    console.error('Failed to enqueue notification:', error);
  }
}

export async function logNotification(params: {
  userId: string;
  channel: 'EMAIL' | 'WHATSAPP' | 'IN_APP';
  template: string;
  payload: Prisma.InputJsonValue;
  sentAt?: Date;
}) {
  try {
    await prisma.notification.create({
      data: {
        userId: params.userId,
        channel: params.channel,
        template: params.template,
        payload: params.payload,
        sentAt: params.sentAt || new Date(),
      },
    });
  } catch (error) {
    console.error('Failed to log notification:', error);
  }
}

/**
 * Log an IN_APP notification for the user (no delivery, just record).
 */
async function logInAppNotification(
  userId: string,
  template: string,
  payload: Record<string, string>
) {
  await logNotification({
    userId,
    channel: 'IN_APP',
    template,
    payload: payload as Prisma.InputJsonValue,
  });
}

async function sendEmailNotification(
  ctx: NotificationContext,
  subject: string,
  html: string
) {
  if (!ctx.customerEmail) return;
  await enqueueNotification({
    userId: ctx.orderId,
    channel: 'EMAIL',
    template: subject,
    to: ctx.customerEmail,
    subject,
    html,
    payload: { orderNumber: ctx.orderNumber, customerName: ctx.customerName },
  });
}

async function sendWhatsAppNotification(
  ctx: NotificationContext,
  templateKey: WhatsAppTemplateKey,
  params: Record<string, string>
) {
  if (!ctx.customerPhone) return;

  const message = renderTemplate(templateKey, params);
  if (!message) return;

  await enqueueNotification({
    userId: ctx.orderId,
    channel: 'WHATSAPP',
    template: templateKey,
    to: ctx.customerPhone,
    text: message,
    payload: params,
  });
}

export const notifications = {
  async sendOrderPlaced(ctx: NotificationContext) {
    const totalAmount = formatPrice(ctx.totalPaise);
    const email = buildOrderPlacedEmail(ctx.locale, {
      customerName: ctx.customerName,
      orderNumber: ctx.orderNumber,
      totalAmount,
      paymentMethod: ctx.paymentMethod || 'Online',
    });

    await Promise.allSettled([
      sendEmailNotification(ctx, email.subject, email.html),
      sendWhatsAppNotification(ctx, 'order_placed', {
        customerName: ctx.customerName,
        orderNumber: ctx.orderNumber,
        totalAmount,
        paymentMethod: ctx.paymentMethod || 'Online',
        orderId: ctx.orderId,
      }),
      logInAppNotification(ctx.orderId, 'order_placed', {
        orderNumber: ctx.orderNumber,
        message: `Your order ${ctx.orderNumber} has been placed.`,
      }),
    ]);
  },

  async sendOrderConfirmed(ctx: NotificationContext) {
    const email = buildStatusUpdateEmail(ctx.locale, {
      orderNumber: ctx.orderNumber,
      status: 'CONFIRMED',
    });

    await Promise.allSettled([
      sendEmailNotification(ctx, email.subject, email.html),
      sendWhatsAppNotification(ctx, 'order_confirmed', {
        customerName: ctx.customerName,
        orderNumber: ctx.orderNumber,
      }),
      logInAppNotification(ctx.orderId, 'order_confirmed', {
        orderNumber: ctx.orderNumber,
        message: `Your order ${ctx.orderNumber} has been confirmed.`,
      }),
    ]);
  },

  async sendOrderStatusUpdate(
    ctx: NotificationContext,
    oldStatus: OrderStatus,
    newStatus: OrderStatus,
    note?: string
  ) {
    const templateKey = statusToTemplateMap[newStatus];
    const statusLabel = newStatus.replace(/_/g, ' ');

    const params: Record<string, string> = {
      customerName: ctx.customerName,
      orderNumber: ctx.orderNumber,
      orderId: ctx.orderId,
      note: note || '',
      trackingId: ctx.trackingId || '',
    };

    const email = buildStatusUpdateEmail(ctx.locale, {
      orderNumber: ctx.orderNumber,
      status: newStatus,
      note: note || '',
    });

    await Promise.allSettled([
      sendEmailNotification(ctx, email.subject, email.html),
      ...(templateKey
        ? [sendWhatsAppNotification(ctx, templateKey, params)]
        : []),
      logInAppNotification(ctx.orderId, `order_${newStatus.toLowerCase()}`, {
        orderNumber: ctx.orderNumber,
        status: statusLabel,
        message: `Your order ${ctx.orderNumber} is now ${statusLabel}.`,
      }),
    ]);
  },

  async sendShipped(ctx: NotificationContext) {
    const email = buildStatusUpdateEmail(ctx.locale, {
      orderNumber: ctx.orderNumber,
      status: 'SHIPPED',
    });

    await Promise.allSettled([
      sendEmailNotification(ctx, email.subject, email.html),
      sendWhatsAppNotification(ctx, 'order_shipped', {
        customerName: ctx.customerName,
        orderNumber: ctx.orderNumber,
        orderId: ctx.orderId,
        trackingId: ctx.trackingId || '',
      }),
      logInAppNotification(ctx.orderId, 'order_shipped', {
        orderNumber: ctx.orderNumber,
        message: `Your order ${ctx.orderNumber} has been shipped.`,
      }),
    ]);
  },

  async sendDelivered(ctx: NotificationContext) {
    const email = buildStatusUpdateEmail(ctx.locale, {
      orderNumber: ctx.orderNumber,
      status: 'DELIVERED',
    });

    await Promise.allSettled([
      sendEmailNotification(ctx, email.subject, email.html),
      sendWhatsAppNotification(ctx, 'order_delivered', {
        customerName: ctx.customerName,
        orderNumber: ctx.orderNumber,
        orderId: ctx.orderId,
      }),
      logInAppNotification(ctx.orderId, 'order_delivered', {
        orderNumber: ctx.orderNumber,
        message: `Your order ${ctx.orderNumber} has been delivered.`,
      }),
    ]);
  },

  async sendLogoStatusUpdate(
    ctx: NotificationContext,
    status: 'approved' | 'rejected',
    note?: string
  ) {
    const templateKey: WhatsAppTemplateKey =
      status === 'approved' ? 'logo_approved' : 'logo_rejected';

    const email = buildLogoDecisionEmail(ctx.locale, {
      orderNumber: ctx.orderNumber,
      status,
      note: note || '',
    });

    await Promise.allSettled([
      sendEmailNotification(ctx, email.subject, email.html),
      sendWhatsAppNotification(ctx, templateKey, {
        customerName: ctx.customerName,
        orderNumber: ctx.orderNumber,
        note: note || '',
      }),
      logInAppNotification(ctx.orderId, `logo_${status}`, {
        orderNumber: ctx.orderNumber,
        message: `Your logo for order ${ctx.orderNumber} has been ${status}.`,
      }),
    ]);
  },

  async sendReplacementDecision(
    ctx: NotificationContext,
    status: 'approved' | 'rejected',
    note?: string
  ) {
    const email = buildReplacementDecisionEmail(ctx.locale, {
      orderNumber: ctx.orderNumber,
      status,
      note: note || '',
    });

    await Promise.allSettled([
      sendEmailNotification(ctx, email.subject, email.html),
      logInAppNotification(ctx.orderId, `replacement_${status}`, {
        orderNumber: ctx.orderNumber,
        message: `Your replacement request for order ${ctx.orderNumber} has been ${status}.`,
      }),
    ]);
  },

  async sendB2BCredentials(params: {
    userId: string;
    email: string;
    businessName: string;
    tempPassword: string;
    locale?: Locale;
  }) {
    const emailTemplate = buildB2BCredentialsEmail(params.locale, {
      businessName: params.businessName,
      email: params.email,
      tempPassword: params.tempPassword,
    });

    await Promise.allSettled([
      enqueueNotification({
        userId: params.userId,
        channel: 'EMAIL',
        template: 'b2b_credentials',
        to: params.email,
        subject: emailTemplate.subject,
        html: emailTemplate.html,
        payload: { businessName: params.businessName, email: params.email },
      }),
      logInAppNotification(params.userId, 'b2b_credentials', {
        businessName: params.businessName,
        message: `Your B2B account has been created. Check your email for login credentials.`,
      }),
    ]);
  },
};
