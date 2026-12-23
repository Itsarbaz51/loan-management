import express from 'express';

import {
  createEmployee,
  editEmployee,
  getEmployees,
  getAvailablePermissions,
  getAssignedPermissions,
  updateEmployeePermissions,
  resetEmployeePermissions,
} from '../controllers/employee.controller.js';

import { protect } from '../middlewares/auth.middleware.js';

import { authorize } from '../middlewares/permission.middleware.js';

import validate from '../middlewares/validate.middleware.js';

import {
  createEmployeeSchema,
  editEmployeeSchema,
  updateEmployeePermissionsSchema,
} from '../Validations/employee.validation.js';

import { ROLES } from '../config/roles.js';

const router = express.Router();


router.use(protect);


const adminOnly = (req, res, next) => {
  if (
    !req.user ||
    req.user.role !== ROLES.ADMIN ||
    req.user.isActive === false
  ) {
    return res.status(403).json({
      success: false,
      message: 'Only administrators can manage permissions',
    });
  }

  next();
};

router.post(
  '/',
  authorize('users:create'),
  validate(createEmployeeSchema),
  createEmployee,
);

router.get('/', authorize('users:read'), getEmployees);


router.get(
  '/permissions',
  adminOnly,
  authorize('roles:manage'),
  getAvailablePermissions,
);



router.get(
  '/:id/permissions',
  adminOnly,
  authorize('roles:manage'),
  getAssignedPermissions,
);


router.put(
  '/:id/permissions',
  adminOnly,
  authorize('roles:manage'),
  validate(updateEmployeePermissionsSchema),
  updateEmployeePermissions,
);


router.delete(
  '/:id/permissions',
  adminOnly,
  authorize('roles:manage'),
  resetEmployeePermissions,
);

router.patch(
  '/:id',
  authorize('users:update'),
  validate(editEmployeeSchema),
  editEmployee,
);

export default router;
