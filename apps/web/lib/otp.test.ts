import { describe, it, expect } from 'vitest';

function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

describe('OTP code generation', () => {
  it('generates a 6-digit numeric string', () => {
    const code = generateCode();
    expect(code).toMatch(/^\d{6}$/);
    expect(code.length).toBe(6);
  });

  it('generates numbers in range 100000-999999', () => {
    for (let i = 0; i < 100; i++) {
      const code = generateCode();
      const num = parseInt(code, 10);
      expect(num).toBeGreaterThanOrEqual(100000);
      expect(num).toBeLessThanOrEqual(999999);
    }
  });
});
