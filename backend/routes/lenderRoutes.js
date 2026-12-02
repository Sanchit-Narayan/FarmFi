// routes/lenderRoutes.js

import express from "express";
import { requireRole } from "../middleware/auth.js";
import Lender from "../models/Lender.js";

const router = express.Router();

/*
| Fields a lender may set on their own profile. Verification status and
| lending totals are managed by the server and admins.
*/
const pickLenderFields = (body = {}) => {
    const out = {};
    for (const key of ["fullName", "phone", "profilePicture"]) {
        if (typeof body[key] === "string") out[key] = body[key].trim();
    }
    return out;
};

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
| ADMIN MIDDLEWARE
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
| CREATE LENDER PROFILE
|--------------------------------------------------------------------------
| POST /api/lenders
*/
router.post("/", requireRole("Lender"), async (req, res) => {
    try {

        const existingLender = await Lender.findOne({
            userId: req.session.user.id
        });

        if (existingLender) {
            return res.status(400).json({
                success: false,
                message: "Lender profile already exists"
            });
        }

        const lender = await Lender.create({
            ...pickLenderFields(req.body),
            userId: req.session.user.id,
            email: req.body.email,
            verificationStatus: "Pending"
        });

        res.status(201).json({
            success: true,
            message: "Lender profile created successfully",
            lender
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to create lender profile"
        });
    }
});

/*
|--------------------------------------------------------------------------
| GET MY LENDER PROFILE
|--------------------------------------------------------------------------
| GET /api/lenders/me
*/
router.get("/me", requireAuth, async (req, res) => {
    try {

        const lender = await Lender.findOne({
            userId: req.session.user.id
        });

        if (!lender) {
            return res.status(404).json({
                success: false,
                message: "Lender profile not found"
            });
        }

        res.status(200).json({
            success: true,
            lender
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch lender profile"
        });
    }
});

/*
|--------------------------------------------------------------------------
| GET ALL LENDERS
|--------------------------------------------------------------------------
| GET /api/lenders
|--------------------------------------------------------------------------
| Admin Only
*/
router.get(
    "/",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const lenders = await Lender.find()
                .populate(
                    "userId",
                    "username email role"
                );

            res.status(200).json({
                success: true,
                count: lenders.length,
                lenders
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch lenders"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| GET LENDER BY ID
|--------------------------------------------------------------------------
| GET /api/lenders/:id
*/
router.get("/:id", requireAuth, async (req, res) => {
    try {

        const lender = await Lender.findById(
            req.params.id
        ).populate(
            "userId",
            "username email role"
        );

        if (!lender) {
            return res.status(404).json({
                success: false,
                message: "Lender not found"
            });
        }

        res.status(200).json({
            success: true,
            lender
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch lender"
        });
    }
});

/*
|--------------------------------------------------------------------------
| UPDATE MY PROFILE
|--------------------------------------------------------------------------
| PUT /api/lenders/me
*/
router.put("/me", requireRole("Lender"), async (req, res) => {
    try {

        const lender = await Lender.findOneAndUpdate(
            {
                userId: req.session.user.id
            },
            { $set: pickLenderFields(req.body) },
            {
                new: true,
                runValidators: true
            }
        );

        if (!lender) {
            return res.status(404).json({
                success: false,
                message: "Lender profile not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            lender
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
| VERIFY LENDER
|--------------------------------------------------------------------------
| PATCH /api/lenders/:id/verify
|--------------------------------------------------------------------------
| Admin Only
*/
router.patch(
    "/:id/verify",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const lender = await Lender.findById(
                req.params.id
            );

            if (!lender) {
                return res.status(404).json({
                    success: false,
                    message: "Lender not found"
                });
            }

            lender.verificationStatus = "Verified";

            await lender.save();

            res.status(200).json({
                success: true,
                message: "Lender verified successfully",
                lender
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to verify lender"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| REJECT LENDER
|--------------------------------------------------------------------------
| PATCH /api/lenders/:id/reject
|--------------------------------------------------------------------------
| Admin Only
*/
router.patch(
    "/:id/reject",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const lender = await Lender.findById(
                req.params.id
            );

            if (!lender) {
                return res.status(404).json({
                    success: false,
                    message: "Lender not found"
                });
            }

            lender.verificationStatus = "Rejected";

            await lender.save();

            res.status(200).json({
                success: true,
                message: "Lender rejected successfully",
                lender
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to reject lender"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| LENDER DASHBOARD
|--------------------------------------------------------------------------
| GET /api/lenders/dashboard/me
*/
router.get(
    "/dashboard/me",
    requireAuth,
    async (req, res) => {
        try {

            const lender = await Lender.findOne({
                userId: req.session.user.id
            });

            if (!lender) {
                return res.status(404).json({
                    success: false,
                    message: "Lender profile not found"
                });
            }

            res.status(200).json({
                success: true,
                dashboard: {
                    fullName: lender.fullName,
                    verificationStatus:
                        lender.verificationStatus,
                    totalAmountLent:
                        lender.totalAmountLent,
                    activeInvestments:
                        lender.activeInvestments
                }
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to load lender dashboard"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| DELETE LENDER
|--------------------------------------------------------------------------
| DELETE /api/lenders/:id
|--------------------------------------------------------------------------
| Admin Only
*/
router.delete(
    "/:id",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const lender =
                await Lender.findByIdAndDelete(
                    req.params.id
                );

            if (!lender) {
                return res.status(404).json({
                    success: false,
                    message: "Lender not found"
                });
            }

            res.status(200).json({
                success: true,
                message:
                    "Lender deleted successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to delete lender"
            });
        }
    }
);

export default router;