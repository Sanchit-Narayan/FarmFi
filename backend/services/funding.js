import Loan from "../models/Loan.js";
import Farmer from "../models/Farmer.js";
import Lender from "../models/Lender.js";
import Transaction from "../models/Transaction.js";
import Payment from "../models/Payment.js";
import { buildSchedule, totalRepayableFor } from "./repayments.js";
import { credit, debitIfEnough } from "./wallets.js";

export class FundingError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/*
|--------------------------------------------------------------------------
| FUND A LOAN
|--------------------------------------------------------------------------
| Moves the loan amount from the lender's wallet to the farmer's wallet
| and activates the loan.
|
| All-or-nothing without needing a MongoDB replica set: each step is a
| single atomic update, and if a later step fails the earlier ones are
| undone in reverse order.
|   1. Claim the loan (Approved -> Funding) so nobody else can fund it
|   2. Debit the lender, only if their balance covers it
|   3. Credit the farmer
|   4. Mark the loan Active, create its repayment schedule, and record
|      transactions and totals
*/
export const fundLoan = async ({ loanId, lenderUserId }) => {
  const lender = await Lender.findOne({ userId: lenderUserId });
  if (!lender) throw new FundingError(404, "Lender profile not found");

  // 1. Claim
  const loan = await Loan.findOneAndUpdate(
    { _id: loanId, status: "Approved" },
    { $set: { status: "Funding", lenderId: lender._id } },
    { new: true }
  );
  if (!loan) {
    const exists = await Loan.exists({ _id: loanId });
    throw new FundingError(
      exists ? 409 : 404,
      exists ? "This loan is no longer open for funding" : "Loan not found"
    );
  }

  const releaseClaim = () =>
    Loan.updateOne(
      { _id: loan._id, status: "Funding" },
      { $set: { status: "Approved" }, $unset: { lenderId: "" } }
    );

  const farmer = await Farmer.findById(loan.farmerId);
  if (!farmer) {
    await releaseClaim();
    throw new FundingError(404, "The farmer for this loan no longer exists");
  }

  // 2. Debit lender
  const lenderWallet = await debitIfEnough(lenderUserId, loan.amount);
  if (!lenderWallet) {
    await releaseClaim();
    throw new FundingError(
      400,
      "Your wallet balance is too low to fund this loan. Add money to your wallet first."
    );
  }

  // 3. Credit farmer
  let farmerWallet;
  try {
    farmerWallet = await credit(farmer.userId, loan.amount);
  } catch (err) {
    await credit(lenderUserId, loan.amount); // refund
    await releaseClaim();
    throw err;
  }

  // 4. Activate, and create the monthly repayment schedule
  try {
    const fundedAt = new Date();
    const totalRepayable = totalRepayableFor(loan);
    loan.status = "Active";
    loan.fundedBy = [lenderUserId];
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
    await credit(lenderUserId, loan.amount);
    await Loan.updateOne(
      { _id: loan._id },
      {
        $set: { status: "Approved" },
        $unset: { lenderId: "", fundedBy: "", fundedAt: "", repaymentStatus: "" }
      }
    );
    throw err;
  }

  // Bookkeeping: the money has moved, so failures here are logged, not undone
  try {
    await Promise.all([
      Transaction.create([
        {
          userId: lenderUserId,
          walletId: lenderWallet._id,
          loanId: loan._id,
          type: "Investment",
          amount: loan.amount,
          status: "Success",
          paymentMethod: "Wallet",
          note: `Funded loan ${loan.loanId}`
        },
        {
          userId: farmer.userId,
          walletId: farmerWallet._id,
          loanId: loan._id,
          type: "Disbursement",
          amount: loan.amount,
          status: "Success",
          paymentMethod: "Wallet",
          note: `Loan ${loan.loanId} disbursed`
        }
      ]),
      Farmer.updateOne(
        { _id: farmer._id },
        { $inc: { totalBorrowed: loan.amount, activeLoanCount: 1 } }
      ),
      Lender.updateOne(
        { _id: lender._id },
        { $inc: { totalAmountLent: loan.amount, activeInvestments: 1 } }
      )
    ]);
  } catch (err) {
    console.error(`Loan ${loan.loanId} funded but bookkeeping failed:`, err);
  }

  return { loan, walletBalance: lenderWallet.balance };
};
