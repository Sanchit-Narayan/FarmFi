import express from "express";
import Loan from "../models/Loan.js";
import { authenticateUser, authorizeRole } from "./authRoutes.js";

const router = express.Router();

// --- ADD THIS ENTIRE ROUTE ---
router.post("/loans", authenticateUser, authorizeRole('Farmer'), async (req, res) => {
  try {
    // You need to generate a unique loanId
    const loanCount = await Loan.countDocuments();
    const loanId = `#FL${(loanCount + 1).toString().padStart(3, '0')}`;

    const newLoanData = {
      ...req.body,
      loanId: loanId,
      // farmerId should be in req.body from the frontend
    };

    const newLoan = new Loan(newLoanData);
    await newLoan.save();

    res.status(201).json(newLoan); // Send the new loan back

  } catch (err) {
    console.error("Create Loan Error:", err);
    res.status(500).json({ message: "Server error creating loan" });
  }
});

// ... your other loan routes ...

export default router;