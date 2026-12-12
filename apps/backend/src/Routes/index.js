import express from 'express';

import authRoutes from './auth.routes.js';
import employeeRoutes from './employee.routes.js';
import loanProductRoutes from './loanProduct.routes.js';

const router = express.Router();

// Authentication Routes
router.use('/auth', authRoutes);

// Employee Management Routes
router.use('/employees', employeeRoutes);

// Loan Products Routes
router.use('/loan-products', loanProductRoutes);

export default router;
