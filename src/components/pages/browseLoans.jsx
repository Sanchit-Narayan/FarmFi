import React, { useState } from 'react';
import Header_Lender from '../global/Header_Lender';

// CSS Styles
const styles = `
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
  background-color: #f8f9fa;
}

/* Header Styles */
.header {
  background-color: white;
  padding: 16px 48px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e5e7eb;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 48px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
}

.logo-icon {
  width: 36px;
  height: 36px;
  background-color: #10b981;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 20px;
}

.nav {
  display: flex;
  gap: 32px;
}

.nav-item {
  color: #6b7280;
  text-decoration: none;
  font-size: 15px;
  padding: 8px 0;
  transition: color 0.2s;
}

.nav-item:hover {
  color: #1f2937;
}

.nav-item.active {
  color: #10b981;
  font-weight: 500;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.balance-info {
  text-align: right;
}

.balance-label {
  font-size: 13px;
  color: #6b7280;
}

.balance-amount {
  font-size: 18px;
  font-weight: 600;
  color: #10b981;
}

.profile-pic {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #4b5563;
  overflow: hidden;
}

.profile-pic img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Main Content Styles */
.main-content {
  padding: 48px;
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 8px;
}

.page-description {
  font-size: 15px;
  color: #6b7280;
}

.controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.category-dropdown {
  padding: 10px 16px;
  font-size: 15px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  background-color: white;
  color: #1f2937;
  cursor: pointer;
  min-width: 180px;
}

.filter-button {
  background-color: #10b981;
  color: white;
  border: none;
  padding: 10px 24px;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s;
}

.filter-button:hover {
  background-color: #059669;
}

/* Loan Grid Styles */
.loans-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}

.loan-card {
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.loan-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.farmer-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.farmer-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  overflow: hidden;
}

.farmer-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.farmer-details h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 2px;
}

.farmer-details p {
  font-size: 13px;
  color: #6b7280;
}

.kyc-badge {
  background-color: #d1fae5;
  color: #065f46;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.loan-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 8px;
}

.loan-description {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
  margin-bottom: 20px;
}

.loan-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-label {
  font-size: 14px;
  color: #6b7280;
}

.detail-value {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.detail-value.green {
  color: #10b981;
}

.progress-section {
  margin-bottom: 20px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.progress-label {
  font-size: 14px;
  color: #6b7280;
}

.progress-amount {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.progress-bar-container {
  width: 100%;
  height: 8px;
  background-color: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background-color: #10b981;
  border-radius: 4px;
  transition: width 0.3s;
}

.fund-button {
  width: 100%;
  background-color: #10b981;
  color: white;
  border: none;
  padding: 14px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
}

.fund-button:hover {
  background-color: #059669;
}

@media (max-width: 1200px) {
  .loans-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .header {
    padding: 16px 24px;
  }
  
  .header-left {
    gap: 24px;
  }
  
  .nav {
    gap: 16px;
  }
  
  .main-content {
    padding: 24px;
  }
}
`;

// Header Component
const Header = () => {
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <div className="logo-icon">🌾</div>
          <span>FarmFi</span>
        </div>
        <nav className="nav">
          <a href="#" className="nav-item">Dashboard</a>
          <a href="#" className="nav-item active">Browse Loans</a>
          <a href="#" className="nav-item">My Investments</a>
          <a href="#" className="nav-item">Analytics</a>
        </nav>
      </div>
      <div className="header-right">
        <div className="balance-info">
          <div className="balance-label">Balance:</div>
          <div className="balance-amount">$12,450</div>
        </div>
        <div className="profile-pic">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=user" alt="Profile" />
        </div>
      </div>
    </header>
  );
};

