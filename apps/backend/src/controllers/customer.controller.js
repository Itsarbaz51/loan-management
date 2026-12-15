import asyncHandler from '../lib/AsyncHandler.js';
import * as customerService from '../services/customer.service.js';

export const createCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.createCustomer(
    req.body,
    req.files,
    req.user._id,
  );

  return res.status(201).json({
    success: true,
    message: 'Customer created successfully',
    data: customer,
  });
});

export const getCustomers = asyncHandler(async (req, res) => {
  const result = await customerService.getCustomers(req.validatedQuery);

  return res.status(200).json({
    success: true,
    message: 'Customers fetched successfully',
    data: result.customers,
    pagination: result.pagination,
  });
});

export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await customerService.getCustomerById(
    req.validatedParams.id,
  );

  return res.status(200).json({
    success: true,
    message: 'Customer fetched successfully',
    data: customer,
  });
});

export const editCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.editCustomer(
    req.validatedParams.id,
    req.body,
    req.files,
    req.user._id,
  );

  return res.status(200).json({
    success: true,
    message: 'Customer updated successfully',
    data: customer,
  });
});

export const updateCustomerStatus = asyncHandler(async (req, res) => {
  const customer = await customerService.updateCustomerStatus(
    req.validatedParams.id,
    req.body.isActive,
    req.user._id,
  );

  return res.status(200).json({
    success: true,
    message: 'Customer status updated successfully',
    data: customer,
  });
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await customerService.deleteCustomer(
    req.validatedParams.id,
    req.user._id,
  );

  return res.status(200).json({
    success: true,
    message: 'Customer deleted successfully',
    data: customer,
  });
});
