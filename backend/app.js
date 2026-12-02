import express from "express";
import path from "node:path";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import session from "express-session";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import farmerRoutes from "./routes/farmerRoutes.js";
import kycRoutes from "./routes/kycRoutes.js";
import lenderRoutes from "./routes/lenderRoutes.js";
import loanRoutes from "./routes/loanRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import walletRoutes from "./routes/walletRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";

/*
|--------------------------------------------------------------------------
| EXPRESS APP
|--------------------------------------------------------------------------
| Builds the app without connecting to MongoDB or listening on a port, so
| server.js can start it and the API tests can drive it directly.
|
| Production options:
|   behindProxy   - trust the host's HTTPS proxy (Render) for IPs and
|                   secure cookies
|   secureCookies - only send the session cookie over HTTPS
|   clientDir     - serve the built React app (dist/) from the same URL
*/
export const createApp = ({
  sessionSecret,
  sessionStore,
  clientOrigin,
  behindProxy = false,
  secureCookies = false,
  clientDir = null
}) => {
  const app = express();

  // Render terminates HTTPS and forwards the request; without this Express
  // thinks every request is plain HTTP and refuses to set a secure cookie
  if (behindProxy) app.set("trust proxy", 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "default-src": ["'self'"],
          "script-src": ["'self'"],
          // React sets inline style attributes; fonts come from Google Fonts
          "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          "font-src": ["'self'", "https://fonts.gstatic.com"],
          "img-src": ["'self'", "data:", "blob:"],
          "connect-src": ["'self'"],
          "object-src": ["'none'"],
          "frame-ancestors": ["'self'"],
          "upgrade-insecure-requests": secureCookies ? [] : null
        }
      }
    })
  );
  app.use(cors({ origin: clientOrigin, credentials: true }));
  app.use(express.json());

  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: sessionStore,
      cookie: {
        httpOnly: true,
        secure: secureCookies,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60 * 24 // 24 hours
      }
    })
  );

  // Slow down password guessing: failed logins and signups per IP
  const tooMany = (what) => ({
    success: false,
    message: `Too many ${what}. Please wait a few minutes and try again.`
  });
  app.use(
    "/api/auth/login",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 10,
      skipSuccessfulRequests: true,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: tooMany("login attempts")
    })
  );
  app.use(
    "/api/auth/register",
    rateLimit({
      windowMs: 60 * 60 * 1000,
      limit: 20,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: tooMany("sign-ups from this network")
    })
  );

  // Used by Render's health check: healthy only when MongoDB is connected
  app.get("/api/health", (req, res) => {
    const up = mongoose.connection.readyState === 1;
    res.status(up ? 200 : 503).json({
      success: up,
      database: up ? "connected" : "disconnected"
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/farmers", farmerRoutes);
  app.use("/api/kyc", kycRoutes);
  app.use("/api/lenders", lenderRoutes);
  app.use("/api/loans", loanRoutes);
  app.use("/api/payments", paymentRoutes);
  app.use("/api/wallet", walletRoutes);
  app.use("/api/transactions", transactionRoutes);

  if (clientDir) {
    // The built React app. Hashed files under /assets never change, so the
    // browser may cache them for a year; index.html must always be fresh.
    const indexFile = path.join(clientDir, "index.html");
    app.use(
      express.static(clientDir, {
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          }
        }
      })
    );
    // Any other page (/farmer-dashboard, /loan-requests...) is a React route
    app.use((req, res, next) => {
      if (!["GET", "HEAD"].includes(req.method) || req.path.startsWith("/api")) return next();
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(indexFile);
    });
  } else {
    // Development: Vite serves the frontend, so / just says the API is up
    app.get("/", (req, res) => {
      res.status(200).json({
        success: true,
        message: "🚀 FarmFi Backend Running",
        database: mongoose.connection.name
      });
    });
  }

  app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
  });

  // Express needs all four arguments to treat this as an error handler
  app.use((err, req, res, _next) => {
    console.error(err);
    // Malformed JSON bodies are the client's mistake, not a server error
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ success: false, message: "Request body is not valid JSON" });
    }
    res.status(500).json({ success: false, message: "Internal Server Error" });
  });

  return app;
};
