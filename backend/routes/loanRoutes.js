import express from "express";
import mongoose from "mongoose";

import Loan from "../models/Loan.js";
import Farmer from "../models/Farmer.js";
import Lender from "../models/Lender.js";
import Payment from "../models/Payment.js";
import Investment from "../models/Investment.js";
import { requireAdmin, requireAuth, requireRole } from "../middleware/auth.js";
import { FundingError, MIN_SHARE, fundLoan, refundCommitted } from "../services/funding.js";
import {
  RepaymentError,
  payNextInstallment,
  refreshOverdue,
  totalRepayableFor
} from "../services/repayments.js";
import { creditScoresFor } from "../services/creditScore.js";
import { investmentsFor } from "../services/investments.js";

const router = express.Router();

// A malformed id is simply "not found", not a server error
router.param("id", (req, res, next, id) =>
  mongoose.isValidObjectId(id) ? next() : fail(res, 404, "Loan not found")
);

/*
|--------------------------------------------------------------------------
| LOAN LIFECYCLE
|--------------------------------------------------------------------------
| Pending  -> (admin approves)  -> Approved -> (lenders fund it in full) -> Active
| Active   -> (farmer pays every monthly installment) -> Completed
| Pending | Approved -> (admin rejects) -> Rejected (any money raised is refunded)
*/

// Annual interest rate (%) applied to new applications
const DEFAULT_INTEREST_RATE = 12;

// Farmer fields a lender or admin sees next to a loan
const FARMER_CARD = "fullName farmDetails kycStatus activeLoanCount totalBorrowed";

const generateLoanId = async () => {
  // Highest existing FLxxxx + 1 (count-based ids collide after deletes)
  const last = await Loan.findOne({ loanId: /^FL\d+$/ })
    .sort({ createdAt: -1 })
    .select("loanId");
  const lastNumber = last ? Number(last.loanId.slice(2)) : 0;
  const total = await Loan.countDocuments();
  const next = Math.max(lastNumber, total) + 1;
  return `FL${String(next).padStart(4, "0")}`;
};

