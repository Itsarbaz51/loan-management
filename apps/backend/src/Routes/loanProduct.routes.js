import express from 'express';

import {
  createLoanProduct,
  getLoanProducts,
  getLoanProductById,
  editLoanProduct,
  updateLoanProductStatus,
} from '../controllers/loanProduct.controller.js';

import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/permission.middleware.js';
import validate from '../middlewares/validate.middleware.js';

import {
  createLoanProductSchema,
  editLoanProductSchema,
  loanProductStatusSchema,
} from '../Validations/loanProduct.validation.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorize('loanProducts:create'),
  validate(createLoanProductSchema),
  createLoanProduct,
);

router.get('/', authorize('loanProducts:read'), getLoanProducts);

router.get('/:id', authorize('loanProducts:read'), getLoanProductById);

router.patch(
  '/:id/status',
  authorize('loanProducts:update'),
  validate(loanProductStatusSchema),
  updateLoanProductStatus,
);

router.patch(
  '/:id',
  authorize('loanProducts:update'),
  validate(editLoanProductSchema),
  editLoanProduct,
);

export default router;
