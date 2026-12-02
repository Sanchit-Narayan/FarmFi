import express from "express";

import Payment from "../models/Payment.js";
import Farmer from "../models/Farmer.js";
import { requireAdmin, requireRole } from "../middleware/auth.js";
import { refreshOverdue } from "../services/repayments.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| PAYMENTS (repayment installments)
|--------------------------------------------------------------------------
| Installments are created when a loan is funded and paid with
| POST /api/loans/:id/repay. These routes only read them.
| Status: Pending -> Overdue (past due) -> Paid
*/

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

const serverError = (res, message) => (error) => {
  console.error(error);
  fail(res, 500, message);
};

const STATUSES = ["Pending", "Overdue", "Paid"];

/*
|--------------------------------------------------------------------------
| MY INSTALLMENTS (Farmer)
|--------------------------------------------------------------------------
| GET /api/payments/my-payments
*/
router.get("/my-payments", requireRole("Farmer"), async (req, res) => {
  try {
    await refreshOverdue();
    const farmer = await Farmer.findOne({ userId: req.session.user.id });
    if (!farmer) return fail(res, 404, "Farmer profile not found");

    const payments = await Payment.find({ farmerId: farmer._id })
      .populate("loanId", "loanId purpose")
      .sort({ dueDate: 1 });

    res.status(200).json({ success: true, count: payments.length, payments });
  } catch (error) {
    serverError(res, "Failed to fetch payments")(error);
  }
});

/*
|--------------------------------------------------------------------------
| ALL INSTALLMENTS (Admin)
|--------------------------------------------------------------------------
| GET /api/payments?status=Overdue
| Includes a summary for the admin payments page and dashboard.
*/
router.get("/", requireAdmin, async (req, res) => {
  try {
    await refreshOverdue();

    const filter = STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
    const sort = filter.status === "Paid" ? { paidAt: -1 } : { dueDate: 1 };

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const in30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const [payments, totals, collectedThisMonth, dueNext30Days] = await Promise.all([
      Payment.find(filter)
        .populate({
          path: "loanId",
          select: "loanId purpose lenderId lenderCount",
          populate: { path: "lenderId", select: "fullName" }
        })
        .populate("farmerId", "fullName phone")
        .sort(sort)
        .limit(500),
      Payment.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 }, amount: { $sum: "$amount" } } }
      ]),
      Payment.aggregate([
        { $match: { status: "Paid", paidAt: { $gte: startOfMonth } } },
        { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$amount" } } }
      ]),
      Payment.aggregate([
        { $match: { status: "Pending", dueDate: { $lte: in30Days } } },
        { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$amount" } } }
      ])
    ]);

    const byStatus = Object.fromEntries(
      STATUSES.map((s) => {
        const row = totals.find((t) => t._id === s);
        return [s, { count: row?.count || 0, amount: row?.amount || 0 }];
      })
    );

    res.status(200).json({
      success: true,
      count: payments.length,
      summary: {
        byStatus,
        collectedThisMonth: {
          count: collectedThisMonth[0]?.count || 0,
          amount: collectedThisMonth[0]?.amount || 0
        },
        dueNext30Days: {
          count: dueNext30Days[0]?.count || 0,
          amount: dueNext30Days[0]?.amount || 0
        }
      },
      payments
    });
  } catch (error) {
    serverError(res, "Failed to fetch payments")(error);
  }
});

export default router;
