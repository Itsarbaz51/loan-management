import express from 'express';

import {
  login,
  refresh,
  logout,
  getProfile,
} from '../controllers/auth.controller.js';

import { protect } from '../middlewares/auth.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import { loginSchema } from '../Validations/auth.validation.js';

const router = express.Router();

router.post('/login', validate(loginSchema), login);

router.post('/refresh', refresh);

router.post('/logout', protect, logout);

router.get('/me', protect, getProfile);

export default router;
