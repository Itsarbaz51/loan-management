import bcrypt from 'bcryptjs';
import crypto from 'crypto';

import Employee from '../Model/employee.model.js';
import { getRolePermissions, ROLES } from '../config/roles.js';

export const createEmployee = async (data, adminId) => {
  const email = data.email.toLowerCase();

  const existingEmployee = await Employee.findOne({ email });

  if (existingEmployee) {
    throw Object.assign(new Error('Employee email already exists'), {
      statusCode: 409,
    });
  }

  if (data.role === ROLES.ADMIN) {
    throw Object.assign(
      new Error('Admin cannot be created through employee API'),
      { statusCode: 403 },
    );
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
    createdBy: adminId,
  });

  return {
    id: employee._id,
    employeeId: employee.employeeId,
    name: employee.name,
    email: employee.email,
    phone: employee.phone,
    role: employee.role,
    permissions: getRolePermissions(employee.role),
    isActive: employee.isActive,
  };
};

export const getEmployees = async () => {
  return Employee.find({
    role: { $ne: ROLES.ADMIN },
  })
    .select('-password -refreshTokenEncrypted')
    .sort({ createdAt: -1 })
    .lean();
};

export const editEmployee = async (employeeId, data) => {
  const employee = await Employee.findById(employeeId);

  if (!employee) {
    throw Object.assign(new Error('Employee not found'), {
      statusCode: 404,
    });
  }

  if (employee.role === ROLES.ADMIN) {
    throw Object.assign(
      new Error('Admin cannot be updated through employee API'),
      { statusCode: 403 },
    );
  }

  if (data.role === ROLES.ADMIN) {
    throw Object.assign(
      new Error('Employee cannot be assigned the Admin role'),
      { statusCode: 403 },
    );
  }

  if (data.email) {
    const existingEmployee = await Employee.findOne({
      email: data.email.toLowerCase(),
      _id: { $ne: employeeId },
    });

    if (existingEmployee) {
      throw Object.assign(new Error('Email is already in use'), {
        statusCode: 409,
      });
    }

    employee.email = data.email.toLowerCase();
  }

  if (data.name !== undefined) {
    employee.name = data.name;
  }

  if (data.phone !== undefined) {
    employee.phone = data.phone;
  }

  if (data.role !== undefined) {
    employee.role = data.role;
  }

  if (data.password) {
    employee.password = await bcrypt.hash(data.password, 12);
  }

  if (data.isActive !== undefined) {
    employee.isActive = data.isActive;
  }

  await employee.save();

  return {
    id: employee._id,
    employeeId: employee.employeeId,
    name: employee.name,
    email: employee.email,
    phone: employee.phone,
    role: employee.role,
    permissions: getRolePermissions(employee.role),
    isActive: employee.isActive,
  };
};
