import jwt from 'jsonwebtoken';
import crypto from 'crypto';

export const generateTokens = (user) => {
  const accessToken = jwt.sign(
    {
      sub: user._id.toString(),
      type: 'access',
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES || '15m',
    },
  );

  const refreshToken = jwt.sign(
    {
      sub: user._id.toString(),
      type: 'refresh',
      jti: crypto.randomUUID(),
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES || '7d',
    },
  );

  return { accessToken, refreshToken };
};
