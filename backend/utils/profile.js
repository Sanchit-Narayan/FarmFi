import Farmer from "../models/Farmer.js";
import Lender from "../models/Lender.js";
import { getOrCreateWallet } from "../services/wallets.js";

/*
|--------------------------------------------------------------------------
| PROFILE HELPERS
|--------------------------------------------------------------------------
| Every Farmer or Lender user has a matching profile document.
| Admins have no profile.
*/

export const getProfileForUser = async (user) => {
  if (!user) return null;
  if (user.role === "Farmer") return Farmer.findOne({ userId: user._id ?? user.id });
  if (user.role === "Lender") return Lender.findOne({ userId: user._id ?? user.id });
  return null;
};

export const createProfileForUser = async (user, { fullName, email, phone }) => {
  const base = {
    userId: user._id,
    fullName: fullName || user.username,
    email,
    phone
  };

  let profile = null;
  if (user.role === "Farmer") {
    // New farmers have not submitted KYC yet
    profile = await Farmer.create({ ...base, kycStatus: "Not Submitted" });
  } else if (user.role === "Lender") {
    profile = await Lender.create({ ...base, verificationStatus: "Pending" });
  }

  // Every farmer and lender gets an empty wallet
  if (profile) await getOrCreateWallet(user._id);
  return profile;
};

export const publicUser = (user) => ({
  id: user._id,
  username: user.username,
  role: user.role,
  email: user.email
});
