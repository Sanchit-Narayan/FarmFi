import mongoose from "mongoose";

const lenderSchema =
    new mongoose.Schema({

        userId: {
            type:
                mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        fullName: {
            type: String,
            required: true
        },

        email: String,

        phone: String,

        verificationStatus: {
            type: String,
            index: true
        },

        totalAmountLent: {
            type: Number,
            default: 0
        },

        activeInvestments: {
            type: Number,
            default: 0
        },

        profilePicture: String

    },
        {
            timestamps: true
        });

export default
    mongoose.model(
        "Lender",
        lenderSchema
    );