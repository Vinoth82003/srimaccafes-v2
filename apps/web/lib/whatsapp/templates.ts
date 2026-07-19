import { OrderStatus } from '@prisma/client';

export const whatsappTemplates: Record<
  string,
  (params: Record<string, string>) => string
> = {
  order_placed: (params) =>
    `Hi ${params.customerName}! 🎉\n\n` +
    `Your order *${params.orderNumber}* has been placed successfully.\n\n` +
    `Amount: ₹${params.totalAmount}\n` +
    `Payment: ${params.paymentMethod}\n\n` +
    `We'll keep you updated on your order status.\n\n` +
    `Thank you for choosing Srimaccafes! 🧇`,

  order_confirmed: (params) =>
    `Hi ${params.customerName}! ✅\n\n` +
    `Your order *${params.orderNumber}* has been confirmed.\n\n` +
    `We're preparing your order with care.\n\n` +
    `Thank you for choosing Srimaccafes!`,

  logo_approval_pending: (params) =>
    `Hi ${params.customerName}! 📐\n\n` +
    `Your order *${params.orderNumber}* requires logo approval.\n\n` +
    `Please review and approve your logo artwork at:\n` +
    `srimaccafes.in/orders/${params.orderId}\n\n` +
    `This is a required step before production can begin.`,

  logo_approved: (params) =>
    `Hi ${params.customerName}! ✅\n\n` +
    `Your logo artwork for order *${params.orderNumber}* has been approved!\n\n` +
    `Production will begin shortly. We'll notify you when your order ships.`,

  logo_rejected: (params) =>
    `Hi ${params.customerName}! ⚠️\n\n` +
    `Your logo artwork for order *${params.orderNumber}* needs revisions.\n\n` +
    `${params.note ? `Reason: ${params.note}\n\n` : ''}` +
    `Please check your email for details and resubmit.`,

  production_started: (params) =>
    `Hi ${params.customerName}! 🏭\n\n` +
    `Production has started for your order *${params.orderNumber}*.\n\n` +
    `Estimated completion: 3-5 business days.\n` +
    `We'll notify you when it's ready to ship.`,

  order_shipped: (params) =>
    `Hi ${params.customerName}! 🚚\n\n` +
    `Great news! Your order *${params.orderNumber}* has been shipped.\n\n` +
    `${params.trackingId ? `Tracking ID: ${params.trackingId}\n` : ''}` +
    `Track your order: srimaccafes.in/orders/${params.orderId}\n\n` +
    `Expected delivery: 5-7 business days.`,

  order_delivered: (params) =>
    `Hi ${params.customerName}! 🎉\n\n` +
    `Your order *${params.orderNumber}* has been delivered!\n\n` +
    `We hope you enjoy your edible waffle cups.\n\n` +
    `We'd love your feedback! Rate us at:\n` +
    `srimaccafes.in/orders/${params.orderId}\n\n` +
    `Thank you for choosing Srimaccafes! 🧇`,

  order_cancelled: (params) =>
    `Hi ${params.customerName},\n\n` +
    `Your order *${params.orderNumber}* has been cancelled.\n\n` +
    `${params.note ? `Reason: ${params.note}\n\n` : ''}` +
    `If you have any questions, please contact us at support@srimaccafes.in`,
};

export type WhatsAppTemplateKey = keyof typeof whatsappTemplates;

export function renderTemplate(
  key: WhatsAppTemplateKey,
  params: Record<string, string>
): string {
  const template = whatsappTemplates[key];
  if (!template) {
    console.error(`WhatsApp template not found: ${key}`);
    return '';
  }
  return template(params);
}

export const statusToTemplateMap: Record<OrderStatus, WhatsAppTemplateKey> = {
  PLACED: 'order_placed',
  CONFIRMED: 'order_confirmed',
  LOGO_APPROVAL_PENDING: 'logo_approval_pending',
  LOGO_APPROVED: 'logo_approved',
  LOGO_REJECTED: 'logo_rejected',
  PRODUCTION: 'production_started',
  PACKING: 'order_shipped',
  SHIPPED: 'order_shipped',
  DELIVERED: 'order_delivered',
  CANCELLED: 'order_cancelled',
};
