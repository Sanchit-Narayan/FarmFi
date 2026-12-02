import express from "express";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import multer from "multer";
import mongoose from "mongoose";

import Farmer from "../models/Farmer.js";
import { requireAdmin, requireAuth, requireRole } from "../middleware/auth.js";
import { KYC_UPLOAD_DIR } from "../config/paths.js";

const router = express.Router();

// A malformed id is simply "not found", not a server error
const validId = (label) => (req, res, next, id) =>
    mongoose.isValidObjectId(id)
        ? next()
        : res.status(404).json({ success: false, message: `${label} not found` });
router.param("farmerId", validId("Farmer"));
router.param("docId", validId("Document"));

/*
|--------------------------------------------------------------------------
| KYC FLOW
|--------------------------------------------------------------------------
| Not Submitted -> (farmer uploads the required documents) -> Pending
| Pending -> (admin) -> Verified | Rejected
| Rejected -> (farmer uploads again) -> Pending
*/
export const DOCUMENT_TYPES = ["ID Proof", "Address Proof", "Farm Ownership", "Other"];
export const REQUIRED_DOCUMENTS = ["ID Proof", "Farm Ownership"];

const ALLOWED_TYPES = {
    "application/pdf": ".pdf",
    "image/jpeg": ".jpg",
    "image/png": ".png"
};
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

fs.mkdirSync(KYC_UPLOAD_DIR, { recursive: true });

const upload = multer({
    storage: multer.diskStorage({
        destination: KYC_UPLOAD_DIR,
        filename: (req, file, cb) =>
            cb(null, crypto.randomUUID() + ALLOWED_TYPES[file.mimetype])
    }),
    limits: { fileSize: MAX_FILE_SIZE, files: 1 },
    fileFilter: (req, file, cb) => {
        if (ALLOWED_TYPES[file.mimetype]) return cb(null, true);
        cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "document"));
    }
});

// Run multer and turn its errors into friendly 400s
const receiveDocument = (req, res, next) =>
    upload.single("document")(req, res, (err) => {
        if (!err) return next();
        const message =
            err.code === "LIMIT_FILE_SIZE"
                ? "File is too large. The limit is 5 MB."
                : err.code === "LIMIT_UNEXPECTED_FILE"
                    ? "Upload a PDF, JPG or PNG file."
                    : "Upload failed";
        res.status(400).json({ success: false, message });
    });

const removeStoredFile = (storedName) => {
    if (!storedName) return;
    fs.promises
        .unlink(path.join(KYC_UPLOAD_DIR, path.basename(storedName)))
        .catch(() => {});
};

// What the browser gets for a document (never the disk path)
const publicDocument = (farmer, doc) => ({
    _id: doc._id,
    documentType: doc.documentType,
    originalName: doc.originalName,
    mimeType: doc.mimeType,
    size: doc.size,
    uploadedAt: doc.uploadedAt,
    verificationStatus: doc.verificationStatus,
    fileUrl: `/api/kyc/documents/${farmer._id}/${doc._id}/file`
});

const kycSummary = (farmer) => {
    const uploadedTypes = new Set(farmer.kycDocuments.map((d) => d.documentType));
    return {
        farmerId: farmer._id,
        kycStatus: farmer.kycStatus,
        submittedAt: farmer.kycSubmittedAt,
        verifiedDate: farmer.kycVerifiedDate,
        rejectionReason: farmer.kycRejectionReason,
        requiredDocuments: REQUIRED_DOCUMENTS,
        missingDocuments: REQUIRED_DOCUMENTS.filter((t) => !uploadedTypes.has(t)),
        documents: farmer.kycDocuments.map((d) => publicDocument(farmer, d))
    };
};

const findMyFarmer = (req) => Farmer.findOne({ userId: req.session.user.id });

const farmerNotFound = (res) =>
    res.status(404).json({ success: false, message: "Farmer profile not found" });

