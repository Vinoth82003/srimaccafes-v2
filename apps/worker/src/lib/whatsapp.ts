import { env } from './env';

const GRAPH_API_URL = 'https://graph.facebook.com/v17.0';

function formatIndianPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('91') && cleaned.length === 12) return cleaned;
  if (cleaned.length === 10) return `91${cleaned}`;
  return cleaned;
}

export async function sendWhatsAppText(
  to: string,
  message: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const phoneNumberId = env.whatsappPhoneNumberId;
  const accessToken = env.whatsappAccessToken;

  if (!phoneNumberId || !accessToken) {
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
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: formatIndianPhone(to),
          type: 'text',
          text: { body: message },
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: (data as { error?: { message?: string } }).error?.message || 'Unknown error',
      };
    }

    return { success: true, messageId: (data as { messages?: Array<{ id: string }> }).messages?.[0]?.id };
  } catch (error) {
    console.error('WhatsApp send error:', error);
    return { success: false, error: String(error) };
  }
}
