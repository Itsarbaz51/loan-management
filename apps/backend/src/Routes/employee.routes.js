
import express from 'express';

import {
  createEmployee,
  editEmployee,
  getEmployees,
} from '../controllers/employee.controller.js';

import { protect } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/permission.middleware.js';
import validate from '../middlewares/validate.middleware.js';

import {
  createEmployeeSchema,
  editEmployeeSchema,
} from '../Validations/employee.validation.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorize('users:create'),
  validate(createEmployeeSchema),
  createEmployee
);

router.get(
  '/',
  authorize('users:read'),
  getEmployees
);

router.patch(
  '/:id',
  authorize('users:update'),
  validate(editEmployeeSchema),
  editEmployee
);

export default router;
