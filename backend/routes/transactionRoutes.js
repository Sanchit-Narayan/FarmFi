import express from "express";

import Transaction from "../models/Transaction.js";
import Wallet from "../models/Wallet.js";
import Loan from "../models/Loan.js";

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
| GET MY TRANSACTIONS
|--------------------------------------------------------------------------
| GET /api/transactions/me
*/
router.get("/me", requireAuth, async (req, res) => {
    try {

        const transactions =
            await Transaction.find({
                userId: req.session.user.id
            })
                .populate(
                    "loanId",
                    "loanId amount status"
                )
                .populate(
                    "walletId",
                    "balance currency"
                )
                .sort({
                    createdAt: -1
                });

        res.status(200).json({
            success: true,
            count: transactions.length,
            transactions
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch transactions"
        });
    }
});

/*
|--------------------------------------------------------------------------
| GET ALL TRANSACTIONS
|--------------------------------------------------------------------------
| GET /api/transactions
|--------------------------------------------------------------------------
| Admin Only
*/
router.get(
    "/",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const transactions =
                await Transaction.find()
                    .populate(
                        "userId",
                        "username email role"
                    )
                    .populate(
                        "loanId",
                        "loanId amount status"
                    )
                    .populate(
                        "walletId",
                        "balance currency"
                    )
                    .sort({
                        createdAt: -1
                    });

            res.status(200).json({
                success: true,
                count: transactions.length,
                transactions
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch transactions"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| GET TRANSACTION BY ID
|--------------------------------------------------------------------------
| GET /api/transactions/:id
*/
router.get("/:id", requireAuth, async (req, res) => {
    try {

        const transaction =
            await Transaction.findById(
                req.params.id
            )
                .populate(
                    "userId",
                    "username email"
                )
                .populate(
                    "loanId"
                )
                .populate(
                    "walletId"
                );

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        if (
            req.session.user.role !== "Admin" &&
            transaction.userId &&
            transaction.userId._id.toString() !==
            req.session.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        res.status(200).json({
            success: true,
            transaction
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch transaction"
        });
    }
});

/*
|--------------------------------------------------------------------------
| CREATE MANUAL TRANSACTION
|--------------------------------------------------------------------------
| POST /api/transactions
|--------------------------------------------------------------------------
*/
router.post("/", requireAuth, async (req, res) => {
    try {

        const {
            loanId,
            walletId,
            type,
            amount,
            paymentMethod,
            transactionRef,
            note
        } = req.body;

        const transaction =
            await Transaction.create({
                userId: req.session.user.id,
                loanId,
                walletId,
                type,
                amount,
                paymentMethod,
                transactionRef,
                note,
                status: "Success"
            });

        res.status(201).json({
            success: true,
            message:
                "Transaction created successfully",
            transaction
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message:
                "Failed to create transaction"
        });
    }
});

/*
|--------------------------------------------------------------------------
| GET USER TRANSACTIONS
|--------------------------------------------------------------------------
| GET /api/transactions/user/:userId
|--------------------------------------------------------------------------
| Admin Only
*/
router.get(
    "/user/:userId",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const transactions =
                await Transaction.find({
                    userId:
                        req.params.userId
                })
                    .sort({
                        createdAt: -1
                    });

            res.status(200).json({
                success: true,
                count: transactions.length,
                transactions
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to fetch user transactions"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| GET LOAN TRANSACTIONS
|--------------------------------------------------------------------------
| GET /api/transactions/loan/:loanId
|--------------------------------------------------------------------------
*/
router.get(
    "/loan/:loanId",
    requireAuth,
    async (req, res) => {
        try {

            const transactions =
                await Transaction.find({
                    loanId:
                        req.params.loanId
                })
                    .sort({
                        createdAt: -1
                    });

            res.status(200).json({
                success: true,
                count: transactions.length,
                transactions
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to fetch loan transactions"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| UPDATE TRANSACTION STATUS
|--------------------------------------------------------------------------
| PATCH /api/transactions/:id/status
|--------------------------------------------------------------------------
| Admin Only
*/
router.patch(
    "/:id/status",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const { status } =
                req.body;

            const transaction =
                await Transaction.findById(
                    req.params.id
                );

            if (!transaction) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Transaction not found"
                });
            }

            transaction.status =
                status;

            await transaction.save();

            res.status(200).json({
                success: true,
                message:
                    "Transaction updated successfully",
                transaction
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to update transaction"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| DELETE TRANSACTION
|--------------------------------------------------------------------------
| DELETE /api/transactions/:id
|--------------------------------------------------------------------------
| Admin Only
*/
router.delete(
    "/:id",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const transaction =
                await Transaction.findByIdAndDelete(
                    req.params.id
                );

            if (!transaction) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Transaction not found"
                });
            }

            res.status(200).json({
                success: true,
                message:
                    "Transaction deleted successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to delete transaction"
            });
        }
    }
);

export default router;