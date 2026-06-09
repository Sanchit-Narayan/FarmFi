import express from "express";

import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";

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
| CREATE WALLET
|--------------------------------------------------------------------------
| POST /api/wallet/create
*/
router.post(
    "/create",
    requireAuth,
    async (req, res) => {
        try {

            const existingWallet =
                await Wallet.findOne({
                    userId:
                        req.session.user.id
                });

            if (existingWallet) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Wallet already exists"
                });
            }

            const wallet =
                await Wallet.create({
                    userId:
                        req.session.user.id,
                    balance: 0
                });

            res.status(201).json({
                success: true,
                message:
                    "Wallet created successfully",
                wallet
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to create wallet"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| GET MY WALLET
|--------------------------------------------------------------------------
| GET /api/wallet/me
*/
router.get(
    "/me",
    requireAuth,
    async (req, res) => {
        try {

            const wallet =
                await Wallet.findOne({
                    userId:
                        req.session.user.id
                });

            if (!wallet) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Wallet not found"
                });
            }

            res.status(200).json({
                success: true,
                wallet
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to fetch wallet"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| DEPOSIT MONEY
|--------------------------------------------------------------------------
| POST /api/wallet/deposit
*/
router.post(
    "/deposit",
    requireAuth,
    async (req, res) => {
        try {

            const {
                amount,
                paymentMethod,
                note
            } = req.body;

            if (
                !amount ||
                amount <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Valid amount required"
                });
            }

            const wallet =
                await Wallet.findOne({
                    userId:
                        req.session.user.id
                });

            if (!wallet) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Wallet not found"
                });
            }

            wallet.balance +=
                Number(amount);

            await wallet.save();

            await Transaction.create({
                userId:
                    req.session.user.id,
                walletId:
                    wallet._id,
                type: "Deposit",
                amount,
                status: "Success",
                paymentMethod,
                note,
                transactionRef:
                    `DEP-${Date.now()}`
            });

            res.status(200).json({
                success: true,
                message:
                    "Amount deposited successfully",
                balance:
                    wallet.balance
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Deposit failed"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| WITHDRAW MONEY
|--------------------------------------------------------------------------
| POST /api/wallet/withdraw
*/
router.post(
    "/withdraw",
    requireAuth,
    async (req, res) => {
        try {

            const {
                amount,
                paymentMethod,
                note
            } = req.body;

            const wallet =
                await Wallet.findOne({
                    userId:
                        req.session.user.id
                });

            if (!wallet) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Wallet not found"
                });
            }

            if (
                amount >
                wallet.balance
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Insufficient balance"
                });
            }

            wallet.balance -=
                Number(amount);

            await wallet.save();

            await Transaction.create({
                userId:
                    req.session.user.id,
                walletId:
                    wallet._id,
                type: "Withdrawal",
                amount,
                status: "Success",
                paymentMethod,
                note,
                transactionRef:
                    `WDL-${Date.now()}`
            });

            res.status(200).json({
                success: true,
                message:
                    "Withdrawal successful",
                balance:
                    wallet.balance
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Withdrawal failed"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| TRANSACTION HISTORY
|--------------------------------------------------------------------------
| GET /api/wallet/transactions
*/
router.get(
    "/transactions",
    requireAuth,
    async (req, res) => {
        try {

            const transactions =
                await Transaction.find({
                    userId:
                        req.session.user.id
                })
                    .sort({
                        createdAt: -1
                    });

            res.status(200).json({
                success: true,
                count:
                    transactions.length,
                transactions
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to fetch transactions"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| GET ALL WALLETS
|--------------------------------------------------------------------------
| GET /api/wallet
|--------------------------------------------------------------------------
| Admin Only
*/
router.get(
    "/",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const wallets =
                await Wallet.find()
                    .populate(
                        "userId",
                        "username email role"
                    );

            res.status(200).json({
                success: true,
                count:
                    wallets.length,
                wallets
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to fetch wallets"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| GET WALLET BY ID
|--------------------------------------------------------------------------
| GET /api/wallet/:id
|--------------------------------------------------------------------------
*/
router.get(
    "/:id",
    requireAuth,
    async (req, res) => {
        try {

            const wallet =
                await Wallet.findById(
                    req.params.id
                );

            if (!wallet) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Wallet not found"
                });
            }

            res.status(200).json({
                success: true,
                wallet
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to fetch wallet"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| DEACTIVATE WALLET
|--------------------------------------------------------------------------
| PATCH /api/wallet/:id/deactivate
|--------------------------------------------------------------------------
| Admin Only
*/
router.patch(
    "/:id/deactivate",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const wallet =
                await Wallet.findById(
                    req.params.id
                );

            if (!wallet) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Wallet not found"
                });
            }

            wallet.isActive =
                false;

            await wallet.save();

            res.status(200).json({
                success: true,
                message:
                    "Wallet deactivated"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to deactivate wallet"
            });
        }
    }
);

/*
|--------------------------------------------------------------------------
| DELETE WALLET
|--------------------------------------------------------------------------
| DELETE /api/wallet/:id
|--------------------------------------------------------------------------
| Admin Only
*/
router.delete(
    "/:id",
    requireAuth,
    requireAdmin,
    async (req, res) => {
        try {

            const wallet =
                await Wallet.findByIdAndDelete(
                    req.params.id
                );

            if (!wallet) {
                return res.status(404).json({
                    success: false,
                    message:
                        "Wallet not found"
                });
            }

            res.status(200).json({
                success: true,
                message:
                    "Wallet deleted successfully"
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message:
                    "Failed to delete wallet"
            });
        }
    }
);

export default router;