import mongoose from 'mongoose';
import { z } from 'zod';

const objectIdSchema = z
  .string()
  .refine((value) => mongoose.Types.ObjectId.isValid(value), {
    message: 'Invalid ID',
  });

const positiveAmountSchema = z.coerce
  .number()
  .positive('Amount must be greater than 0');

const nonNegativeAmountSchema = z.coerce
  .number()
  .min(0, 'Amount cannot be negative');

const groupMemberSchema = z.object({
  customer: objectIdSchema,
  allocatedLoanAmount: positiveAmountSchema,
  monthlyIncome: nonNegativeAmountSchema.optional().default(0),
  existingEmi: nonNegativeAmountSchema.optional().default(0),
});

const vehicleDetailsSchema = z
  .object({
    vehicleCategory: z
      .enum(['TWO_WHEELER', 'FOUR_WHEELER', 'COMMERCIAL'])
      .optional(),

    vehicleCondition: z.enum(['NEW', 'USED']).optional(),

    vehicleMake: z.string().trim().optional(),
    vehicleModel: z.string().trim().optional(),
    vehicleVariant: z.string().trim().optional(),

    manufacturingYear: z.coerce
      .number()
      .int()
      .min(1900)
      .max(new Date().getFullYear())
      .optional(),

    registrationNumber: z.string().trim().optional(),
    chassisNumber: z.string().trim().optional(),
    engineNumber: z.string().trim().optional(),

    invoiceValue: nonNegativeAmountSchema.optional(),
    downPayment: nonNegativeAmountSchema.optional(),

    dealerName: z.string().trim().optional(),
    dealerId: objectIdSchema.optional().nullable(),
  })
  .optional();

const groupDetailsSchema = z
  .object({
    groupName: z.string().trim().min(2).optional(),
    groupCode: z.string().trim().optional(),
    groupPurpose: z.string().trim().optional(),

    members: z.array(groupMemberSchema).optional(),

    liabilityType: z.literal('JOINT').optional(),

    totalGroupLoanAmount: nonNegativeAmountSchema.optional(),
  })
  .optional();

const financialDetailsSchema = z
  .object({
    monthlyIncome: nonNegativeAmountSchema.optional(),
    existingEmi: nonNegativeAmountSchema.optional(),
    employmentMonths: z.coerce.number().int().min(0).optional(),
  })
  .optional();

export const createLoanApplicationSchema = z
  .object({
    customer: objectIdSchema,

    loanProduct: objectIdSchema,

    requestedAmount: positiveAmountSchema,

    purpose: z
      .string()
      .trim()
      .min(3, 'Purpose must contain at least 3 characters')
      .max(500),

    tenure: z.coerce.number().int().positive('Tenure must be greater than 0'),

    tenureUnit: z.enum(['MONTH', 'YEAR']).default('MONTH'),

    repaymentFrequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY']),

    financialDetails: financialDetailsSchema,

    vehicleDetails: vehicleDetailsSchema,

    groupDetails: groupDetailsSchema,

    remarks: z.string().trim().max(1000).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.vehicleDetails &&
      data.vehicleDetails.downPayment !== undefined &&
      data.vehicleDetails.invoiceValue !== undefined &&
      data.vehicleDetails.downPayment > data.vehicleDetails.invoiceValue
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['vehicleDetails', 'downPayment'],
        message: 'Down payment cannot exceed invoice value',
      });
    }

    if (
      data.loanProduct &&
      data.loanType === 'VEHICLE' &&
      !data.vehicleDetails
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['vehicleDetails'],
        message: 'Vehicle details are required for vehicle loan applications',
      });
    }
  });

export const updateLoanApplicationSchema = z
  .object({
    requestedAmount: positiveAmountSchema.optional(),

    purpose: z.string().trim().min(3).max(500).optional(),

    tenure: z.coerce.number().int().positive().optional(),

    tenureUnit: z.enum(['MONTH', 'YEAR']).optional(),

    repaymentFrequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY']).optional(),

    financialDetails: financialDetailsSchema,

    vehicleDetails: vehicleDetailsSchema,

    groupDetails: groupDetailsSchema,

    remarks: z.string().trim().max(1000).optional(),
  })
  .strict();

export const loanApplicationIdSchema = z.object({
  id: objectIdSchema,
});

export const loanApplicationListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().optional(),

  status: z
    .enum([
      'DRAFT',
      'SUBMITTED',
      'UNDER_REVIEW',
      'APPROVED',
      'REJECTED',
      'CANCELLED',
      'DISBURSED',
    ])
    .optional(),

  loanType: z.enum(['PERSONAL', 'VEHICLE', 'GROUP']).optional(),

  customer: objectIdSchema.optional(),

  loanProduct: objectIdSchema.optional(),

  assignedTo: objectIdSchema.optional(),
});

export const submitLoanApplicationSchema = z.object({
  remarks: z.string().trim().max(1000).optional(),
});

export const reviewLoanApplicationSchema = z.object({
  assignedTo: objectIdSchema.optional(),
  remarks: z.string().trim().max(1000).optional(),
});

export const approveLoanApplicationSchema = z.object({
  approvedAmount: positiveAmountSchema,

  remarks: z.string().trim().max(1000).optional(),
});

export const rejectLoanApplicationSchema = z.object({
  rejectionReason: z
    .string()
    .trim()
    .min(3, 'Rejection reason is required')
    .max(1000),
});

export const cancelLoanApplicationSchema = z.object({
  remarks: z.string().trim().max(1000).optional(),
});
