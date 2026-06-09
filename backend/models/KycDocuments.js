import mongoose from "mongoose";

const schema =
    new mongoose.Schema({

        userId: {
            type:
                mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        docType: {
            type: String,
            required: true
        },

        fileUrl: {
            type: String,
            required: true
        },

        status: {
            type: String,
            index: true
        },

        reviewNote: String,

        reviewedBy: {
            type:
                mongoose.Schema.Types.ObjectId,
            ref: "User"
        },

        reviewedAt: Date,

        uploadedAt: {
            type: Date,
            default: Date.now
        }

    },
        {
            timestamps: true
        });

export default
    mongoose.model(
        "KycDocument",
        schema
    );