import Wallet from "../models/Wallet.js";

/** Find the user's wallet, creating an empty one if they have none yet. */
export const getOrCreateWallet = (userId) =>
  Wallet.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId, balance: 0, currency: "INR", isActive: true } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

/**
 * Take `amount` from a wallet only if it holds enough. Atomic: two
 * requests can never both spend the same money.
 * Returns the updated wallet, or null when the balance is too low.
 */
export const debitIfEnough = (userId, amount) =>
  Wallet.findOneAndUpdate(
    { userId, isActive: true, balance: { $gte: amount } },
    { $inc: { balance: -amount } },
    { new: true }
  );

/** Add `amount` to a wallet, creating it if needed. */
export const credit = (userId, amount) =>
  Wallet.findOneAndUpdate(
    { userId },
    { $inc: { balance: amount }, $setOnInsert: { currency: "INR", isActive: true } },
    { upsert: true, new: true }
  );
