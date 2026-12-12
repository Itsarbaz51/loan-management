import * as authService from "../services/auth.service.js";

// ============================================
// COOKIE CONFIGURATION
// ============================================

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,

  secure:
    isProduction ||
    process.env.COOKIE_SECURE === "true",

  sameSite: "strict",

  path: "/",
};

// ============================================
// SET ACCESS TOKEN COOKIE
// ============================================

const setAuthCookie = (res, token) => {
  res.cookie("accessToken", token, {
    ...cookieOptions,

    maxAge: 24 * 60 * 60 * 1000,
  });
};

// ============================================
// LOGIN
// ============================================

export const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);

    // Save JWT token in HttpOnly Cookie
    setAuthCookie(res, result.accessToken);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// LOGOUT
// ============================================

export const logout = (req, res, next) => {
  try {
    // Clear access token cookie
    res.clearCookie("accessToken", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// GET LOGGED-IN USER
// ============================================

export const getProfile = (req, res) => {
  return res.status(200).json({
    success: true,
    user: authService.formatUser(req.user),
  });
};