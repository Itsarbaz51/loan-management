import asyncHandler from '../lib/AsyncHandler.js';
import * as customerService from '../services/customer.service.js';

// Create customer
export const createCustomer = asyncHandler(
  async (req, res) => {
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
  },
);

// Get all customers
export const getCustomers = asyncHandler(
  async (req, res) => {
    const result = await customerService.getCustomers(
      req.validatedQuery,
    );

    res.set('Cache-Control', 'private, no-store');

    return res.status(200).json({
      success: true,
      message: 'Customers fetched successfully',
      data: result.customers,
      pagination: result.pagination,
    });
  },
);

// Get customer by ID
export const getCustomerById = asyncHandler(
  async (req, res) => {
    const customer = await customerService.getCustomerById(
      req.validatedParams.id,
    );

    res.set('Cache-Control', 'private, no-store');

    return res.status(200).json({
      success: true,
      message: 'Customer fetched successfully',
      data: customer,
    });
  },
);

// Edit customer
export const editCustomer = asyncHandler(
  async (req, res) => {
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
  },
);

// Update customer status
export const updateCustomerStatus = asyncHandler(
  async (req, res) => {
    const customer =
      await customerService.updateCustomerStatus(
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
  },
);

// Delete customer
export const deleteCustomer = asyncHandler(
  async (req, res) => {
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
  },
);