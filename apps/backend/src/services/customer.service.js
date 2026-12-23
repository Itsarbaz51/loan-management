import Customer from '../Model/customer.model.js';
import LoanProduct from '../Model/loanProduct.model.js';

import { ApiError } from '../lib/ApiError.js';
import { encryptValue } from '../utils/encryption.js';

import {
  uploadCustomerDocuments,
  signCustomerDocuments,
} from './customerDocument.service.js';

// ============================================
// GENERATE UNIQUE CUSTOMER ID
// ============================================

const generateCustomerId = async () => {
  const latest = await Customer.findOne({
    customerId: /^CUST[0-9]+$/,
  })
    .sort({ customerId: -1 })
    .select('customerId')
    .lean();

  const lastNumber = latest ? Number(latest.customerId.replace('CUST', '')) : 0;

  return `CUST${String(lastNumber + 1).padStart(5, '0')}`;
};

// ============================================
// FIND CUSTOMER
// ============================================

const findCustomer = async (customerId) => {
  const customer = await Customer.findOne({
    _id: customerId,
    isDeleted: false,
  });

  if (!customer) {
    throw ApiError.notFound('Customer not found');
  }

  return customer;
};

// ============================================
// VALIDATE ACTIVE LOAN PRODUCT
// ============================================

const validateLoanProduct = async (loanProductId) => {
  if (!loanProductId) {
    throw ApiError.badRequest('Please select a loan product');
  }

  const loanProduct = await LoanProduct.findOne({
    _id: loanProductId,
    isActive: true,
  }).select('_id productName productCode loanType minLoanAmount maxLoanAmount');

  if (!loanProduct) {
    throw ApiError.badRequest('Selected loan product is invalid or inactive');
  }

  return loanProduct;
};

const validateRequestedAmount = (requestedAmount, loanProduct) => {
  const amount = Number(requestedAmount);

  if (
    !Number.isFinite(amount) ||
    amount < loanProduct.minLoanAmount ||
    amount > loanProduct.maxLoanAmount
  ) {
    throw ApiError.badRequest(
      `Requested amount must be between ₹${loanProduct.minLoanAmount.toLocaleString('en-IN')} and ₹${loanProduct.maxLoanAmount.toLocaleString('en-IN')}.`,
    );
  }
};

// ============================================
// PREPARE CUSTOMER DATA
// ============================================

const prepareCustomerData = (data) => {
  const clean = { ...data };

  delete clean.customerId;
  delete clean.createdBy;
  delete clean.updatedBy;
  delete clean.documents;
  delete clean.confirmAccountNumber;

  if (clean.accountNumber) {
    clean.accountNumberEncrypted = encryptValue(clean.accountNumber);

    clean.accountNumberLast4 = clean.accountNumber.slice(-4);

    delete clean.accountNumber;
  }

  return clean;
};

// ============================================
// PREPARE SAFE CUSTOMER RESPONSE
// ============================================

const prepareCustomerResponse = (customer) => {
  const data =
    typeof customer.toObject === 'function'
      ? customer.toObject()
      : { ...customer };

  delete data.accountNumberEncrypted;
  delete data.accountNumber;

  data.documents = signCustomerDocuments(data.documents);

  return data;
};

// ============================================
// CREATE CUSTOMER
// ============================================

export const createCustomer = async (data, files, employeeId) => {
  const loanProduct = await validateLoanProduct(data.loanProductId);

  validateRequestedAmount(data.requestedAmount, loanProduct);

  const customerId = await generateCustomerId();

  const customer = new Customer({
    ...prepareCustomerData(data),
    customerId,
    createdBy: employeeId,
  });

  await customer.save();

  const documents = await uploadCustomerDocuments(files, customer._id);

  customer.documents = {
    ...customer.documents?.toObject?.(),
    ...documents,
  };

  await customer.save();

  return prepareCustomerResponse(customer);
};

// ============================================
// GET ALL CUSTOMERS
// ============================================

