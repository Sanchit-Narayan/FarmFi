import mongoose from "mongoose";

/*
| One lender's share of one loan. Several lenders can fund the same loan;
| each repayment is split between them in proportion to `amount`.
|   Committed: money taken from the lender, loan still raising the rest
|   Active:    loan fully funded and being repaid
|   Completed: loan fully repaid
|   Refunded:  loan was withdrawn before it filled; money returned
*/
const schema = new mongoose.Schema(
  {
    loanId: { type: mongoose.Schema.Types.ObjectId, ref: "Loan", required: true, index: true },
    lenderId: { type: mongoose.Schema.Types.ObjectId, ref: "Lender", required: true, index: true },
    lenderUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0 },
    repaid: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Committed", "Active", "Completed", "Refunded"],
      default: "Committed",
      index: true
    }
  },
  { timestamps: true }
);

// A lender who adds to the same loan twice tops up one share
schema.index({ loanId: 1, lenderId: 1 }, { unique: true });

export default mongoose.model("Investment", schema);