/** Attach each farmer's credit score to a list of loans (farmerId populated). */
const withScores = async (loans) => {
  const plain = loans.map((l) => (l.toObject ? l.toObject() : l));
  const scores = await creditScoresFor(plain.map((l) => l.farmerId).filter((f) => f?._id));
  return plain.map((l) => ({ ...l, creditScore: scores.get(String(l.farmerId?._id)) || null }));
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const fail = (res, status, message) =>
  res.status(status).json({ success: false, message });

const serverError = (res, message) => (error) => {
  console.error(error);
  fail(res, 500, message);
};

/*
|--------------------------------------------------------------------------
| APPLY FOR LOAN (Farmer, KYC verified)
|--------------------------------------------------------------------------
| POST /api/loans   { purpose, amount, durationMonths, repaymentPlan?, harvestMonths? }
| repaymentPlan "harvest" pays only in the chosen harvest months (1-12).
*/
router.post("/", requireRole("Farmer"), async (req, res) => {
  try {
    const purpose = req.body.purpose?.trim();
    const amount = Number(req.body.amount);
    const durationMonths = Number(req.body.durationMonths);

    if (!purpose) return fail(res, 400, "Loan purpose is required");
    if (!Number.isFinite(amount) || amount <= 0) {
      return fail(res, 400, "Loan amount must be a positive number");
    }
    if (!Number.isInteger(durationMonths) || durationMonths < 1 || durationMonths > 60) {
      return fail(res, 400, "Repayment period must be between 1 and 60 months");
    }

    const repaymentPlan = req.body.repaymentPlan === "harvest" ? "harvest" : "monthly";
    let harvestMonths = [];
    if (repaymentPlan === "harvest") {
      harvestMonths = [...new Set((req.body.harvestMonths || []).map(Number))].sort((a, b) => a - b);
      if (!harvestMonths.length || harvestMonths.some((m) => !Number.isInteger(m) || m < 1 || m > 12)) {
        return fail(res, 400, "Pick at least one harvest month");
      }
      if (harvestMonths.length > 4) return fail(res, 400, "Pick up to four harvest months");
      const covers = Array.from({ length: durationMonths }, (_, i) => {
        const d = new Date();
        d.setDate(1);
        d.setMonth(d.getMonth() + i + 1);
        return d.getMonth() + 1;
      }).some((m) => harvestMonths.includes(m));
      if (!covers) {
        return fail(
          res,
          400,
          `No ${harvestMonths.map((m) => MONTH_NAMES[m - 1]).join(" or ")} harvest falls within ${durationMonths} months. Choose a longer term.`
        );
      }
    }

    const farmer = await Farmer.findOne({ userId: req.session.user.id });
    if (!farmer) return fail(res, 404, "Farmer profile not found");

    if (farmer.kycStatus !== "Verified") {
      return fail(res, 403, "Complete KYC verification before applying for a loan");
    }

    const dueDate = new Date();
    dueDate.setMonth(dueDate.getMonth() + durationMonths);
    const totalRepayable = totalRepayableFor({ amount, interestRate: DEFAULT_INTEREST_RATE, durationMonths });

    // Interest rate is set by the platform, never by the applicant
    const loan = await Loan.create({
      loanId: await generateLoanId(),
      farmerId: farmer._id,
      purpose,
      amount,
      totalRepayable,
      remainingBalance: totalRepayable,
      interestRate: DEFAULT_INTEREST_RATE,
      durationMonths,
      repaymentPlan,
      harvestMonths,
      dueDate,
      status: "Pending"
    });

    res.status(201).json({ success: true, message: "Loan application submitted", loan });
  } catch (error) {
    serverError(res, "Failed to apply for loan")(error);
  }
});

/*
|--------------------------------------------------------------------------
| MY LOANS (Farmer)
|--------------------------------------------------------------------------
| GET /api/loans/my-loans
| Each loan includes its next unpaid payment, if any.
*/
router.get("/my-loans", requireRole("Farmer"), async (req, res) => {
  try {
    await refreshOverdue();
    const farmer = await Farmer.findOne({ userId: req.session.user.id });
    if (!farmer) return fail(res, 404, "Farmer profile not found");

    const loans = await Loan.find({ farmerId: farmer._id })
      .populate("lenderId", "fullName")
      .sort({ createdAt: -1 })
      .lean();

    const nextPayments = await Payment.aggregate([
      { $match: { loanId: { $in: loans.map((l) => l._id) }, status: { $in: ["Pending", "Overdue"] } } },
      { $sort: { dueDate: 1 } },
      {
        $group: {
          _id: "$loanId",
          amount: { $first: "$amount" },
          dueDate: { $first: "$dueDate" },
          status: { $first: "$status" },
          installmentNumber: { $first: "$installmentNumber" },
          unpaidCount: { $sum: 1 }
        }
      }
    ]);
    const nextByLoan = new Map(nextPayments.map((p) => [String(p._id), p]));

    res.status(200).json({
      success: true,
      count: loans.length,
      loans: loans.map((l) => ({ ...l, nextPayment: nextByLoan.get(String(l._id)) || null }))
    });
  } catch (error) {
    serverError(res, "Failed to fetch loans")(error);
  }
});

/*
|--------------------------------------------------------------------------
| LOANS OPEN FOR FUNDING (Lender)
|--------------------------------------------------------------------------
| GET /api/loans/available
*/
router.get("/available", requireRole("Lender"), async (req, res) => {
  try {
    const lender = await Lender.findOne({ userId: req.session.user.id }).select("_id");
    const loans = await Loan.find({ status: "Approved", $expr: { $lt: [{ $ifNull: ["$fundedAmount", 0] }, "$amount"] } })
      .populate("farmerId", `${FARMER_CARD} createdAt`)
      .sort({ approvedAt: -1, createdAt: -1 })
      .lean();

    const mine = lender
      ? await Investment.find({ lenderId: lender._id, loanId: { $in: loans.map((l) => l._id) } }).lean()
      : [];
    const myShare = new Map(mine.map((i) => [String(i.loanId), i.amount]));

    const scored = await withScores(loans);
    res.status(200).json({
      success: true,
      count: loans.length,
      minShare: MIN_SHARE,
      loans: scored.map((l) => ({ ...l, myShare: myShare.get(String(l._id)) || 0 }))
    });
  } catch (error) {
    serverError(res, "Failed to fetch available loans")(error);
  }
});

/*
|--------------------------------------------------------------------------
| MY INVESTMENTS (Lender)
|--------------------------------------------------------------------------
| GET /api/loans/my-investments
*/
router.get("/my-investments", requireRole("Lender"), async (req, res) => {
  try {
    await refreshOverdue();
    const lender = await Lender.findOne({ userId: req.session.user.id });
    if (!lender) return fail(res, 404, "Lender profile not found");

    // Loans from before shared funding have no share record yet
    const legacy = await Loan.find({ lenderId: lender._id, status: { $in: ["Active", "Completed"] } });
    await Promise.all(legacy.map((l) => investmentsFor(l)));

    const shares = await Investment.find({ lenderId: lender._id, status: { $ne: "Refunded" } }).lean();
    const shareByLoan = new Map(shares.map((i) => [String(i.loanId), i]));

    const loans = await Loan.find({ _id: { $in: shares.map((i) => i.loanId) } })
      .populate("farmerId", FARMER_CARD)
      .sort({ fundedAt: -1, createdAt: -1 })
      .lean();

    const nextPayments = await Payment.aggregate([
      { $match: { loanId: { $in: loans.map((l) => l._id) }, status: { $in: ["Pending", "Overdue"] } } },
      { $sort: { dueDate: 1 } },
      {
        $group: {
          _id: "$loanId",
          amount: { $first: "$amount" },
          dueDate: { $first: "$dueDate" },
          status: { $first: "$status" },
          installmentNumber: { $first: "$installmentNumber" },
          unpaidCount: { $sum: 1 }
        }
      }
    ]);
    const nextByLoan = new Map(nextPayments.map((p) => [String(p._id), p]));

    // Amounts below are this lender's share, not the whole loan
    const withProgress = loans.map((l) => {
      const share = shareByLoan.get(String(l._id));
      const fraction = l.amount ? share.amount / l.amount : 0;
      const myTotal = Math.round((l.totalRepayable || l.amount) * fraction);
      const next = nextByLoan.get(String(l._id));
      return {
        ...l,
        myShare: share.amount,
        mySharePercent: Math.round(fraction * 100),
        myExpected: myTotal,
        amountRepaid: share.repaid || 0,
        repaidPercent: myTotal ? Math.min(100, Math.round(((share.repaid || 0) / myTotal) * 100)) : 0,
        nextPayment: next ? { ...next, myAmount: Math.round(next.amount * fraction) } : null
      };
    });

    const active = withProgress.filter((l) => l.status === "Active");
    const summary = {
      totalInvested: withProgress.reduce((s, l) => s + l.myShare, 0),
      totalRepaid: withProgress.reduce((s, l) => s + l.amountRepaid, 0),
      activeCount: active.length,
      raisingCount: withProgress.filter((l) => l.status === "Approved").length,
      completedCount: withProgress.filter((l) => l.status === "Completed").length,
      outstanding: active.reduce((s, l) => s + Math.max(0, l.myExpected - l.amountRepaid), 0),
      averageRate: withProgress.length
        ? withProgress.reduce((s, l) => s + (l.interestRate || 0), 0) / withProgress.length
        : 0
    };

    res.status(200).json({ success: true, summary, loans: withProgress });
  } catch (error) {
    serverError(res, "Failed to fetch investments")(error);
  }
});

/*
|--------------------------------------------------------------------------
| ALL LOANS (Admin)
|--------------------------------------------------------------------------
| GET /api/loans?status=Pending
| Includes counts per status for the admin overview.
*/
router.get("/", requireAdmin, async (req, res) => {
  try {
    const filter = req.query.status && req.query.status !== "all" ? { status: req.query.status } : {};

    const [loans, countRows] = await Promise.all([
      Loan.find(filter)
        .populate("farmerId", `${FARMER_CARD} email phone createdAt`)
        .populate("lenderId", "fullName")
        .sort({ createdAt: -1 })
        .then(withScores),
      Loan.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 }, amount: { $sum: "$amount" } } }
      ])
    ]);

    const counts = {};
    countRows.forEach((r) => {
      counts[r._id || "Unknown"] = { count: r.count, amount: r.amount };
    });

    res.status(200).json({ success: true, count: loans.length, counts, loans });
  } catch (error) {
    serverError(res, "Failed to fetch loans")(error);
  }
});

