import mongoose from 'mongoose';

const loanProductSchema = new mongoose.Schema(
  {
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
    },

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

    isActive: {
      type: Boolean,
      default: true,
    },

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

loanProductSchema.index({ loanType: 1, isActive: 1 });
loanProductSchema.index({ productCode: 1 }, { unique: true });

const LoanProduct = mongoose.model('LoanProduct', loanProductSchema);

export default LoanProduct;
