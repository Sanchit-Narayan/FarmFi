import Loan from "../models/Loan.js";
import Farmer from "../models/Farmer.js";
import Lender from "../models/Lender.js";
import Investment from "../models/Investment.js";
import Transaction from "../models/Transaction.js";
import Payment from "../models/Payment.js";
import { buildSchedule, totalRepayableFor } from "./repayments.js";
import { credit, debitIfEnough, getOrCreateWallet } from "./wallets.js";

export class FundingError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Smallest share a lender can put into a loan (unless less than that is left)
export const MIN_SHARE = 1000;

const formatINR = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const remainingOf = (loan) => Math.max(0, loan.amount - (loan.fundedAmount || 0));

/*
|--------------------------------------------------------------------------
| FUND A LOAN (fully or partly)
|--------------------------------------------------------------------------
| Several lenders can each put in part of a loan. Their money is held
| until the loan is fully raised, then the whole amount moves to the
| farmer in one step and the repayment schedule starts.
|
| All-or-nothing without needing a MongoDB replica set: each step is a
| single atomic update, and if a later step fails the earlier ones are
| undone in reverse order.
|   1. Reserve the share on the loan (fundedAmount can never pass amount)
|   2. Debit the lender, only if their balance covers it
|   3. Record the lender's share
|   4. If that filled the loan, activate it (see activateLoan)
*/
export const fundLoan = async ({ loanId, lenderUserId, amount }) => {
  const lender = await Lender.findOne({ userId: lenderUserId });
  if (!lender) throw new FundingError(404, "Lender profile not found");

  const current = await Loan.findById(loanId);
  if (!current) throw new FundingError(404, "Loan not found");
  if (current.status !== "Approved") throw new FundingError(409, "This loan is no longer open for funding");

  const left = remainingOf(current);
  const share = amount === undefined || amount === null || amount === "" ? left : Number(amount);
  if (!Number.isInteger(share) || share <= 0) {
    throw new FundingError(400, "Enter a whole rupee amount to fund");
  }
  if (share > left) {
    throw new FundingError(409, `Only ${formatINR(left)} is still needed on this loan`);
  }
  if (share < Math.min(MIN_SHARE, left)) {
    throw new FundingError(400, `The smallest share is ${formatINR(Math.min(MIN_SHARE, left))}`);
  }

  // 1. Reserve
  const loan = await Loan.findOneAndUpdate(
    {
      _id: loanId,
      status: "Approved",
      $expr: { $lte: [{ $add: [{ $ifNull: ["$fundedAmount", 0] }, share] }, "$amount"] }
    },
    { $inc: { fundedAmount: share } },
    { new: true }
  );
  if (!loan) {
    throw new FundingError(409, "Someone else just funded part of this loan. Refresh and try again.");
  }
  const unreserve = () => Loan.updateOne({ _id: loan._id }, { $inc: { fundedAmount: -share } });

  // 2. Debit lender
  const lenderWallet = await debitIfEnough(lenderUserId, share);
  if (!lenderWallet) {
    await unreserve();
    throw new FundingError(
      400,
      "Your wallet balance is too low for this amount. Add money to your wallet first."
    );
  }

  // 3. Record the share (topping up if this lender already has one)
  let investment;
  let newLender = false;
  try {
    const result = await Investment.findOneAndUpdate(
      { loanId: loan._id, lenderId: lender._id },
      { $inc: { amount: share }, $setOnInsert: { lenderUserId, status: "Committed" } },
      { upsert: true, new: true, includeResultMetadata: true }
    );
    investment = result.value;
    newLender = !result.lastErrorObject?.updatedExisting;
    await Loan.updateOne(
      { _id: loan._id },
      { $inc: { lenderCount: newLender ? 1 : 0 }, $addToSet: { fundedBy: lenderUserId } }
    );
    // The first lender in is the loan's lead lender
    await Loan.updateOne({ _id: loan._id, lenderId: { $exists: false } }, { $set: { lenderId: lender._id } });
  } catch (err) {
    if (investment) await Investment.updateOne({ _id: investment._id }, { $inc: { amount: -share } }).catch(() => {});
    await credit(lenderUserId, share);
    await unreserve();
    throw err;
  }

  // Bookkeeping for the share
  try {
    await Promise.all([
      Transaction.create({
        userId: lenderUserId,
        walletId: lenderWallet._id,
        loanId: loan._id,
        type: "Investment",
        amount: share,
        status: "Success",
        paymentMethod: "Wallet",
        note:
          share === loan.amount
            ? `Funded loan ${loan.loanId}`
            : `Funded ${formatINR(share)} of loan ${loan.loanId}`
      }),
      Lender.updateOne(
        { _id: lender._id },
        { $inc: { totalAmountLent: share, activeInvestments: newLender ? 1 : 0 } }
      )
    ]);
  } catch (err) {
    console.error(`Share in ${loan.loanId} recorded but bookkeeping failed:`, err);
  }

  // An admin may have withdrawn the loan while this share was being taken
  const now = await Loan.findById(loan._id);
  if (now?.status === "Rejected") {
    await refundCommitted(now);
    throw new FundingError(409, "This loan was withdrawn while you were funding it. Your money is back in your wallet.");
  }

  // 4. Fully raised? Pay the farmer and start the schedule
  let activated = null;
  if (loan.fundedAmount >= loan.amount) {
    activated = await activateLoan(loan._id).catch((err) => {
      console.error(`Loan ${loan.loanId} is fully funded but could not be activated yet:`, err);
      return null;
    });
  }

  const latest = activated || (await Loan.findById(loan._id));
  return {
    loan: latest,
    investment,
    share,
    activated: Boolean(activated),
    walletBalance: lenderWallet.balance
  };
};

