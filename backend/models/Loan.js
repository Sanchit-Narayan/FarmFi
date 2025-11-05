// models/Loan.js
import mongoose from "mongoose";

const loanSchema = new mongoose.Schema({
  loanId: {
    type: String,
    required: true,
    unique: true // #FL001, #FL002, etc.
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Farmer",
    required: true
  },
  lenderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Lender"
  },
  purpose: {
    type: String,
    required: true // "Crop Seeds Purchase", "Equipment Upgrade"
  },
  amount: {
    type: Number,
    required: true
  },
  remainingBalance: {
    type: Number,
    required: true
  },
  interestRate: {
    type: Number,
    required: true
  },
  dueDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ["Pending", "Under review", "Approved", "Active", "Completed", "Rejected", "Defaulted"],
    default: "Pending"
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User" // Admin who approved
  },
  approvedDate: Date,
  completedDate: Date,
  repaymentSchedule: [{
    dueDate: Date,
    amount: Number,
    status: {
      type: String,
      enum: ["Pending", "Paid", "Overdue"],
      default: "Pending"
    }
  }]
}, { timestamps: true });

const Loan = mongoose.model("Loan", loanSchema);

export default Loan;