import asyncHandler from '../lib/AsyncHandler.js';
import * as customerService from '../services/customer.service.js';

// ============================================
// CREATE CUSTOMER
// ============================================

export const createCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.createCustomer(
    req.body,
    req.files,
    req.user._id,
  );

  res.set('Cache-Control', 'private, no-store');

  return res.status(201).json({
    success: true,
    message: 'Customer created successfully',
    data: customer,
  });
});

// ============================================
// GET ALL CUSTOMERS
// ============================================

export const getCustomers = asyncHandler(async (req, res) => {
  const result = await customerService.getCustomers(req.validatedQuery);

  res.set('Cache-Control', 'private, no-store');

  return res.status(200).json({
    success: true,
    message: 'Customers fetched successfully',
    data: result.customers,
    pagination: result.pagination,
  });
});

// ============================================
// GET CUSTOMER BY ID
// ============================================

export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await customerService.getCustomerById(
    req.validatedParams.id,
  );

  res.set('Cache-Control', 'private, no-store');

  return res.status(200).json({
    success: true,
    message: 'Customer fetched successfully',
    data: customer,
  });
});

// ============================================
// EDIT CUSTOMER
// ============================================

export const editCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.editCustomer(
    req.validatedParams.id,
    req.body,
    req.files,
    req.user._id,
  );

  res.set('Cache-Control', 'private, no-store');

  return res.status(200).json({
    success: true,
    message: 'Customer updated successfully',
    data: customer,
  });
});

// ============================================
// UPDATE CUSTOMER STATUS
// ============================================

export const updateCustomerStatus = asyncHandler(async (req, res) => {
  const customer = await customerService.updateCustomerStatus(
    req.validatedParams.id,
    req.body.isActive,
    req.user._id,
  );

  res.set('Cache-Control', 'private, no-store');

  return res.status(200).json({
    success: true,
    message: 'Customer status updated successfully',
    data: customer,
  });
});

// ============================================
// DELETE CUSTOMER
// ============================================

export const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.deleteCustomer(
    req.validatedParams.id,
    req.user._id,
  );

  res.set('Cache-Control', 'private, no-store');

  return res.status(200).json({
    success: true,
    message: 'Customer deleted successfully',
    data: customer,
  });
});

// ============================================
// VERIFY CUSTOMER KYC
// ============================================

export const verifyCustomerKyc = asyncHandler(async (req, res) => {
  const customer = await customerService.verifyCustomerKyc(
    req.validatedParams.id,
    req.body,
    req.user._id,
  );

  res.set('Cache-Control', 'private, no-store');

  return res.status(200).json({
    success: true,
    message:
      req.body.status === 'VERIFIED'
        ? 'Customer KYC verified successfully'
        : 'Customer KYC rejected successfully',
    data: customer,
  });
});

// ============================================
// VERIFY CUSTOMER DOCUMENT
// ============================================

export const verifyCustomerDocument = asyncHandler(async (req, res) => {
  const customer = await customerService.verifyCustomerDocument(
    req.validatedParams.id,
    req.body,
    req.user._id,
  );

  res.set('Cache-Control', 'private, no-store');

  return res.status(200).json({
    success: true,
    message:
      req.body.status === 'VERIFIED'
        ? 'Customer document verified successfully'
        : 'Customer document rejected successfully',
    data: customer,
  });
});
