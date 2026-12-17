import express from 'express';

import {
  createCustomer,
  getCustomers,
  getCustomerById,
  editCustomer,
  updateCustomerStatus,
  deleteCustomer,
  verifyCustomerKyc,
  verifyCustomerDocument,
} from '../controllers/customer.controller.js';

import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/permission.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import { customerUpload } from '../middlewares/customerUpload.middleware.js';

import { ROLES } from '../config/roles.js';

import {
  createCustomerSchema,
  editCustomerSchema,
  getCustomerSchema,
  customerListSchema,
  customerStatusSchema,
  verifyKycSchema,
  verifyCustomerDocumentSchema,
} from '../Validations/customer.validation.js';

import { ApiError } from '../lib/ApiError.js';

const router = express.Router();


router.use(protect);


router.post(
  '/',
  authorize('customers:create'),
  customerUpload,
  validate(createCustomerSchema),
  createCustomer,
);

router.get(
  '/',
  authorize('customers:read'),
  validate(customerListSchema),
  getCustomers,
);


router.patch(
  '/:id/kyc',
  authorize('verification:perform'),
  validate(verifyKycSchema),
  verifyCustomerKyc,
);


router.patch(
  '/:id/documents/verify',
  authorize('verification:perform'),
  validate(verifyCustomerDocumentSchema),
  verifyCustomerDocument,
);


router.get(
  '/:id',
  authorize('customers:read'),
  validate(getCustomerSchema),
  getCustomerById,
);

router.patch(
  '/:id',
  authorize('customers:update'),
  customerUpload,
  validate(editCustomerSchema),
  editCustomer,
);


router.patch(
  '/:id/status',
  authorize('customers:update'),
  validate(customerStatusSchema),
  updateCustomerStatus,
);


router.delete(
  '/:id',
  (req, res, next) => {
    if (req.user.role !== ROLES.ADMIN) {
      return next(ApiError.forbidden('Only Admin can delete customer records'));
    }

    next();
  },
  validate(getCustomerSchema),
  deleteCustomer,
);

export default router;
