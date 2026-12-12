import jwt from "jsonwebtoken";
import User from "../Model/employee.model.js";

// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================

export const protect = async (req, res, next) => {
  try {
    // Get access token from HttpOnly Cookie
    const token = req.cookies?.accessToken;

    // Check token
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login.",
      });
    }

    // Verify JWT token
    let decoded;

    try {
      decoded = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET,
        {
          algorithms: ["HS256"],
        }
      );
    } catch (error) {
      return res.status(401).json({
        success: false,
        message:
          error.name === "TokenExpiredError"
            ? "Session expired. Please login again."
            : "Invalid access token",
      });
    }

    // Check token type
    if (decoded.type !== "access" || !decoded.sub) {
      return res.status(401).json({
        success: false,
        message: "Invalid access token",
      });
    }

    // Find employee in database
    const user = await User.findById(decoded.sub).select(
      "-password -refreshTokenHash"
    );

    // Check employee account
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Account inactive or not found",
      });
    }

    // Attach employee to request
    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};