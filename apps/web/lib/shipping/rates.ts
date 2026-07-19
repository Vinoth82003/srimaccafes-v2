/**
 * Zone-based shipping rate calculator for Indian pincode ranges.
 * 
 * Zones:
 *   LOCAL     – same city as warehouse (Chennai 600xxx)
 *   INTRA    – same state (Tamil Nadu 600-636, 641-643)
 *   NEARBY   – nearby states (KA, AP, TS, KL, PY, AN, PY)
 *   ZONE_B   – rest of South + Central India
 *   ZONE_C   – North + North-East + Islands
 *
 * Free shipping on online payments (Razorpay).
 * COD adds a flat surcharge per the SHIP constants.
 */

export type ShippingZone = 'LOCAL' | 'INTRA' | 'NEARBY' | 'ZONE_B' | 'ZONE_C';

export interface ShippingRate {
  zone: ShippingZone;
  ratePaise: number;        // shipping charge in paise (0 = free)
  codSurchargePaise: number; // extra for COD
  estimatedDays: string;     // e.g. "2-4"
}

/** Warehouse is in Chennai, Tamil Nadu – 600xxx */
const WAREHOUSE_STATE = 'Tamil Nadu';
const WAREHOUSE_PINCODE_PREFIX = '600';

/**
 * Approximate state groupings by zone.
 * Tamil Nadu pincodes: 600-636, 641-643 (with exceptions)
 */
const ZONE_MAP: Record<ShippingZone, string[]> = {
  LOCAL:     ['Chennai'], // district names (simplified)
  INTRA:     ['Tamil Nadu'],
  NEARBY:    ['Karnataka', 'Andhra Pradesh', 'Telangana', 'Kerala', 'Puducherry', 'Andaman and Nicobar Islands'],
  ZONE_B:    ['Goa', 'Maharashtra', 'Gujarat', 'Madhya Pradesh', 'Chhattisgarh', 'Odisha', 'Jharkhand', 'Bihar', 'West Bengal', 'Sikkim', 'Assam', 'Arunachal Pradesh', 'Nagaland', 'Manipur', 'Mizoram', 'Tripura', 'Meghalaya'],
  ZONE_C:    ['Uttar Pradesh', 'Rajasthan', 'Haryana', 'Punjab', 'Himachal Pradesh', 'Jammu and Kashmir', 'Ladakh', 'Uttarakhand', 'Delhi', 'Chandigarh', 'Dadra and Nagar Haveli', 'Daman and Diu', 'Lakshadweep'],
};

/** Shipping rates in paise per zone */
const ZONE_RATES: Record<ShippingZone, { rate: number; cod: number; days: string }> = {
  LOCAL:   { rate: 0,     cod: 0,    days: '1-2' },
  INTRA:   { rate: 5000,  cod: 5000, days: '3-5' },
  NEARBY:  { rate: 7000,  cod: 5000, days: '4-6' },
  ZONE_B:  { rate: 10000, cod: 5000, days: '5-7' },
  ZONE_C:  { rate: 15000, cod: 5000, days: '7-10' },
};

/**
 * Determine shipping zone from pincode and state.
 */
export function getShippingZone(
  pincode: string,
  state: string,
): ShippingZone {
  // Chennai local: 600xxx + Tamil Nadu
  if (pincode.startsWith(WAREHOUSE_PINCODE_PREFIX) && state === WAREHOUSE_STATE) {
    return 'LOCAL';
  }

  // Intra-state: Tamil Nadu pincode ranges
  if (state === WAREHOUSE_STATE) {
    return 'INTRA';
  }

  // Check nearby states
  for (const zone of ['NEARBY', 'ZONE_B', 'ZONE_C'] as const) {
    if (ZONE_MAP[zone].includes(state)) {
      return zone;
    }
  }

  // Default to ZONE_C (farthest)
  return 'ZONE_C';
}

/**
 * Calculate shipping rate for given pincode + state + payment method.
 */
export function calculateShippingRate(
  pincode: string,
  state: string,
  paymentMethod: 'RAZORPAY' | 'COD',
): ShippingRate {
  const zone = getShippingZone(pincode, state);
  const zoneRate = ZONE_RATES[zone];

  return {
    zone,
    ratePaise: zoneRate.rate,
    codSurchargePaise: paymentMethod === 'COD' ? zoneRate.cod : 0,
    estimatedDays: zoneRate.days,
  };
}

/**
 * Validate a 6-digit Indian pincode.
 */
export function isValidPincode(pincode: string): boolean {
  return /^\d{6}$/.test(pincode);
}
