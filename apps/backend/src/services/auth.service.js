import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

import User from '../Model/user.model.js';
import { getRolePermissions } from '../config/roles.js';
import {
  generateTokens,
  hashToken,
  safeCompareHash,
} from '../utils/token.utils.js';

const authError = (message) =>
  Object.assign(new Error(message), { statusCode: 401 });

export const formatUser = (user) => ({
  id: user._id,
  employeeId: user.employeeId,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  permissions: getRolePermissions(user.role),
});

export const login = async ({ email, password }) => {
  const user = await User.findOne({
    email: email.toLowerCase(),
  }).select('+password +refreshTokenHash');

  if (!user || !user.isActive) {
    throw authError('Invalid email or password');
  }

  const matched = await bcrypt.compare(password, user.password);

  if (!matched) {
    throw authError('Invalid email or password');
  }

  const tokens = generateTokens(user);

  user.refreshTokenHash = hashToken(tokens.refreshToken);
  user.lastLoginAt = new Date();

  await user.save();

  return {
    user: formatUser(user),
    ...tokens,
  };
};

export const refresh = async (token) => {
  if (!token) {
    throw authError('Refresh token required');
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw authError('Invalid or expired refresh token');
  }

  if (decoded.type !== 'refresh') {
    throw authError('Invalid refresh token');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');

  if (!user || !user.isActive) {
    throw authError('Session expired');
  }

  if (!safeCompareHash(user.refreshTokenHash, token)) {
    throw authError('Invalid or already used refresh token');
  }

  const tokens = generateTokens(user);
  const newHash = hashToken(tokens.refreshToken);
  const oldHash = user.refreshTokenHash;

  // Atomic rotation: only one request can consume
  // the current refresh token.
  const updated = await User.findOneAndUpdate(
    {
      _id: user._id,
      refreshTokenHash: oldHash,
      isActive: true,
    },
    {
      $set: {
        refreshTokenHash: newHash,
      },
    },
    {
      new: true,
    },
  );

  if (!updated) {
    throw authError('Session already rotated or revoked');
  }

  return {
    user: formatUser(updated),
    ...tokens,
  };
};

export const logout = async (userId) => {
  await User.findByIdAndUpdate(userId, {
    $set: {
      refreshTokenHash: null,
    },
  });

  return true;
};
