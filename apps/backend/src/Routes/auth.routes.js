import express from "express";

import {
  login,
  logout,
  getProfile,
} from "../controllers/auth.controller.js";

import { protect } from "../middlewares/auth.middleware.js";

import validate from "../middlewares/validate.middleware.js";

import { loginSchema } from "../Validations/auth.validation.js";

const router = express.Router();

// ============================================
// AUTH ROUTES
// ============================================

// Login
router.post(
  "/login",
  validate(loginSchema),
  login
);

// Logout
router.post("/logout", logout);

// Get logged-in employee
router.get("/me", protect, getProfile);

export default router;