import express from "express";
import User from "../models/User.js";

const router = express.Router();

// ✅ Login route
router.post("/login", async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const user = await User.findOne({ username });

    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.password !== password) return res.status(401).json({ message: "Incorrect password" });
    if (user.role !== role) return res.status(403).json({ message: "Role mismatch" });

    res.status(200).json({ message: `Welcome ${user.username}!`, user });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Signup route
router.post("/signup", async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const existing = await User.findOne({ username });

    if (existing) return res.status(400).json({ message: "Username already exists" });

    const newUser = new User({ username, password, role });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully!", user: newUser });
  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
