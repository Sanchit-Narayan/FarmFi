import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import HomePage from "./components/pages/homePage";
import LoginPage from "./components/pages/loginPage";
import SignUpPage from "./components/pages/signUpPage";
import FarmerLanding from "./components/pages/Farmer_LandingPage"; 
import LenderLanding from "./components/pages/Lender_LandingPage"; 
import AdminLanding from "./components/pages/Admin_LandingPage";
import FarmerDashboard from "./components/pages/farmerDashboard"; // Add these imports
import LenderDashboard from "./components/pages/lenderDashboard";
import AdminPage from "./components/pages/AdminPage";
import KYCVerificationPage from "./components/pages/KYCVerificationPage";
import MyWallets from "./components/pages/MyWallets";
import Dashboard from "./components/pages/Dashboard";
import BrowseLoans from "./components/pages/browseLoans";
import InvestmentPage from "./components/pages/investments";
import Review from "./components/pages/kycReviews_Admin";
import LoanRequests from "./components/pages/loanRequests";
import LoanApplicationForm from "./components/pages/applyForLoans";
import "./App.css";

function App() {
  return (
    <div className="App">
      <Router>
        <Routes>
          {/* Home */}
          <Route
            path="/"
            element={
              <HomePage
                onNavigateToLogin={() => (window.location.href = "/login")}
                onNavigateToSignup={() => (window.location.href = "/signup")}
              />
            }
          />

          {/* Farmer

          <Route 
            path="/farmers" 
            element={
              <FarmerDashboard
                onNavigateToLogin={() => (window.location.href = "/login")}
                onNavigateToSignup={() => (window.location.href = "/signup")}
              />
            }
          />

          {/* Lender */}

          <Route 
            path="/login" 
            element={
              <LoginPage/>
            } /> 

            <Route 
              path="/signup" 
              element={
                <SignUpPage/>
            } /> 

          <Route path="/kyc-verification" element={<KYCVerificationPage />} /> 
          <Route path="/my-wallets" element={<MyWallets />} /> 
          <Route path="/dashboard" element={<Dashboard />} /> 
          {/* Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />

          {/* Landing pages */}
          <Route path="/farmers" element={<FarmerLanding />} />
          <Route path="/lenders" element={<LenderLanding />} />
          <Route path="/admin" element={<AdminLanding />} />
          
          {/* Dashboard pages */}
          <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
          <Route path="/lender-dashboard" element={<LenderDashboard />} />
          <Route path="/admin-dashboard" element={<AdminPage />} />

          <Route path="/browseLoans" element={<BrowseLoans />} />
          <Route path="/investments" element={<InvestmentPage />} />

          <Route path="/kyc-reviews" element={<Review />} />
          <Route path="/loan-requests" element={<LoanRequests />} />

          <Route path="/apply-loan" element={<LoanApplicationForm />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;