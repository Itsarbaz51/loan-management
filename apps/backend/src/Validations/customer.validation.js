import { z } from 'zod';

// ============================================
// COMMON VALIDATION
// ============================================

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const customerIdSchema = z.object({
  id: objectIdSchema,
});

// ============================================
// AGE VALIDATION
// ============================================

const calculateAge = (dateOfBirth) => {
  const today = new Date();

  let age = today.getFullYear() - dateOfBirth.getFullYear();

  const hasBirthdayPassed =
    today.getMonth() > dateOfBirth.getMonth() ||
    (today.getMonth() === dateOfBirth.getMonth() &&
      today.getDate() >= dateOfBirth.getDate());

  if (!hasBirthdayPassed) {
    age--;
  }

  return age;
};

const validateMinimumAge = (data, ctx) => {
  if (!data.dateOfBirth) return;

  const dob = data.dateOfBirth;

  if (dob > new Date()) {
    ctx.addIssue({
      code: 'custom',
      path: ['dateOfBirth'],
      message: 'Date of birth cannot be in the future.',
    });

    return;
  }

  const age = calculateAge(dob);

  if (age < 18) {
    ctx.addIssue({
      code: 'custom',
      path: ['dateOfBirth'],
      message: 'Customer must be at least 18 years old.',
    });
  }
};

// ============================================
// CUSTOMER FIELDS
// ============================================

const customerFields = {
  firstName: z.string().trim().min(2).max(50),

  lastName: z.string().trim().min(1).max(50),

  fatherName: z.string().trim().max(100).optional().default(''),

  dateOfBirth: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.coerce.date(),
  ),

  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional().nullable(),

  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{10,15}$/),

  alternatePhone: z.string().trim().max(16).optional().default(''),

  email: z.string().trim().email().optional().or(z.literal('')),

  address: z.string().trim().min(5).max(300),

  city: z.string().trim().min(2).max(100),

  state: z.string().trim().min(2).max(100),

  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/),

  occupation: z.string().trim().max(100).optional().default(''),

  monthlyIncome: z.coerce.number().min(0).optional().default(0),

  loanProductId: objectIdSchema,

  requestedAmount: z.coerce.number().positive(),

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

// ============================================
// CREATE CUSTOMER
// ============================================

export const createCustomerSchema = z.object({
  body: z.object(customerFields).superRefine(validateMinimumAge),
});

// ============================================
// EDIT CUSTOMER
// ============================================

export const editCustomerSchema = z.object({
  params: customerIdSchema,

  body: z
    .object(customerFields)
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required',
    })
    .superRefine(validateMinimumAge),
});

// ============================================
// GET CUSTOMER
// ============================================

export const getCustomerSchema = z.object({
  params: customerIdSchema,
});

// ============================================
// CUSTOMER LIST
// ============================================

export const customerListSchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),

    isActive: z.enum(['true', 'false']).optional(),

    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

// ============================================
// CUSTOMER STATUS
// ============================================

export const customerStatusSchema = z.object({
  params: customerIdSchema,

  body: z.object({
    isActive: z.boolean(),
  }),
});

// ============================================
// OVERALL KYC VERIFICATION
// ============================================

export const verifyKycSchema = z.object({
  params: customerIdSchema,

  body: z
    .object({
      status: z.enum(['VERIFIED', 'REJECTED']),

      remarks: z.string().trim().max(1000).optional().default(''),

      rejectionReason: z.string().trim().max(500).optional().default(''),
    })
    .superRefine((data, ctx) => {
      if (data.status === 'REJECTED' && !data.rejectionReason.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['rejectionReason'],
          message: 'Rejection reason is required.',
        });
      }
    }),
});

// ============================================
// INDIVIDUAL DOCUMENT VERIFICATION
// ============================================

const documentTypes = [
  'photograph',
  'panDocument',
  'aadhaarDocument',
  'addressProof',
  'salarySlips',
  'incomeProof',
  'bankStatement',
  'employmentProof',
];

export const verifyCustomerDocumentSchema = z.object({
  params: customerIdSchema,

  body: z
    .object({
      documentType: z.enum(documentTypes),

      // Required only for array documents
      documentIndex: z.coerce.number().int().min(0).optional(),

      status: z.enum(['VERIFIED', 'REJECTED']),

      remarks: z.string().trim().max(1000).optional().default(''),
    })
    .superRefine((data, ctx) => {
      const arrayDocumentTypes = ['salarySlips', 'bankStatement'];

      const isArrayDocument = arrayDocumentTypes.includes(data.documentType);

      if (isArrayDocument && data.documentIndex === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['documentIndex'],
          message: 'Document index is required for this document type.',
        });
      }

      if (!isArrayDocument && data.documentIndex !== undefined) {
        ctx.addIssue({
          code: 'custom',
          path: ['documentIndex'],
          message: 'Document index is not allowed for this document type.',
        });
      }
    }),
});
