import { getEmployeePermissions } from '../config/roles.js';

// ============================================
// PERMISSION AUTHORIZATION MIDDLEWARE
// ============================================

export const authorize = (...requiredPermissions) => {
  return (req, res, next) => {
    // ============================================
    // CHECK AUTHENTICATION
    // ============================================

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // ============================================
    // CHECK ACCOUNT STATUS
    // ============================================

    if (!req.user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Employee account is inactive',
      });
    }

    // ============================================
    // VALIDATE REQUIRED PERMISSIONS
    // ============================================

    if (
      requiredPermissions.length === 0 ||
      requiredPermissions.some(
        (permission) => typeof permission !== 'string' || !permission.trim(),
      )
    ) {
      return res.status(500).json({
        success: false,
        message: 'Invalid permission configuration',
      });
    }

    // ============================================
    // GET EFFECTIVE EMPLOYEE PERMISSIONS
    // ============================================

    const permissions = getEmployeePermissions(req.user);

    // ============================================
    // CHECK REQUIRED PERMISSIONS
    // ============================================

    const allowed = requiredPermissions.every((permission) =>
      permissions.includes(permission),
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
      });
    }

    next();
  };
};
