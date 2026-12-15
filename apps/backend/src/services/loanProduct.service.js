import LoanProduct from '../Model/loanProduct.model.js';
import { ApiError } from '../lib/ApiError.js';

// Convert Mongoose subdocument into plain object
const getPlainObject = (value) => {
  if (!value) return undefined;

  return typeof value.toObject === 'function' ? value.toObject() : value;
};

// ==================================
// LOAN PRODUCT BUSINESS VALIDATION
// ==================================

const validateLoanProduct = (data) => {
  // Loan Amount
  if (
    data.minLoanAmount !== undefined &&
    data.maxLoanAmount !== undefined &&
    data.minLoanAmount > data.maxLoanAmount
  ) {
    throw ApiError.badRequest(
      'Minimum loan amount cannot exceed maximum loan amount',
    );
  }

  // Tenure
  if (
    data.minTenure !== undefined &&
    data.maxTenure !== undefined &&
    data.minTenure > data.maxTenure
  ) {
    throw ApiError.badRequest('Minimum tenure cannot exceed maximum tenure');
  }

  // ==================================
  // PERSONAL LOAN VALIDATION
  // ==================================

  if (data.loanType === 'PERSONAL') {
    const personal = data.personalConfig;

    if (!personal) {
      throw ApiError.badRequest('Personal loan configuration is required');
    }

    if (personal.minAge > personal.maxAge) {
      throw ApiError.badRequest(
        'Minimum applicant age cannot exceed maximum age',
      );
    }

    if (
      personal.maxExistingEmiRatio < 0 ||
      personal.maxExistingEmiRatio > 100
    ) {
      throw ApiError.badRequest(
        'Maximum existing EMI ratio must be between 0 and 100',
      );
    }
  }

  if (data.loanType !== 'PERSONAL' && data.personalConfig) {
    throw ApiError.badRequest(
      'Personal configuration is only allowed for personal loans',
    );
  }

  // ==================================
  // VEHICLE LOAN VALIDATION
  // ==================================

  if (data.loanType === 'VEHICLE') {
    const vehicle = data.vehicleConfig;

    if (!vehicle) {
      throw ApiError.badRequest('Vehicle configuration is required');
    }

    if (!vehicle.vehicleCategories || vehicle.vehicleCategories.length === 0) {
      throw ApiError.badRequest('Select at least one vehicle category');
    }

    if (
      vehicle.minDownPaymentPercentage < 0 ||
      vehicle.minDownPaymentPercentage > 100
    ) {
      throw ApiError.badRequest(
        'Down payment percentage must be between 0 and 100',
      );
    }

    if (vehicle.maxLtvPercentage < 0 || vehicle.maxLtvPercentage > 100) {
      throw ApiError.badRequest('Maximum LTV must be between 0 and 100');
    }

    if (
      vehicle.vehicleCondition === 'USED' &&
      vehicle.maxUsedVehicleAgeYears === undefined
    ) {
      throw ApiError.badRequest('Maximum used vehicle age is required');
    }
  }

  if (data.loanType !== 'VEHICLE' && data.vehicleConfig) {
    throw ApiError.badRequest(
      'Vehicle configuration is only allowed for vehicle loans',
    );
  }

  // ==================================
  // GROUP LOAN VALIDATION
  // ==================================

  if (data.loanType === 'GROUP') {
    const group = data.groupConfig;

    if (!group) {
      throw ApiError.badRequest('Group configuration is required');
    }

    if (group.minGroupMembers > group.maxGroupMembers) {
      throw ApiError.badRequest(
        'Minimum group members cannot exceed maximum members',
      );
    }

    if (
      group.maxLoanPerMember * group.maxGroupMembers <
      group.maxGroupLoanAmount
    ) {
      throw ApiError.badRequest(
        'Member loan limits do not support the maximum group loan amount',
      );
    }

    if (
      data.maxLoanAmount !== undefined &&
      group.maxGroupLoanAmount < data.maxLoanAmount
    ) {
      throw ApiError.badRequest(
        'Maximum group loan amount cannot be less than product maximum loan amount',
      );
    }
  }

  if (data.loanType !== 'GROUP' && data.groupConfig) {
    throw ApiError.badRequest(
      'Group configuration is only allowed for group loans',
    );
  }
};

