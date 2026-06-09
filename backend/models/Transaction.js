import mongoose from "mongoose";

const schema =
    new mongoose.Schema({

        userId: {
            type:
                mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        loanId: {
            type:
                mongoose.Schema.Types.ObjectId,
            ref: "Loan"
        },

        walletId: {
            type:
                mongoose.Schema.Types.ObjectId,
            ref: "Wallet"
        },

        type: {
            type: String,
            required: true
        },

        amount: {
            type: Number,
            required: true
        },

        status: {
            type: String,
            index: true
        },

        paymentMethod: String,

        transactionRef: String,

        note: String,

        date: {
            type: Date,
            default: Date.now
        }

    },
        {
            timestamps: true
        });

export default
    mongoose.model(
        "Transaction",
        schema
    );