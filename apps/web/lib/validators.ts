import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Password must contain at least one special character')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[a-zA-Z]/, 'Password must contain at least one letter');

const emailSchema = z.string().email('Invalid email address');
const phoneSchema = z
  .string()
  .transform((v) => v.replace(/[\s\-()]/g, ''))
  .refine((v) => /^\+?[1-9]\d{9,14}$/.test(v), 'Invalid phone number');

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: emailSchema.optional().or(z.literal('').transform(() => undefined)),
    phone: phoneSchema.optional().or(z.literal('').transform(() => undefined)),
    password: passwordSchema,
    confirmPassword: z.string(),
    preferredLang: z.enum(['EN', 'TA']).default('EN'),
  })
  .refine((data) => data.email || data.phone, {
    message: 'Either email or phone is required',
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  identifier: z.string().refine(
    (val) => emailSchema.safeParse(val).success || phoneSchema.safeParse(val).success,
    'Invalid email or phone number'
  ),
  password: z.string().min(1, 'Password is required'),
});

export const otpRequestSchema = z.object({
  identifier: z.string().refine(
    (val) => emailSchema.safeParse(val).success || phoneSchema.safeParse(val).success,
    'Invalid email or phone number'
  ),
});

export const otpVerifySchema = z.object({
  identifier: z.string(),
  code: z.string().length(6, 'OTP must be 6 digits'),
});

export const passwordResetRequestSchema = z.object({
  identifier: z.string().refine(
    (val) => emailSchema.safeParse(val).success || phoneSchema.safeParse(val).success,
    'Invalid email or phone number'
  ),
});

export const passwordResetSchema = z
  .object({
    token: z.string(),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const bilingualRequiredSchema = z.object({
  en: z.string().min(1),
  ta: z.string().optional(),
});

const bilingualDescriptionSchema = z.object({
  en: z.string(),
  ta: z.string().optional(),
});

export const productVariantSchema = z.object({
  id: z.string().optional(),
  size: z.string().min(1),
  capacityMl: z.number().int().positive(),
  heightMm: z.number().int().positive(),
  topDiameterMm: z.number().int().positive(),
  bottomDiameterMm: z.number().int().positive(),
  weightG: z.number().int().positive(),
  pricePaise: z.number().int().positive(),
  inStock: z.boolean().optional(),
});

export const createProductSchema = z.object({
  name: bilingualRequiredSchema,
  slug: z.string().optional(),
  category: z.string().min(1),
  description: bilingualDescriptionSchema,
  images: z.array(z.string()).optional(),
  shelfLifeDays: z.number().int().positive().optional(),
  variants: z.array(productVariantSchema).min(1),
});

export const updateProductSchema = z.object({
  name: bilingualRequiredSchema.optional(),
  category: z.string().optional(),
  description: bilingualDescriptionSchema.optional(),
  images: z.array(z.string()).optional(),
  shelfLifeDays: z.number().int().positive().optional(),
  active: z.boolean().optional(),
});

export const updateVariantsSchema = z.object({
  variants: z.array(productVariantSchema.extend({ inStock: z.boolean() })).min(1),
});

export type ProductVariantInput = z.infer<typeof productVariantSchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type UpdateVariantsInput = z.infer<typeof updateVariantsSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type OtpRequestInput = z.infer<typeof otpRequestSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type PasswordResetRequestInput = z.infer<typeof passwordResetRequestSchema>;
export type PasswordResetInput = z.infer<typeof passwordResetSchema>;