export const createLoanProduct = async (data, adminId) => {
  const productCode = data.productCode.toUpperCase();

  const existingProduct = await LoanProduct.findOne({
    productCode,
  });

  if (existingProduct) {
    throw ApiError.conflict('Loan product code already exists');
  }

  validateLoanProduct(data);

  try {
    return await LoanProduct.create({
      ...data,
      productCode,
      createdBy: adminId,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw ApiError.conflict('Loan product code already exists');
    }

    throw error;
  }
};

// ==================================
// GET ALL LOAN PRODUCTS
// ==================================

export const getLoanProducts = async (filters = {}) => {
  const query = {};

  if (filters.loanType) {
    query.loanType = filters.loanType;
  }

  if (filters.isActive !== undefined) {
    query.isActive = filters.isActive === 'true';
  }

  if (filters.search) {
    query.$or = [
      {
        productName: {
          $regex: filters.search,
          $options: 'i',
        },
      },
      {
        productCode: {
          $regex: filters.search,
          $options: 'i',
        },
      },
    ];
  }

  return LoanProduct.find(query)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .sort({ createdAt: -1 })
    .lean();
};

// ==================================
// GET LOAN PRODUCT BY ID
// ==================================

export const getLoanProductById = async (productId) => {
  const product = await LoanProduct.findById(productId)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .lean();

  if (!product) {
    throw ApiError.notFound('Loan product not found');
  }

  return product;
};

// ==================================
// EDIT LOAN PRODUCT
// ==================================

export const editLoanProduct = async (productId, data, adminId) => {
  const product = await LoanProduct.findById(productId);

  if (!product) {
    throw ApiError.notFound('Loan product not found');
  }

  // Duplicate product code check
  if (data.productCode) {
    const existingProduct = await LoanProduct.findOne({
      productCode: data.productCode.toUpperCase(),
      _id: { $ne: productId },
    });

    if (existingProduct) {
      throw ApiError.conflict('Loan product code already exists');
    }
  }

  const nextLoanType = data.loanType ?? product.loanType;

  // Existing configurations
  const existingPersonalConfig = getPlainObject(product.personalConfig);

  const existingVehicleConfig = getPlainObject(product.vehicleConfig);

  const existingGroupConfig = getPlainObject(product.groupConfig);

  // Merge nested configurations
  const personalConfig =
    nextLoanType === 'PERSONAL'
      ? {
          ...existingPersonalConfig,
          ...(data.personalConfig || {}),
        }
      : undefined;

  const vehicleConfig =
    nextLoanType === 'VEHICLE'
      ? {
          ...existingVehicleConfig,
          ...(data.vehicleConfig || {}),
        }
      : undefined;

  const groupConfig =
    nextLoanType === 'GROUP'
      ? {
          ...existingGroupConfig,
          ...(data.groupConfig || {}),
        }
      : undefined;

  // Prepare complete data for validation
  const updatedData = {
    ...product.toObject(),
    ...data,
    loanType: nextLoanType,

    personalConfig,
    vehicleConfig,
    groupConfig,
  };

  validateLoanProduct(updatedData);

  // Update common fields
  const commonFields = { ...data };

  delete commonFields.personalConfig;
  delete commonFields.vehicleConfig;
  delete commonFields.groupConfig;

  Object.assign(product, commonFields);

  // Set selected loan type
  product.loanType = nextLoanType;

  // Update only relevant configuration
  if (nextLoanType === 'PERSONAL') {
    product.set('personalConfig', personalConfig);
  } else {
    product.set('personalConfig', undefined);
  }

  if (nextLoanType === 'VEHICLE') {
    product.set('vehicleConfig', vehicleConfig);
  } else {
    product.set('vehicleConfig', undefined);
  }

  if (nextLoanType === 'GROUP') {
    product.set('groupConfig', groupConfig);
  } else {
    product.set('groupConfig', undefined);
  }

  if (data.productCode) {
    product.productCode = data.productCode.toUpperCase();
  }

  product.updatedBy = adminId;

  try {
    await product.save();
  } catch (error) {
    if (error.code === 11000) {
      throw ApiError.conflict('Loan product code already exists');
    }

    throw error;
  }

  return product;
};

// ==================================
// UPDATE LOAN PRODUCT STATUS
// ==================================

export const updateLoanProductStatus = async (productId, isActive, adminId) => {
  const product = await LoanProduct.findById(productId);

  if (!product) {
    throw ApiError.notFound('Loan product not found');
  }

  product.isActive = isActive;
  product.updatedBy = adminId;

  await product.save();

  return product;
};
