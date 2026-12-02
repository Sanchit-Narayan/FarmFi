import bcrypt from "bcryptjs";
import User from "../models/User.js";

/*
|--------------------------------------------------------------------------
| FIRST ADMIN ACCOUNT
|--------------------------------------------------------------------------
| Admins can't sign up through the API. On a fresh production database the
| first admin is created from ADMIN_USERNAME and ADMIN_PASSWORD, either at
| server start or with `npm run create-admin`.
|
| It only ever creates: an existing account is never changed, so leaving
| the variables set (or running it twice) is harmless.
*/
export const MIN_ADMIN_PASSWORD = 10;

export const ensureAdmin = async ({ username, password } = {}) => {
  username = username?.trim();
  if (!username || !password) return { status: "skipped" };

  if (password.length < MIN_ADMIN_PASSWORD) {
    return {
      status: "refused",
      message: `ADMIN_PASSWORD must be at least ${MIN_ADMIN_PASSWORD} characters. No admin was created.`
    };
  }

  const existing = await User.findOne({ username });
  if (existing) {
    return existing.role === "Admin"
      ? { status: "exists", message: `Admin "${username}" already exists. Nothing changed.` }
      : {
          status: "refused",
          message: `"${username}" is already a ${existing.role} account. Pick another ADMIN_USERNAME.`
        };
  }

  try {
    await User.create({ username, password: await bcrypt.hash(password, 10), role: "Admin" });
  } catch (err) {
    // Two instances starting at once: the other one created it first
    if (err?.code === 11000) return { status: "exists", message: `Admin "${username}" already exists.` };
    throw err;
  }
  return { status: "created", message: `Admin account "${username}" created.` };
};

export const adminFromEnv = () =>
  ensureAdmin({ username: process.env.ADMIN_USERNAME, password: process.env.ADMIN_PASSWORD });
