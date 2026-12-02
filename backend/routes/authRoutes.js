import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import {
  createProfileForUser,
  getProfileForUser,
  publicUser
} from "../utils/profile.js";

const router = express.Router();

/*
| Roles a visitor may pick when signing up. Admin accounts are created
| with `npm run seed` (or directly in the database), never from the form.
*/
const SELF_SERVICE_ROLES = ["Farmer", "Lender"];

const startSession = (req, user) =>
  new Promise((resolve, reject) => {
    // New session id on every login to prevent session fixation
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.user = {
        id: user._id,
        username: user.username,
        role: user.role
      };
      resolve();
    });
  });

/**
 * REGISTER USER
 * POST /api/auth/register
 * Creates the user and its Farmer/Lender profile, then logs them in.
 */
router.post("/register", async (req, res) => {
  let user;
  try {
    const { username, password, role, phone, fullName } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    if (!username || !password || !role || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Username, password, role, email and phone are required"
      });
    }

    if (!SELF_SERVICE_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "You can only sign up as a Farmer or a Lender"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      });
    }

    const existingUser = await User.findOne({
      $or: [{ username: username.trim() }, { email }]
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "That username or email is already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    user = await User.create({
      username: username.trim(),
      password: hashedPassword,
      role,
      email
    });

    const profile = await createProfileForUser(user, {
      fullName: fullName?.trim(),
      email,
      phone: String(phone).trim()
    });

    await startSession(req, user);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: publicUser(user),
      profile
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    // Don't leave a user behind without a profile
    if (user) {
      await User.deleteOne({ _id: user._id }).catch(() => {});
    }

    const duplicate = error?.code === 11000;
    res.status(duplicate ? 409 : 500).json({
      success: false,
      message: duplicate
        ? "That username or email is already registered"
        : "Registration failed"
    });
  }
});


/**
 * LOGIN USER
 * POST /api/auth/login
 */
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required"
      });
    }

    const user = await User.findOne({ username: username.trim() });

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    user.lastLogin = new Date();
    await user.save();

    await startSession(req, user);

    const profile = await getProfileForUser(user);

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: publicUser(user),
      profile
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


/**
 * GET CURRENT USER
 * GET /api/auth/me
 * Returns the logged-in user and their Farmer/Lender profile (null for admins).
 */
router.get("/me", async (req, res) => {
  try {

    if (!req.session.user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated"
      });
    }

    const user = await User.findById(
      req.session.user.id
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const profile = await getProfileForUser(user);

    res.status(200).json({
      success: true,
      user: publicUser(user),
      profile
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


/**
 * CHANGE PASSWORD
 * POST /api/auth/change-password
 */
router.post("/change-password", async (req, res) => {
  try {

    if (!req.session.user) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated"
      });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    const user = await User.findById(
      req.session.user.id
    );

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    user.password = await bcrypt.hash(
      newPassword,
      10
    );

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});


/**
 * LOGOUT USER
 * POST /api/auth/logout
 */
router.post("/logout", (req, res) => {

  req.session.destroy((err) => {

    if (err) {
      return res.status(500).json({
        success: false,
        message: "Logout failed"
      });
    }

    res.clearCookie("connect.sid");

    res.status(200).json({
      success: true,
      message: "Logged out successfully"
    });
  });
});

export default router;