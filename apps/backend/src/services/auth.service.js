import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

import User from '../Model/employee.model.js';

import { getEmployeePermissions } from '../config/roles.js';

// ============================================
// AUTH ERROR
// ============================================

const authError = (message) =>
  Object.assign(new Error(message), {
    statusCode: 401,
  });

// ============================================
// FORMAT USER
// ============================================

export const formatUser = (user) => ({
  id: user._id,
  employeeId: user.employeeId,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,

  // Return actual employee permissions
  permissions: getEmployeePermissions(user),
});

// ============================================
// GENERATE ACCESS TOKEN
// ============================================

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      type: 'access',
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: '24h',
      algorithm: 'HS256',
    },
  );
};

// ============================================
// LOGIN
// ============================================

export const login = async ({ identifier, email, password }) => {
  // Backward compatibility

  const loginIdentifier = (identifier || email || '').trim();

  if (!loginIdentifier || !password) {
    throw authError('Email/Phone and password are required');
  }

  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginIdentifier);

  const user = await User.findOne({
    [isEmail ? 'email' : 'phone']: isEmail
      ? loginIdentifier.toLowerCase()
      : loginIdentifier,
  }).select('+password');

  if (!user || !user.isActive) {
    throw authError('Invalid email/phone or password');
  }

  const matched = await bcrypt.compare(password, user.password);

  if (!matched) {
    throw authError('Invalid email/phone or password');
  }

  const accessToken = generateAccessToken(user);

  user.lastLoginAt = new Date();

  await user.save();

  return {
    user: formatUser(user),
    accessToken,
  };
};
