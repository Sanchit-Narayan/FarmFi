// routes/farmerRoutes.js

import express from "express";
import Farmer from "../models/Farmer.js";

const router = express.Router();

/*
|--------------------------------------------------------------------------
| AUTH MIDDLEWARE
|--------------------------------------------------------------------------
*/
const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({
      success: false,
      message: "Please login first"
    });
  }

  next();
};

/*
|--------------------------------------------------------------------------
| ADMIN ONLY MIDDLEWARE
|--------------------------------------------------------------------------
*/
const requireAdmin = (req, res, next) => {
  if (req.session.user.role !== "Admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }

  next();
};

/*
|--------------------------------------------------------------------------
| CREATE FARMER PROFILE
|--------------------------------------------------------------------------
| POST /api/farmers
*/
router.post("/", requireAuth, async (req, res) => {
  try {
    const existingFarmer = await Farmer.findOne({
      userId: req.session.user.id
    });

    if (existingFarmer) {
      return res.status(400).json({
        success: false,
        message: "Farmer profile already exists"
      });
    }

    const farmer = await Farmer.create({
      userId: req.session.user.id,
      ...req.body
    });

    res.status(201).json({
      success: true,
      message: "Farmer profile created successfully",
      farmer
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create farmer profile"
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET MY FARMER PROFILE
|--------------------------------------------------------------------------
| GET /api/farmers/me
*/
router.get("/me", requireAuth, async (req, res) => {
  try {

    const farmer = await Farmer.findOne({
      userId: req.session.user.id
    }).populate(
      "verifiedBy",
      "username email"
    );

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer profile not found"
      });
    }

    res.status(200).json({
      success: true,
      farmer
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch farmer profile"
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET ALL FARMERS
|--------------------------------------------------------------------------
| GET /api/farmers
|--------------------------------------------------------------------------
| Admin Only
*/
router.get("/", requireAuth, requireAdmin, async (req, res) => {
  try {

    const farmers = await Farmer.find()
      .populate("userId", "username email role")
      .populate("verifiedBy", "username");

    res.status(200).json({
      success: true,
      count: farmers.length,
      farmers
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch farmers"
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET FARMER BY ID
|--------------------------------------------------------------------------
| GET /api/farmers/:id
*/
router.get("/:id", requireAuth, async (req, res) => {
  try {

    const farmer = await Farmer.findById(req.params.id)
      .populate("userId", "username email role")
      .populate("verifiedBy", "username");

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found"
      });
    }

    res.status(200).json({
      success: true,
      farmer
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch farmer"
    });
  }
});

/*
|--------------------------------------------------------------------------
| UPDATE MY PROFILE
|--------------------------------------------------------------------------
| PUT /api/farmers/me
*/
router.put("/me", requireAuth, async (req, res) => {
  try {

    const farmer = await Farmer.findOneAndUpdate(
      {
        userId: req.session.user.id
      },
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer profile not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      farmer
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update profile"
    });
  }
});

/*
|--------------------------------------------------------------------------
| DELETE FARMER
|--------------------------------------------------------------------------
| DELETE /api/farmers/:id
|--------------------------------------------------------------------------
| Admin Only
*/
router.delete(
  "/:id",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {

      const farmer = await Farmer.findByIdAndDelete(
        req.params.id
      );

      if (!farmer) {
        return res.status(404).json({
          success: false,
          message: "Farmer not found"
        });
      }

      res.status(200).json({
        success: true,
        message: "Farmer deleted successfully"
      });

    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message: "Failed to delete farmer"
      });
    }
  }
);

export default router;