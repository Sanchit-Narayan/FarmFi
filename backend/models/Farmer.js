// models/Farmer.js
import mongoose from "mongoose";

const farmerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  phone: {
    type: String,
    required: true
  },
  farmDetails: {
    farmName: String,
    farmType: String, // Wheat, Rice, Coffee, etc.
    farmSize: Number, // in acres
    location: {
      address: String,
      city: String,
      state: String,
      country: String,
      pincode: String
    }
  },
  // Not Submitted -> Pending (documents uploaded) -> Verified | Rejected
  kycStatus: {
    type: String,
    enum: ["Not Submitted", "Pending", "Verified", "Rejected"],
    default: "Not Submitted"
  },
  kycDocuments: [{
    documentType: {
      type: String,
      enum: ["ID Proof", "Address Proof", "Farm Ownership", "Other"]
    },
    fileUrl: String,
    // Stored file on disk (under uploads/kyc) and its original details
    storedName: String,
    originalName: String,
    mimeType: String,
    size: Number,
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    verificationStatus: {
      type: String,
      enum: ["Pending", "Verified", "Rejected"],
      default: "Pending"
    }
  }],
  kycVerifiedDate: Date,
  kycSubmittedAt: Date,
  kycRejectionReason: String,
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User" // Admin who verified
  },
  totalBorrowed: {
    type: Number,
    default: 0
  },
  activeLoanCount: {
    type: Number,
    default: 0
  },
  // creditScore: {
  //   type: Number,
  //   default: 0
  // },
  profilePicture: String
}, { timestamps: true });

const Farmer = mongoose.model("Farmer", farmerSchema);

export default Farmer;