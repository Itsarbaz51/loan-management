import mongoose from 'mongoose';
import { randomBytes } from 'crypto';

import LoanApplication from '../Model/loanApplication.model.js';
import Customer from '../Model/customer.model.js';
import LoanProduct from '../Model/loanProduct.model.js';

import { ApiError } from '../lib/ApiError.js';

// Generate unique application ID
const generateApplicationId = async () => {
  let applicationId;
  let exists = true;

  while (exists) {
    const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');

    const random = randomBytes(3).toString('hex').toUpperCase();

    applicationId = `LA-${date}-${random}`;

    exists = await LoanApplication.exists({ applicationId });
  }

  return applicationId;
};

// Check MongoDB ObjectId
const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Get active customer
const getCustomer = async (customerId) => {
  if (!isValidId(customerId)) {
    throw ApiError.badRequest('Invalid customer ID');
  }

  const customer = await Customer.findById(customerId);

  if (!customer || customer.isDeleted) {
    throw ApiError.notFound('Customer not found');
  }

  if (customer.isActive === false) {
    throw ApiError.badRequest('Customer is inactive');
  }

  return customer;
};

// Get active loan product
const getLoanProduct = async (productId) => {
  if (!isValidId(productId)) {
    throw ApiError.badRequest('Invalid loan product ID');
  }

  const product = await LoanProduct.findById(productId);

  if (!product) {
    throw ApiError.notFound('Loan product not found');
  }

  if (!product.isActive) {
    throw ApiError.badRequest('Selected loan product is inactive');
  }

  return product;
};

// Get application by ID internally
const findApplication = async (applicationId) => {
  if (!isValidId(applicationId)) {
    throw ApiError.badRequest('Invalid application ID');
  }

  const application = await LoanApplication.findOne({
    _id: applicationId,
    isDeleted: false,
  });

  if (!application) {
    throw ApiError.notFound('Loan application not found');
  }

  return application;
};

// Validate requested loan amount and tenure
const validateProductLimits = (product, amount, tenure, tenureUnit) => {
  if (amount < product.minLoanAmount || amount > product.maxLoanAmount) {
    throw ApiError.badRequest(
      `Loan amount must be between ${product.minLoanAmount} and ${product.maxLoanAmount}`,
    );
  }

  if (tenure < product.minTenure || tenure > product.maxTenure) {
    throw ApiError.badRequest(
      `Loan tenure must be between ${product.minTenure} and ${product.maxTenure}`,
    );
  }

  if (product.tenureUnit && tenureUnit !== product.tenureUnit) {
    throw ApiError.badRequest(
      `Selected tenure unit must be ${product.tenureUnit}`,
    );
  }
};

// Validate repayment frequency
const validateRepaymentFrequency = (product, frequency) => {
  if (product.repaymentFrequency !== frequency) {
    throw ApiError.badRequest(
      `Repayment frequency must be ${product.repaymentFrequency}`,
    );
  }
};

// Validate vehicle loan details
const validateVehicleDetails = (product, vehicleDetails) => {
  if (!vehicleDetails) {
    throw ApiError.badRequest(
      'Vehicle details are required for vehicle loan applications',
    );
  }

  const config = product.vehicleConfig || {};

  if (
    config.vehicleCategories?.length &&
    !config.vehicleCategories.includes(vehicleDetails.vehicleCategory)
  ) {
    throw ApiError.badRequest(
      'Vehicle category is not allowed for this product',
    );
  }

  if (
    config.vehicleCondition &&
    config.vehicleCondition !== 'BOTH' &&
    config.vehicleCondition !== vehicleDetails.vehicleCondition
  ) {
    throw ApiError.badRequest(
      'Vehicle condition is not allowed for this product',
    );
  }

  if (
    vehicleDetails.vehicleCondition === 'USED' &&
    config.maxUsedVehicleAgeYears &&
    vehicleDetails.manufacturingYear
  ) {
    const vehicleAge =
      new Date().getFullYear() - vehicleDetails.manufacturingYear;

    if (vehicleAge > config.maxUsedVehicleAgeYears) {
      throw ApiError.badRequest('Vehicle age exceeds the allowed limit');
    }
  }

  if (vehicleDetails.invoiceValue > 0) {
    const downPaymentPercentage =
      (vehicleDetails.downPayment / vehicleDetails.invoiceValue) * 100;

    const minimumDownPayment = config.minDownPaymentPercentage || 0;

    if (downPaymentPercentage < minimumDownPayment) {
      throw ApiError.badRequest(
        `Minimum down payment must be ${minimumDownPayment}%`,
      );
    }

    const loanToValue =
      ((vehicleDetails.invoiceValue - vehicleDetails.downPayment) /
        vehicleDetails.invoiceValue) *
      100;

    if (
      config.maxLtvPercentage !== undefined &&
      loanToValue > config.maxLtvPercentage
    ) {
      throw ApiError.badRequest(
        `Maximum loan-to-value allowed is ${config.maxLtvPercentage}%`,
      );
    }
  }
};

