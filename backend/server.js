import mongoose from "mongoose";
import MongoStore from "connect-mongo";
import dotenv from "dotenv";

import { createApp } from "./app.js";
import Farmer from "./models/Farmer.js";
import Payment from "./models/Payment.js";
import { refreshOverdue } from "./services/repayments.js";
import { activateFullyFunded } from "./services/funding.js";

dotenv.config();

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
| ONE-OFF DATA FIX-UPS AND BACKGROUND JOBS
|--------------------------------------------------------------------------
*/
const onConnected = () => {
  console.log("✅ MongoDB Connected");
  console.log("Database:", mongoose.connection.name);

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
  // and pay out any fully funded loan whose activation was interrupted
  const flagOverdue = () => {
    refreshOverdue().catch((err) => console.error("Overdue check failed:", err.message));
    activateFullyFunded().catch((err) => console.error("Activation sweep failed:", err.message));
  };
  flagOverdue();
  setInterval(flagOverdue, 60 * 60 * 1000).unref();
};

mongoose
  .connect(MONGO_URI)
  .then(onConnected)
  .catch((err) => {
    console.log("❌ MongoDB Connection Failed");
    console.log(err.message);
  });

const app = createApp({
  sessionSecret: SESSION_SECRET,
  sessionStore: MongoStore.create({ mongoUrl: MONGO_URI }),
  clientOrigin: CLIENT_ORIGIN
});

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
