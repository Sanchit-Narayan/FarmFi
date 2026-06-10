import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";
import dotenv from "dotenv";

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

/*
|--------------------------------------------------------------------------
| DEBUG
|--------------------------------------------------------------------------
*/
console.log("==========");
console.log("Mongo URI:");
console.log(MONGO_URI);
console.log("==========");

/*
|--------------------------------------------------------------------------
| MIDDLEWARE
|--------------------------------------------------------------------------
*/
app.use(
  cors({
    origin: "http://localhost:5173",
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
      "✅ MongoDB Atlas Connected"
    );

    console.log(
      "Database:",
      mongoose.connection.name
    );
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
    secret:
      process.env.SESSION_SECRET,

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
    next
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