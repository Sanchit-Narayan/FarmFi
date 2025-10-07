import React from 'react';

const DashboardStats = () => {
  return (
    <div className="stats-grid">
      <div className="stats-card">
        <div className="stats-content">
          <div className="stats-label">Active Loans</div>
          <div className="stats-value">2</div>
        </div>
        <div className="stats-icon money">💵</div>
      </div>
      <div className="stats-card">
        <div className="stats-content">
          <div className="stats-label">Total Borrowed</div>
          <div className="stats-value">Rs. 5,000</div>
        </div>
        <div className="stats-icon dollar">$</div>
      </div>
      <div className="stats-card">
        <div className="stats-content">
          <div className="stats-label">KYC Status</div>
          <div className="stats-value verified">Verified</div>
        </div>
        <div className="stats-icon verified">✓</div>
      </div>
      <div className="stats-card">
        <div className="stats-content">
          <div className="stats-label">Next Payment</div>
          <div className="stats-value">Jan 15</div>
        </div>
        <div className="stats-icon calendar">📅</div>
      </div>
    </div>
  );
};

export default DashboardStats;