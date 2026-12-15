import express from 'express';
import { z } from 'zod';

import {
  createLoanApplicationController,
  getLoanApplicationsController,
  getLoanApplicationByIdController,
  updateLoanApplicationController,
  submitLoanApplicationController,
  reviewLoanApplicationController,
  approveLoanApplicationController,
  rejectLoanApplicationController,
  cancelLoanApplicationController,
} from '../controllers/loanApplication.controller.js';

import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/permission.middleware.js';
import validate from '../middlewares/validate.middleware.js';

import {
  createLoanApplicationSchema,
  updateLoanApplicationSchema,
  loanApplicationIdSchema,
  loanApplicationListSchema,
  reviewLoanApplicationSchema,
  approveLoanApplicationSchema,
  rejectLoanApplicationSchema,
  cancelLoanApplicationSchema,
  submitLoanApplicationSchema,
} from '../Validations/loanApplication.validation.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// Validation wrappers for request body, params and query
const validateBody = (schema) => validate(z.object({ body: schema }));

const validateParams = (schema) => validate(z.object({ params: schema }));

const validateQuery = (schema) => validate(z.object({ query: schema }));

// Create loan application
router.post(
  '/',
  authorize('loanApplications:create'),
  validateBody(createLoanApplicationSchema),
  createLoanApplicationController,
);

// Get all loan applications
router.get(
  '/',
  authorize('loanApplications:read'),
  validateQuery(loanApplicationListSchema),
  getLoanApplicationsController,
);

// Get loan application by ID
router.get(
  '/:id',
  authorize('loanApplications:read'),
  validateParams(loanApplicationIdSchema),
  getLoanApplicationByIdController,
);

// Update draft application
router.patch(
  '/:id',
  authorize('loanApplications:update'),
  validateParams(loanApplicationIdSchema),
  validateBody(updateLoanApplicationSchema),
  updateLoanApplicationController,
);

// Submit loan application
router.patch(
  '/:id/submit',
  authorize('loanApplications:update'),
  validateParams(loanApplicationIdSchema),
  validateBody(submitLoanApplicationSchema),
  submitLoanApplicationController,
);

// Assign application for review
router.patch(
  '/:id/review',
  authorize('loanApplications:review'),
  validateParams(loanApplicationIdSchema),
  validateBody(reviewLoanApplicationSchema),
  reviewLoanApplicationController,
);

// Approve loan application
router.patch(
  '/:id/approve',
  authorize('loanApplications:approve'),
  validateParams(loanApplicationIdSchema),
  validateBody(approveLoanApplicationSchema),
  approveLoanApplicationController,
);

// Reject loan application
router.patch(
  '/:id/reject',
  authorize('loanApplications:reject'),
  validateParams(loanApplicationIdSchema),
  validateBody(rejectLoanApplicationSchema),
  rejectLoanApplicationController,
);

// Cancel loan application
router.patch(
  '/:id/cancel',
  authorize('loanApplications:cancel'),
  validateParams(loanApplicationIdSchema),
  validateBody(cancelLoanApplicationSchema),
  cancelLoanApplicationController,
);

export default router;
