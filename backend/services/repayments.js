import Loan from "../models/Loan.js";
import Farmer from "../models/Farmer.js";
import Lender from "../models/Lender.js";
import Payment from "../models/Payment.js";
import Transaction from "../models/Transaction.js";
import Investment from "../models/Investment.js";
import { investmentsFor } from "./investments.js";
import { credit, debitIfEnough, getOrCreateWallet } from "./wallets.js";

export class RepaymentError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const UNPAID = ["Pending", "Overdue"];

/*
|--------------------------------------------------------------------------
| PRICING
|--------------------------------------------------------------------------
| Simple (flat) interest on the principal for the whole term, repaid in
| equal monthly installments. The last installment absorbs rounding.
*/
export const totalRepayableFor = ({ amount, interestRate, durationMonths }) =>
  Math.round(amount * (1 + (interestRate * durationMonths) / 1200));

// Same day of the month, clamped to the month's last day (31 Jan -> 28 Feb)
const addMonths = (date, months) => {
  const d = new Date(date);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return d;
};

const lastDayOfMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0, 12);

/**
 * Due dates for a loan funded at `startDate`.
 * monthly: one a month, same day of the month.
 * harvest: the last day of each chosen harvest month that falls within
 *          the term. If none does, a single payment at the end of the term.
 */
export const dueDatesFor = ({ durationMonths, repaymentPlan, harvestMonths }, startDate = new Date()) => {
  const months = durationMonths || 1;
  const all = Array.from({ length: months }, (_, i) => addMonths(startDate, i + 1));
  if (repaymentPlan !== "harvest") return all;

  const wanted = new Set(harvestMonths || []);
  const harvests = all.filter((d) => wanted.has(d.getMonth() + 1)).map(lastDayOfMonth);
  return harvests.length ? harvests : [all.at(-1)];
};

/** Split `total` into `n` near-equal whole-rupee parts; the last absorbs rounding. */
const splitEvenly = (total, n) => {
  const regular = Math.floor(total / n);
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? total - regular * (n - 1) : regular));
};

/** Installment documents for a loan funded at `startDate` (not saved). */
export const buildSchedule = (loan, startDate = new Date()) => {
  const total = loan.totalRepayable || totalRepayableFor(loan);
  const dates = dueDatesFor(loan, startDate);
  const amounts = splitEvenly(total, dates.length);

  return dates.map((dueDate, i) => ({
    loanId: loan._id,
    farmerId: loan.farmerId,
    installmentNumber: i + 1,
    amount: amounts[i],
    dueDate,
    status: "Pending"
  }));
};

/**
 * Split one repayment between a loan's lenders, in proportion to what
 * each put in. Whole rupees; the largest share absorbs rounding.
 */
export const splitByShare = (amount, investments) => {
  const total = investments.reduce((s, inv) => s + inv.amount, 0);
  if (!total) return [];
  const parts = investments.map((inv) => Math.floor((amount * inv.amount) / total));
  const largest = investments.reduce((best, inv, i) => (inv.amount > investments[best].amount ? i : best), 0);
  parts[largest] += amount - parts.reduce((s, p) => s + p, 0);
  return investments.map((inv, i) => ({ investment: inv, amount: parts[i] }));
};

/*
|--------------------------------------------------------------------------
| OVERDUE FLAGGING
|--------------------------------------------------------------------------
| Unpaid installments past their due date become "Overdue", and the loan's
| repaymentStatus follows. Cheap enough to run before any read that shows
| repayment state, and on a timer in server.js.
*/
export const refreshOverdue = async (now = new Date()) => {
  await Payment.updateMany(
    { status: "Pending", dueDate: { $lt: now } },
    { $set: { status: "Overdue" } }
  );

  const overdueLoanIds = await Payment.distinct("loanId", { status: "Overdue" });

  await Promise.all([
    Loan.updateMany(
      { _id: { $in: overdueLoanIds }, status: "Active", repaymentStatus: { $ne: "Overdue" } },
      { $set: { repaymentStatus: "Overdue" } }
    ),
    Loan.updateMany(
      { _id: { $nin: overdueLoanIds }, status: "Active", repaymentStatus: "Overdue" },
      { $set: { repaymentStatus: "On Track" } }
    )
  ]);
};

