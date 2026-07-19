export const whatsappTemplates: Record<
  string,
  (params: Record<string, string>) => string
> = {
  order_placed: (p) =>
    `Hi ${p.customerName}! Your order *${p.orderNumber}* has been placed. Amount: ${p.totalAmount}. We'll keep you updated! - Srimaccafes`,
  order_confirmed: (p) =>
    `Hi ${p.customerName}! Your order *${p.orderNumber}* has been confirmed. We're preparing your order. - Srimaccafes`,
  logo_approval_pending: (p) =>
    `Hi ${p.customerName}! Your order *${p.orderNumber}* requires logo approval. Please review at srimaccafes.in/orders/${p.orderId}`,
  logo_approved: (p) =>
    `Hi ${p.customerName}! Your logo for order *${p.orderNumber}* has been approved. Production starts soon!`,
  logo_rejected: (p) =>
    `Hi ${p.customerName}! Your logo for order *${p.orderNumber}* needs revisions. ${p.note ? `Reason: ${p.note}` : ''} Check your email for details.`,
  production_started: (p) =>
    `Hi ${p.customerName}! Production started for order *${p.orderNumber}*. Estimated 3-5 business days.`,
  order_shipped: (p) =>
    `Hi ${p.customerName}! Your order *${p.orderNumber}* has been shipped! ${p.trackingId ? `Tracking: ${p.trackingId}` : ''} Track at srimaccafes.in/orders`,
  order_delivered: (p) =>
    `Hi ${p.customerName}! Your order *${p.orderNumber}* delivered! We'd love your feedback. Thank you! - Srimaccafes`,
  order_cancelled: (p) =>
    `Hi ${p.customerName}, your order *${p.orderNumber}* has been cancelled. ${p.note ? `Reason: ${p.note}` : ''} Contact support@srimaccafes.in for help.`,
};

export type WhatsAppTemplateKey = keyof typeof whatsappTemplates;

export function renderTemplate(
  key: WhatsAppTemplateKey,
  params: Record<string, string>
): string {
  const template = whatsappTemplates[key];
  if (!template) return '';
  return template(params);
}