// Loan Card Component
const LoanCard = ({ loan }) => {
  const progressPercentage = (loan.fundingProgress / loan.loanAmount) * 100;
  
  return (
    <div className="loan-card">
      <div className="loan-header">
        <div className="farmer-info">
          <div className="farmer-avatar">
            <img src={loan.farmerAvatar} alt={loan.farmerName} />
          </div>
          <div className="farmer-details">
            <h3>{loan.farmerName}</h3>
            <p>Verified Farmer</p>
          </div>
        </div>
        <span className="kyc-badge">KYC Verified</span>
      </div>
      
      <h2 className="loan-title">{loan.title}</h2>
      <p className="loan-description">{loan.description}</p>
      
      <div className="loan-details">
        <div className="detail-row">
          <span className="detail-label">Loan Amount:</span>
          <span className="detail-value">${loan.loanAmount.toLocaleString()}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Interest Rate:</span>
          <span className="detail-value green">{loan.interestRate}% APR</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Duration:</span>
          <span className="detail-value">{loan.duration} months</span>
        </div>
      </div>
      
      <div className="progress-section">
        <div className="progress-header">
          <span className="progress-label">Funding Progress</span>
          <span className="progress-amount">
            ${loan.fundingProgress.toLocaleString()} / ${loan.loanAmount.toLocaleString()}
          </span>
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progressPercentage}%` }}></div>
        </div>
      </div>
      
      <button className="fund-button">Fund This Loan</button>
    </div>
  );
};

// Main App Component
const BrowseLoans = () => {
  const loans = [
    {
      id: 1,
      farmerName: "Maria Santos",
      farmerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=maria",
      title: "Corn Seed Investment",
      description: "Need funding for high-quality corn seeds for upcoming planting season. Expected harvest in 4 months.",
      loanAmount: 2500,
      interestRate: 8.5,
      duration: 6,
      fundingProgress: 1200
    },
    {
      id: 2,
      farmerName: "James Wilson",
      farmerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=james",
      title: "Tractor Equipment",
      description: "Purchasing modern tractor equipment to increase farm productivity and efficiency.",
      loanAmount: 8000,
      interestRate: 7.8,
      duration: 12,
      fundingProgress: 3200
    },
    {
      id: 3,
      farmerName: "Ana Rodriguez",
      farmerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=ana",
      title: "Organic Fertilizer",
      description: "Investment in organic fertilizers to improve soil quality and crop yield for vegetable farming.",
      loanAmount: 1800,
      interestRate: 9.2,
      duration: 4,
      fundingProgress: 900
    },
    {
      id: 4,
      farmerName: "Robert Chen",
      farmerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=robert",
      title: "Irrigation System",
      description: "Installing modern drip irrigation system to optimize water usage and improve crop yields.",
      loanAmount: 5500,
      interestRate: 8,
      duration: 9,
      fundingProgress: 2200
    },
    {
      id: 5,
      farmerName: "Sarah Johnson",
      farmerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
      title: "Greenhouse Expansion",
      description: "Expanding greenhouse facilities to increase production capacity for organic vegetables.",
      loanAmount: 12000,
      interestRate: 7.5,
      duration: 18,
      fundingProgress: 4800
    },
    {
      id: 6,
      farmerName: "Michael Brown",
      farmerAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=michael",
      title: "Livestock Feed",
      description: "Purchasing quality feed for dairy cattle to maintain milk production during winter season.",
      loanAmount: 3200,
      interestRate: 8.8,
      duration: 5,
      fundingProgress: 1600
    }
  ];

  return (
    <>
      <style>{styles}</style>
      <div>
        <Header_Lender />
        <main className="main-content">
          <div className="page-header">
            <h1 className="page-title">Browse Loans</h1>
            <p className="page-description">
              Discover and fund agricultural loan requests from verified farmers
            </p>
          </div>
          
          <div className="controls">
            <select className="category-dropdown">
              <option>All Categories</option>
            </select>
            <button className="filter-button">
              <span>🔍</span>
              <span>Filter</span>
            </button>
          </div>
          
          <div className="loans-grid">
            {loans.map(loan => (
              <LoanCard key={loan.id} loan={loan} />
            ))}
          </div>
        </main>
      </div>
    </>
  );
};

export default BrowseLoans;