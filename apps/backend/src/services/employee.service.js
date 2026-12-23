import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import mongoose from 'mongoose';

import Employee from '../Model/employee.model.js';

import {
  getRolePermissions,
  getAllPermissions,
  getEmployeePermissions,
  isValidPermission,
  ROLES,
} from '../config/roles.js';

// ==========================================
// HELPERS
// ==========================================

const createError = (message, statusCode) => {
  return Object.assign(new Error(message), {
    statusCode,
  });
};

const validateEmployeeId = (employeeId) => {
  if (!mongoose.isValidObjectId(employeeId)) {
    throw createError('Invalid employee ID', 400);
  }
};

const formatEmployee = (employee) => {
  return {
    id: employee._id,
    employeeId: employee.employeeId,
    name: employee.name,
    email: employee.email,
    phone: employee.phone,
    role: employee.role,
    permissions: getEmployeePermissions(employee),
    isActive: employee.isActive,
  };
};

const findManageableEmployee = async (employeeId) => {
  validateEmployeeId(employeeId);

  const employee = await Employee.findById(employeeId);

  if (!employee) {
    throw createError('Employee not found', 404);
  }

  if (employee.role === ROLES.ADMIN) {
    throw createError('Admin cannot be updated through employee API', 403);
  }

  return employee;
};

// ==========================================
// CREATE EMPLOYEE
// ==========================================

export const createEmployee = async (data, adminId) => {
  const email = data.email.toLowerCase();

  const existingEmployee = await Employee.findOne({
    email,
  });

  if (existingEmployee) {
    throw createError('Employee email already exists', 409);
  }

  if (data.role === ROLES.ADMIN) {
    throw createError('Admin cannot be created through employee API', 403);
  }

  const password = await bcrypt.hash(data.password, 12);

  const employeeId = `EMP${crypto
    .randomUUID()
    .replaceAll('-', '')
    .slice(0, 10)
    .toUpperCase()}`;

  const employee = await Employee.create({
    employeeId,
    name: data.name,
    email,
    phone: data.phone,
    password,
    role: data.role,

    // Use default role permissions initially
    permissions: null,

    createdBy: adminId,
  });

  return formatEmployee(employee);
};

// ==========================================
// GET EMPLOYEES
// ==========================================

export const getEmployees = async () => {
  const employees = await Employee.find({
    role: { $ne: ROLES.ADMIN },
  })
    .select('-password -refreshTokenEncrypted')
    .sort({ createdAt: -1 })
    .lean();

  return employees.map((employee) => ({
    ...employee,
    permissions: getEmployeePermissions(employee),
  }));
};

// ==========================================
// EDIT EMPLOYEE
// ==========================================

export const editEmployee = async (employeeId, data) => {
  const employee = await findManageableEmployee(employeeId);

  if (data.role === ROLES.ADMIN) {
    throw createError('Employee cannot be assigned the Admin role', 403);
  }

  if (data.email) {
    const existingEmployee = await Employee.findOne({
      email: data.email.toLowerCase(),
      _id: { $ne: employeeId },
    });

    if (existingEmployee) {
      throw createError('Email is already in use', 409);
    }

    employee.email = data.email.toLowerCase();
  }

  if (data.name !== undefined) {
    employee.name = data.name;
  }

  if (data.phone !== undefined) {
    employee.phone = data.phone;
  }

  // Reset custom permissions only if role changes

  if (data.role !== undefined && data.role !== employee.role) {
    employee.role = data.role;
    employee.permissions = null;
  }

  if (data.password) {
    employee.password = await bcrypt.hash(data.password, 12);
  }

  if (data.isActive !== undefined) {
    employee.isActive = data.isActive;
  }

  await employee.save();

  return formatEmployee(employee);
};

// ==========================================
// GET ALL AVAILABLE PERMISSIONS
// ==========================================

export const getAvailablePermissions = async () => {
  return getAllPermissions();
};

// ==========================================
// GET EMPLOYEE ASSIGNED PERMISSIONS
// ==========================================

export const getAssignedPermissions = async (employeeId) => {
  const employee = await findManageableEmployee(employeeId);

  // Return configured permissions even if inactive.
  // Inactive employees still cannot access APIs.

  const permissions = getEmployeePermissions({
    role: employee.role,
    permissions: employee.permissions,
    isActive: true,
  });

  return {
    employeeId: employee._id,
    name: employee.name,
    role: employee.role,

    permissions,

    defaultPermissions: getRolePermissions(employee.role),

    isCustom: Array.isArray(employee.permissions),
  };
};

// ==========================================
// UPDATE EMPLOYEE PERMISSIONS
// ==========================================

export const updateEmployeePermissions = async (employeeId, permissions) => {
  const employee = await findManageableEmployee(employeeId);

  if (!Array.isArray(permissions)) {
    throw createError('Permissions must be an array', 400);
  }

  const uniquePermissions = [...new Set(permissions)];

  const invalidPermissions = uniquePermissions.filter(
    (permission) => !isValidPermission(permission),
  );

  if (invalidPermissions.length > 0) {
    throw createError(
      `Invalid permissions: ${invalidPermissions.join(', ')}`,
      400,
    );
  }

  // Replace the entire custom permission list.
  // Unchecked permissions are revoked.

  employee.permissions = uniquePermissions;

  await employee.save();

  return {
    employeeId: employee._id,
    name: employee.name,
    role: employee.role,
    permissions: employee.permissions,
    isCustom: true,
  };
};

// ==========================================
// RESET TO DEFAULT ROLE PERMISSIONS
// ==========================================

export const resetEmployeePermissions = async (employeeId) => {
  const employee = await findManageableEmployee(employeeId);

  employee.permissions = null;

  await employee.save();

  return {
    employeeId: employee._id,
    name: employee.name,
    role: employee.role,
    permissions: getRolePermissions(employee.role),
    isCustom: false,
  };
};
