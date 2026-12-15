import Customer from '../Model/customer.model.js';
import LoanProduct from '../Model/loanProduct.model.js';

import { ApiError } from '../lib/ApiError.js';
import { encryptValue } from '../utils/encryption.js';
import { uploadCustomerDocuments } from './customerDocument.service.js';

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

const findCustomer = async (customerId) => {
  const customer = await Customer.findOne({
    _id: customerId,
    isDeleted: false,
  });

  if (!customer) throw ApiError.notFound('Customer not found');

  return customer;
};

// Validate selected active loan product
const validateLoanProduct = async (loanProductId) => {
  if (!loanProductId) {
    throw ApiError.badRequest('Please select a loan product');
  }

  const loanProduct = await LoanProduct.findOne({
    _id: loanProductId,
    isActive: true,
  }).select('_id productName productCode loanType');

  if (!loanProduct) {
    throw ApiError.badRequest('Selected loan product is invalid or inactive');
  }

  return loanProduct;
};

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

export const createCustomer = async (data, files, employeeId) => {
  await validateLoanProduct(data.loanProductId);

  const customerId = await generateCustomerId();

  const customer = new Customer({
    ...prepareCustomerData(data),
    customerId,
    createdBy: employeeId,
  });

  await customer.save();

  try {
    const documents = await uploadCustomerDocuments(files, customer._id);

    customer.documents = {
      ...customer.documents?.toObject?.(),
      ...documents,
    };

    await customer.save();

    return customer;
  } catch (error) {
    throw error;
  }
};

export const getCustomers = async (filters = {}) => {
  const page = Number(filters.page) || 1;
  const limit = Number(filters.limit) || 10;
  const skip = (page - 1) * limit;

  const query = { isDeleted: false };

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

export const getCustomerById = async (customerId) => {
  const customer = await Customer.findOne({
    _id: customerId,
    isDeleted: false,
  })
    .select('-accountNumberEncrypted')
    .populate('loanProductId', 'productName productCode loanType')
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .lean();

  if (!customer) throw ApiError.notFound('Customer not found');

  return customer;
};

export const editCustomer = async (customerId, data, files, employeeId) => {
  const customer = await findCustomer(customerId);

  // Validate product only when the user changes it
  if (data.loanProductId) {
    await validateLoanProduct(data.loanProductId);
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

  return customer;
};

export const updateCustomerStatus = async (
  customerId,
  isActive,
  employeeId,
) => {
  const customer = await findCustomer(customerId);

  customer.isActive = isActive;
  customer.updatedBy = employeeId;

  await customer.save();

  return customer;
};

export const deleteCustomer = async (customerId, employeeId) => {
  const customer = await findCustomer(customerId);

  customer.isActive = false;
  customer.isDeleted = true;
  customer.updatedBy = employeeId;

  await customer.save();

  return customer;
};
