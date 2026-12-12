import LoanProduct from '../Model/loanProduct.model.js';
import { ApiError } from '../lib/ApiError.js';

const validateLoanProduct = (data) => {
  if (
    data.minLoanAmount !== undefined &&
    data.maxLoanAmount !== undefined &&
    data.minLoanAmount > data.maxLoanAmount
  ) {
    throw ApiError.badRequest(
      'Minimum loan amount cannot exceed maximum loan amount',
    );
  }

  if (
    data.minTenure !== undefined &&
    data.maxTenure !== undefined &&
    data.minTenure > data.maxTenure
  ) {
    throw ApiError.badRequest('Minimum tenure cannot exceed maximum tenure');
  }

  if (data.loanType === 'VEHICLE' && !data.vehicleConfig) {
    throw ApiError.badRequest('Vehicle configuration is required');
  }

  if (data.loanType !== 'VEHICLE' && data.vehicleConfig) {
    throw ApiError.badRequest(
      'Vehicle configuration is only allowed for vehicle loans',
    );
  }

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

    if (group.maxLoanPerMember * group.maxGroupMembers < data.maxLoanAmount) {
      throw ApiError.badRequest(
        'Member loan limits do not support the maximum group loan amount',
      );
    }

    if (group.maxGroupLoanAmount < data.maxLoanAmount) {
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
  const existingProduct = await LoanProduct.findOne({
    productCode: data.productCode.toUpperCase(),
  });

  if (existingProduct) {
    throw ApiError.conflict('Loan product code already exists');
  }

  validateLoanProduct(data);

  try {
    return await LoanProduct.create({
      ...data,
      productCode: data.productCode.toUpperCase(),
      createdBy: adminId,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw ApiError.conflict('Loan product code already exists');
    }

    throw error;
  }
};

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
      { productName: { $regex: filters.search, $options: 'i' } },
      { productCode: { $regex: filters.search, $options: 'i' } },
    ];
  }

  return LoanProduct.find(query)
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email')
    .sort({ createdAt: -1 })
    .lean();
};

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

export const editLoanProduct = async (productId, data, adminId) => {
  const product = await LoanProduct.findById(productId);

  if (!product) {
    throw ApiError.notFound('Loan product not found');
  }

  // Check duplicate product code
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

  // Prepare updated data for validation
  const updatedData = {
    ...product.toObject(),
    ...data,
    loanType: nextLoanType,
  };

  // Keep only the configuration relevant to the selected loan type
  if (nextLoanType === 'VEHICLE') {
    updatedData.vehicleConfig =
      data.vehicleConfig ??
      product.vehicleConfig?.toObject?.() ??
      product.vehicleConfig;
  } else {
    delete updatedData.vehicleConfig;
  }

  if (nextLoanType === 'GROUP') {
    updatedData.groupConfig =
      data.groupConfig ??
      product.groupConfig?.toObject?.() ??
      product.groupConfig;
  } else {
    delete updatedData.groupConfig;
  }

  // Validate complete updated product
  validateLoanProduct(updatedData);

  // Apply changes
  Object.assign(product, data);

  product.loanType = nextLoanType;

  // Remove irrelevant configurations from the document
  if (nextLoanType !== 'VEHICLE') {
    product.set('vehicleConfig', undefined);
  }

  if (nextLoanType !== 'GROUP') {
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
