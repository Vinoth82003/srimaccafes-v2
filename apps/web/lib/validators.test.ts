import { describe, it, expect } from 'vitest';
import {
  registerSchema,
  loginSchema,
  otpRequestSchema,
  otpVerifySchema,
  passwordResetRequestSchema,
  passwordResetSchema,
} from '@/lib/validators';

describe('registerSchema', () => {
  const validRegister = {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'Password1!',
    confirmPassword: 'Password1!',
  };

  it('accepts valid registration with email', () => {
    const result = registerSchema.safeParse(validRegister);
    expect(result.success).toBe(true);
  });

  it('accepts valid registration with phone', () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      email: undefined,
      phone: '+919876543210',
    });
    expect(result.success).toBe(true);
  });

  it('rejects missing email and phone', () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      email: undefined,
      phone: undefined,
    });
    expect(result.success).toBe(false);
  });

  it('rejects short name', () => {
    const result = registerSchema.safeParse({ ...validRegister, name: 'J' });
    expect(result.success).toBe(false);
  });

  it('rejects weak password (no special char)', () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password: 'Password1',
      confirmPassword: 'Password1',
    });
    expect(result.success).toBe(false);
  });

  it('rejects password without number', () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      password: 'Password!',
      confirmPassword: 'Password!',
    });
    expect(result.success).toBe(false);
  });

  it('rejects mismatched passwords', () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      confirmPassword: 'Different1!',
    });
    expect(result.success).toBe(false);
  });

  it('defaults preferredLang to EN', () => {
    const result = registerSchema.safeParse(validRegister);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.preferredLang).toBe('EN');
    }
  });
});

describe('loginSchema', () => {
  it('accepts valid email login', () => {
    const result = loginSchema.safeParse({
      identifier: 'user@example.com',
      password: 'password',
    });
    expect(result.success).toBe(true);
  });

  it('accepts valid phone login', () => {
    const result = loginSchema.safeParse({
      identifier: '+919876543210',
      password: 'password',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid identifier', () => {
    const result = loginSchema.safeParse({
      identifier: 'not-valid',
      password: 'password',
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty password', () => {
    const result = loginSchema.safeParse({
      identifier: 'user@example.com',
      password: '',
    });
    expect(result.success).toBe(false);
  });
});

describe('otpRequestSchema', () => {
  it('accepts valid email', () => {
    const result = otpRequestSchema.safeParse({ identifier: 'user@example.com' });
    expect(result.success).toBe(true);
  });

  it('accepts valid phone', () => {
    const result = otpRequestSchema.safeParse({ identifier: '+919876543210' });
    expect(result.success).toBe(true);
  });

  it('rejects invalid identifier', () => {
    const result = otpRequestSchema.safeParse({ identifier: 'invalid' });
    expect(result.success).toBe(false);
  });
});

describe('otpVerifySchema', () => {
  it('accepts valid OTP', () => {
    const result = otpVerifySchema.safeParse({
      identifier: 'user@example.com',
      code: '123456',
    });
    expect(result.success).toBe(true);
  });

  it('rejects short OTP', () => {
    const result = otpVerifySchema.safeParse({
      identifier: 'user@example.com',
      code: '12345',
    });
    expect(result.success).toBe(false);
  });

  it('rejects long OTP', () => {
    const result = otpVerifySchema.safeParse({
      identifier: 'user@example.com',
      code: '1234567',
    });
    expect(result.success).toBe(false);
  });
});

describe('passwordResetRequestSchema', () => {
  it('accepts valid email', () => {
    const result = passwordResetRequestSchema.safeParse({
      identifier: 'user@example.com',
    });
    expect(result.success).toBe(true);
  });
});

describe('passwordResetSchema', () => {
  it('accepts valid reset', () => {
    const result = passwordResetSchema.safeParse({
      token: 'some-token',
      password: 'NewPass1!',
      confirmPassword: 'NewPass1!',
    });
    expect(result.success).toBe(true);
  });

  it('rejects mismatched passwords', () => {
    const result = passwordResetSchema.safeParse({
      token: 'some-token',
      password: 'NewPass1!',
      confirmPassword: 'Different1!',
    });
    expect(result.success).toBe(false);
  });
});