/*
|--------------------------------------------------------------------------
| ONE LOAN
|--------------------------------------------------------------------------
| GET /api/loans/:id
| Admin: any. Farmer: their own. Lender: open for funding, or theirs.
*/
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id)
      .populate("farmerId", `${FARMER_CARD} userId`)
      .populate("lenderId", "fullName userId")
      .populate("approvedBy", "username");
    if (!loan) return fail(res, 404, "Loan not found");

    const { role, id } = req.session.user;
    const shares = await investmentsFor(loan);
    const allowed =
      role === "Admin" ||
      (role === "Farmer" && String(loan.farmerId?.userId) === String(id)) ||
      (role === "Lender" &&
        (loan.status === "Approved" || shares.some((s) => String(s.lenderUserId) === String(id))));
    if (!allowed) return fail(res, 403, "Not allowed");

    await refreshOverdue();
    const [payments, lenders] = await Promise.all([
      Payment.find({ loanId: loan._id }).sort({ dueDate: 1 }),
      Lender.find({ _id: { $in: shares.map((s) => s.lenderId) } }).select("fullName").lean()
    ]);
    const nameOf = new Map(lenders.map((l) => [String(l._id), l.fullName]));
    const [scored] = await withScores([loan]);
    res.status(200).json({
      success: true,
      loan: scored,
      payments,
      lenders: shares.map((s) => ({
        name: nameOf.get(String(s.lenderId)) || "Lender",
        amount: s.amount,
        repaid: s.repaid,
        status: s.status
      }))
    });
  } catch (error) {
    serverError(res, "Failed to fetch loan")(error);
  }
});