/*
|--------------------------------------------------------------------------
| ACTIVATE A FULLY FUNDED LOAN
|--------------------------------------------------------------------------
|   1. Claim it (Approved -> Funding) so this runs only once
|   2. Credit the farmer the full amount
|   3. Mark the loan Active and create its repayment schedule
| Safe to retry: activateFullyFunded() picks up any loan left behind.
*/
export const activateLoan = async (loanId) => {
  // 1. Claim
  const loan = await Loan.findOneAndUpdate(
    { _id: loanId, status: "Approved", $expr: { $gte: ["$fundedAmount", "$amount"] } },
    { $set: { status: "Funding" } },
    { new: true }
  );
  if (!loan) return null;
  const release = () => Loan.updateOne({ _id: loan._id, status: "Funding" }, { $set: { status: "Approved" } });

  const farmer = await Farmer.findById(loan.farmerId);
  if (!farmer) {
    await release();
    throw new FundingError(404, "The farmer for this loan no longer exists");
  }

  // 2. Credit farmer
  let farmerWallet;
  try {
    farmerWallet = await credit(farmer.userId, loan.amount);
  } catch (err) {
    await release();
    throw err;
  }

  // 3. Activate and schedule
  try {
    const fundedAt = new Date();
    const totalRepayable = totalRepayableFor(loan);
    loan.status = "Active";
    loan.fundedAt = fundedAt;
    loan.repaymentStatus = "On Track";
    loan.totalRepayable = totalRepayable;
    loan.remainingBalance = totalRepayable;
    const installments = buildSchedule(loan, fundedAt);
    loan.dueDate = installments.at(-1).dueDate;
    await Payment.deleteMany({ loanId: loan._id });
    await Payment.insertMany(installments);
    await loan.save();
  } catch (err) {
    await Payment.deleteMany({ loanId: loan._id }).catch(() => {});
    await credit(farmer.userId, -loan.amount);
    await Loan.updateOne(
      { _id: loan._id },
      { $set: { status: "Approved" }, $unset: { fundedAt: "", repaymentStatus: "" } }
    );
    throw err;
  }

  try {
    await Promise.all([
      Investment.updateMany({ loanId: loan._id, status: "Committed" }, { $set: { status: "Active" } }),
      Transaction.create({
        userId: farmer.userId,
        walletId: farmerWallet._id,
        loanId: loan._id,
        type: "Disbursement",
        amount: loan.amount,
        status: "Success",
        paymentMethod: "Wallet",
        note:
          (loan.lenderCount || 1) > 1
            ? `Loan ${loan.loanId} disbursed (funded by ${loan.lenderCount} lenders)`
            : `Loan ${loan.loanId} disbursed`
      }),
      Farmer.updateOne({ _id: farmer._id }, { $inc: { totalBorrowed: loan.amount, activeLoanCount: 1 } })
    ]);
  } catch (err) {
    console.error(`Loan ${loan.loanId} activated but bookkeeping failed:`, err);
  }

  return loan;
};

/** Activate any loan that is fully funded but still waiting (e.g. after a crash). */
export const activateFullyFunded = async () => {
  const stuck = await Loan.find({ status: "Approved", $expr: { $gte: ["$fundedAmount", "$amount"] } }).select("_id");
  for (const { _id } of stuck) {
    await activateLoan(_id).catch((err) => console.error("Activation retry failed:", err.message));
  }
};

/*
|--------------------------------------------------------------------------
| REFUND (loan withdrawn before it was fully funded)
|--------------------------------------------------------------------------
| Returns every committed share to its lender. Called when an admin
| rejects an approved loan that has already raised some money.
*/
export const refundCommitted = async (loan) => {
  const shares = await Investment.find({ loanId: loan._id, status: "Committed" });
  for (const share of shares) {
    const claimed = await Investment.findOneAndUpdate(
      { _id: share._id, status: "Committed" },
      { $set: { status: "Refunded" } },
      { new: true }
    );
    if (!claimed) continue;
    try {
      const wallet = await credit(share.lenderUserId, share.amount);
      await Promise.all([
        Transaction.create({
          userId: share.lenderUserId,
          walletId: wallet?._id || (await getOrCreateWallet(share.lenderUserId))._id,
          loanId: loan._id,
          type: "Refund",
          amount: share.amount,
          status: "Success",
          paymentMethod: "Wallet",
          note: `Loan ${loan.loanId} was withdrawn; your ${formatINR(share.amount)} is back`
        }),
        Lender.updateOne(
          { _id: share.lenderId },
          { $inc: { totalAmountLent: -share.amount } }
        ),
        Lender.updateOne(
          { _id: share.lenderId, activeInvestments: { $gt: 0 } },
          { $inc: { activeInvestments: -1 } }
        )
      ]);
    } catch (err) {
      await Investment.updateOne({ _id: share._id }, { $set: { status: "Committed" } });
      throw err;
    }
  }
  await Loan.updateOne(
    { _id: loan._id },
    { $set: { fundedAmount: 0, lenderCount: 0, fundedBy: [] }, $unset: { lenderId: "" } }
  );
  return shares.length;
};
