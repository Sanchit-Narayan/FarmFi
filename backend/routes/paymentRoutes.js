import express from "express";

import Payment from "../models/Payment.js";
import Loan from "../models/Loan.js";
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
| CREATE PAYMENT
|--------------------------------------------------------------------------
| POST /api/payments
|--------------------------------------------------------------------------
*/
router.post("/", requireAuth, async (req, res) => {
    try {

        const {
            loanId,
            amount,
            paymentMethod,
            transactionId,
            receipt
        } = req.body;

        const farmer = await Farmer.findOne({
            userId: req.session.user.id
        });

        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: "Farmer profile not found"
            });
        }

        const loan = await Loan.findById(loanId);

        if (!loan) {
            return res.status(404).json({
                success: false,
                message: "Loan not found"
            });
        }

        const payment = await Payment.create({
            loanId,
            farmerId: farmer._id,
            amount,
            paymentMethod,
            transactionId,
            receipt,
            status: "Pending"
        });

        res.status(201).json({
            success: true,
            message: "Payment submitted successfully",
            payment
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to create payment"
        });
    }
});

/*
|--------------------------------------------------------------------------
| GET MY PAYMENTS
|--------------------------------------------------------------------------
| GET /api/payments/my-payments
|--------------------------------------------------------------------------
*/
router.get(
    "/my-payments",
    requireAuth,
    async (req, res) => {
        try {

            const farmer = await Farmer.findOne({
                userId: req.session.user.id
            });

            if (!farmer) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Farmer profile not found"
                });
            }

            const payments =
                await Payment.find({
                    farmerId: farmer._id
                })
                    .populate(
                        "loanId",
                        "loanId amount remainingBalance"
                    )
                    .sort({
                        createdAt: -1
                    });

            res.status(200).json({
                success: true,
                count: payments.length,
                payments
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to fetch payments"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| GET ALL PAYMENTS
|--------------------------------------------------------------------------
| GET /api/payments
|--------------------------------------------------------------------------
*/
router.get("/", requireAuth, async (req, res) => {
    try {

        const payments = await Payment.find()
            .populate(
                "loanId",
                "loanId amount"
            )
            .populate(
                "farmerId",
                "fullName email"
            )
            .sort({
                createdAt: -1
            });

        res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch payments"
        });
    }
});

/*
|--------------------------------------------------------------------------
| GET PAYMENT BY ID
|--------------------------------------------------------------------------
| GET /api/payments/:id
|--------------------------------------------------------------------------
*/
router.get("/:id", requireAuth, async (req, res) => {
    try {

        const payment =
            await Payment.findById(
                req.params.id
            )
                .populate(
                    "loanId"
                )
                .populate(
                    "farmerId"
                );

        if (!payment) {
            return res.status(404).json({
                success: false,
                message:
                    "Payment not found"
            });
        }

        res.status(200).json({
            success: true,
            payment
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message:
                "Failed to fetch payment"
        });
    }
});

/*
|--------------------------------------------------------------------------
| GET PAYMENTS FOR A LOAN
|--------------------------------------------------------------------------
| GET /api/payments/loan/:loanId
|--------------------------------------------------------------------------
*/
router.get(
    "/loan/:loanId",
    requireAuth,
    async (req, res) => {
        try {

            const payments =
                await Payment.find({
                    loanId:
                        req.params.loanId
                }).sort({
                    createdAt: -1
                });

            res.status(200).json({
                success: true,
                count: payments.length,
                payments
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to fetch loan payments"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| MARK PAYMENT SUCCESS
|--------------------------------------------------------------------------
| PATCH /api/payments/:id/success
|--------------------------------------------------------------------------
| Admin Only
*/
router.patch(
    "/:id/success",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const payment =
                await Payment.findById(
                    req.params.id
                );

            if (!payment) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Payment not found"
                });
            }

            payment.status = "Success";

            await payment.save();

            const loan =
                await Loan.findById(
                    payment.loanId
                );

            if (loan) {

                loan.remainingBalance -=
                    payment.amount;

                if (
                    loan.remainingBalance <=
                    0
                ) {

                    loan.remainingBalance =
                        0;

                    loan.status =
                        "Completed";

                    loan.completedDate =
                        new Date();

                    const farmer =
                        await Farmer.findById(
                            loan.farmerId
                        );

                    if (farmer) {
                        farmer.activeLoanCount =
                            Math.max(
                                0,
                                farmer.activeLoanCount -
                                1
                            );

                        await farmer.save();
                    }
                }

                await loan.save();
            }

            res.status(200).json({
                success: true,
                message:
                    "Payment marked successful",
                payment
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to update payment"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| MARK PAYMENT FAILED
|--------------------------------------------------------------------------
| PATCH /api/payments/:id/fail
|--------------------------------------------------------------------------
| Admin Only
*/
router.patch(
    "/:id/fail",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const payment =
                await Payment.findById(
                    req.params.id
                );

            if (!payment) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Payment not found"
                });
            }

            payment.status = "Failed";

            await payment.save();

            res.status(200).json({
                success: true,
                message:
                    "Payment marked failed",
                payment
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to update payment"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| DELETE PAYMENT
|--------------------------------------------------------------------------
| DELETE /api/payments/:id
|--------------------------------------------------------------------------
| Admin Only
*/
router.delete(
    "/:id",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const payment =
                await Payment.findByIdAndDelete(
                    req.params.id
                );

            if (!payment) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Payment not found"
                });
            }

            res.status(200).json({
                success: true,
                message:
                    "Payment deleted successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to delete payment"
            });
        }
    }
);

export default router;