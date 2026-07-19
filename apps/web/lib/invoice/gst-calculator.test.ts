import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  calculateGST,
  generateInvoiceNumber,
  formatPaise,
  formatPaiseWhole,
  GST_RATE,
  CGST_RATE,
  SGST_RATE,
} from '@/lib/invoice/gst-calculator';

describe('GST constants', () => {
  it('has correct GST rate (18%)', () => {
    expect(GST_RATE).toBe(0.18);
  });

  it('CGST + SGST = 18%', () => {
    expect(CGST_RATE + SGST_RATE).toBeCloseTo(0.18);
  });
});

describe('calculateGST', () => {
  it('calculates intrastate GST (Tamil Nadu)', () => {
    const result = calculateGST(100000, 'Tamil Nadu');
    expect(result.isInterstate).toBe(false);
    expect(result.gstTotalPaise).toBe(18000);
    expect(result.cgstPaise).toBe(9000);
    expect(result.sgstPaise).toBe(9000);
    expect(result.igstPaise).toBe(0);
    expect(result.subtotalPaise).toBe(100000);
  });

  it('calculates interstate GST (Delhi)', () => {
    const result = calculateGST(100000, 'Delhi');
    expect(result.isInterstate).toBe(true);
    expect(result.gstTotalPaise).toBe(18000);
    expect(result.cgstPaise).toBe(0);
    expect(result.sgstPaise).toBe(0);
    expect(result.igstPaise).toBe(18000);
  });

  it('handles case-insensitive state comparison', () => {
    const result = calculateGST(100000, 'tamil nadu');
    expect(result.isInterstate).toBe(false);
  });

  it('adds shipping to total but not to GST base', () => {
    const result = calculateGST(100000, 'Tamil Nadu', 5000);
    expect(result.totalPaise).toBe(105000);
    expect(result.gstTotalPaise).toBe(18000);
  });

  it('rounds GST amounts correctly', () => {
    const result = calculateGST(100001, 'Tamil Nadu');
    expect(result.gstTotalPaise).toBe(18000);
    expect(result.cgstPaise + result.sgstPaise).toBe(result.gstTotalPaise);
  });
});

describe('generateInvoiceNumber', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('generates invoice in format SR-INV-YYMM-XXXX', () => {
    vi.spyOn(Date.prototype, 'getFullYear').mockReturnValue(2026);
    vi.spyOn(Date.prototype, 'getMonth').mockReturnValue(6); // July = 6

    const num = generateInvoiceNumber();
    expect(num).toMatch(/^SR-INV-2607-\d{4}$/);
  });

  it('pads single-digit months', () => {
    vi.spyOn(Date.prototype, 'getFullYear').mockReturnValue(2025);
    vi.spyOn(Date.prototype, 'getMonth').mockReturnValue(0); // January

    const num = generateInvoiceNumber();
    expect(num).toMatch(/^SR-INV-2501-\d{4}$/);
  });
});

describe('formatPaise', () => {
  it('formats paise to rupees with decimals', () => {
    expect(formatPaise(10000)).toBe('₹100.00');
    expect(formatPaise(50)).toBe('₹0.50');
    expect(formatPaise(0)).toBe('₹0.00');
  });
});

describe('formatPaiseWhole', () => {
  it('formats paise to rupees without decimals', () => {
    expect(formatPaiseWhole(10000)).toBe('₹100');
    expect(formatPaiseWhole(50)).toBe('₹1');
    expect(formatPaiseWhole(0)).toBe('₹0');
  });
});
