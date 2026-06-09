import mongoose from "mongoose";

const schema =
    new mongoose.Schema({

        userId: {
            type:
                mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        balance: {
            type: Number,
            required: true
        },

        currency: {
            type: String,
            default: "INR"
        },

        isActive: {
            type: Boolean,
            default: true
        }

    },
        {
            timestamps: true
        });

export default
    mongoose.model(
        "Wallet",
        schema
    );