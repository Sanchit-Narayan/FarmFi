import express from 'express';
import Loan from '../models/Loan.js';
import Farmer from '../models/Farmer.js';

const router = express.Router();

// GET /api/dashboard/stats
router.get('/stats', async (req, res) => {
  try {
    console.log('📊 Dashboard stats endpoint hit');
    console.log('🔍 Session userId:', req.session?.userId);
    
    const userId = req.session?.userId;
    
    if (!userId) {
      console.log('❌ No user ID found in session');
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Please log in to view dashboard stats'
      });
    }

    // First, find the Farmer document using userId
    const farmer = await Farmer.findOne({ userId: userId });
    console.log('👤 Farmer found:', farmer?._id);
    
    if (!farmer) {
      console.log('❌ No farmer profile found');
      return res.status(404).json({ 
        error: 'Farmer profile not found',
        message: 'Please complete your farmer profile'
      });
    }

    // Now use the Farmer's _id to find loans
    const farmerId = farmer._id;
    console.log('🔍 Searching loans with farmerId:', farmerId);
    
    const loans = await Loan.find({ farmerId: farmerId });
    console.log(`✅ Found ${loans.length} loans`);
    
    // Calculate active loans (status: "Pending")
    const activeLoans = loans.filter(loan => loan.status === "Pending").length;
    console.log('📊 Active loans:', activeLoans);
    
    // Calculate total borrowed amount
    const totalBorrowed = loans.reduce((sum, loan) => sum + (loan.amount || 0), 0);
    console.log('💰 Total borrowed:', totalBorrowed);
    
    // Get KYC status
    const kycStatus = farmer?.kycStatus || 'Pending';
    console.log('✅ KYC Status:', kycStatus);
    
    // Find next payment due date
    const pendingLoans = loans.filter(loan => loan.status === "Pending" && loan.dueDate);
    const nextPayment = pendingLoans.length > 0
      ? pendingLoans.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0].dueDate
      : null;
    console.log('📅 Next payment:', nextPayment);
    
    const response = {
      activeLoans,
      totalBorrowed,
      kycStatus,
      nextPayment
    };
    
    console.log('📤 Sending response:', response);
    res.json(response);
    
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({ 
      error: 'Failed to fetch dashboard stats',
      message: error.message 
    });
  }
});

export default router;