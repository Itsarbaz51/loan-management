import mongoose from 'mongoose';

// ============================================
// DOCUMENT SCHEMA
// ============================================

const documentSchema = new mongoose.Schema(
  {
    fileId: {
      type: String,
      required: true,
    },

    filePath: {
      type: String,
      required: true,
    },

    url: {
      type: String,
      default: '',
    },

    originalName: {
      type: String,
      default: '',
    },

    mimeType: {
      type: String,
      default: '',
    },

    size: {
      type: Number,
      default: 0,
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },

    // DOCUMENT VERIFICATION
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
    },

    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    verificationRemarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: false },
);

// ============================================
// CUSTOMER SCHEMA
// ============================================

const customerSchema = new mongoose.Schema(
  {
    // CUSTOMER ID
    customerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    // SELECTED LOAN PRODUCT
    loanProductId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'LoanProduct',
      required: true,
    },

    requestedAmount: {
      type: Number,
      min: 1,
      default: null,
    },

    // ========================================
    // PERSONAL INFORMATION
    // ========================================

    firstName: {
      type: String,
      required: true,
      trim: true,
    },

    lastName: {
      type: String,
      required: true,
      trim: true,
    },

    fatherName: {
      type: String,
      trim: true,
      default: '',
    },

    dateOfBirth: {
      type: Date,
      default: null,
    },

    gender: {
      type: String,
      enum: ['MALE', 'FEMALE', 'OTHER'],
      default: null,
    },

    // ========================================
    // CONTACT INFORMATION
    // ========================================

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    alternatePhone: {
      type: String,
      trim: true,
      default: '',
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      default: '',
    },

    // ========================================
    // ADDRESS
    // ========================================

    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
    },

    // ========================================
    // FINANCIAL INFORMATION
    // ========================================

    occupation: {
      type: String,
      trim: true,
      default: '',
    },

    monthlyIncome: {
      type: Number,
      min: 0,
      default: 0,
    },

    // ========================================
    // KYC INFORMATION
    // ========================================

    panNumber: {
      type: String,
      uppercase: true,
      trim: true,
      default: '',
    },

    aadhaarReference: {
      type: String,
      trim: true,
      default: '',
    },

    kycStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
    },

    kycVerifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },

    kycVerifiedAt: {
      type: Date,
      default: null,
    },

    kycRemarks: {
      type: String,
      trim: true,
      default: '',
    },

    kycRejectionReason: {
      type: String,
      trim: true,
      default: '',
    },

    // ========================================
    // BANK INFORMATION
    // ========================================

    accountHolderName: {
      type: String,
      trim: true,
      default: '',
    },

    bankName: {
      type: String,
      trim: true,
      default: '',
    },

    accountNumberEncrypted: {
      type: String,
      select: false,
      default: '',
    },

    accountNumberLast4: {
      type: String,
      default: '',
    },

    ifscCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: '',
    },

    bankVerificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED'],
      default: 'PENDING',
    },

    // ========================================
    // CUSTOMER DOCUMENTS
    // ========================================

    documents: {
      photograph: {
        type: documentSchema,
        default: null,
      },

      panDocument: {
        type: documentSchema,
        default: null,
      },

      aadhaarDocument: {
        type: documentSchema,
        default: null,
      },

      addressProof: {
        type: documentSchema,
        default: null,
      },

      salarySlips: {
        type: [documentSchema],
        default: [],
      },

      incomeProof: {
        type: documentSchema,
        default: null,
      },

      bankStatement: {
        type: [documentSchema],
        default: [],
      },

      employmentProof: {
        type: documentSchema,
        default: null,
      },
    },

    // ========================================
    // ACCOUNT STATUS
    // ========================================

    isActive: {
      type: Boolean,
      default: true,
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    // ========================================
    // AUDIT INFORMATION
    // ========================================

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
  },
  {
    timestamps: true,
  },
);

// ============================================
// INDEXES
// ============================================

customerSchema.index({ phone: 1 });
customerSchema.index({ firstName: 1, lastName: 1 });
customerSchema.index({ isActive: 1, isDeleted: 1 });
customerSchema.index({ panNumber: 1 });
customerSchema.index({ loanProductId: 1 });
customerSchema.index({ kycStatus: 1 });
customerSchema.index({ 'documents.panDocument.verificationStatus': 1 });

// ============================================
// MODEL
// ============================================

const Customer = mongoose.model('Customer', customerSchema);

export default Customer;