/*
|--------------------------------------------------------------------------
| PAY THE NEXT INSTALLMENT
|--------------------------------------------------------------------------
| Moves one installment from the farmer's wallet to the lenders' wallets,
| split by each lender's share of the loan.
| Same all-or-nothing approach as funding: each step is one atomic update,
| and earlier steps are undone if a later one fails.
|   1. Claim the earliest unpaid installment (-> Processing)
|   2. Debit the farmer, only if their balance covers it
|   3. Credit each lender their share (principal + interest)
|   4. Mark the installment Paid and reduce what the loan still owes
|   5. If nothing is left unpaid, complete the loan
*/
export const payNextInstallment = async ({ loanId, farmerUserId }) => {
  const farmer = await Farmer.findOne({ userId: farmerUserId });
  if (!farmer) throw new RepaymentError(404, "Farmer profile not found");

  const loan = await Loan.findOne({ _id: loanId, farmerId: farmer._id });
  if (!loan) throw new RepaymentError(404, "Loan not found");
  if (loan.status !== "Active") {
    throw new RepaymentError(409, "Only active loans can be repaid");
  }

  const shares = await investmentsFor(loan, ["Active"]);
  if (!shares.length) throw new RepaymentError(409, "This loan has no lender to repay");

  // 1. Claim
  const next = await Payment.findOne({ loanId: loan._id, status: { $in: UNPAID } })
    .sort({ dueDate: 1 })
    .select("_id status");
  if (!next) throw new RepaymentError(409, "Nothing is left to pay on this loan");

  const payment = await Payment.findOneAndUpdate(
    { _id: next._id, status: { $in: UNPAID } },
    { $set: { status: "Processing" } },
    { new: true }
  );
  if (!payment) {
    throw new RepaymentError(409, "This installment is already being paid. Refresh and try again.");
  }
  const releaseClaim = () =>
    Payment.updateOne(
      { _id: payment._id, status: "Processing" },
      { $set: { status: next.status } }
    );

  // 2. Debit farmer
  const farmerWallet = await debitIfEnough(farmerUserId, payment.amount);
  if (!farmerWallet) {
    await releaseClaim();
    throw new RepaymentError(
      400,
      "Your wallet balance is too low for this installment. Add money to your wallet first."
    );
  }

  // 3. Credit each lender their share
  const split = splitByShare(payment.amount, shares);
  const credited = [];
  const undoCredits = () =>
    Promise.all(credited.map(({ investment, amount }) => credit(investment.lenderUserId, -amount)));
  try {
    for (const part of split) {
      const wallet = await credit(part.investment.lenderUserId, part.amount);
      credited.push({ ...part, wallet });
    }
  } catch (err) {
    await undoCredits();
    await credit(farmerUserId, payment.amount);
    await releaseClaim();
    throw err;
  }

  // 4. Settle the installment and the loan balance
  const paidAt = new Date();
  const transactionRef = `RPY-${loan.loanId}-${payment.installmentNumber || ""}-${paidAt.getTime()}`;
  let updatedLoan;
  try {
    await Payment.updateOne(
      { _id: payment._id },
      { $set: { status: "Paid", paidAt, paymentMethod: "Wallet", transactionRef } }
    );
    updatedLoan = await Loan.findOneAndUpdate(
      { _id: loan._id },
      { $inc: { remainingBalance: -payment.amount } },
      { new: true }
    );
  } catch (err) {
    await undoCredits();
    await credit(farmerUserId, payment.amount);
    await Payment.updateOne(
      { _id: payment._id },
      { $set: { status: next.status }, $unset: { paidAt: "", paymentMethod: "", transactionRef: "" } }
    );
    throw err;
  }

  // 5. Complete the loan, or refresh its repayment status.
  // The money has moved, so failures from here on are logged, not undone.
  let completed = false;
  try {
    await Promise.all(
      credited.map(({ investment, amount }) => Investment.updateOne({ _id: investment._id }, { $inc: { repaid: amount } }))
    );

    const stillUnpaid = await Payment.find({ loanId: loan._id, status: { $in: UNPAID } }).select("status");

    if (stillUnpaid.length === 0) {
      completed = true;
      updatedLoan = await Loan.findOneAndUpdate(
        { _id: loan._id, status: "Active" },
        {
          $set: {
            status: "Completed",
            repaymentStatus: "Paid",
            remainingBalance: 0,
            completedAt: paidAt
          }
        },
        { new: true }
      );
      await Promise.all([
        Farmer.updateOne({ _id: farmer._id, activeLoanCount: { $gt: 0 } }, { $inc: { activeLoanCount: -1 } }),
        Investment.updateMany({ loanId: loan._id, status: "Active" }, { $set: { status: "Completed" } }),
        Lender.updateMany(
          { _id: { $in: shares.map((s) => s.lenderId) }, activeInvestments: { $gt: 0 } },
          { $inc: { activeInvestments: -1 } }
        )
      ]);
    } else {
      const overdue = stillUnpaid.some((p) => p.status === "Overdue");
      updatedLoan = await Loan.findByIdAndUpdate(
        loan._id,
        { $set: { repaymentStatus: overdue ? "Overdue" : "On Track" } },
        { new: true }
      );
    }

    const label = `installment ${payment.installmentNumber || ""} of ${loan.loanId}`.replace("  ", " ");
    await Transaction.create([
      {
        userId: farmerUserId,
        walletId: farmerWallet._id,
        loanId: loan._id,
        type: "Repayment",
        amount: payment.amount,
        status: "Success",
        paymentMethod: "Wallet",
        transactionRef,
        note: `Paid ${label}${completed ? " (loan fully repaid)" : ""}`
      },
      ...(await Promise.all(
        credited
          .filter((c) => c.amount > 0)
          .map(async ({ investment, amount, wallet }) => ({
            userId: investment.lenderUserId,
            walletId: wallet?._id || (await getOrCreateWallet(investment.lenderUserId))._id,
            loanId: loan._id,
            type: "Repayment Received",
            amount,
            status: "Success",
            paymentMethod: "Wallet",
            transactionRef,
            note: `Your share of ${label}`
          }))
      ))
    ]);
  } catch (err) {
    console.error(`Repayment on ${loan.loanId} succeeded but bookkeeping failed:`, err);
  }

  return {
    payment: { ...payment.toObject(), status: "Paid", paidAt, transactionRef },
    loan: updatedLoan,
    completed,
    walletBalance: farmerWallet.balance
  };
};
