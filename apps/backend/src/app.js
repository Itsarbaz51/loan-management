import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import routes from "./Routes/index.js";

import errorHandler from "./middlewares/error.middleware.js";

import { httpExceptionFilter } from "./middlewares/httpExceptionFilter.middleware.js";

import { httpResponseFilter } from "./middlewares/httpResponseFilter.middleware.js";

const app = express();

// ============================================
// ENVIRONMENT CONFIGURATION
// ============================================

const isProduction = process.env.NODE_ENV === "production";

const allowedOrigins = (
  process.env.FRONTEND_URL || "http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// ============================================
// TRUST PROXY
// ============================================

app.set("trust proxy", isProduction ? 1 : false);

// ============================================
// SECURITY
// ============================================

app.disable("x-powered-by");

app.use(helmet());

// ============================================
// CORS CONFIGURATION
// ============================================

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow Postman and server-to-server requests
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      const error = new Error("Origin not allowed by CORS");

      error.statusCode = 403;

      return callback(error);
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "Accept",
    ],
  })
);

// ============================================
// LOGGER
// ============================================

app.use(morgan(isProduction ? "combined" : "dev"));

// ============================================
// RESPONSE FILTER
// ============================================

app.use(httpResponseFilter);

// ============================================
// BODY PARSER
// ============================================

app.use(
  express.json({
    limit: "50mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "50mb",
  })
);

// ============================================
// COOKIE PARSER
// ============================================

app.use(cookieParser());

// ============================================
// CSRF ORIGIN PROTECTION
// ============================================

app.use((req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;

  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({
      success: false,
      message: "Request origin not allowed",
    });
  }

  next();
});

// ============================================
// HEALTH CHECK
// ============================================

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Loan Management API is running",
    timestamp: new Date().toISOString(),
  });
});

// ============================================
// API ROUTES
// ============================================

app.use("/api", routes);

// ============================================
// 404 ROUTE HANDLER
// ============================================

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ============================================
// HTTP EXCEPTION FILTER
// ============================================

app.use(httpExceptionFilter);

// ============================================
// GLOBAL ERROR HANDLER
// ============================================

app.use(errorHandler);

export default app;