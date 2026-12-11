
import { getRolePermissions } from "../config/roles.js";

export const authorize = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const permissions = getRolePermissions(req.user.role);

    const allowed = requiredPermissions.every(
      (permission) => permissions.includes(permission)
    );

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }

    next();
  };
};
