import mongoose from 'mongoose';

const groupMemberSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },

    allocatedLoanAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    monthlyIncome: {
      type: Number,
      min: 0,
      default: 0,
    },

    existingEmi: {
      type: Number,
      min: 0,
      default: 0,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const vehicleDetailsSchema = new mongoose.Schema(
  {
    vehicleCategory: {
      type: String,
      enum: ['TWO_WHEELER', 'FOUR_WHEELER', 'COMMERCIAL'],
    },

    vehicleCondition: {
      type: String,
      enum: ['NEW', 'USED'],
    },

    vehicleMake: {
      type: String,
      trim: true,
      default: '',
    },

    vehicleModel: {
      type: String,
      trim: true,
      default: '',
    },

    vehicleVariant: {
      type: String,
      trim: true,
      default: '',
    },

    manufacturingYear: {
      type: Number,
      min: 1900,
    },

    registrationNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },

    chassisNumber: {
      type: String,
      trim: true,
      default: '',
    },

    engineNumber: {
      type: String,
      trim: true,
      default: '',
    },

    invoiceValue: {
      type: Number,
      min: 0,
      default: 0,
    },

    downPayment: {
      type: Number,
      min: 0,
      default: 0,
    },

    dealerName: {
      type: String,
      trim: true,
      default: '',
    },

    dealerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Dealer',
      default: null,
    },
  },
  { _id: false },
);

const groupDetailsSchema = new mongoose.Schema(
  {
    groupName: {
      type: String,
      trim: true,
      default: '',
    },

    groupCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },

    groupPurpose: {
      type: String,
      trim: true,
      default: '',
    },

    members: {
      type: [groupMemberSchema],
      default: [],
    },

    liabilityType: {
      type: String,
      enum: ['JOINT'],
      default: 'JOINT',
    },

    totalGroupLoanAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { _id: false },
);

const eligibilitySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['PENDING', 'ELIGIBLE', 'INELIGIBLE', 'MANUAL_REVIEW'],
      default: 'PENDING',
    },

    calculatedAt: {
      type: Date,
      default: null,
    },

    eligibleAmount: {
      type: Number,
      min: 0,
      default: 0,
    },

    debtToIncomeRatio: {
      type: Number,
      min: 0,
      default: 0,
    },

    reasons: {
      type: [String],
      default: [],
    },

    checkedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
  },
  { _id: false },
);

const loanApplicationSchema = new mongoose.Schema(
  {
    // APPLICATION IDENTIFICATION
    applicationId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    // CUSTOMER AND PRODUCT REFERENCES
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },

    loanProduct: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoanProduct',
      required: true,
    },

    loanType: {
      type: String,
      enum: ['PERSONAL', 'VEHICLE', 'GROUP'],
      required: true,
    },

    // COMMON APPLICATION DETAILS
    requestedAmount: {
      type: Number,
      required: true,
      min: 1,
    },

    approvedAmount: {
      type: Number,
      min: 0,
      default: 0,
    },

    purpose: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },

    tenure: {
      type: Number,
      required: true,
      min: 1,
    },

    tenureUnit: {
      type: String,
      enum: ['MONTH', 'YEAR'],
      default: 'MONTH',
    },

    repaymentFrequency: {
      type: String,
      enum: ['WEEKLY', 'BIWEEKLY', 'MONTHLY'],
      required: true,
    },

    // APPLICANT FINANCIAL DETAILS
    financialDetails: {
      monthlyIncome: {
        type: Number,
        min: 0,
        default: 0,
      },

      existingEmi: {
        type: Number,
        min: 0,
        default: 0,
      },

      employmentMonths: {
        type: Number,
        min: 0,
        default: 0,
      },
    },

    // TYPE-SPECIFIC DETAILS
    vehicleDetails: {
      type: vehicleDetailsSchema,
      default: undefined,
    },

    groupDetails: {
      type: groupDetailsSchema,
      default: undefined,
    },

    // ELIGIBILITY
    eligibility: {
      type: eligibilitySchema,
      default: () => ({}),
    },

    // APPLICATION STATUS
    status: {
      type: String,
      enum: [
        'DRAFT',
        'SUBMITTED',
        'UNDER_REVIEW',
        'APPROVED',
        'REJECTED',
        'CANCELLED',
        'DISBURSED',
      ],
      default: 'DRAFT',
    },

    remarks: {
      type: String,
      trim: true,
      default: '',
    },

    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },

    submittedAt: {
      type: Date,
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    // EMPLOYEE REFERENCES
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// INDEXES
loanApplicationSchema.index({ customer: 1, createdAt: -1 });
loanApplicationSchema.index({ loanProduct: 1 });
loanApplicationSchema.index({ loanType: 1, status: 1 });
loanApplicationSchema.index({ assignedTo: 1 });
loanApplicationSchema.index({ isDeleted: 1, createdAt: -1 });

const LoanApplication = mongoose.model(
  'LoanApplication',
  loanApplicationSchema,
);

export default LoanApplication;
