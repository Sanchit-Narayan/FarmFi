import express from "express";
import User from "../models/User.js";
import Farmer from "../models/Farmer.js";
// import Lender from "../models/Lender.js"; // --- EDITED --- (File does not exist)

const router = express.Router();

// ✅ Middleware to check if user is authenticated (session-based)
export const authenticateUser = (req, res, next) => {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({ message: "Please login to access this resource" });
  }
  next();
};

// ✅ Middleware to check user role
export const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.session.userRole || !roles.includes(req.session.userRole)) {
      return res.status(403).json({ message: "Access denied. Insufficient permissions." });
    }
    next();
  };
};

// ✅ Login route
router.post("/login", async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const user = await User.findOne({ username });

    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.password !== password) return res.status(401).json({ message: "Incorrect password" });
    if (user.role !== role) return res.status(403).json({ message: "Role mismatch" });

    // Create session
    req.session.userId = user._id;
    req.session.username = user.username;
    req.session.userRole = user.role;

    // Get profile data based on role
    let profileData = null;
    if (user.role === "Farmer") {
      profileData = await Farmer.findOne({ userId: user._id });
    } 
    // --- EDITED ---
    // else if (user.role === "Lender") {
    //   profileData = await Lender.findOne({ userId: user._id });
    // }

    res.status(200).json({ 
      message: `Welcome ${user.username}!`, 
      user: {
        id: user._id,
        username: user.username,
        role: user.role
      },
      profile: profileData
    });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Signup route
router.post("/signup", async (req, res) => {
  try {
    const { username, password, role, email, phone } = req.body;

    // Validate required fields
    if (!username || !password || !role) {
      return res.status(400).json({ message: "Username, password, and role are required" });
    }

    const existing = await User.findOne({ username });
    if (existing) return res.status(400).json({ message: "Username already exists" });

    // Check if email exists (for Farmer/Lender)
    if (email) {
      const existingEmail = await User.findOne({ email });
      if (existingEmail) return res.status(400).json({ message: "Email already exists" });
    }

    const newUser = new User({ username, password, role, email });
    await newUser.save();

    // Create corresponding profile based on role
    if (role === "Farmer") {
      const farmer = new Farmer({
        userId: newUser._id,
        fullName: username,
        email: email || "",
        phone: phone || "",
        kycStatus: "Pending",
        farmDetails: {
          farmName: "",
          farmType: "",
          farmSize: 0,
          location: {
            address: "",
            city: "",
            state: "",
            country: "India",
            pincode: ""
          }
        }
      });
      await farmer.save();
    } 
    // --- EDITED ---
    // else if (role === "Lender") {
    //   const lender = new Lender({
    //     userId: newUser._id,
    //     fullName: username,
    //     email: email || "",
    //     phone: phone || "",
    //     verificationStatus: "Pending"
    //   });
    //   await lender.save();
    // }

    // Create session
    req.session.userId = newUser._id;
    req.session.username = newUser.username;
    req.session.userRole = newUser.role;

    res.status(201).json({ 
      message: "User registered successfully!", 
      user: {
        id: newUser._id,
        username: newUser.username,
        role: newUser.role
      }
    });
  } catch (err) {
    console.error("Signup Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Logout route
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: "Could not log out, please try again" });
    }
    res.clearCookie("connect.sid"); // Clear session cookie
    res.status(200).json({ message: "Logged out successfully" });
  });
});

// ✅ Get current user (check session)
router.get("/me", authenticateUser, async (req, res) => {
  try {
    const user = await User.findById(req.session.userId).select("-password");
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Get profile data based on role
    let profileData = null;
    if (user.role === "Farmer") {
      profileData = await Farmer.findOne({ userId: user._id });
    } 
    // --- EDITED ---
    // else if (user.role === "Lender") {
    //   profileData = await Lender.findOne({ userId: user._id });
    // }

    res.status(200).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role
      },
      profile: profileData
    });
  } catch (err) {
    console.error("Get user error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// ✅ Change password
router.post("/change-password", authenticateUser, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        message: "Current password and new password are required" 
      });
    }

    const user = await User.findById(req.session.userId);
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.password !== currentPassword) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: "Password changed successfully" });
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;