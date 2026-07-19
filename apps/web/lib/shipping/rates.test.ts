import { describe, it, expect } from 'vitest';
import {
  getShippingZone,
  calculateShippingRate,
  isValidPincode,
} from '@/lib/shipping/rates';

describe('getShippingZone', () => {
  it('returns LOCAL for Chennai pincodes in Tamil Nadu', () => {
    expect(getShippingZone('600001', 'Tamil Nadu')).toBe('LOCAL');
    expect(getShippingZone('600040', 'Tamil Nadu')).toBe('LOCAL');
    expect(getShippingZone('600100', 'Tamil Nadu')).toBe('LOCAL');
  });

  it('returns INTRA for non-Chennai Tamil Nadu pincodes', () => {
    expect(getShippingZone('625001', 'Tamil Nadu')).toBe('INTRA');
    expect(getShippingZone('641001', 'Tamil Nadu')).toBe('INTRA');
  });

  it('returns NEARBY for South Indian states', () => {
    expect(getShippingZone('560001', 'Karnataka')).toBe('NEARBY');
    expect(getShippingZone('500001', 'Andhra Pradesh')).toBe('NEARBY');
    expect(getShippingZone('500001', 'Telangana')).toBe('NEARBY');
    expect(getShippingZone('695001', 'Kerala')).toBe('NEARBY');
  });

  it('returns ZONE_B for Central/East states', () => {
    expect(getShippingZone('403001', 'Goa')).toBe('ZONE_B');
    expect(getShippingZone('400001', 'Maharashtra')).toBe('ZONE_B');
    expect(getShippingZone('380001', 'Gujarat')).toBe('ZONE_B');
    expect(getShippingZone('700001', 'West Bengal')).toBe('ZONE_B');
  });

  it('returns ZONE_C for North Indian states', () => {
    expect(getShippingZone('110001', 'Delhi')).toBe('ZONE_C');
    expect(getShippingZone('302001', 'Rajasthan')).toBe('ZONE_C');
    expect(getShippingZone('226001', 'Uttar Pradesh')).toBe('ZONE_C');
    expect(getShippingZone('160001', 'Punjab')).toBe('ZONE_C');
  });

  it('defaults to ZONE_C for unknown states', () => {
    expect(getShippingZone('999999', 'Unknown State')).toBe('ZONE_C');
  });
});

describe('calculateShippingRate', () => {
  it('returns free local shipping for Chennai + Razorpay', () => {
    const rate = calculateShippingRate('600001', 'Tamil Nadu', 'RAZORPAY');
    expect(rate.zone).toBe('LOCAL');
    expect(rate.ratePaise).toBe(0);
    expect(rate.codSurchargePaise).toBe(0);
    expect(rate.estimatedDays).toBe('1-2');
  });

  it('adds COD surcharge for LOCAL zone', () => {
    const rate = calculateShippingRate('600001', 'Tamil Nadu', 'COD');
    expect(rate.ratePaise).toBe(0);
    expect(rate.codSurchargePaise).toBe(0);
  });

  it('charges shipping for INTRA zone (Tamil Nadu non-Chennai)', () => {
    const rate = calculateShippingRate('625001', 'Tamil Nadu', 'RAZORPAY');
    expect(rate.zone).toBe('INTRA');
    expect(rate.ratePaise).toBe(5000);
    expect(rate.codSurchargePaise).toBe(0);
    expect(rate.estimatedDays).toBe('3-5');
  });

  it('adds COD surcharge for INTRA zone', () => {
    const rate = calculateShippingRate('625001', 'Tamil Nadu', 'COD');
    expect(rate.ratePaise).toBe(5000);
    expect(rate.codSurchargePaise).toBe(5000);
  });

  it('charges correct rate for NEARBY zone', () => {
    const rate = calculateShippingRate('560001', 'Karnataka', 'RAZORPAY');
    expect(rate.zone).toBe('NEARBY');
    expect(rate.ratePaise).toBe(7000);
  });

  it('charges correct rate for ZONE_C', () => {
    const rate = calculateShippingRate('110001', 'Delhi', 'RAZORPAY');
    expect(rate.zone).toBe('ZONE_C');
    expect(rate.ratePaise).toBe(15000);
  });
});

describe('isValidPincode', () => {
  it('accepts valid 6-digit pincodes', () => {
    expect(isValidPincode('600001')).toBe(true);
    expect(isValidPincode('110001')).toBe(true);
    expect(isValidPincode('000000')).toBe(true);
  });

  it('rejects non-6-digit strings', () => {
    expect(isValidPincode('12345')).toBe(false);
    expect(isValidPincode('1234567')).toBe(false);
    expect(isValidPincode('abcdef')).toBe(false);
    expect(isValidPincode('')).toBe(false);
  });
});
