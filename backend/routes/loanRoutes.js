import express from "express";
import Loan from "../models/Loan.js";
import Farmer from "../models/Farmer.js";
import { authenticateUser, authorizeRole } from "./authRoutes.js";

const router = express.Router();

// IMPORTANT: Put specific routes BEFORE generic ones
// GET /api/loans/active - Get active loans for logged-in farmer
router.get("/loans/active", authenticateUser, async (req, res) => {
  try {
    console.log('📊 Fetching active loans...');
    console.log('Session userId:', req.session?.userId);
    
    const userId = req.session?.userId;
    
    if (!userId) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Please log in to view loans'
      });
    }

    // Find the Farmer document using userId
    const farmer = await Farmer.findOne({ userId: userId });
    console.log('👤 Farmer found:', farmer?._id);
    
    if (!farmer) {
      return res.status(404).json({ 
        error: 'Farmer profile not found',
        message: 'Please complete your farmer profile'
      });
    }

    // Find all active loans (status: "Pending")
    const loans = await Loan.find({ 
      farmerId: farmer._id,
      status: "Pending" 
    }).sort({ dueDate: 1 });
    
    console.log(`✅ Found ${loans.length} active loans`);
    res.json(loans);
    
  } catch (error) {
    console.error('❌ Error fetching active loans:', error);
    res.status(500).json({ 
      error: 'Failed to fetch active loans',
      message: error.message 
    });
  }
});

// POST /api/loans - Create a new loan
router.post("/loans", authenticateUser, authorizeRole('Farmer'), async (req, res) => {
  try {
    const loanCount = await Loan.countDocuments();
    const loanId = `#FL${(loanCount + 1).toString().padStart(3, '0')}`;

    const newLoanData = {
      ...req.body,
      loanId: loanId,
    };

    const newLoan = new Loan(newLoanData);
    await newLoan.save();

    res.status(201).json(newLoan);

  } catch (err) {
    console.error("Create Loan Error:", err);
    res.status(500).json({ message: "Server error creating loan" });
  }
});

export default router;