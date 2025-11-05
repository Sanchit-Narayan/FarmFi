import React from 'react';
import "./farmerDashboard.css";
import Header_KYC from '../global/Header_KYC.jsx';
import DashboardStats from '../global/DashboardStats.jsx';
import ActiveLoans from '../global/ActiveLoans.jsx';
import KYCVerification from '../global/KYCVerification.jsx';
import { Link } from "react-router-dom";
import '../../App.css';

function FarmerDashboard() {
  return (
    <div className="app">
      <Header_KYC />
      
      <main className="main">
        <div className="container">
          {/* Dashboard Header */}
          <div className="dashboard-header">
            <h1 className="dashboard-title">Farmer Dashboard</h1>
            
            {/* Updated Button with Routing */}
            <Link to="/apply-loan" className="apply-loan-btn">
              + Apply for Loan
            </Link>
          </div>

          {/* Stats Cards */}
          <DashboardStats />

          {/* Active Loans Section */}
          <ActiveLoans />

          {/* KYC Verification Section */}
          <KYCVerification />
        </div>
      </main>
    </div>
  );
}

export default FarmerDashboard;
