import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import MongoStore from "connect-mongo";
import dotenv from "dotenv";

import { createApp } from "./app.js";
import { ROOT_DIR } from "./config/paths.js";
import Farmer from "./models/Farmer.js";
import Payment from "./models/Payment.js";
import { refreshOverdue } from "./services/repayments.js";
import { activateFullyFunded } from "./services/funding.js";
import { adminFromEnv } from "./services/adminAccount.js";
import { usingCloudinary } from "./services/kycStorage.js";

dotenv.config();

const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;
const SESSION_SECRET = process.env.SESSION_SECRET;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const PRODUCTION = process.env.NODE_ENV === "production";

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

if (PRODUCTION && SESSION_SECRET.length < 32) {
  console.error("❌ SESSION_SECRET is too short for production (use at least 32 random characters).");
  process.exit(1);
}

if (PRODUCTION && !usingCloudinary()) {
  console.warn(
    "⚠️  CLOUDINARY_URL is not set: KYC documents will be saved on this server's disk, " +
      "which most cloud hosts wipe on every deploy."
  );
}

/*
|--------------------------------------------------------------------------
| ONE-OFF DATA FIX-UPS AND BACKGROUND JOBS
|--------------------------------------------------------------------------
*/
const runFixUps = () => {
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
};

// Flag installments that have gone past their due date, now and hourly,
// and pay out any fully funded loan whose activation was interrupted
const startJobs = () => {
  const run = () => {
    refreshOverdue().catch((err) => console.error("Overdue check failed:", err.message));
    activateFullyFunded().catch((err) => console.error("Activation sweep failed:", err.message));
  };
  run();
  setInterval(run, 60 * 60 * 1000).unref();
};

/*
|--------------------------------------------------------------------------
| START
|--------------------------------------------------------------------------
| Connect to MongoDB first. If that fails the process exits, so the host
| restarts it (and a new deploy never goes live without a database).
*/
const start = async () => {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 15000 });
  } catch (err) {
    console.error("❌ MongoDB Connection Failed:", err.message);
    process.exit(1);
  }
  console.log("✅ MongoDB Connected");
  console.log("Database:", mongoose.connection.name);

  const admin = await adminFromEnv();
  if (admin.message) (admin.status === "refused" ? console.error : console.log)(admin.message);

  runFixUps();
  startJobs();

  // In production the same server hands out the built React app
  let clientDir = null;
  if (PRODUCTION) {
    clientDir = path.join(ROOT_DIR, "dist");
    if (!fs.existsSync(path.join(clientDir, "index.html"))) {
      console.error("❌ dist/index.html not found. Run `npm run build` before `npm start`.");
      process.exit(1);
    }
  }

  const app = createApp({
    sessionSecret: SESSION_SECRET,
    sessionStore: MongoStore.create({ mongoUrl: MONGO_URI }),
    clientOrigin: CLIENT_ORIGIN,
    behindProxy: PRODUCTION,
    // COOKIE_SECURE=false lets you try a production build on http://localhost
    secureCookies: PRODUCTION && process.env.COOKIE_SECURE !== "false",
    clientDir
  });

  const server = app.listen(PORT, () => {
    console.log(`🚀 Backend running on http://localhost:${PORT}`);
  });

  // Hosts send SIGTERM before replacing the server on each deploy: finish
  // the requests in flight (a repayment, say), then close the database.
  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`);
    setTimeout(() => process.exit(1), 10000).unref();
    server.close(async () => {
      await mongoose.disconnect().catch(() => {});
      process.exit(0);
    });
  };
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
};

start();
