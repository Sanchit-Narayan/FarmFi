import express from "express";
import mongoose from "mongoose";

import Transaction from "../models/Transaction.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| TRANSACTIONS (read-only ledger)
|--------------------------------------------------------------------------
| Transactions are written only by the server when money moves (deposits,
| withdrawals, funding, repayments), so there are no routes to create,
| edit or delete them.
*/

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

const serverError = (res, message) => (error) => {
  console.error(error);
  fail(res, 500, message);
};

router.param("id", (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : fail(res, 404, "Transaction not found")
);

const list = (filter) =>
  Transaction.find(filter)
    .populate("userId", "username role")
    .populate("loanId", "loanId amount status")
    .sort({ date: -1, createdAt: -1 })
    .limit(500);

/*
| GET /api/transactions/me
*/
router.get("/me", requireAuth, async (req, res) => {
  try {
    const transactions = await list({ userId: req.session.user.id });
    res.status(200).json({ success: true, count: transactions.length, transactions });
  } catch (error) {
    serverError(res, "Failed to fetch transactions")(error);
  }
});

/*
| GET /api/transactions?type=Repayment   (Admin)
*/
router.get("/", requireAdmin, async (req, res) => {
  try {
    const filter = req.query.type ? { type: String(req.query.type) } : {};
    const transactions = await list(filter);
    res.status(200).json({ success: true, count: transactions.length, transactions });
  } catch (error) {
    serverError(res, "Failed to fetch transactions")(error);
  }
});

/*
| GET /api/transactions/user/:userId   (Admin)
| GET /api/transactions/loan/:loanId   (Admin)
*/
router.get("/user/:userId", requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.userId)) return fail(res, 404, "User not found");
    const transactions = await list({ userId: req.params.userId });
    res.status(200).json({ success: true, count: transactions.length, transactions });
  } catch (error) {
    serverError(res, "Failed to fetch transactions")(error);
  }
});

router.get("/loan/:loanId", requireAdmin, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.loanId)) return fail(res, 404, "Loan not found");
    const transactions = await list({ loanId: req.params.loanId });
    res.status(200).json({ success: true, count: transactions.length, transactions });
  } catch (error) {
    serverError(res, "Failed to fetch transactions")(error);
  }
});

/*
| GET /api/transactions/:id   (owner or Admin)
*/
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate("userId", "username role")
      .populate("loanId", "loanId amount status");
    if (!transaction) return fail(res, 404, "Transaction not found");

    const { role, id } = req.session.user;
    if (role !== "Admin" && String(transaction.userId?._id) !== String(id)) {
      return fail(res, 403, "Not allowed");
    }
    res.status(200).json({ success: true, transaction });
  } catch (error) {
    serverError(res, "Failed to fetch transaction")(error);
  }
});

export default router;
