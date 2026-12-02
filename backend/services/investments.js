import Investment from "../models/Investment.js";
import Lender from "../models/Lender.js";

/**
 * The lenders' shares of a loan. Loans funded before shared funding existed
 * have only `loan.lenderId`; their single share is created on first use.
 */
export const investmentsFor = async (loan, statuses = ["Committed", "Active", "Completed"]) => {
  const existing = await Investment.find({ loanId: loan._id, status: { $in: statuses } }).sort({ createdAt: 1 });
  if (existing.length || !loan.lenderId) return existing;

  const anyShare = await Investment.exists({ loanId: loan._id });
  if (anyShare) return existing;

  const lender = await Lender.findById(loan.lenderId);
  if (!lender) return existing;

  const total = loan.totalRepayable || loan.amount;
  const status = loan.status === "Completed" ? "Completed" : loan.status === "Active" ? "Active" : "Committed";
  const share = await Investment.findOneAndUpdate(
    { loanId: loan._id, lenderId: lender._id },
    {
      $setOnInsert: {
        lenderUserId: lender.userId,
        amount: loan.amount,
        repaid: Math.max(0, total - (loan.remainingBalance ?? total)),
        status
      }
    },
    { upsert: true, new: true }
  );
  return statuses.includes(share.status) ? [share] : [];
};
