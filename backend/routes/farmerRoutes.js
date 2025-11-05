import express from "express";
import Farmer from "../models/Farmer.js";
import { authenticateUser } from "./authRoutes.js"; // Import your middleware

const router = express.Router();

// --- ADD THIS ENTIRE ROUTE ---
router.put("/farmers/:id", authenticateUser, async (req, res) => {
  try {
    const updatedFarmer = await Farmer.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true } // Return the new doc
    );

    if (!updatedFarmer) {
      return res.status(404).json({ message: "Farmer not found" });
    }
    
    res.status(200).json({ message: "Profile updated successfully", profile: updatedFarmer });

  } catch (err) {
    console.error("Update Farmer Error:", err);
    res.status(500).json({ message: "Server error updating farmer" });
  }
});

// ... your other farmer routes ...

export default router;