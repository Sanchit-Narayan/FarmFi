import express from "express";

import Loan from "../models/Loan.js";
import Farmer from "../models/Farmer.js";
import { requireRole } from "../middleware/auth.js";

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

// Annual interest rate (%) applied to new applications
const DEFAULT_INTEREST_RATE = 12;

/*
|--------------------------------------------------------------------------
| GENERATE LOAN ID
|--------------------------------------------------------------------------
*/
const generateLoanId = async () => {

  const count = await Loan.countDocuments();

  return `FL${String(count + 1).padStart(4, "0")}`;
};

/*
|--------------------------------------------------------------------------
| APPLY FOR LOAN
|--------------------------------------------------------------------------
| POST /api/loans
*/
router.post("/", requireRole("Farmer"), async (req, res) => {
  try {

    const purpose = req.body.purpose?.trim();
    const amount = Number(req.body.amount);
    const durationMonths = Number(req.body.durationMonths);

    if (!purpose) {
      return res.status(400).json({
        success: false,
        message: "Loan purpose is required"
      });
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Loan amount must be a positive number"
      });
    }

    if (
      !Number.isInteger(durationMonths) ||
      durationMonths < 1 ||
      durationMonths > 60
    ) {
      return res.status(400).json({
        success: false,
        message: "Repayment period must be between 1 and 60 months"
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

    const dueDate = new Date();
    dueDate.setMonth(dueDate.getMonth() + durationMonths);

    const loanId = await generateLoanId();

    // Interest rate is set by the platform, never by the applicant
    const loan = await Loan.create({
      loanId,
      farmerId: farmer._id,
      purpose,
      amount,
      remainingBalance: amount,
      interestRate: DEFAULT_INTEREST_RATE,
      durationMonths,
      dueDate,
      status: "Pending"
    });

    res.status(201).json({
      success: true,
      message: "Loan application submitted",
      loan
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to apply for loan"
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET MY LOANS
|--------------------------------------------------------------------------
| GET /api/loans/my-loans
*/
router.get("/my-loans", requireAuth, async (req, res) => {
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

    const loans = await Loan.find({
      farmerId: farmer._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: loans.length,
      loans
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch loans"
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET ALL LOANS
|--------------------------------------------------------------------------
| GET /api/loans
|--------------------------------------------------------------------------
*/
router.get("/", requireAuth, async (req, res) => {
  try {

    const loans = await Loan.find()
      .populate(
        "farmerId",
        "fullName email phone"
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: loans.length,
      loans
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch loans"
    });
  }
});

/*
|--------------------------------------------------------------------------
| GET LOAN BY ID
|--------------------------------------------------------------------------
| GET /api/loans/:id
*/
router.get("/:id", requireAuth, async (req, res) => {
  try {

    const loan = await Loan.findById(
      req.params.id
    )
      .populate(
        "farmerId",
        "fullName email phone"
      )
      .populate(
        "approvedBy",
        "username"
      );

    if (!loan) {
      return res.status(404).json({
        success: false,
        message: "Loan not found"
      });
    }

    res.status(200).json({
      success: true,
      loan
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch loan"
    });
  }
});

/*
|--------------------------------------------------------------------------
| APPROVE LOAN
|--------------------------------------------------------------------------
| PATCH /api/loans/:id/approve
|--------------------------------------------------------------------------
*/
router.patch(
  "/:id/approve",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {

      const loan =
        await Loan.findById(req.params.id);

      if (!loan) {
        return res.status(404).json({
          success: false,
          message: "Loan not found"
        });
      }

      loan.status = "Approved";
      loan.approvedBy =
        req.session.user.id;
      loan.approvedDate =
        new Date();

      await loan.save();

      res.status(200).json({
        success: true,
        message:
          "Loan approved successfully",
        loan
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to approve loan"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| REJECT LOAN
|--------------------------------------------------------------------------
| PATCH /api/loans/:id/reject
|--------------------------------------------------------------------------
*/
router.patch(
  "/:id/reject",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {

      const loan =
        await Loan.findById(req.params.id);

      if (!loan) {
        return res.status(404).json({
          success: false,
          message: "Loan not found"
        });
      }

      loan.status = "Rejected";

      await loan.save();

      res.status(200).json({
        success: true,
        message:
          "Loan rejected successfully",
        loan
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to reject loan"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| ACTIVATE APPROVED LOAN
|--------------------------------------------------------------------------
| PATCH /api/loans/:id/activate
|--------------------------------------------------------------------------
*/
router.patch(
  "/:id/activate",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {

      const loan =
        await Loan.findById(req.params.id);

      if (!loan) {
        return res.status(404).json({
          success: false,
          message: "Loan not found"
        });
      }

      loan.status = "Active";

      await loan.save();

      const farmer =
        await Farmer.findById(
          loan.farmerId
        );

      if (farmer) {
        farmer.totalBorrowed +=
          loan.amount;

        farmer.activeLoanCount += 1;

        await farmer.save();
      }

      res.status(200).json({
        success: true,
        message:
          "Loan activated successfully",
        loan
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to activate loan"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| RECORD REPAYMENT
|--------------------------------------------------------------------------
| PATCH /api/loans/:id/repay
|--------------------------------------------------------------------------
*/
router.patch(
  "/:id/repay",
  requireAuth,
  async (req, res) => {
    try {

      const { amountPaid } =
        req.body;

      const loan =
        await Loan.findById(req.params.id);

      if (!loan) {
        return res.status(404).json({
          success: false,
          message: "Loan not found"
        });
      }

      loan.remainingBalance -=
        Number(amountPaid);

      if (
        loan.remainingBalance <= 0
      ) {
        loan.remainingBalance = 0;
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
              farmer.activeLoanCount - 1
            );

          await farmer.save();
        }
      }

      await loan.save();

      res.status(200).json({
        success: true,
        message:
          "Repayment recorded",
        loan
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to record repayment"
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| DELETE LOAN
|--------------------------------------------------------------------------
| DELETE /api/loans/:id
|--------------------------------------------------------------------------
*/
router.delete(
  "/:id",
  requireAuth,
  requireAdmin,
  async (req, res) => {
    try {

      const loan =
        await Loan.findByIdAndDelete(
          req.params.id
        );

      if (!loan) {
        return res.status(404).json({
          success: false,
          message: "Loan not found"
        });
      }

      res.status(200).json({
        success: true,
        message:
          "Loan deleted successfully"
      });

    } catch (error) {

      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to delete loan"
      });
    }
  }
);

export default router;