// Validate group loan details
const validateGroupDetails = (product, groupDetails, requestedAmount) => {
  if (!groupDetails) {
    throw ApiError.badRequest(
      'Group details are required for group loan applications',
    );
  }

  const config = product.groupConfig || {};
  const members = groupDetails.members || [];

  if (
    members.length < (config.minGroupMembers || 1) ||
    members.length > (config.maxGroupMembers || 100)
  ) {
    throw ApiError.badRequest(
      'Group member count is outside the allowed limit',
    );
  }

  const memberIds = members.map((member) => member.customer.toString());

  if (new Set(memberIds).size !== memberIds.length) {
    throw ApiError.badRequest('Duplicate group members are not allowed');
  }

  const totalAllocatedAmount = members.reduce(
    (total, member) => total + member.allocatedLoanAmount,
    0,
  );

  if (Math.abs(totalAllocatedAmount - requestedAmount) > 0.01) {
    throw ApiError.badRequest(
      'Total member loan allocation must equal requested loan amount',
    );
  }

  if (
    config.maxLoanPerMember &&
    members.some(
      (member) => member.allocatedLoanAmount > config.maxLoanPerMember,
    )
  ) {
    throw ApiError.badRequest(
      'A member loan allocation exceeds the allowed limit',
    );
  }

  if (
    config.maxGroupLoanAmount &&
    requestedAmount > config.maxGroupLoanAmount
  ) {
    throw ApiError.badRequest(
      'Requested amount exceeds maximum group loan amount',
    );
  }
};

// Validate all group member customers
const validateGroupMembers = async (groupDetails) => {
  if (!groupDetails?.members?.length) {
    throw ApiError.badRequest('At least one group member is required');
  }

  for (const member of groupDetails.members) {
    await getCustomer(member.customer);
  }
};

// Calculate preliminary eligibility
const calculateEligibility = (product, financialDetails = {}) => {
  const reasons = [];

  const monthlyIncome = Number(financialDetails.monthlyIncome || 0);

  const existingEmi = Number(financialDetails.existingEmi || 0);

  const employmentMonths = Number(financialDetails.employmentMonths || 0);

  let debtToIncomeRatio = 0;

  if (monthlyIncome > 0) {
    debtToIncomeRatio = (existingEmi / monthlyIncome) * 100;
  } else {
    reasons.push('Monthly income is not provided');
  }

  // PERSONAL LOAN ELIGIBILITY
  if (product.loanType === 'PERSONAL') {
    const config = product.personalConfig || {};

    if (config.minMonthlyIncome && monthlyIncome < config.minMonthlyIncome) {
      reasons.push('Monthly income is below the minimum requirement');
    }

    if (
      config.maxExistingEmiRatio !== undefined &&
      debtToIncomeRatio > config.maxExistingEmiRatio
    ) {
      reasons.push('Existing EMI ratio exceeds the allowed limit');
    }

    if (
      config.minEmploymentMonths &&
      employmentMonths < config.minEmploymentMonths
    ) {
      reasons.push('Employment duration is below the minimum requirement');
    }
  }

  // VEHICLE LOAN ELIGIBILITY
  else if (product.loanType === 'VEHICLE') {
    if (!monthlyIncome) {
      reasons.push('Income verification is required for vehicle loan');
    }

    reasons.push('Vehicle valuation and document verification are pending');
  }

  // GROUP LOAN ELIGIBILITY
  else if (product.loanType === 'GROUP') {
    reasons.push('Group member verification is pending');
  }

  return {
    status: reasons.length ? 'MANUAL_REVIEW' : 'ELIGIBLE',

    calculatedAt: new Date(),

    eligibleAmount: 0,

    debtToIncomeRatio,

    reasons,
  };
};

