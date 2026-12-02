import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import AuthProvider from './auth/AuthProvider';
import ProtectedRoute from './auth/ProtectedRoute';

// Public pages
import HomePage from './components/pages/homePage';
import LoginPage from './components/pages/loginPage';
import SignUpPage from './components/pages/signUpPage';
import FarmerLanding from './components/pages/Farmer_LandingPage';
import LenderLanding from './components/pages/Lender_LandingPage';
import AdminLanding from './components/pages/Admin_LandingPage';

// Farmer pages
import FarmerDashboard from './components/pages/farmerDashboard';
import KYCVerificationPage from './components/pages/KYCVerificationPage';
import LoanApplicationForm from './components/pages/applyForLoans';
import FarmerProfile from './components/pages/farmerform';

// Lender pages
import LenderDashboard from './components/pages/lenderDashboard';
import BrowseLoans from './components/pages/browseLoans';
import InvestmentPage from './components/pages/investments';

// Shared (Farmer + Lender)
import MyWallets from './components/pages/MyWallets';

// Admin pages
import AdminPage from './components/pages/AdminPage';
import KycReviews from './components/pages/kycReviews_Admin';
import LoanRequests from './components/pages/loanRequests';
import PaymentsAdmin from './components/pages/paymentsAdmin';

import './App.css';

const only = (roles, element) => <ProtectedRoute roles={roles}>{element}</ProtectedRoute>;

const FARMER = ['Farmer'];
const LENDER = ['Lender'];
const ADMIN = ['Admin'];

function App() {
  return (
    <div className="App">
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/farmers" element={<FarmerLanding />} />
            <Route path="/lenders" element={<LenderLanding />} />
            <Route path="/admin" element={<AdminLanding />} />

            {/* Farmer */}
            <Route path="/farmer-dashboard" element={only(FARMER, <FarmerDashboard />)} />
            <Route path="/profile" element={only(FARMER, <FarmerProfile />)} />
            <Route path="/dashboard" element={<Navigate to="/farmer-dashboard" replace />} />
            <Route path="/kyc-verification" element={only(FARMER, <KYCVerificationPage />)} />
            <Route path="/apply-loan" element={only(FARMER, <LoanApplicationForm />)} />

            {/* Lender */}
            <Route path="/lender-dashboard" element={only(LENDER, <LenderDashboard />)} />
            <Route path="/browseLoans" element={only(LENDER, <BrowseLoans />)} />
            <Route path="/investments" element={only(LENDER, <InvestmentPage />)} />

            {/* Farmer + Lender */}
            <Route path="/my-wallets" element={only(['Farmer', 'Lender'], <MyWallets />)} />

            {/* Admin */}
            <Route path="/admin-dashboard" element={only(ADMIN, <AdminPage />)} />
            <Route path="/kyc-reviews" element={only(ADMIN, <KycReviews />)} />
            <Route path="/loan-requests" element={only(ADMIN, <LoanRequests />)} />
            <Route path="/payments-admin" element={only(ADMIN, <PaymentsAdmin />)} />

            {/* Anything else */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </div>
  );
}

export default App;
