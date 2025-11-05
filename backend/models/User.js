// models/User.js
import React, { useState } from 'react';
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ["Farmer", "Lender", "Admin"],
    required: true
  },
  email: {
    type: String,
    sparse: true, // Allows null/undefined but enforces uniqueness when present
    trim: true,
    lowercase: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  }
}, { timestamps: true });

const User = mongoose.model("User", userSchema);

export default User;