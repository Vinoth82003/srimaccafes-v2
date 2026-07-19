import { describe, it, expect } from 'vitest';
import {
  validateStatusTransition,
  getAllowedTransitions,
  formatPrice,
  formatDate,
  formatDateTime,
} from '@/lib/admin-utils';

describe('validateStatusTransition', () => {
  it('allows PLACED → CONFIRMED', () => {
    expect(validateStatusTransition('PLACED', 'CONFIRMED')).toBe(true);
  });

  it('allows PLACED → CANCELLED', () => {
    expect(validateStatusTransition('PLACED', 'CANCELLED')).toBe(true);
  });

  it('rejects PLACED → DELIVERED (skip steps)', () => {
    expect(validateStatusTransition('PLACED', 'DELIVERED')).toBe(false);
  });

  it('allows CONFIRMED → PRODUCTION', () => {
    expect(validateStatusTransition('CONFIRMED', 'PRODUCTION')).toBe(true);
  });

  it('allows SHIPPED → DELIVERED', () => {
    expect(validateStatusTransition('SHIPPED', 'DELIVERED')).toBe(true);
  });

  it('rejects DELIVERED → anything', () => {
    expect(validateStatusTransition('DELIVERED', 'PLACED')).toBe(false);
    expect(validateStatusTransition('DELIVERED', 'SHIPPED')).toBe(false);
  });

  it('rejects CANCELLED → anything', () => {
    expect(validateStatusTransition('CANCELLED', 'PLACED')).toBe(false);
  });

  it('allows LOGO_REJECTED → LOGO_APPROVAL_PENDING (resubmit)', () => {
    expect(validateStatusTransition('LOGO_REJECTED', 'LOGO_APPROVAL_PENDING')).toBe(true);
  });

  it('allows LOGO_APPROVED → PRODUCTION', () => {
    expect(validateStatusTransition('LOGO_APPROVED', 'PRODUCTION')).toBe(true);
  });
});

describe('getAllowedTransitions', () => {
  it('returns valid transitions for PLACED', () => {
    const transitions = getAllowedTransitions('PLACED');
    expect(transitions).toContain('CONFIRMED');
    expect(transitions).toContain('CANCELLED');
    expect(transitions).toHaveLength(2);
  });

  it('returns empty for DELIVERED', () => {
    expect(getAllowedTransitions('DELIVERED')).toHaveLength(0);
  });

  it('returns empty for CANCELLED', () => {
    expect(getAllowedTransitions('CANCELLED')).toHaveLength(0);
  });

  it('returns PACKING for PRODUCTION', () => {
    expect(getAllowedTransitions('PRODUCTION')).toEqual(['PACKING']);
  });
});

describe('formatPrice', () => {
  it('formats paise to rupees', () => {
    expect(formatPrice(10000)).toBe('₹100');
    expect(formatPrice(50)).toBe('₹1');
    expect(formatPrice(99)).toBe('₹1');
  });
});

describe('formatDate', () => {
  it('formats a Date object', () => {
    const date = new Date('2026-01-15T10:30:00Z');
    const formatted = formatDate(date);
    expect(formatted).toContain('2026');
    expect(formatted).toContain('15');
  });

  it('formats a date string', () => {
    const formatted = formatDate('2026-07-20T10:30:00Z');
    expect(formatted).toContain('2026');
  });
});

describe('formatDateTime', () => {
  it('includes time components', () => {
    const formatted = formatDateTime(new Date('2026-03-15T14:30:00Z'));
    expect(formatted).toContain('2026');
    expect(formatted).toContain('15');
  });
});