// Create loan application
export const createLoanApplication = async (data, employeeId) => {
  const customer = await getCustomer(data.customer);

  const product = await getLoanProduct(data.loanProduct);

  validateProductLimits(
    product,
    data.requestedAmount,
    data.tenure,
    data.tenureUnit,
  );

  validateRepaymentFrequency(product, data.repaymentFrequency);

  if (product.loanType === 'VEHICLE') {
    validateVehicleDetails(product, data.vehicleDetails);
  }

  if (product.loanType === 'GROUP') {
    validateGroupDetails(product, data.groupDetails, data.requestedAmount);

    await validateGroupMembers(data.groupDetails);
  }

  if (product.loanType !== 'VEHICLE' && data.vehicleDetails) {
    throw ApiError.badRequest(
      'Vehicle details are only allowed for vehicle loan applications',
    );
  }

  if (product.loanType !== 'GROUP' && data.groupDetails) {
    throw ApiError.badRequest(
      'Group details are only allowed for group loan applications',
    );
  }

  const eligibility = calculateEligibility(product, data.financialDetails);

  const application = await LoanApplication.create({
    applicationId: await generateApplicationId(),

    customer: customer._id,

    loanProduct: product._id,

    loanType: product.loanType,

    requestedAmount: data.requestedAmount,

    purpose: data.purpose,

    tenure: data.tenure,

    tenureUnit: data.tenureUnit,

    repaymentFrequency: data.repaymentFrequency,

    financialDetails: data.financialDetails || {},

    vehicleDetails: data.vehicleDetails,

    groupDetails: data.groupDetails,

    eligibility,

    remarks: data.remarks || '',

    status: 'DRAFT',

    createdBy: employeeId,
  });

  return application;
};

