import { env } from '@/config/env';

const GRAPH_API_URL = 'https://graph.facebook.com/v17.0';

interface WhatsAppTextMessage {
  messaging_product: 'whatsapp';
  to: string;
  type: 'text';
  text: { body: string };
}

interface WhatsAppTemplateParam {
  type: 'text';
  text: string;
}

interface WhatsAppTemplateMessage {
  messaging_product: 'whatsapp';
  to: string;
  type: 'template';
  template: {
    name: string;
    language: { code: string };
    components?: Array<{
      type: 'body';
      parameters: WhatsAppTemplateParam[];
    }>;
  };
}

interface WhatsAppApiResponse {
  messaging_product: string;
  contacts: Array<{ input: string; wa_id: string }>;
  messages: Array<{ id: string }>;
}

interface WhatsAppError {
  error: {
    message: string;
    type: string;
    code: number;
    error_subcode?: number;
    fbtrace_id: string;
  };
}

function getPhoneNumberOf(): string {
  return env.whatsappPhoneNumberId;
}

function getAccessToken(): string {
  return env.whatsappAccessToken;
}

function formatIndianPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return cleaned;
  }
  if (cleaned.length === 10) {
    return `91${cleaned}`;
  }
  return cleaned;
}

async function sendWhatsAppMessage(
  payload: WhatsAppTextMessage | WhatsAppTemplateMessage
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const phoneNumberId = getPhoneNumberOf();
  const accessToken = getAccessToken();

  if (!phoneNumberId || !accessToken) {
    console.error('WhatsApp: Missing phoneNumberId or accessToken');
    return { success: false, error: 'WhatsApp not configured' };
  }

  try {
    const response = await fetch(
      `${GRAPH_API_URL}/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const errorData = data as WhatsAppError;
      console.error('WhatsApp API error:', errorData.error?.message);
      return { success: false, error: errorData.error?.message || 'Unknown error' };
    }

    const result = data as WhatsAppApiResponse;
    return { success: true, messageId: result.messages?.[0]?.id };
  } catch (error) {
    console.error('WhatsApp send error:', error);
    return { success: false, error: 'Failed to send WhatsApp message' };
  }
}

export const whatsappClient = {
  async sendText(to: string, message: string) {
    const formatted = formatIndianPhone(to);
    return sendWhatsAppMessage({
      messaging_product: 'whatsapp',
      to: formatted,
      type: 'text',
      text: { body: message },
    });
  },

  async sendTemplate(
    to: string,
    templateName: string,
    language: string,
    params?: WhatsAppTemplateParam[]
  ) {
    const formatted = formatIndianPhone(to);
    return sendWhatsAppMessage({
      messaging_product: 'whatsapp',
      to: formatted,
      type: 'template',
      template: {
        name: templateName,
        language: { code: language },
        ...(params && params.length > 0 && {
          components: [
            {
              type: 'body' as const,
              parameters: params,
            },
          ],
        }),
      },
    });
  },

  async sendOrderConfirmation(
    phone: string,
    orderNumber: string,
    totalAmount: string
  ) {
    return this.sendTemplate(
      phone,
      'order_confirmation',
      'en',
      [
        { type: 'text', text: orderNumber },
        { type: 'text', text: totalAmount },
      ]
    );
  },

  async sendOrderStatusUpdate(
    phone: string,
    orderNumber: string,
    status: string
  ) {
    return this.sendTemplate(
      phone,
      'order_status_update',
      'en',
      [
        { type: 'text', text: orderNumber },
        { type: 'text', text: status },
      ]
    );
  },

  async sendShippedNotification(
    phone: string,
    orderNumber: string,
    trackingId?: string
  ) {
    const message = trackingId
      ? `Your order ${orderNumber} has been shipped! Tracking ID: ${trackingId}. Track your order at srimaccafes.in/orders`
      : `Your order ${orderNumber} has been shipped! Track your order at srimaccafes.in/orders`;
    return this.sendText(phone, message);
  },

  async sendDeliveredNotification(phone: string, orderNumber: string) {
    return this.sendText(
      phone,
      `Your order ${orderNumber} has been delivered! Thank you for choosing Srimaccafes. We'd love your feedback — rate us at srimaccafes.in/orders`
    );
  },
};