/*
|--------------------------------------------------------------------------
| APPROVE / REJECT (Admin)
|--------------------------------------------------------------------------
| PATCH /api/loans/:id/approve
| PATCH /api/loans/:id/reject   { reason }
*/
router.patch("/:id/approve", requireAdmin, async (req, res) => {
  try {
    const loan = await Loan.findOneAndUpdate(
      { _id: req.params.id, status: "Pending" },
      {
        $set: { status: "Approved", approvedBy: req.session.user.id, approvedAt: new Date() },
        $unset: { rejectionReason: "" }
      },
      { new: true }
    );
    if (!loan) {
      const exists = await Loan.exists({ _id: req.params.id });
      return fail(res, exists ? 409 : 404, exists ? "Only pending loans can be approved" : "Loan not found");
    }
    res.status(200).json({ success: true, message: "Loan approved. Lenders can now fund it.", loan });
  } catch (error) {
    serverError(res, "Failed to approve loan")(error);
  }
});

router.patch("/:id/reject", requireAdmin, async (req, res) => {
  try {
    const reason = req.body?.reason?.trim();
    if (!reason) return fail(res, 400, "Give a reason for rejecting");

    let loan = await Loan.findOneAndUpdate(
      { _id: req.params.id, status: { $in: ["Pending", "Approved"] } },
      { $set: { status: "Rejected", rejectionReason: reason } },
      { new: true }
    );
    if (!loan) {
      const exists = await Loan.exists({ _id: req.params.id });
      return fail(
        res,
        exists ? 409 : 404,
        exists ? "Only pending or approved (unfunded) loans can be rejected" : "Loan not found"
      );
    }
    // Give back anything lenders already put in
    const refunded = await refundCommitted(loan);
    if (refunded) loan = await Loan.findById(loan._id);
    res.status(200).json({
      success: true,
      message: refunded
        ? `Loan rejected. ${refunded} lender${refunded === 1 ? "" : "s"} refunded.`
        : "Loan rejected",
      loan
    });
  } catch (error) {
    serverError(res, "Failed to reject loan")(error);
  }
});

