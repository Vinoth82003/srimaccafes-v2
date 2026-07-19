import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, validatePasswordStrength } from '@/lib/password';

describe('hashPassword', () => {
  it('returns a string different from the input', async () => {
    const hash = await hashPassword('testpassword123!');
    expect(typeof hash).toBe('string');
    expect(hash).not.toBe('testpassword123!');
    expect(hash.length).toBeGreaterThan(20);
  });

  it('produces different hashes for the same input (salt)', async () => {
    const h1 = await hashPassword('testpassword123!');
    const h2 = await hashPassword('testpassword123!');
    expect(h1).not.toBe(h2);
  });
});

describe('verifyPassword', () => {
  it('returns true for matching password', async () => {
    const hash = await hashPassword('mypassword!');
    expect(await verifyPassword('mypassword!', hash)).toBe(true);
  });

  it('returns false for wrong password', async () => {
    const hash = await hashPassword('mypassword!');
    expect(await verifyPassword('wrongpassword!', hash)).toBe(false);
  });
});

describe('validatePasswordStrength', () => {
  it('accepts a strong password', () => {
    const result = validatePasswordStrength('Abcd1234!');
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects short password', () => {
    const result = validatePasswordStrength('Ab1!');
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual('Password must be at least 8 characters long');
  });

  it('rejects password without special character', () => {
    const result = validatePasswordStrength('Abcd1234');
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual('Password must contain at least one special character');
  });

  it('rejects password without number', () => {
    const result = validatePasswordStrength('Abcdefgh!');
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual('Password must contain at least one number');
  });

  it('rejects password without letter', () => {
    const result = validatePasswordStrength('12345678!');
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual('Password must contain at least one letter');
  });
});
