import { z } from 'zod';

const loanTypes = ['PERSONAL', 'VEHICLE', 'GROUP'];

// ==================================
// COMMON CONFIGURATIONS
// ==================================

const processingFeeSchema = z.object({
  type: z.enum(['FIXED', 'PERCENTAGE']).default('PERCENTAGE'),
  value: z.coerce.number().min(0),
});

const penaltySchema = z.object({
  type: z.enum(['FIXED', 'PERCENTAGE']).default('FIXED'),
  value: z.coerce.number().min(0),
});

// ==================================
// PERSONAL LOAN CONFIGURATION
// ==================================

const personalConfigSchema = z.object({
  minAge: z.coerce.number().int().min(18).max(100),

  maxAge: z.coerce.number().int().min(18).max(100),

  minMonthlyIncome: z.coerce.number().min(0),

  maxExistingEmiRatio: z.coerce.number().min(0).max(100),

  minEmploymentMonths: z.coerce.number().int().min(0),

  bankStatementRequired: z.boolean().default(true),

  bankStatementMonths: z.coerce.number().int().min(0),
});

// ==================================
// VEHICLE LOAN CONFIGURATION
// ==================================

const vehicleConfigSchema = z.object({
  vehicleCategories: z
    .array(z.enum(['TWO_WHEELER', 'FOUR_WHEELER', 'COMMERCIAL']))
    .min(1),

  minDownPaymentPercentage: z.coerce.number().min(0).max(100),

  maxLtvPercentage: z.coerce.number().min(0).max(100),

  vehicleCondition: z.enum(['NEW', 'USED', 'BOTH']).default('BOTH'),

  maxUsedVehicleAgeYears: z.coerce.number().int().min(0).optional(),
});

// ==================================
// GROUP LOAN CONFIGURATION
// ==================================

const groupConfigSchema = z.object({
  minGroupMembers: z.coerce.number().int().min(2),

  maxGroupMembers: z.coerce.number().int().min(2),

  maxLoanPerMember: z.coerce.number().positive(),

  maxGroupLoanAmount: z.coerce.number().positive(),

  liabilityType: z.literal('JOINT').default('JOINT'),

  memberGuaranteeRequired: z.boolean().default(true),
});

// ==================================
// COMMON LOAN PRODUCT FIELDS
// ==================================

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

  personalConfig: personalConfigSchema.optional(),

  vehicleConfig: vehicleConfigSchema.optional(),

  groupConfig: groupConfigSchema.optional(),
};

// ==================================
// SHARED BUSINESS RULE VALIDATION
// ==================================

const validateProductRules = (data, ctx) => {
  // Loan Amount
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

  // Tenure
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

  // Processing Fee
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

  // ==================================
  // PERSONAL LOAN RULES
  // ==================================

  if (data.loanType === 'PERSONAL') {
    if (!data.personalConfig) {
      ctx.addIssue({
        code: 'custom',
        path: ['personalConfig'],
        message: 'Personal loan configuration is required',
      });
    } else {
      const config = data.personalConfig;

      if (config.minAge > config.maxAge) {
        ctx.addIssue({
          code: 'custom',
          path: ['personalConfig', 'minAge'],
          message: 'Minimum age cannot exceed maximum age',
        });
      }
    }
  }

  if (data.loanType && data.loanType !== 'PERSONAL' && data.personalConfig) {
    ctx.addIssue({
      code: 'custom',
      path: ['personalConfig'],
      message: 'Personal configuration is only allowed for personal loans',
    });
  }

  // ==================================
  // VEHICLE LOAN RULES
  // ==================================

  if (data.loanType === 'VEHICLE') {
    if (!data.vehicleConfig) {
      ctx.addIssue({
        code: 'custom',
        path: ['vehicleConfig'],
        message: 'Vehicle configuration is required for vehicle loans',
      });
    } else {
      const config = data.vehicleConfig;

      if (
        config.minDownPaymentPercentage !== undefined &&
        config.maxLtvPercentage !== undefined &&
        config.minDownPaymentPercentage + config.maxLtvPercentage < 100
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['vehicleConfig'],
          message:
            'Minimum down payment and maximum LTV must together cover 100%',
        });
      }

      if (
        config.vehicleCondition === 'USED' &&
        config.maxUsedVehicleAgeYears === undefined
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['vehicleConfig', 'maxUsedVehicleAgeYears'],
          message: 'Maximum used vehicle age is required for used vehicles',
        });
      }
    }
  }

  if (data.loanType && data.loanType !== 'VEHICLE' && data.vehicleConfig) {
    ctx.addIssue({
      code: 'custom',
      path: ['vehicleConfig'],
      message: 'Vehicle configuration is only allowed for vehicle loans',
    });
  }

  // ==================================
  // GROUP LOAN RULES
  // ==================================

  if (data.loanType === 'GROUP') {
    if (!data.groupConfig) {
      ctx.addIssue({
        code: 'custom',
        path: ['groupConfig'],
        message: 'Group configuration is required for group loans',
      });
    } else {
      const config = data.groupConfig;

      if (config.minGroupMembers > config.maxGroupMembers) {
        ctx.addIssue({
          code: 'custom',
          path: ['groupConfig', 'minGroupMembers'],
          message: 'Minimum group members cannot exceed maximum members',
        });
      }

      if (
        config.maxLoanPerMember * config.maxGroupMembers <
        config.maxGroupLoanAmount
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['groupConfig', 'maxLoanPerMember'],
          message:
            'Member loan limits do not support the maximum group loan amount',
        });
      }

      if (
        data.maxLoanAmount !== undefined &&
        config.maxGroupLoanAmount < data.maxLoanAmount
      ) {
        ctx.addIssue({
          code: 'custom',
          path: ['groupConfig', 'maxGroupLoanAmount'],
          message:
            'Maximum group loan amount must cover the product maximum loan amount',
        });
      }
    }
  }

  if (data.loanType && data.loanType !== 'GROUP' && data.groupConfig) {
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

// ==================================
// EDIT LOAN PRODUCT
// ==================================

export const editLoanProductSchema = z.object({
  body: z
    .object(loanProductFields)
    .partial()
    .superRefine((data, ctx) => {
      validateProductRules(data, ctx);
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field is required',
    }),
});

// ==================================
// UPDATE PRODUCT STATUS
// ==================================

export const loanProductStatusSchema = z.object({
  body: z.object({
    isActive: z.boolean(),
  }),
});
