import { z } from 'zod';

const loanTypes = ['PERSONAL', 'VEHICLE', 'GROUP'];

const processingFeeSchema = z.object({
  type: z.enum(['FIXED', 'PERCENTAGE']).default('PERCENTAGE'),
  value: z.coerce.number().min(0),
});

const penaltySchema = z.object({
  type: z.enum(['FIXED', 'PERCENTAGE']).default('FIXED'),
  value: z.coerce.number().min(0),
});

const vehicleConfigSchema = z.object({
  vehicleCategories: z
    .array(z.enum(['TWO_WHEELER', 'FOUR_WHEELER', 'COMMERCIAL']))
    .min(1),

  minDownPaymentPercentage: z.coerce.number().min(0).max(100),
});

const groupConfigSchema = z.object({
  minGroupMembers: z.coerce.number().int().min(2),

  maxGroupMembers: z.coerce.number().int().min(2),

  maxLoanPerMember: z.coerce.number().positive(),

  maxGroupLoanAmount: z.coerce.number().positive(),

  liabilityType: z.literal('JOINT').default('JOINT'),

  memberGuaranteeRequired: z.boolean().default(true),
});

const loanProductFields = {
  productName: z.string().trim().min(3).max(100),

  productCode: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .transform((value) => value.toUpperCase()),

  description: z.string().trim().max(500).optional(),

  loanType: z.enum(loanTypes),

  minLoanAmount: z.coerce.number().positive(),

  maxLoanAmount: z.coerce.number().positive(),

  interestRate: z.coerce.number().min(0).max(100),

  interestType: z.enum(['FLAT', 'REDUCING']),

  minTenure: z.coerce.number().int().positive(),

  maxTenure: z.coerce.number().int().positive(),

  tenureUnit: z.enum(['MONTH', 'YEAR']).default('MONTH'),

  processingFee: processingFeeSchema,

  repaymentFrequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY']),

  gracePeriodDays: z.coerce.number().int().min(0).default(0),

  latePaymentPenalty: penaltySchema.optional(),

  vehicleConfig: vehicleConfigSchema.optional(),

  groupConfig: groupConfigSchema.optional(),
};

const validateProductRules = (data, ctx) => {
  if (data.minLoanAmount > data.maxLoanAmount) {
    ctx.addIssue({
      code: 'custom',
      path: ['minLoanAmount'],
      message: 'Minimum loan amount cannot exceed maximum loan amount',
    });
  }

  if (data.minTenure > data.maxTenure) {
    ctx.addIssue({
      code: 'custom',
      path: ['minTenure'],
      message: 'Minimum tenure cannot exceed maximum tenure',
    });
  }

  if (
    data.processingFee?.type === 'PERCENTAGE' &&
    data.processingFee.value > 100
  ) {
    ctx.addIssue({
      code: 'custom',
      path: ['processingFee', 'value'],
      message: 'Processing fee percentage cannot exceed 100',
    });
  }

  if (data.loanType === 'VEHICLE' && !data.vehicleConfig) {
    ctx.addIssue({
      code: 'custom',
      path: ['vehicleConfig'],
      message: 'Vehicle configuration is required for vehicle loans',
    });
  }

  if (data.loanType !== 'VEHICLE' && data.vehicleConfig) {
    ctx.addIssue({
      code: 'custom',
      path: ['vehicleConfig'],
      message: 'Vehicle configuration is only allowed for vehicle loans',
    });
  }

  if (data.loanType === 'GROUP') {
    if (!data.groupConfig) {
      ctx.addIssue({
        code: 'custom',
        path: ['groupConfig'],
        message: 'Group configuration is required for group loans',
      });
    } else {
      if (data.groupConfig.minGroupMembers > data.groupConfig.maxGroupMembers) {
        ctx.addIssue({
          code: 'custom',
          path: ['groupConfig', 'minGroupMembers'],
          message: 'Minimum group members cannot exceed maximum members',
        });
      }

      if (
        data.groupConfig.maxLoanPerMember * data.groupConfig.maxGroupMembers <
        data.maxLoanAmount
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['groupConfig', 'maxLoanPerMember'],
          message:
            'Member loan limits do not support the maximum group loan amount',
        });
      }

      if (data.groupConfig.maxGroupLoanAmount < data.maxLoanAmount) {
        ctx.addIssue({
          code: 'custom',
          path: ['groupConfig', 'maxGroupLoanAmount'],
          message:
            'Maximum group loan amount must cover the product maximum loan amount',
        });
      }
    }
  }

  if (data.loanType !== 'GROUP' && data.groupConfig) {
    ctx.addIssue({
      code: 'custom',
      path: ['groupConfig'],
      message: 'Group configuration is only allowed for group loans',
    });
  }
};

export const createLoanProductSchema = z.object({
  body: z.object(loanProductFields).superRefine(validateProductRules),
});

export const editLoanProductSchema = z.object({
  body: z
    .object(loanProductFields)
    .partial()
    .superRefine((data, ctx) => {
      if (
        data.minLoanAmount !== undefined &&
        data.maxLoanAmount !== undefined &&
        data.minLoanAmount > data.maxLoanAmount
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['minLoanAmount'],
          message: 'Minimum loan amount cannot exceed maximum loan amount',
        });
      }

      if (
        data.minTenure !== undefined &&
        data.maxTenure !== undefined &&
        data.minTenure > data.maxTenure
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['minTenure'],
          message: 'Minimum tenure cannot exceed maximum tenure',
        });
      }

      if (data.loanType === 'GROUP' && !data.groupConfig) {
        ctx.addIssue({
          code: 'custom',
          path: ['groupConfig'],
          message: 'Group configuration is required for group loans',
        });
      }

      if (data.loanType === 'VEHICLE' && !data.vehicleConfig) {
        ctx.addIssue({
          code: 'custom',
          path: ['vehicleConfig'],
          message: 'Vehicle configuration is required for vehicle loans',
        });
      }

      if (data.loanType && data.loanType !== 'GROUP' && data.groupConfig) {
        ctx.addIssue({
          code: 'custom',
          path: ['groupConfig'],
          message: 'Group configuration is only allowed for group loans',
        });
      }

      if (data.loanType && data.loanType !== 'VEHICLE' && data.vehicleConfig) {
        ctx.addIssue({
          code: 'custom',
          path: ['vehicleConfig'],
          message: 'Vehicle configuration is only allowed for vehicle loans',
        });
      }
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required',
    }),
});

export const loanProductStatusSchema = z.object({
  body: z.object({
    isActive: z.boolean(),
  }),
});
