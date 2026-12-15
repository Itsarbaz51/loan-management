import express from 'express';

import {
  createCustomer,
  getCustomers,
  getCustomerById,
  editCustomer,
  updateCustomerStatus,
  deleteCustomer,
} from '../controllers/customer.controller.js';

import { protect } from '../middlewares/auth.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import { customerUpload } from '../middlewares/customerUpload.middleware.js';

import { getRolePermissions, ROLES } from '../config/roles.js';
import {
  createCustomerSchema,
  editCustomerSchema,
  getCustomerSchema,
  customerListSchema,
  customerStatusSchema,
} from '../Validations/customer.validation.js';

import { ApiError } from '../lib/ApiError.js';

const router = express.Router();

const authorize = (permission) => (req, res, next) => {
  const permissions = getRolePermissions(req.user.role);

  if (req.user.role === ROLES.ADMIN || permissions.includes(permission)) {
    return next();
  }

  return next(
    ApiError.forbidden('You do not have permission to perform this action'),
  );
};

router.use(protect);

// CREATE CUSTOMER
router.post(
  '/',
  authorize('customers:create'),
  customerUpload,
  validate(createCustomerSchema),
  createCustomer,
);

// GET ALL CUSTOMERS
router.get(
  '/',
  authorize('customers:read'),
  validate(customerListSchema),
  getCustomers,
);

// GET CUSTOMER BY ID
router.get(
  '/:id',
  authorize('customers:read'),
  validate(getCustomerSchema),
  getCustomerById,
);

// UPDATE CUSTOMER
router.patch(
  '/:id',
  authorize('customers:update'),
  customerUpload,
  validate(editCustomerSchema),
  editCustomer,
);

// ACTIVATE / DEACTIVATE
router.patch(
  '/:id/status',
  authorize('customers:deactivate'),
  validate(customerStatusSchema),
  updateCustomerStatus,
);

// DELETE CUSTOMER - ADMIN ONLY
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
