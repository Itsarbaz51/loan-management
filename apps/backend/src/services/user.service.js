import bcrypt from 'bcryptjs';
import crypto from 'crypto';

import User from '../Model/user.model.js';
import { getRolePermissions, ROLES } from '../config/roles.js';

export const createEmployee = async (data, adminId) => {
  const email = data.email.toLowerCase();

  const existing = await User.findOne({ email });

  if (existing) {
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

  const employeeId = `EMP-${crypto
    .randomUUID()
    .replaceAll('-', '')
    .slice(0, 10)
    .toUpperCase()}`;

  const user = await User.create({
    employeeId,
    name: data.name,
    email,
    phone: data.phone,
    password,
    role: data.role,
    createdBy: adminId,
  });

  return {
    id: user._id,
    employeeId: user.employeeId,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    permissions: getRolePermissions(user.role),
    isActive: user.isActive,
  };
};

export const getEmployees = async () => {
  return User.find()
    .select('-password -refreshTokenHash')
    .sort({ createdAt: -1 })
    .lean();
};

export const editEmployee = async (employeeId, data) => {
  const employee = await User.findById(employeeId);

  if (!employee) {
    throw Object.assign(new Error('Employee not found'), {
      statusCode: 404,
    });
  }

  if (employee.role === ROLES.ADMIN) {
    throw Object.assign(
      new Error('Admin cannot be updated through employee API'),
      {
        statusCode: 403,
      },
    );
  }

  if (data.role === ROLES.ADMIN) {
    throw Object.assign(
      new Error('Employee cannot be assigned the Admin role'),
      {
        statusCode: 403,
      },
    );
  }

  if (data.email) {
    const existing = await User.findOne({
      email: data.email.toLowerCase(),
      _id: { $ne: employeeId },
    });

    if (existing) {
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
