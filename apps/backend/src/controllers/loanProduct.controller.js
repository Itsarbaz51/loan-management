import asyncHandler from '../lib/AsyncHandler.js';
import * as loanProductService from '../services/loanProduct.service.js';

export const createLoanProduct = asyncHandler(async (req, res) => {
  const product = await loanProductService.createLoanProduct(
    req.body,
    req.user._id,
  );

  res.status(201).json({
    success: true,
    message: 'Loan product created successfully',
    data: product,
  });
});

export const getLoanProducts = asyncHandler(async (req, res) => {
  const products = await loanProductService.getLoanProducts(req.query);

  res.status(200).json({
    success: true,
    message: 'Loan products fetched successfully',
    count: products.length,
    data: products,
  });
});

export const getLoanProductById = asyncHandler(async (req, res) => {
  const product = await loanProductService.getLoanProductById(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Loan product fetched successfully',
    data: product,
  });
});

export const editLoanProduct = asyncHandler(async (req, res) => {
  const product = await loanProductService.editLoanProduct(
    req.params.id,
    req.body,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: 'Loan product updated successfully',
    data: product,
  });
});

export const updateLoanProductStatus = asyncHandler(async (req, res) => {
  const product = await loanProductService.updateLoanProductStatus(
    req.params.id,
    req.body.isActive,
    req.user._id,
  );

  res.status(200).json({
    success: true,
    message: req.body.isActive
      ? 'Loan product activated successfully'
      : 'Loan product deactivated successfully',
    data: product,
  });
});