export const getCustomers = async (filters = {}) => {
  const page = Number(filters.page) || 1;
  const limit = Number(filters.limit) || 10;
  const skip = (page - 1) * limit;

  const query = {
    isDeleted: false,
  };

  if (filters.isActive !== undefined) {
    query.isActive = filters.isActive === 'true';
  }

  if (filters.search) {
    const search = filters.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    query.$or = [
      { customerId: { $regex: search, $options: 'i' } },
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const [customers, total] = await Promise.all([
    Customer.find(query)
      .select('-accountNumberEncrypted -documents')
      .populate('loanProductId', 'productName productCode loanType')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Customer.countDocuments(query),
  ]);

  return {
    customers,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ============================================
// GET CUSTOMER BY ID
// ============================================

export const getCustomerById = async (customerId) => {
  const customer = await Customer.findOne({
    _id: customerId,
    isDeleted: false,
  })
    .select('-accountNumberEncrypted')
    .populate(
      'loanProductId',
      'productName productCode loanType minLoanAmount maxLoanAmount',
    )
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .lean();

  if (!customer) {
    throw ApiError.notFound('Customer not found');
  }

  return prepareCustomerResponse(customer);
};

// ============================================
// EDIT CUSTOMER
// ============================================

export const editCustomer = async (customerId, data, files, employeeId) => {
  const customer = await findCustomer(customerId);

  if (data.loanProductId || data.requestedAmount !== undefined) {
    const loanProduct = await validateLoanProduct(
      data.loanProductId || customer.loanProductId,
    );

    validateRequestedAmount(
      data.requestedAmount ?? customer.requestedAmount,
      loanProduct,
    );
  }

  const cleanData = prepareCustomerData(data);

  Object.assign(customer, cleanData);

  customer.updatedBy = employeeId;

  const documents = await uploadCustomerDocuments(files, customer._id);

  for (const [key, value] of Object.entries(documents)) {
    if (Array.isArray(value)) {
      customer.documents[key] = [...(customer.documents[key] || []), ...value];
    } else {
      customer.documents[key] = value;
    }
  }

  await customer.save();

  return prepareCustomerResponse(customer);
};

// ============================================
// UPDATE CUSTOMER STATUS
// ============================================

export const updateCustomerStatus = async (
  customerId,
  isActive,
  employeeId,
) => {
  const customer = await findCustomer(customerId);

  customer.isActive = isActive;
  customer.updatedBy = employeeId;

  await customer.save();

  const response = customer.toObject();

  delete response.accountNumberEncrypted;
  delete response.documents;

  return response;
};

// ============================================
// DELETE CUSTOMER
// ============================================

export const deleteCustomer = async (customerId, employeeId) => {
  const customer = await findCustomer(customerId);

  customer.isActive = false;
  customer.isDeleted = true;
  customer.updatedBy = employeeId;

  await customer.save();

  const response = customer.toObject();

  delete response.accountNumberEncrypted;
  delete response.documents;

  return response;
};

// ============================================
// REQUIRED KYC DOCUMENTS
// ============================================

const REQUIRED_KYC_DOCUMENTS = [
  { key: 'photograph', label: 'Photograph' },
  { key: 'panDocument', label: 'PAN Card' },
  { key: 'aadhaarDocument', label: 'Aadhaar Card' },
  { key: 'addressProof', label: 'Address Proof' },
];

// ============================================
// VERIFY OVERALL CUSTOMER KYC
// ============================================

export const verifyCustomerKyc = async (customerId, data, employeeId) => {
  const customer = await findCustomer(customerId);

  const { status, remarks = '', rejectionReason = '' } = data;

  if (customer.kycStatus === 'VERIFIED') {
    throw ApiError.badRequest(
      'Customer KYC is already verified and cannot be changed.',
    );
  }

  // Mandatory document verification check
  if (status === 'VERIFIED') {
    const pendingDocuments = REQUIRED_KYC_DOCUMENTS.filter(({ key }) => {
      const document = customer.documents?.[key];

      return !document || document.verificationStatus !== 'VERIFIED';
    });

    if (pendingDocuments.length > 0) {
      const missingDocuments = pendingDocuments
        .map((document) => document.label)
        .join(', ');

      throw ApiError.badRequest(
        `KYC cannot be approved. Please verify these mandatory documents first: ${missingDocuments}`,
      );
    }
  }

  customer.kycStatus = status;
  customer.kycVerifiedBy = employeeId;
  customer.kycVerifiedAt = new Date();
  customer.kycRemarks = remarks;

  if (status === 'REJECTED') {
    customer.kycRejectionReason = rejectionReason;
  } else {
    customer.kycRejectionReason = '';
  }

  customer.updatedBy = employeeId;

  await customer.save();

  return prepareCustomerResponse(customer);
};

// ============================================
// VERIFY INDIVIDUAL CUSTOMER DOCUMENT
// ============================================

export const verifyCustomerDocument = async (customerId, data, employeeId) => {
  const customer = await findCustomer(customerId);

  const { documentType, documentIndex, status, remarks = '' } = data;

  const arrayDocumentTypes = ['salarySlips', 'bankStatement'];

  let document;

  if (arrayDocumentTypes.includes(documentType)) {
    const documents = customer.documents?.[documentType];

    if (
      !Array.isArray(documents) ||
      !Number.isInteger(documentIndex) ||
      documentIndex < 0 ||
      !documents[documentIndex]
    ) {
      throw ApiError.notFound('Customer document not found');
    }

    document = documents[documentIndex];
  } else {
    document = customer.documents?.[documentType];

    if (!document) {
      throw ApiError.notFound('Customer document not found');
    }
  }

  document.verificationStatus = status;
  document.verifiedBy = employeeId;
  document.verifiedAt = new Date();
  document.verificationRemarks = remarks;

  customer.updatedBy = employeeId;

  await customer.save();

  return prepareCustomerResponse(customer);
};
