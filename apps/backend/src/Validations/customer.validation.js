
import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Loan Product ID');

const customerFields = {
  firstName: z.string().trim().min(2).max(50),
  lastName: z.string().trim().min(1).max(50),
  fatherName: z.string().trim().max(100).optional().default(''),

  dateOfBirth: z.coerce.date().optional().nullable(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional().nullable(),

  phone: z.string().trim().regex(/^\+?[0-9]{10,15}$/),
  alternatePhone: z.string().trim().max(16).optional().default(''),
  email: z.string().trim().email().optional().or(z.literal('')),

  address: z.string().trim().min(5).max(300),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pincode: z.string().trim().regex(/^[0-9]{6}$/),

  occupation: z.string().trim().max(100).optional().default(''),
  monthlyIncome: z.coerce.number().min(0).optional().default(0),

  // Selected Loan Product
  loanProductId: objectIdSchema,

  panNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN number')
    .optional()
    .or(z.literal('')),

  aadhaarReference: z.string().trim().max(150).optional().default(''),

  accountHolderName: z.string().trim().max(100).optional().default(''),
  bankName: z.string().trim().max(100).optional().default(''),
  accountNumber: z.string().trim().max(34).optional().default(''),

  ifscCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code')
    .optional()
    .or(z.literal('')),
};

export const createCustomerSchema = z.object({
  body: z.object(customerFields),
});

export const editCustomerSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),

  body: z
    .object(customerFields)
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required',
    }),
});

export const getCustomerSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),
});

export const customerListSchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    isActive: z.enum(['true', 'false']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

export const customerStatusSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/),
  }),
  body: z.object({
    isActive: z.boolean(),
  }),
});
