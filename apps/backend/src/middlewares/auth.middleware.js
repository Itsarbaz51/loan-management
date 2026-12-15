import jwt from 'jsonwebtoken';
import Employee from '../Model/employee.model.js';

// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.accessToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please login.',
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
        algorithms: ['HS256'],
      });
    } catch (error) {
      return res.status(401).json({
        success: false,
        message:
          error.name === 'TokenExpiredError'
            ? 'Session expired. Please login again.'
            : 'Invalid access token',
      });
    }

    if (decoded.type !== 'access' || !decoded.sub) {
      return res.status(401).json({
        success: false,
        message: 'Invalid access token',
      });
    }

    const employee = await Employee.findById(decoded.sub).select(
      '-password -refreshTokenEncrypted',
    );

    if (!employee || !employee.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account inactive or not found',
      });
    }

    req.user = employee;

    next();
  } catch (error) {
    next(error);
  }
};