/*
|--------------------------------------------------------------------------
| FUND A LOAN (Lender)
|--------------------------------------------------------------------------
| POST /api/loans/:id/fund   { amount? }
| Funds all of what's left, or `amount` of it. Several lenders can share a
| loan; once it is fully raised the farmer is paid. See services/funding.js.
*/
router.post("/:id/fund", requireRole("Lender"), async (req, res) => {
  try {
    const result = await fundLoan({
      loanId: req.params.id,
      lenderUserId: req.session.user.id,
      amount: req.body?.amount
    });
    const { loan, activated, share } = result;
    const left = Math.max(0, loan.amount - (loan.fundedAmount || 0));
    res.status(200).json({
      success: true,
      message: activated
        ? (loan.lenderCount || 1) > 1
          ? `Loan ${loan.loanId} is fully funded by ${loan.lenderCount} lenders. The money is in the farmer's wallet.`
          : `Loan ${loan.loanId} funded. The money is in the farmer's wallet.`
        : `You put ₹${share.toLocaleString("en-IN")} into ${loan.loanId}. ₹${left.toLocaleString("en-IN")} is still needed; the farmer is paid once it's fully funded.`,
      ...result
    });
  } catch (error) {
    if (error instanceof FundingError) return fail(res, error.status, error.message);
    serverError(res, "Failed to fund loan")(error);
  }
});

/*
|--------------------------------------------------------------------------
| PAY NEXT INSTALLMENT (Farmer, own loan)
|--------------------------------------------------------------------------
| POST /api/loans/:id/repay
| Pays the earliest unpaid installment from the farmer's wallet to the
| lender's wallet. The amount comes from the schedule, not the request.
*/
router.post("/:id/repay", requireRole("Farmer"), async (req, res) => {
  try {
    await refreshOverdue();
    const result = await payNextInstallment({
      loanId: req.params.id,
      farmerUserId: req.session.user.id
    });
    res.status(200).json({
      success: true,
      message: result.completed
        ? `Paid. Loan ${result.loan.loanId} is now fully repaid.`
        : "Installment paid",
      ...result
    });
  } catch (error) {
    if (error instanceof RepaymentError) return fail(res, error.status, error.message);
    serverError(res, "Repayment failed")(error);
  }
});

/*
|--------------------------------------------------------------------------
| DELETE LOAN (Admin, only before any money moved)
|--------------------------------------------------------------------------
| DELETE /api/loans/:id
*/
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const loan = await Loan.findOneAndDelete({
      _id: req.params.id,
      status: { $in: ["Pending", "Rejected"] }
    });
    if (!loan) {
      const exists = await Loan.exists({ _id: req.params.id });
      return fail(res, exists ? 409 : 404, exists ? "Only pending or rejected loans can be deleted" : "Loan not found");
    }
    res.status(200).json({ success: true, message: "Loan deleted" });
  } catch (error) {
    serverError(res, "Failed to delete loan")(error);
  }
});

export default router;
