
import * as authService from "../services/auth.service.js";

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.COOKIE_SECURE === "true",
  sameSite: "strict",
  path: "/api/auth",
};

const setRefreshCookie = (res, token) => {
  res.cookie("refreshToken", token, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      message: "Login successful",
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const result = await authService.refresh(
      req.cookies.refreshToken
    );

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (error) {
    res.clearCookie("refreshToken", cookieOptions);
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    await authService.logout(req.user._id);

    res.clearCookie("refreshToken", cookieOptions);

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = (req, res) => {
  res.status(200).json({
    success: true,
    user: authService.formatUser(req.user),
  });
};
