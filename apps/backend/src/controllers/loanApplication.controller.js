import {
  createLoanApplication,
  getLoanApplications,
  getLoanApplicationById,
  updateLoanApplication,
  submitLoanApplication,
  reviewLoanApplication,
  approveLoanApplication,
  rejectLoanApplication,
  cancelLoanApplication,
} from '../services/loanApplication.service.js';

// Create loan application
export const createLoanApplicationController = async (req, res, next) => {
  try {
    const application = await createLoanApplication(req.body, req.user._id);

    return res.status(201).json({
      success: true,
      message: 'Loan application created successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// Get all loan applications
export const getLoanApplicationsController = async (req, res, next) => {
  try {
    const result = await getLoanApplications( req.validatedQuery || req.query);

    return res.status(200).json({
      success: true,
      message: 'Loan applications fetched successfully',
      data: result.applications,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

// Get loan application by ID
export const getLoanApplicationByIdController = async (req, res, next) => {
  try {
    const application = await getLoanApplicationById(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Loan application fetched successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// Update loan application
export const updateLoanApplicationController = async (req, res, next) => {
  try {
    const application = await updateLoanApplication(
      req.params.id,
      req.body,
      req.user._id,
    );

    return res.status(200).json({
      success: true,
      message: 'Loan application updated successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// Submit loan application
export const submitLoanApplicationController = async (req, res, next) => {
  try {
    const application = await submitLoanApplication(
      req.params.id,
      req.user._id,
    );

    return res.status(200).json({
      success: true,
      message: 'Loan application submitted successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// Assign application for review
export const reviewLoanApplicationController = async (req, res, next) => {
  try {
    const application = await reviewLoanApplication(
      req.params.id,
      req.body,
      req.user._id,
    );

    return res.status(200).json({
      success: true,
      message: 'Loan application assigned for review successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// Approve loan application
export const approveLoanApplicationController = async (req, res, next) => {
  try {
    const application = await approveLoanApplication(
      req.params.id,
      req.body,
      req.user._id,
    );

    return res.status(200).json({
      success: true,
      message: 'Loan application approved successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// Reject loan application
export const rejectLoanApplicationController = async (req, res, next) => {
  try {
    const application = await rejectLoanApplication(
      req.params.id,
      req.body,
      req.user._id,
    );

    return res.status(200).json({
      success: true,
      message: 'Loan application rejected successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

// Cancel loan application
export const cancelLoanApplicationController = async (req, res, next) => {
  try {
    const application = await cancelLoanApplication(
      req.params.id,
      req.body,
      req.user._id,
    );

    return res.status(200).json({
      success: true,
      message: 'Loan application cancelled successfully',
      data: application,
    });
  } catch (error) {
    next(error);
  }
};
