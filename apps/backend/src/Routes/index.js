import express from 'express';

import authRoutes from './auth.routes.js';
import employeeRoutes from './employee.routes.js';
import loanProductRoutes from './loanProduct.routes.js';
import customerRoutes from './customer.routes.js';
import loanApplicationRoutes from "./loanApplication.routes.js"

const router = express.Router();


router.use('/auth', authRoutes);

router.use('/employees', employeeRoutes);

router.use('/loan-products', loanProductRoutes);

router.use("/customers", customerRoutes);

router.use('/loan-application', loanApplicationRoutes);

export default router;
