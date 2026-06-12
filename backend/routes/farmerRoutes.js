// // routes/farmerRoutes.js

// import express from "express";
// import Farmer from "../models/Farmer.js";

// const router = express.Router();

// /*
// |--------------------------------------------------------------------------
// | AUTH MIDDLEWARE
// |--------------------------------------------------------------------------
// */
// const requireAuth = (req, res, next) => {
//   if (!req.session.user) {
//     return res.status(401).json({
//       success: false,
//       message: "Please login first"
//     });
//   }

//   next();
// };

// /*
// |--------------------------------------------------------------------------
// | ADMIN ONLY MIDDLEWARE
// |--------------------------------------------------------------------------
// */
// const requireAdmin = (req, res, next) => {
//   if (req.session.user.role !== "Admin") {
//     return res.status(403).json({
//       success: false,
//       message: "Admin access required"
//     });
//   }

//   next();
// };

// /*
// |--------------------------------------------------------------------------
// | CREATE FARMER PROFILE
// |--------------------------------------------------------------------------
// | POST /api/farmers
// */
// router.post("/", requireAuth, async (req, res) => {
//   try {
//     const existingFarmer = await Farmer.findOne({
//       userId: req.session.user.id
//     });

//     if (existingFarmer) {
//       return res.status(400).json({
//         success: false,
//         message: "Farmer profile already exists"
//       });
//     }

//     const farmer = await Farmer.create({
//       userId: req.session.user.id,
//       ...req.body
//     });

//     res.status(201).json({
//       success: true,
//       message: "Farmer profile created successfully",
//       farmer
//     });

//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       success: false,
//       message: "Failed to create farmer profile"
//     });
//   }
// });

// /*
// |--------------------------------------------------------------------------
// | GET MY FARMER PROFILE
// |--------------------------------------------------------------------------
// | GET /api/farmers/me
// */
// router.get("/me", requireAuth, async (req, res) => {
//   try {

//     const farmer = await Farmer.findOne({
//       userId: req.session.user.id
//     }).populate(
//       "verifiedBy",
//       "username email"
//     );

//     if (!farmer) {
//       return res.status(404).json({
//         success: false,
//         message: "Farmer profile not found"
//       });
//     }

//     res.status(200).json({
//       success: true,
//       farmer
//     });

//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch farmer profile"
//     });
//   }
// });

// /*
// |--------------------------------------------------------------------------
// | GET ALL FARMERS
// |--------------------------------------------------------------------------
// | GET /api/farmers
// |--------------------------------------------------------------------------
// | Admin Only
// */
// router.get("/", requireAuth, requireAdmin, async (req, res) => {
//   try {

//     const farmers = await Farmer.find()
//       .populate("userId", "username email role")
//       .populate("verifiedBy", "username");

//     res.status(200).json({
//       success: true,
//       count: farmers.length,
//       farmers
//     });

//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch farmers"
//     });
//   }
// });

// /*
// |--------------------------------------------------------------------------
// | GET FARMER BY ID
// |--------------------------------------------------------------------------
// | GET /api/farmers/:id
// */
// router.get("/:id", requireAuth, async (req, res) => {
//   try {

//     const farmer = await Farmer.findById(req.params.id)
//       .populate("userId", "username email role")
//       .populate("verifiedBy", "username");

//     if (!farmer) {
//       return res.status(404).json({
//         success: false,
//         message: "Farmer not found"
//       });
//     }

//     res.status(200).json({
//       success: true,
//       farmer
//     });

//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       success: false,
//       message: "Failed to fetch farmer"
//     });
//   }
// });

// /*
// |--------------------------------------------------------------------------
// | UPDATE MY PROFILE
// |--------------------------------------------------------------------------
// | PUT /api/farmers/me
// */
// router.put("/me", requireAuth, async (req, res) => {
//   try {

//     const farmer = await Farmer.findOneAndUpdate(
//       {
//         userId: req.session.user.id
//       },
//       req.body,
//       {
//         new: true,
//         runValidators: true
//       }
//     );

//     if (!farmer) {
//       return res.status(404).json({
//         success: false,
//         message: "Farmer profile not found"
//       });
//     }

//     res.status(200).json({
//       success: true,
//       message: "Profile updated successfully",
//       farmer
//     });

//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       success: false,
//       message: "Failed to update profile"
//     });
//   }
// });

// /*
// |--------------------------------------------------------------------------
// | DELETE FARMER
// |--------------------------------------------------------------------------
// | DELETE /api/farmers/:id
// |--------------------------------------------------------------------------
// | Admin Only
// */
// router.delete(
//   "/:id",
//   requireAuth,
//   requireAdmin,
//   async (req, res) => {
//     try {

//       const farmer = await Farmer.findByIdAndDelete(
//         req.params.id
//       );

//       if (!farmer) {
//         return res.status(404).json({
//           success: false,
//           message: "Farmer not found"
//         });
//       }

//       res.status(200).json({
//         success: true,
//         message: "Farmer deleted successfully"
//       });

//     } catch (error) {
//       console.error(error);

//       res.status(500).json({
//         success: false,
//         message: "Failed to delete farmer"
//       });
//     }
//   }
// );

// export default router;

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