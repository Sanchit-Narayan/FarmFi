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
| GET MY KYC STATUS
|--------------------------------------------------------------------------
| GET /api/kyc/me
*/
router.get("/me", requireAuth, async (req, res) => {
    try {

        const farmer = await Farmer.findOne({
            userId: req.session.user.id
        });

        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: "Farmer profile not found"
            });
        }

        res.status(200).json({
            success: true,
            kycStatus: farmer.kycStatus,
            verifiedDate: farmer.kycVerifiedDate,
            documents: farmer.kycDocuments
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch KYC details"
        });
    }
});

/*
|--------------------------------------------------------------------------
| UPLOAD KYC DOCUMENT
|--------------------------------------------------------------------------
| POST /api/kyc/upload
|--------------------------------------------------------------------------
*/
router.post("/upload", requireAuth, async (req, res) => {
    try {

        const {
            documentType,
            fileUrl
        } = req.body;

        if (!documentType || !fileUrl) {
            return res.status(400).json({
                success: false,
                message: "documentType and fileUrl are required"
            });
        }

        const farmer = await Farmer.findOne({
            userId: req.session.user.id
        });

        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: "Farmer profile not found"
            });
        }

        farmer.kycDocuments.push({
            documentType,
            fileUrl,
            verificationStatus: "Pending"
        });

        farmer.kycStatus = "Pending";

        await farmer.save();

        res.status(201).json({
            success: true,
            message: "KYC document uploaded successfully",
            documents: farmer.kycDocuments
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to upload KYC document"
        });
    }
});

/*
|--------------------------------------------------------------------------
| GET ALL PENDING KYC REQUESTS
|--------------------------------------------------------------------------
| GET /api/kyc/pending
|--------------------------------------------------------------------------
| Admin Only
*/
router.get(
    "/pending",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const farmers = await Farmer.find({
                kycStatus: "Pending"
            })
                .populate(
                    "userId",
                    "username email"
                );

            res.status(200).json({
                success: true,
                count: farmers.length,
                farmers
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch pending KYC requests"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| VERIFY FARMER KYC
|--------------------------------------------------------------------------
| PATCH /api/kyc/:farmerId/verify
|--------------------------------------------------------------------------
| Admin Only
*/
router.patch(
    "/:farmerId/verify",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const farmer = await Farmer.findById(
                req.params.farmerId
            );

            if (!farmer) {
                return res.status(404).json({
                    success: false,
                    message: "Farmer not found"
                });
            }

            farmer.kycStatus = "Verified";
            farmer.verifiedBy = req.session.user.id;
            farmer.kycVerifiedDate = new Date();

            farmer.kycDocuments.forEach(doc => {
                doc.verificationStatus = "Verified";
            });

            await farmer.save();

            res.status(200).json({
                success: true,
                message: "KYC verified successfully",
                farmer
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to verify KYC"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| REJECT FARMER KYC
|--------------------------------------------------------------------------
| PATCH /api/kyc/:farmerId/reject
|--------------------------------------------------------------------------
| Admin Only
*/
router.patch(
    "/:farmerId/reject",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const farmer = await Farmer.findById(
                req.params.farmerId
            );

            if (!farmer) {
                return res.status(404).json({
                    success: false,
                    message: "Farmer not found"
                });
            }

            farmer.kycStatus = "Rejected";
            farmer.verifiedBy = req.session.user.id;

            farmer.kycDocuments.forEach(doc => {
                doc.verificationStatus = "Rejected";
            });

            await farmer.save();

            res.status(200).json({
                success: true,
                message: "KYC rejected successfully",
                farmer
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to reject KYC"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| GET KYC DETAILS OF A FARMER
|--------------------------------------------------------------------------
| GET /api/kyc/:farmerId
|--------------------------------------------------------------------------
| Admin Only
*/
router.get(
    "/:farmerId",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const farmer = await Farmer.findById(
                req.params.farmerId
            )
                .populate(
                    "verifiedBy",
                    "username"
                );

            if (!farmer) {
                return res.status(404).json({
                    success: false,
                    message: "Farmer not found"
                });
            }

            res.status(200).json({
                success: true,
                kycStatus: farmer.kycStatus,
                verifiedDate: farmer.kycVerifiedDate,
                documents: farmer.kycDocuments,
                verifiedBy: farmer.verifiedBy
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch KYC details"
            });
        }
    }
);

export default router;