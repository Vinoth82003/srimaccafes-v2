/**
 * Shiprocket API client for shipping integration.
 * 
 * Docs: https://apiv2.shiprocket.com/v1/external/docs
 * 
 * Features:
 *   - Auto-authentication via email/password
 *   - Create shipping orders
 *   - Track shipments
 *   - Cancel shipments
 *   - Generate shipping labels
 */

import { env } from '@/config/env';

const BASE_URL = 'https://apiv2.shiprocket.com/v1/external';

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getToken(): Promise<string> {
  // Reuse token if still valid (with 5-min buffer)
  if (cachedToken && Date.now() < cachedToken.expiresAt - 300_000) {
    return cachedToken.token;
  }

  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: env.shiprocketEmail,
      password: env.shiprocketPassword,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Shiprocket auth failed (${res.status}): ${body}`);
  }

  const data = await res.json();
  cachedToken = {
    token: data.token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };
  return cachedToken.token;
}

async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = await getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Shiprocket API error (${res.status}): ${body}`);
  }

  return res.json() as Promise<T>;
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface ShiprocketOrderCreate {
  order_id: string;
  order_number: string;
  shipment_id: number;
  status: string;
  status_code: number;
  tracking_url: string | null;
  awb: string | null;
  courier_company_id: number | null;
  courier_name: string | null;
  estimated_delivery_days: string | null;
}

export interface ShiprocketTrackingResponse {
  tracking_data: {
    shipment_id: number;
    awb: string;
    courier_name: string;
    current_status: string;
    current_status_code: number;
    etd: string;
    scans: Array<{
      location: string;
      activity: string;
      date: string;
      time: string;
    }>;
  };
}

export interface ShiprocketShipmentCancel {
  shipment_id: number;
  response: string;
  error?: string;
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Create a shipping order on Shiprocket.
 * Call this after the internal order is created (status CONFIRMED/PRODUCTION).
 */
export async function createShiprocketOrder(params: {
  orderId: string;
  orderNumber: string;
  billingAddress: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  pickupAddress: {
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: Array<{
    name: string;
    sku: string;
    units: number;
    sellingPrice: number; // in INR
  }>;
  weight: number; // in grams
  codAmount?: number; // in paise, 0 for prepaid
}): Promise<ShiprocketOrderCreate> {
  const body = {
    order_id: params.orderId,
    order_number: params.orderNumber,
    billing_customer_name: params.billingAddress.name,
    billing_phone: params.billingAddress.phone,
    billing_address: params.billingAddress.address,
    billing_city: params.billingAddress.city,
    billing_state: params.billingAddress.state,
    billing_pincode: params.billingAddress.pincode,
    billing_country: 'India',
    shipping_is_billing: 1,
    pickup_location: params.pickupAddress.name,
    length: 15, // cm, default box
    breadth: 15,
    height: 15,
    weight: params.weight, // grams
    items: params.items,
    payment_method: params.codAmount && params.codAmount > 0 ? 'COD' : 'Prepaid',
    cod_amount: params.codAmount ? Math.round(params.codAmount / 100) : 0,
    sub_total: params.items.reduce((sum, i) => sum + i.sellingPrice * i.units, 0),
  };

  return apiFetch<ShiprocketOrderCreate>('/orders/create/adhoc', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

/**
 * Track a shipment by AWB number.
 */
export async function trackShipment(awb: string): Promise<ShiprocketTrackingResponse> {
  return apiFetch<ShiprocketTrackingResponse>(
    `/courier/track/shipment/${awb}`,
  );
}

/**
 * Cancel a shipment.
 */
export async function cancelShipment(shipmentId: number): Promise<ShiprocketShipmentCancel> {
  return apiFetch<ShiprocketShipmentCancel>('/shipments/cancel', {
    method: 'POST',
    body: JSON.stringify({ shipment_id: shipmentId }),
  });
}

/**
 * Generate shipping label for an order.
 */
export async function generateLabel(shipmentId: number): Promise<{ url: string }> {
  return apiFetch<{ url: string }>('/courier/generate/label', {
    method: 'POST',
    body: JSON.stringify({ shipment_id: shipmentId }),
  });
}

/**
 * Generate pickup request.
 */
export async function requestPickup(shipmentId: number): Promise<{ response: string }> {
  return apiFetch<{ response: string }>('/courier/generate/pickup', {
    method: 'POST',
    body: JSON.stringify({ shipment_id: shipmentId }),
  });
}
