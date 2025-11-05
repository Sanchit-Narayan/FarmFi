import mongoose from "mongoose";

// ✅ Define User schema
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true, // no duplicate usernames
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["Farmer", "Lender", "Admin"], // only these values allowed
    required: true,
  },
}, { timestamps: true }); // adds createdAt & updatedAt automatically

// ✅ Create model
const User = mongoose.model("User", userSchema);

export default User;
