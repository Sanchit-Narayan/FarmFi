import express from "express";

import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";
import { requireAdmin, requireAuth, requireRole } from "../middleware/auth.js";
import { credit, debitIfEnough, getOrCreateWallet } from "../services/wallets.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| WALLETS
|--------------------------------------------------------------------------
| Every farmer and lender has one INR wallet. Money enters with a deposit,
| moves between wallets when loans are funded and repaid, and leaves with
| a withdrawal. Deposits and withdrawals are simulated: no real bank or
| UPI transfer happens in this working model.
*/

// Largest single deposit or withdrawal, to keep demo numbers sensible
const MAX_TRANSFER = 1000000;
const METHODS = ["UPI", "Bank Transfer", "Debit Card"];

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

const serverError = (res, message) => (error) => {
  console.error(error);
  fail(res, 500, message);
};

/** Validates { amount, method } from a deposit or withdrawal request. */
const readTransfer = (body = {}) => {
  const amount = Math.round(Number(body.amount) * 100) / 100;
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: "Enter an amount greater than zero" };
  }
  if (amount > MAX_TRANSFER) {
    return { error: "The most you can move at once is ₹10,00,000" };
  }
  const method = METHODS.includes(body.method) ? body.method : "UPI";
  return { amount, method };
};

const recordTransfer = (req, wallet, type, amount, method) =>
  Transaction.create({
    userId: req.session.user.id,
    walletId: wallet._id,
    type,
    amount,
    status: "Success",
    paymentMethod: method,
    transactionRef: `${type === "Deposit" ? "DEP" : "WDL"}-${Date.now()}`,
    note: type === "Deposit" ? `Added via ${method}` : `Withdrawn to ${method}`
  });

/*
|--------------------------------------------------------------------------
| MY WALLET
|--------------------------------------------------------------------------
| GET /api/wallet/me
| The wallet (created on first use) plus its recent transactions.
*/
router.get("/me", requireRole("Farmer", "Lender"), async (req, res) => {
  try {
    const wallet = await getOrCreateWallet(req.session.user.id);
    const transactions = await Transaction.find({ userId: req.session.user.id })
      .populate("loanId", "loanId")
      .sort({ date: -1, createdAt: -1 })
      .limit(100);

    res.status(200).json({ success: true, wallet, transactions, methods: METHODS });
  } catch (error) {
    serverError(res, "Failed to fetch wallet")(error);
  }
});

/*
|--------------------------------------------------------------------------
| DEPOSIT
|--------------------------------------------------------------------------
| POST /api/wallet/deposit   { amount, method }
*/
router.post("/deposit", requireRole("Farmer", "Lender"), async (req, res) => {
  try {
    const { amount, method, error } = readTransfer(req.body);
    if (error) return fail(res, 400, error);

    const wallet = await credit(req.session.user.id, amount);
    await recordTransfer(req, wallet, "Deposit", amount, method);

    res.status(200).json({ success: true, message: "Money added to your wallet", wallet });
  } catch (error) {
    serverError(res, "Deposit failed")(error);
  }
});

/*
|--------------------------------------------------------------------------
| WITHDRAW
|--------------------------------------------------------------------------
| POST /api/wallet/withdraw   { amount, method }
| Atomic: only succeeds if the balance covers the amount.
*/
router.post("/withdraw", requireRole("Farmer", "Lender"), async (req, res) => {
  try {
    const { amount, method, error } = readTransfer(req.body);
    if (error) return fail(res, 400, error);

    await getOrCreateWallet(req.session.user.id);
    const wallet = await debitIfEnough(req.session.user.id, amount);
    if (!wallet) return fail(res, 400, "Your wallet balance is too low for this withdrawal");

    await recordTransfer(req, wallet, "Withdrawal", amount, method);

    res.status(200).json({ success: true, message: "Withdrawal successful", wallet });
  } catch (error) {
    serverError(res, "Withdrawal failed")(error);
  }
});

/*
|--------------------------------------------------------------------------
| ALL WALLETS (Admin)
|--------------------------------------------------------------------------
| GET /api/wallet
*/
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {
    const wallets = await Wallet.find()
      .populate("userId", "username email role")
      .sort({ balance: -1 });
    const totalBalance = wallets.reduce((sum, w) => sum + (w.balance || 0), 0);

    res.status(200).json({ success: true, count: wallets.length, totalBalance, wallets });
  } catch (error) {
    serverError(res, "Failed to fetch wallets")(error);
  }
});

export default router;
