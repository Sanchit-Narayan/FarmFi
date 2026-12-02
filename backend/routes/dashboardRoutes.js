import express from "express";

import User from "../models/User.js";
import Farmer from "../models/Farmer.js";
import Lender from "../models/Lender.js";
import Loan from "../models/Loan.js";
import Payment from "../models/Payment.js";
import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";
import { refreshOverdue } from "../services/repayments.js";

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
| ADMIN DASHBOARD
|--------------------------------------------------------------------------
| GET /api/dashboard/admin
*/
router.get(
  "/admin",
  requireAuth,
  async (req, res) => {

    try {

      if (
        req.session.user.role !== "Admin"
      ) {
        return res.status(403).json({
          success: false,
          message:
            "Admin access required"
        });
      }

      await refreshOverdue();

      const [
        totalUsers,
        totalFarmers,
        totalLenders,
        totalLoans,
        activeLoans,
        completedLoans,
        pendingLoans,
        totalPayments,
        totalWallets,
        pendingKyc,
        approvedLoans,
        rejectedLoans,
        disbursedRows,
        overdueRows
      ] = await Promise.all([
        User.countDocuments(),
        Farmer.countDocuments(),
        Lender.countDocuments(),
        Loan.countDocuments(),
        Loan.countDocuments({
          status: "Active"
        }),
        Loan.countDocuments({
          status: "Completed"
        }),
        Loan.countDocuments({
          status: "Pending"
        }),
        Payment.countDocuments(),
        Wallet.find(),
        Farmer.countDocuments({ kycStatus: "Pending" }),
        Loan.countDocuments({ status: "Approved" }),
        Loan.countDocuments({ status: "Rejected" }),
        Loan.aggregate([
          { $match: { status: { $in: ["Active", "Completed"] } } },
          {
            $group: {
              _id: null,
              disbursed: { $sum: "$amount" },
              outstanding: {
                $sum: {
                  $cond: [{ $eq: ["$status", "Active"] }, "$remainingBalance", 0]
                }
              }
            }
          }
        ]),
        Payment.aggregate([
          { $match: { status: "Overdue" } },
          { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$amount" } } }
        ])
      ]);

      const totalWalletBalance =
        totalWallets.reduce(
          (sum, wallet) =>
            sum + wallet.balance,
          0
        );

      res.status(200).json({
        success: true,
        dashboard: {
          totalUsers,
          totalFarmers,
          totalLenders,
          totalLoans,
          activeLoans,
          completedLoans,
          pendingLoans,
          totalPayments,
          totalWalletBalance,
          pendingKyc,
          approvedLoans,
          rejectedLoans,
          totalDisbursed: disbursedRows[0]?.disbursed || 0,
          totalOutstanding: disbursedRows[0]?.outstanding || 0,
          overduePayments: overdueRows[0]?.count || 0,
          overdueAmount: overdueRows[0]?.amount || 0
        }
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to load admin dashboard"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| FARMER DASHBOARD
|--------------------------------------------------------------------------
| GET /api/dashboard/farmer
*/
router.get(
  "/farmer",
  requireAuth,
  async (req, res) => {

    try {

      const farmer =
        await Farmer.findOne({
          userId:
            req.session.user.id
        });

      if (!farmer) {
        return res.status(404).json({
          success: false,
          message:
            "Farmer profile not found"
        });
      }

      const wallet =
        await Wallet.findOne({
          userId:
            req.session.user.id
        });

      const loans =
        await Loan.find({
          farmerId:
            farmer._id
        });

      const recentTransactions =
        await Transaction.find({
          userId:
            req.session.user.id
        })
          .sort({
            createdAt: -1
          })
          .limit(10);

      const activeLoans =
        loans.filter(
          loan =>
            loan.status ===
            "Active"
        ).length;

      const completedLoans =
        loans.filter(
          loan =>
            loan.status ===
            "Completed"
        ).length;

      const pendingLoans =
        loans.filter(
          loan =>
            loan.status ===
            "Pending"
        ).length;

      res.status(200).json({
        success: true,
        dashboard: {
          farmerProfile:
            farmer,
          walletBalance:
            wallet?.balance ||
            0,
          totalBorrowed:
            farmer.totalBorrowed,
          creditScore:
            farmer.creditScore,
          activeLoans,
          completedLoans,
          pendingLoans,
          recentTransactions
        }
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to load farmer dashboard"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| LENDER DASHBOARD
|--------------------------------------------------------------------------
| GET /api/dashboard/lender
*/
router.get(
  "/lender",
  requireAuth,
  async (req, res) => {

    try {

      const lender =
        await Lender.findOne({
          userId:
            req.session.user.id
        });

      if (!lender) {
        return res.status(404).json({
          success: false,
          message:
            "Lender profile not found"
        });
      }

      const wallet =
        await Wallet.findOne({
          userId:
            req.session.user.id
        });

      const recentTransactions =
        await Transaction.find({
          userId:
            req.session.user.id
        })
          .sort({
            createdAt: -1
          })
          .limit(10);

      res.status(200).json({
        success: true,
        dashboard: {
          lenderProfile:
            lender,
          walletBalance:
            wallet?.balance ||
            0,
          totalAmountLent:
            lender.totalAmountLent,
          activeInvestments:
            lender.activeInvestments,
          verificationStatus:
            lender.verificationStatus,
          recentTransactions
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
| UNIVERSAL DASHBOARD
|--------------------------------------------------------------------------
| GET /api/dashboard
|--------------------------------------------------------------------------
*/
router.get(
  "/",
  requireAuth,
  async (req, res) => {

    try {

      const role =
        req.session.user.role;

      res.status(200).json({
        success: true,
        user: {
          id:
            req.session.user.id,
          username:
            req.session.user.username,
          role
        }
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to load dashboard"
      });
    }
  }
);

export default router;