// Get all loan applications
export const getLoanApplications = async (filters = {}) => {
  const {
    page = 1,
    limit = 10,
    search,
    status,
    loanType,
    customer,
    loanProduct,
    assignedTo,
  } = filters;

  const query = {
    isDeleted: false,
  };

  if (status) query.status = status;

  if (loanType) query.loanType = loanType;

  if (customer) query.customer = customer;

  if (loanProduct) query.loanProduct = loanProduct;

  if (assignedTo) query.assignedTo = assignedTo;

  if (search) {
    query.applicationId = {
      $regex: search,
      $options: 'i',
    };
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [applications, total] = await Promise.all([
    LoanApplication.find(query)
      .populate('customer', 'customerId firstName lastName phone email')
      .populate('loanProduct', 'productName productCode loanType')
      .populate('assignedTo', 'name employeeId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),

    LoanApplication.countDocuments(query),
  ]);

  return {
    applications,

    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

// Get application by ID
export const getLoanApplicationById = async (applicationId) => {
  const application = await findApplication(applicationId);

  await application.populate([
    { path: 'customer' },
    { path: 'loanProduct' },
    { path: 'assignedTo', select: 'name employeeId' },
    { path: 'createdBy', select: 'name employeeId' },
    { path: 'updatedBy', select: 'name employeeId' },
    {
      path: 'eligibility.checkedBy',
      select: 'name employeeId',
    },
    {
      path: 'groupDetails.members.customer',
      select: 'customerId firstName lastName phone',
    },
  ]);

  return application;
};

// Update draft application
export const updateLoanApplication = async (
  applicationId,
  data,
  employeeId,
) => {
  const application = await findApplication(applicationId);

  if (application.status !== 'DRAFT') {
    throw ApiError.badRequest('Only draft applications can be updated');
  }

  const product = await getLoanProduct(application.loanProduct);

  const requestedAmount = data.requestedAmount ?? application.requestedAmount;

  const tenure = data.tenure ?? application.tenure;

  const tenureUnit = data.tenureUnit ?? application.tenureUnit;

  const repaymentFrequency =
    data.repaymentFrequency ?? application.repaymentFrequency;

  validateProductLimits(product, requestedAmount, tenure, tenureUnit);

  validateRepaymentFrequency(product, repaymentFrequency);

  const vehicleDetails = data.vehicleDetails ?? application.vehicleDetails;

  const groupDetails = data.groupDetails ?? application.groupDetails;

  if (product.loanType === 'VEHICLE') {
    validateVehicleDetails(product, vehicleDetails);
  }

  if (product.loanType === 'GROUP') {
    validateGroupDetails(product, groupDetails, requestedAmount);

    await validateGroupMembers(groupDetails);
  }

  if (product.loanType !== 'VEHICLE' && data.vehicleDetails) {
    throw ApiError.badRequest(
      'Vehicle details are only allowed for vehicle loan applications',
    );
  }

  if (product.loanType !== 'GROUP' && data.groupDetails) {
    throw ApiError.badRequest(
      'Group details are only allowed for group loan applications',
    );
  }

  Object.assign(application, data);

  application.eligibility = calculateEligibility(
    product,
    data.financialDetails ?? application.financialDetails,
  );

  application.updatedBy = employeeId;

  await application.save();

  return application;
};

// Submit application
export const submitLoanApplication = async (applicationId, employeeId) => {
  const application = await findApplication(applicationId);

  if (application.status !== 'DRAFT') {
    throw ApiError.badRequest('Only draft applications can be submitted');
  }

  await getCustomer(application.customer);

  const product = await getLoanProduct(application.loanProduct);

  if (product.loanType !== application.loanType) {
    throw ApiError.badRequest('Loan product type mismatch');
  }

  validateProductLimits(
    product,
    application.requestedAmount,
    application.tenure,
    application.tenureUnit,
  );

  validateRepaymentFrequency(product, application.repaymentFrequency);

  if (product.loanType === 'VEHICLE') {
    validateVehicleDetails(product, application.vehicleDetails);
  }

  if (product.loanType === 'GROUP') {
    validateGroupDetails(
      product,
      application.groupDetails,
      application.requestedAmount,
    );

    await validateGroupMembers(application.groupDetails);
  }

  if (product.loanType !== 'VEHICLE' && application.vehicleDetails) {
    throw ApiError.badRequest(
      'Vehicle details are only allowed for vehicle loan applications',
    );
  }

  if (product.loanType !== 'GROUP' && application.groupDetails) {
    throw ApiError.badRequest(
      'Group details are only allowed for group loan applications',
    );
  }

  application.status = 'SUBMITTED';

  application.submittedAt = new Date();

  application.updatedBy = employeeId;

  await application.save();

  return application;
};

// Assign application for review
export const reviewLoanApplication = async (
  applicationId,
  data,
  employeeId,
) => {
  const application = await findApplication(applicationId);

  if (!['SUBMITTED', 'UNDER_REVIEW'].includes(application.status)) {
    throw ApiError.badRequest(
      'Application cannot be assigned in its current status',
    );
  }

  if (data.assignedTo) {
    if (!isValidId(data.assignedTo)) {
      throw ApiError.badRequest('Invalid employee ID');
    }

    application.assignedTo = data.assignedTo;
  }

  application.status = 'UNDER_REVIEW';

  application.remarks = data.remarks ?? application.remarks;

  application.reviewedAt = new Date();

  application.updatedBy = employeeId;

  await application.save();

  return application;
};

// Approve application
export const approveLoanApplication = async (
  applicationId,
  data,
  employeeId,
) => {
  const application = await findApplication(applicationId);

  if (!['SUBMITTED', 'UNDER_REVIEW'].includes(application.status)) {
    throw ApiError.badRequest(
      'Only submitted or under-review applications can be approved',
    );
  }

  const product = await getLoanProduct(application.loanProduct);

  if (
    data.approvedAmount > application.requestedAmount ||
    data.approvedAmount < product.minLoanAmount ||
    data.approvedAmount > product.maxLoanAmount
  ) {
    throw ApiError.badRequest('Approved amount is outside the allowed limit');
  }

  application.approvedAmount = data.approvedAmount;

  application.status = 'APPROVED';

  application.approvedAt = new Date();

  application.reviewedAt = application.reviewedAt || new Date();

  application.remarks = data.remarks ?? application.remarks;

  application.updatedBy = employeeId;

  await application.save();

  return application;
};

// Reject application
export const rejectLoanApplication = async (
  applicationId,
  data,
  employeeId,
) => {
  const application = await findApplication(applicationId);

  if (!['SUBMITTED', 'UNDER_REVIEW'].includes(application.status)) {
    throw ApiError.badRequest(
      'Application cannot be rejected in its current status',
    );
  }

  application.status = 'REJECTED';

  application.rejectionReason = data.rejectionReason;

  application.rejectedAt = new Date();

  application.reviewedAt = application.reviewedAt || new Date();

  application.updatedBy = employeeId;

  await application.save();

  return application;
};

// Cancel application
export const cancelLoanApplication = async (
  applicationId,
  data,
  employeeId,
) => {
  const application = await findApplication(applicationId);

  if (!['DRAFT', 'SUBMITTED', 'UNDER_REVIEW'].includes(application.status)) {
    throw ApiError.badRequest(
      'Application cannot be cancelled in its current status',
    );
  }

  application.status = 'CANCELLED';

  application.remarks = data.remarks ?? application.remarks;

  application.updatedBy = employeeId;

  await application.save();

  return application;
};
