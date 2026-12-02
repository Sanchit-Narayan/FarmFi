import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import dotenv from "dotenv";
import Farmer from "./models/Farmer.js";
import Payment from "./models/Payment.js";
import { refreshOverdue } from "./services/repayments.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import farmerRoutes from "./routes/farmerRoutes.js";
import kycRoutes from "./routes/kycRoutes.js";
import lenderRoutes from "./routes/lenderRoutes.js";
import loanRoutes from "./routes/loanRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import walletRoutes from "./routes/walletRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";


// Load Environment Variables
dotenv.config();

const app = express();

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;

const SESSION_SECRET = process.env.SESSION_SECRET;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

// Fail fast with a clear message instead of crashing later
const missing = [];
if (!MONGO_URI) missing.push("MONGO_URI");
if (!SESSION_SECRET) missing.push("SESSION_SECRET");
if (missing.length) {
  console.error(
    `❌ Missing environment variable(s): ${missing.join(", ")}. ` +
      "Copy .env.example to .env and fill them in."
  );
  process.exit(1);
}

/*
|--------------------------------------------------------------------------
| MIDDLEWARE
|--------------------------------------------------------------------------
*/
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true
  })
);

app.use(express.json());

/*
|--------------------------------------------------------------------------
| DATABASE CONNECTION
|--------------------------------------------------------------------------
*/
mongoose
  .connect(MONGO_URI)
  .then(() => {

    console.log(
      "✅ MongoDB Connected"
    );

    console.log(
      "Database:",
      mongoose.connection.name
    );

    // Accounts created before KYC uploads existed were marked "Pending"
    // with no documents; they have not actually submitted anything.
    Farmer.updateMany(
      { kycStatus: "Pending", "kycDocuments.0": { $exists: false } },
      { $set: { kycStatus: "Not Submitted" } }
    )
      .then((r) => {
        if (r.modifiedCount) {
          console.log(`Reset KYC to "Not Submitted" for ${r.modifiedCount} farmer(s) with no documents`);
        }
      })
      .catch((err) => console.error("KYC status cleanup failed:", err.message));

    // Installments paid before Phase 4 were stored as "Success"
    Payment.updateMany({ status: "Success" }, { $set: { status: "Paid" } }).catch((err) =>
      console.error("Payment status cleanup failed:", err.message)
    );

    // Flag installments that have gone past their due date, now and hourly
    const flagOverdue = () =>
      refreshOverdue().catch((err) => console.error("Overdue check failed:", err.message));
    flagOverdue();
    setInterval(flagOverdue, 60 * 60 * 1000).unref();
  })
  .catch((err) => {

    console.log(
      "❌ MongoDB Connection Failed"
    );

    console.log(err.message);
  });

/*
|--------------------------------------------------------------------------
| SESSION CONFIGURATION
|--------------------------------------------------------------------------
*/
app.use(
  session({
    secret: SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store:
      MongoStore.create({
        mongoUrl: MONGO_URI
      }),

    cookie: {
      httpOnly: true,

      secure: false,

      maxAge:
        1000 *
        60 *
        60 *
        24 // 24 Hours
    }
  })
);

/*
|--------------------------------------------------------------------------
| API ROUTES
|--------------------------------------------------------------------------
*/

// Authentication
app.use(
  "/api/auth",
  authRoutes
);

// Dashboard
app.use(
  "/api/dashboard",
  dashboardRoutes
);

// Farmers
app.use(
  "/api/farmers",
  farmerRoutes
);

// KYC
app.use(
  "/api/kyc",
  kycRoutes
);

// Lenders
app.use(
  "/api/lenders",
  lenderRoutes
);

// Loans
app.use(
  "/api/loans",
  loanRoutes
);

// Payments
app.use(
  "/api/payments",
  paymentRoutes
);

// Wallet
app.use(
  "/api/wallet",
  walletRoutes
);

// Transactions
app.use(
  "/api/transactions",
  transactionRoutes
);

/*
|--------------------------------------------------------------------------
| HEALTH CHECK
|--------------------------------------------------------------------------
*/
app.get(
  "/",
  (req, res) => {

    res.status(200).json({
      success: true,
      message:
        "🚀 FarmFi Backend Running",
      database:
        mongoose.connection.name
    });
  }
);

/*
|--------------------------------------------------------------------------
| 404 HANDLER
|--------------------------------------------------------------------------
*/
app.use((req, res) => {

  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

/*
|--------------------------------------------------------------------------
| GLOBAL ERROR HANDLER
|--------------------------------------------------------------------------
*/
app.use(
  (
    err,
    req,
    res,
    _next // Express needs all four arguments to treat this as an error handler
  ) => {

    console.error(err);

    res.status(500).json({
      success: false,
      message:
        "Internal Server Error"
    });
  }
);

/*
|--------------------------------------------------------------------------
| START SERVER
|--------------------------------------------------------------------------
*/
app.listen(
  PORT,
  () => {

    console.log(
      `🚀 Backend running on http://localhost:${PORT}`
    );
  }
);