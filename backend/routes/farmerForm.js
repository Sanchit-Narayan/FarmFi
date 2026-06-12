// routes/farmerRoutes.js
import express from "express";
import Farmer from "../models/Farmer.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| POST /api/farmers — Create a new farmer
|--------------------------------------------------------------------------
*/
router.post("/", async (req, res) => {
  try {
    const {
      userId,
      fullName,
      email,
      phone,
      farmName,
      farmType,
      farmSizeAcres,
      address,
      city,
      state,
      pincode,
      country,
      kycStatus,
      kycVerifiedAt,
      verifiedBy,
      totalBorrowed,
      activeLoanCount,
      creditScore,
      profilePicture,
    } = req.body;

    if (!fullName || !fullName.trim()) {
      return res.status(400).json({
        success: false,
        message: "Full name is required.",
      });
    }

    const farmer = new Farmer({
      userId:           userId || undefined,
      fullName:         fullName.trim(),
      email,
      phone,
      farmName,
      farmType,
      farmSizeAcres:    farmSizeAcres    ? Number(farmSizeAcres)    : undefined,
      address,
      city,
      state,
      pincode,
      country,
      kycStatus:        kycStatus        || undefined,
      kycVerifiedAt:    kycVerifiedAt    || undefined,
      verifiedBy:       verifiedBy       || undefined,
      totalBorrowed:    Number(totalBorrowed)    || 0,
      activeLoanCount:  Number(activeLoanCount)  || 0,
      creditScore:      Number(creditScore)      || 0,
      profilePicture,
    });

    const saved = await farmer.save();

    return res.status(201).json({
      success: true,
      message: "Farmer created successfully.",
      data: saved,
    });
  } catch (err) {
    console.error("❌ POST /api/farmers:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET /api/farmers — Get all farmers
|--------------------------------------------------------------------------
*/
router.get("/", async (req, res) => {
  try {
    const farmers = await Farmer.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Farmers fetched successfully.",
      data: farmers,
    });
  } catch (err) {
    console.error("❌ GET /api/farmers:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET /api/farmers/:id — Get single farmer by ID
|--------------------------------------------------------------------------
*/
router.get("/:id", async (req, res) => {
  try {
    const farmer = await Farmer.findById(req.params.id);

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Farmer fetched successfully.",
      data: farmer,
    });
  } catch (err) {
    console.error("❌ GET /api/farmers/:id:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
});

/*
|--------------------------------------------------------------------------
| PUT /api/farmers/:id — Update farmer by ID
|--------------------------------------------------------------------------
*/
router.put("/:id", async (req, res) => {
  try {
    const updated = await Farmer.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Farmer updated successfully.",
      data: updated,
    });
  } catch (err) {
    console.error("❌ PUT /api/farmers/:id:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
});

/*
|--------------------------------------------------------------------------
| DELETE /api/farmers/:id — Delete farmer by ID
|--------------------------------------------------------------------------
*/
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Farmer.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Farmer deleted successfully.",
    });
  } catch (err) {
    console.error("❌ DELETE /api/farmers/:id:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: err.message,
    });
  }
});

export default router;