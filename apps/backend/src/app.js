import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';


import authRoutes from "./Routes/auth.routes.js";
import employeeRoutes from './employee.routes.js';
import errorHandler from "./middlewares/error.middleware.js";
import { httpExceptionFilter } from './middlewares/httpExceptionFilter.middleware.js';
import { httpResponseFilter } from './middlewares/httpResponseFilter.middleware.js';



const app = express();

// Security
app.use(helmet());

// CORS
app.use(cors({ origin: true, credentials: true }));

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
} else {
  app.set('trust proxy', false);
}
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cookieParser());
app.use(helmet());


app.use(httpResponseFilter);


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
app.use("/api/users", employeeRoutes);


// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use(httpExceptionFilter);

// Error handler must be last
app.use(errorHandler);

export default app;
