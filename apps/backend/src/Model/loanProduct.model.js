import mongoose from 'mongoose';

const loanProductSchema = new mongoose.Schema(
  {
    // Basic Information
    productName: {
      type: String,
      required: true,
      trim: true,
    },

    productCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: '',
    },

    loanType: {
      type: String,
      enum: ['PERSONAL', 'VEHICLE', 'GROUP'],
      required: true,
    },

    // Common Loan Amount
    minLoanAmount: {
      type: Number,
      required: true,
      min: 1,
    },

    maxLoanAmount: {
      type: Number,
      required: true,
      min: 1,
    },

    // Interest
    interestRate: {
      type: Number,
      required: true,
      min: 0,
    },

    interestType: {
      type: String,
      enum: ['FLAT', 'REDUCING'],
      required: true,
    },

    // Tenure
    minTenure: {
      type: Number,
      required: true,
      min: 1,
    },

    maxTenure: {
      type: Number,
      required: true,
      min: 1,
    },

    tenureUnit: {
      type: String,
      enum: ['MONTH', 'YEAR'],
      default: 'MONTH',
    },

    // Processing Fee
    processingFee: {
      type: {
        type: String,
        enum: ['FIXED', 'PERCENTAGE'],
        default: 'PERCENTAGE',
      },
      value: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    // Repayment
    repaymentFrequency: {
      type: String,
      enum: ['WEEKLY', 'BIWEEKLY', 'MONTHLY'],
      required: true,
    },

    gracePeriodDays: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Late Payment Penalty
    latePaymentPenalty: {
      type: {
        type: String,
        enum: ['FIXED', 'PERCENTAGE'],
        default: 'FIXED',
      },
      value: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    // ==================================
    // PERSONAL LOAN CONFIGURATION
    // ==================================
    personalConfig: {
      minAge: {
        type: Number,
        min: 18,
        max: 100,
      },

      maxAge: {
        type: Number,
        min: 18,
        max: 100,
      },

      minMonthlyIncome: {
        type: Number,
        min: 0,
      },

      maxExistingEmiRatio: {
        type: Number,
        min: 0,
        max: 100,
      },

      minEmploymentMonths: {
        type: Number,
        min: 0,
      },

      bankStatementRequired: {
        type: Boolean,
        default: true,
      },

      bankStatementMonths: {
        type: Number,
        min: 0,
        default: 6,
      },
    },

    // ==================================
    // VEHICLE LOAN CONFIGURATION
    // ==================================
    vehicleConfig: {
      vehicleCategories: [
        {
          type: String,
          enum: ['TWO_WHEELER', 'FOUR_WHEELER', 'COMMERCIAL'],
        },
      ],

      minDownPaymentPercentage: {
        type: Number,
        min: 0,
        max: 100,
      },

      maxLtvPercentage: {
        type: Number,
        min: 0,
        max: 100,
      },

      vehicleCondition: {
        type: String,
        enum: ['NEW', 'USED', 'BOTH'],
        default: 'NEW',
      },

      maxUsedVehicleAgeYears: {
        type: Number,
        min: 0,
      },
    },

    // ==================================
    // GROUP LOAN CONFIGURATION (JLG)
    // ==================================
    groupConfig: {
      minGroupMembers: {
        type: Number,
        min: 2,
      },

      maxGroupMembers: {
        type: Number,
        min: 2,
      },

      maxLoanPerMember: {
        type: Number,
        min: 1,
      },

      maxGroupLoanAmount: {
        type: Number,
        min: 1,
      },

      liabilityType: {
        type: String,
        enum: ['JOINT'],
        default: 'JOINT',
      },

      memberGuaranteeRequired: {
        type: Boolean,
        default: true,
      },
    },

    // Status
    isActive: {
      type: Boolean,
      default: true,
    },

    // Created / Updated By
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
loanProductSchema.index({ loanType: 1, isActive: 1 });

const LoanProduct = mongoose.model('LoanProduct', loanProductSchema);

export default LoanProduct;