/*
|--------------------------------------------------------------------------
| GET MY KYC STATUS (Farmer)
|--------------------------------------------------------------------------
| GET /api/kyc/me
*/
router.get("/me", requireRole("Farmer"), async (req, res) => {
    try {
        const farmer = await findMyFarmer(req);
        if (!farmer) return farmerNotFound(res);
        res.status(200).json({ success: true, kyc: kycSummary(farmer) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch KYC status" });
    }
});

/*
|--------------------------------------------------------------------------
| UPLOAD A DOCUMENT (Farmer)
|--------------------------------------------------------------------------
| POST /api/kyc/upload   multipart/form-data: document (file), documentType
| Uploading a document of a type already on file replaces it.
| Once every required document is on file, KYC goes to Pending review.
*/
router.post("/upload", requireRole("Farmer"), receiveDocument, async (req, res) => {
    const file = req.file;
    try {
        const { documentType } = req.body;

        if (!file) {
            return res.status(400).json({ success: false, message: "Choose a file to upload" });
        }
        if (!DOCUMENT_TYPES.includes(documentType)) {
            removeStoredFile(file.filename);
            return res.status(400).json({ success: false, message: "Choose a valid document type" });
        }

        const farmer = await findMyFarmer(req);
        if (!farmer) {
            removeStoredFile(file.filename);
            return farmerNotFound(res);
        }

        if (farmer.kycStatus === "Verified") {
            removeStoredFile(file.filename);
            return res.status(409).json({
                success: false,
                message: "Your KYC is already verified"
            });
        }

        // Replace an earlier document of the same type ("Other" can repeat)
        if (documentType !== "Other") {
            const old = farmer.kycDocuments.filter((d) => d.documentType === documentType);
            old.forEach((d) => removeStoredFile(d.storedName));
            farmer.kycDocuments = farmer.kycDocuments.filter((d) => d.documentType !== documentType);
        }

        farmer.kycDocuments.push({
            documentType,
            storedName: file.filename,
            originalName: file.originalname,
            mimeType: file.mimetype,
            size: file.size,
            verificationStatus: "Pending"
        });

        const uploadedTypes = new Set(farmer.kycDocuments.map((d) => d.documentType));
        const complete = REQUIRED_DOCUMENTS.every((t) => uploadedTypes.has(t));
        if (complete) {
            farmer.kycStatus = "Pending";
            farmer.kycSubmittedAt = new Date();
            farmer.kycRejectionReason = undefined;
        } else if (farmer.kycStatus !== "Rejected") {
            farmer.kycStatus = "Not Submitted";
        }

        await farmer.save();

        res.status(201).json({
            success: true,
            message: complete
                ? "Documents submitted. An admin will review them shortly."
                : "Document uploaded",
            kyc: kycSummary(farmer)
        });
    } catch (error) {
        console.error(error);
        if (file) removeStoredFile(file.filename);
        res.status(500).json({ success: false, message: "Failed to upload KYC document" });
    }
});

/*
|--------------------------------------------------------------------------
| DELETE ONE OF MY DOCUMENTS (Farmer, before verification)
|--------------------------------------------------------------------------
| DELETE /api/kyc/documents/:docId
*/
router.delete("/documents/:docId", requireRole("Farmer"), async (req, res) => {
    try {
        const farmer = await findMyFarmer(req);
        if (!farmer) return farmerNotFound(res);

        if (farmer.kycStatus === "Verified") {
            return res.status(409).json({ success: false, message: "Verified documents can't be removed" });
        }

        const doc = farmer.kycDocuments.id(req.params.docId);
        if (!doc) {
            return res.status(404).json({ success: false, message: "Document not found" });
        }

        removeStoredFile(doc.storedName);
        doc.deleteOne();

        const uploadedTypes = new Set(farmer.kycDocuments.map((d) => d.documentType));
        if (
            farmer.kycStatus === "Pending" &&
            !REQUIRED_DOCUMENTS.every((t) => uploadedTypes.has(t))
        ) {
            farmer.kycStatus = "Not Submitted";
        }

        await farmer.save();
        res.status(200).json({ success: true, message: "Document removed", kyc: kycSummary(farmer) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to remove document" });
    }
});

/*
|--------------------------------------------------------------------------
| VIEW A DOCUMENT FILE (Admin, or the farmer who uploaded it)
|--------------------------------------------------------------------------
| GET /api/kyc/documents/:farmerId/:docId/file
*/
router.get("/documents/:farmerId/:docId/file", requireAuth, async (req, res) => {
    try {
        const farmer = await Farmer.findById(req.params.farmerId);
        if (!farmer) return farmerNotFound(res);

        const { role, id } = req.session.user;
        if (role !== "Admin" && String(farmer.userId) !== String(id)) {
            return res.status(403).json({ success: false, message: "Not allowed" });
        }

        const doc = farmer.kycDocuments.id(req.params.docId);
        if (!doc?.storedName) {
            return res.status(404).json({ success: false, message: "File not found" });
        }

        const filePath = path.join(KYC_UPLOAD_DIR, path.basename(doc.storedName));
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ success: false, message: "File not found" });
        }

        res.setHeader("Content-Type", doc.mimeType || "application/octet-stream");
        res.setHeader(
            "Content-Disposition",
            `inline; filename="${encodeURIComponent(doc.originalName || doc.storedName)}"`
        );
        res.setHeader("X-Content-Type-Options", "nosniff");
        fs.createReadStream(filePath).pipe(res);
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to load document" });
    }
});

/*
|--------------------------------------------------------------------------
| KYC REVIEW QUEUE (Admin)
|--------------------------------------------------------------------------
| GET /api/kyc/reviews?status=Pending|Verified|Rejected|Not Submitted|all
| Returns the matching farmers with their documents, plus counts.
*/
router.get("/reviews", requireAdmin, async (req, res) => {
    try {
        const status = req.query.status || "Pending";
        const filter = status === "all" ? {} : { kycStatus: status };

        const [farmers, countRows] = await Promise.all([
            Farmer.find(filter)
                .populate("userId", "username email")
                .populate("verifiedBy", "username")
                .sort({ kycSubmittedAt: -1, updatedAt: -1 }),
            Farmer.aggregate([{ $group: { _id: "$kycStatus", count: { $sum: 1 } } }])
        ]);

        const counts = { "Not Submitted": 0, Pending: 0, Verified: 0, Rejected: 0 };
        countRows.forEach((row) => {
            counts[row._id || "Not Submitted"] = row.count;
        });

        res.status(200).json({
            success: true,
            counts,
            reviews: farmers.map((f) => ({
                ...kycSummary(f),
                fullName: f.fullName,
                email: f.email,
                phone: f.phone,
                username: f.userId?.username,
                farmDetails: f.farmDetails,
                verifiedBy: f.verifiedBy?.username
            }))
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch KYC reviews" });
    }
});

/*
|--------------------------------------------------------------------------
| VERIFY / REJECT (Admin)
|--------------------------------------------------------------------------
| PATCH /api/kyc/:farmerId/verify
| PATCH /api/kyc/:farmerId/reject   { reason }
*/
const review = (decision) => async (req, res) => {
    try {
        const farmer = await Farmer.findById(req.params.farmerId);
        if (!farmer) return farmerNotFound(res);

        if (farmer.kycStatus !== "Pending") {
            return res.status(409).json({
                success: false,
                message: `KYC is "${farmer.kycStatus}", only pending submissions can be reviewed`
            });
        }

        const reason = req.body?.reason?.trim();
        if (decision === "Rejected" && !reason) {
            return res.status(400).json({ success: false, message: "Give a reason for rejecting" });
        }

        farmer.kycStatus = decision;
        farmer.verifiedBy = req.session.user.id;
        if (decision === "Verified") {
            farmer.kycVerifiedDate = new Date();
            farmer.kycRejectionReason = undefined;
        } else {
            farmer.kycRejectionReason = reason;
        }
        farmer.kycDocuments.forEach((doc) => {
            doc.verificationStatus = decision;
        });

        await farmer.save();

        res.status(200).json({
            success: true,
            message: decision === "Verified" ? "KYC verified" : "KYC rejected",
            kyc: kycSummary(farmer)
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to update KYC" });
    }
};

router.patch("/:farmerId/verify", requireAdmin, review("Verified"));
router.patch("/:farmerId/reject", requireAdmin, review("Rejected"));

/*
|--------------------------------------------------------------------------
| KYC DETAILS OF ONE FARMER (Admin)
|--------------------------------------------------------------------------
| GET /api/kyc/:farmerId
*/
router.get("/:farmerId", requireAdmin, async (req, res) => {
    try {
        const farmer = await Farmer.findById(req.params.farmerId);
        if (!farmer) return farmerNotFound(res);
        res.status(200).json({ success: true, kyc: kycSummary(farmer) });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to fetch KYC details" });
    }
});

export default router;
