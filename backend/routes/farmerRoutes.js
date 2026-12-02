// routes/farmerRoutes.js
import express from "express";
import Farmer from "../models/Farmer.js";
import { requireAdmin, requireAuth, requireRole } from "../middleware/auth.js";
import { creditScoreFor } from "../services/creditScore.js";
import { refreshOverdue } from "../services/repayments.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| EDITABLE FIELDS
|--------------------------------------------------------------------------
| A farmer can only change these. KYC status, verification, borrowing
| totals and the linked user are managed by the server and admins.
| Accepts either the nested shape (farmDetails.location.city) or flat
| fields (city, farmName, farmSizeAcres) for convenience.
*/
const buildProfileUpdate = (body = {}) => {
  const farm = body.farmDetails || {};
  const loc = farm.location || {};
  const pick = (...values) => values.find((v) => v !== undefined);

  const candidate = {
    fullName: body.fullName,
    phone: body.phone,
    profilePicture: body.profilePicture,
    "farmDetails.farmName": pick(farm.farmName, body.farmName),
    "farmDetails.farmType": pick(farm.farmType, body.farmType),
    "farmDetails.farmSize": pick(farm.farmSize, body.farmSize, body.farmSizeAcres),
    "farmDetails.location.address": pick(loc.address, body.address),
    "farmDetails.location.city": pick(loc.city, body.city),
    "farmDetails.location.state": pick(loc.state, body.state),
    "farmDetails.location.country": pick(loc.country, body.country),
    "farmDetails.location.pincode": pick(loc.pincode, body.pincode)
  };

  const update = {};
  for (const [key, value] of Object.entries(candidate)) {
    if (value === undefined) continue;
    if (key === "farmDetails.farmSize") {
      const size = Number(value);
      if (value !== "" && !Number.isNaN(size)) update[key] = size;
      continue;
    }
    update[key] = typeof value === "string" ? value.trim() : value;
  }
  return update;
};

const notFound = (res) =>
  res.status(404).json({ success: false, message: "Farmer profile not found" });

/*
|--------------------------------------------------------------------------
| GET MY PROFILE
|--------------------------------------------------------------------------
| GET /api/farmers/me
*/
router.get("/me", requireRole("Farmer"), async (req, res) => {
  try {
    const farmer = await Farmer.findOne({ userId: req.session.user.id });
    if (!farmer) return notFound(res);
    res.status(200).json({ success: true, data: farmer });
  } catch (err) {
    console.error("GET /api/farmers/me:", err);
    res.status(500).json({ success: false, message: "Failed to fetch profile" });
  }
});

/*
|--------------------------------------------------------------------------
| MY FARM CREDIT SCORE
|--------------------------------------------------------------------------
| GET /api/farmers/me/credit-score
| 300-900, with the factors that make it up. Lenders see the same score.
*/
router.get("/me/credit-score", requireRole("Farmer"), async (req, res) => {
  try {
    await refreshOverdue();
    const farmer = await Farmer.findOne({ userId: req.session.user.id });
    if (!farmer) return notFound(res);
    res.status(200).json({ success: true, creditScore: await creditScoreFor(farmer) });
  } catch (err) {
    console.error("GET /api/farmers/me/credit-score:", err);
    res.status(500).json({ success: false, message: "Failed to work out your credit score" });
  }
});

/*
|--------------------------------------------------------------------------
| UPDATE MY PROFILE
|--------------------------------------------------------------------------
| PUT /api/farmers/me
*/
router.put("/me", requireRole("Farmer"), async (req, res) => {
  try {
    const update = buildProfileUpdate(req.body);

    if (update.fullName === "") {
      return res.status(400).json({ success: false, message: "Full name is required." });
    }

    const farmer = await Farmer.findOneAndUpdate(
      { userId: req.session.user.id },
      { $set: update },
      { new: true, runValidators: true }
    );
    if (!farmer) return notFound(res);

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: farmer
    });
  } catch (err) {
    console.error("PUT /api/farmers/me:", err);
    res.status(500).json({ success: false, message: "Failed to update profile" });
  }
});

/*
|--------------------------------------------------------------------------
| GET ALL FARMERS (Admin)
|--------------------------------------------------------------------------
| GET /api/farmers
*/
router.get("/", requireAdmin, async (req, res) => {
  try {
    const farmers = await Farmer.find()
      .populate("userId", "username email role")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: farmers.length, data: farmers });
  } catch (err) {
    console.error("GET /api/farmers:", err);
    res.status(500).json({ success: false, message: "Failed to fetch farmers" });
  }
});

/*
|--------------------------------------------------------------------------
| GET FARMER BY ID (Admin, Lender, or the farmer themself)
|--------------------------------------------------------------------------
| GET /api/farmers/:id
*/
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const farmer = await Farmer.findById(req.params.id);
    if (!farmer) return notFound(res);

    const { role, id } = req.session.user;
    const isOwner = String(farmer.userId) === String(id);
    if (!isOwner && role !== "Admin" && role !== "Lender") {
      return res.status(403).json({ success: false, message: "Not allowed" });
    }

    res.status(200).json({ success: true, data: farmer });
  } catch (err) {
    console.error("GET /api/farmers/:id:", err);
    res.status(500).json({ success: false, message: "Failed to fetch farmer" });
  }
});

/*
|--------------------------------------------------------------------------
| DELETE FARMER (Admin)
|--------------------------------------------------------------------------
| DELETE /api/farmers/:id
*/
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const deleted = await Farmer.findByIdAndDelete(req.params.id);
    if (!deleted) return notFound(res);
    res.status(200).json({ success: true, message: "Farmer deleted successfully." });
  } catch (err) {
    console.error("DELETE /api/farmers/:id:", err);
    res.status(500).json({ success: false, message: "Failed to delete farmer" });
  }
});

export default router;
