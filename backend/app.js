import express from "express";
import mongoose from "mongoose";
import cors from "cors";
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
*/
export const createApp = ({ sessionSecret, sessionStore, clientOrigin }) => {
  const app = express();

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
        secure: false,
        maxAge: 1000 * 60 * 60 * 24 // 24 hours
      }
    })
  );

  app.use("/api/auth", authRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/farmers", farmerRoutes);
  app.use("/api/kyc", kycRoutes);
  app.use("/api/lenders", lenderRoutes);
  app.use("/api/loans", loanRoutes);
  app.use("/api/payments", paymentRoutes);
  app.use("/api/wallet", walletRoutes);
  app.use("/api/transactions", transactionRoutes);

  // Health check
  app.get("/", (req, res) => {
    res.status(200).json({
      success: true,
      message: "🚀 FarmFi Backend Running",
      database: mongoose.connection.name
    });
  });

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
