import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  loanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Loan",
    required: true
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Farmer",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ["Bank Transfer", "UPI", "Cash", "Cheque"],
    required: true
  },
  transactionId: String,
  status: {
    type: String,
    enum: ["Pending", "Success", "Failed"],
    default: "Pending"
  },
  receipt: String // URL to receipt
}, { timestamps: true });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;