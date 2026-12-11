import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';


import authRoutes from "./Routes/auth.routes.js";
import userRoutes from "./Routes/user.routes.js";
import errorHandler from "./middlewares/error.middleware.js";



const app = express();

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  }),
);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Cookies
app.use(cookieParser());

// Logger
app.use(morgan('dev'));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Loan Management API is running',
    timestamp: new Date().toISOString(),
  });
});


// Authentication
app.use("/api/auth", authRoutes);

// Employee management
app.use("/api/users", userRoutes);


// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Error handler must be last
app.use(errorHandler);

export default app;
