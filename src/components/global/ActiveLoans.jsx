import React from 'react';

const ActiveLoans = () => {
  return (
    <section className="section">
      <h2 className="section-title">Active Loans</h2>
      <div className="loans-grid">
        <div className="loan-card">
          <div className="loan-header">
            <div className="loan-title">
              <span className="loan-icon seeds">🌱</span>
              <div className="loan-info">
                <h3>Crop Seeds Purchase</h3>
                <p className="loan-id">Loan ID: #FL001</p>
              </div>
            </div>
            <span className="status active">Active</span>
          </div>
          <div className="loan-details">
            <div className="loan-detail">
              <span className="label">Amount:</span>
              <span className="value">Rs. 3,000</span>
            </div>
            <div className="loan-detail">
              <span className="label">Remaining:</span>
              <span className="value">Rs. 1,200</span>
            </div>
            <div className="loan-detail">
              <span className="label">Due Date:</span>
              <span className="value">Jan 15, 2025</span>
            </div>
          </div>
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: '60%' }}></div>
            </div>
          </div>
          <button className="make-payment-btn">Make Payment</button>
        </div>

        <div className="loan-card">
          <div className="loan-header">
            <div className="loan-title">
              <span className="loan-icon equipment">🚜</span>
              <div className="loan-info">
                <h3>Equipment Upgrade</h3>
                <p className="loan-id">Loan ID: #FL002</p>
              </div>
            </div>
            <span className="status active">Active</span>
          </div>
          <div className="loan-details">
            <div className="loan-detail">
              <span className="label">Amount:</span>
              <span className="value">Rs. 2,000</span>
            </div>
            <div className="loan-detail">
              <span className="label">Remaining:</span>
              <span className="value">Rs. 800</span>
            </div>
            <div className="loan-detail">
              <span className="label">Due Date:</span>
              <span className="value">Feb 20, 2025</span>
            </div>
          </div>
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: '60%' }}></div>
            </div>
          </div>
          <button className="make-payment-btn">Make Payment</button>
        </div>
      </div>
    </section>
  );
};

export default ActiveLoans;