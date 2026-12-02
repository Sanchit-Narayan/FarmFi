/*
|--------------------------------------------------------------------------
| npm run create-admin
|--------------------------------------------------------------------------
| Creates the admin named by ADMIN_USERNAME / ADMIN_PASSWORD in the
| database at MONGO_URI, if it doesn't exist yet. The server does the same
| on start, so this is only needed when you'd rather not restart it.
*/
import mongoose from "mongoose";
import dotenv from "dotenv";
import { adminFromEnv } from "./services/adminAccount.js";

dotenv.config();

const main = async () => {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not set");
  if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD) {
    throw new Error("Set ADMIN_USERNAME and ADMIN_PASSWORD first");
  }
  await mongoose.connect(process.env.MONGO_URI);
  const result = await adminFromEnv();
  console.log(result.message);
  await mongoose.disconnect();
  if (result.status === "refused") process.exitCode = 1;
};

main().catch(async (err) => {
  console.error(`❌ ${err.message}`);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
