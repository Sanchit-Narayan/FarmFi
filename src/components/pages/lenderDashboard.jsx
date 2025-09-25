// src/components/pages/lenderDashboard.jsx
import React, { useState } from 'react';
import '../../components/global/lenderDashboard.css';
import Header from '../global/header_homepage.jsx';

const LenderDashboard = () => {
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  return (
    <div className="lender-dashboard">
      <Header />
      {/* <div className="dashboard-header1">
        <div className="header-left">
          <div className="logo-container">
            <div className="logo">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L13.09 8.26L20 9L13.09 9.74L12 16L10.91 9.74L4 9L10.91 8.26L12 2Z" fill="white"/>
              </svg>
            </div>
            <span className="logo-text">FarmFi</span>
          </div>
          <nav className="nav-links">
            <a href="#" className="nav-link active">Dashboard</a>
            <a href="#" className="nav-link">Browse Loans</a>
            <a href="#" className="nav-link">My Investments</a>
            <a href="#" className="nav-link">Analytics</a>
          </nav>
        </div>
        <div className="header-right">
          <span className="balance">Balance: $12,450</span>
          <div className="profile-avatar">
            <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiM0Qjc2ODgiLz4KPHRleHQgeD0iMTYiIHk9IjIxIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSJ3aGl0ZSIgZm9udC1zaXplPSIxNCIgZm9udC13ZWlnaHQ9ImJvbGQiPko8L3RleHQ+Cjwvc3ZnPgo=" alt="Profile" />
          </div>
        </div>
      </div> */}

      {/* Dashboard Stats */}
      <div className="dashboard-stats">
        <div className="stats-card">
          <div className="stat-content">
            <div className="stat-label">Total Invested</div>
            <div className="stat-value">45,230 Rs</div>
          </div>
          <div className="stat-icon green">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2V22M17 5H9.5C8.57 5 7.75 5.84 7.75 6.89C7.75 7.95 8.57 8.78 9.5 8.78H14.5C15.43 8.78 16.25 9.62 16.25 10.67C16.25 11.73 15.43 12.56 14.5 12.56H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        <div className="stats-card">
          <div className="stat-content">
            <div className="stat-label">Active Loans</div>
            <div className="stat-value">23</div>
          </div>
          <div className="stat-icon blue">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 12L11 14L15 10M21 12C21 16.97 16.97 21 12 21C7.03 21 3 16.97 3 12C3 7.03 7.03 3 12 3C16.97 3 21 7.03 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        <div className="stats-card">
          <div className="stat-content">
            <div className="stat-label">Total Returns</div>
            <div className="stat-value">3,842 Rs</div>
          </div>
          <div className="stat-icon purple">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M3 3V21L9 18L15 21L21 18V6L15 9L9 6L3 9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>

        <div className="stats-card">
          <div className="stat-content">
            <div className="stat-label">Avg. Return</div>
            <div className="stat-value">8.5%</div>
          </div>
          <div className="stat-icon orange">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Available Loan Requests */}
      <div className="section">
        <div className="section-header">
          <h2>Available Loan Requests</h2>
          <div className="section-controls">
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="category-select"
            >
              <option>All Categories</option>
              <option>Corn</option>
              <option>Equipment</option>
              <option>Fertilizer</option>
            </select>
            <button className="filter-btn">Filter</button>
          </div>
        </div>

        <div className="loan-requests">
          <div className="loan-card">
            <div className="loan-header">
              <div className="farmer-info">
                {/* <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNFNUU3RUIiLz4KPHRleHQgeD0iMjAiIHk9IjI2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjMzc0MTUxIiBmb250LXNpemU9IjE2IiBmb250LXdlaWdodD0iYm9sZCI+TVM8L3RleHQ+Cjwvc3ZnPgo=" alt="Maria Santos" /> */}
                <div>
                  <div className="farmer-name">Sanchit Narayan</div>
                  <div className="farmer-status">
                    <span className="kyc-badge">KYC Verified</span>
                    <span className="farmer-type">Verified Farmer</span>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="loan-title">Corn Seed Investment</h3>
            <p className="loan-description">
              Need funding for high-quality corn seeds for upcoming planting season. Expected harvest in 4 months.
            </p>

            <div className="loan-details">
              <div className="detail-row">
                <span className="detail-label">Loan Amount:</span>
                <span className="detail-value">Rs. 2,500</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Interest Rate:</span>
                <span className="detail-value">8.5%</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Duration:</span>
                <span className="detail-value">6 months</span>
              </div>
            </div>

            <div className="funding-progress">
              <div className="progress-header">
                <span>Funding Progress</span>
                <span>Rs. 1,200 / 2,500</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '48%'}}></div>
              </div>
            </div>

            <button className="fund-btn">Fund This Loan</button>
          </div>

          <div className="loan-card">
            <div className="loan-header">
              <div className="farmer-info">
                {/* <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNFNUU3RUIiLz4KPHRleHQgeD0iMjAiIHk9IjI2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjMzc0MTUxIiBmb250LXNpemU9IjE2IiBmb250LXdlaWdodD0iYm9sZCI+Slc8L3RleHQ+Cjwvc3ZnPgo=" alt="James Wilson" /> */}
                <div>
                  <div className="farmer-name">Shlok Gawade</div>
                  <div className="farmer-status">
                    <span className="kyc-badge">KYC Verified</span>
                    <span className="farmer-type">Verified Farmer</span>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="loan-title">Tractor Equipment</h3>
            <p className="loan-description">
              Purchasing modern tractor equipment to increase farm productivity and efficiency.
            </p>

            <div className="loan-details">
              <div className="detail-row">
                <span className="detail-label">Loan Amount:</span>
                <span className="detail-value">Rs. 5,000</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Interest Rate:</span>
                <span className="detail-value">7.8%</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Duration:</span>
                <span className="detail-value">12 months</span>
              </div>
            </div>

            <div className="funding-progress">
              <div className="progress-header">
                <span>Funding Progress</span>
                <span>Rs. 3,200 / 5,000</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '64%'}}></div>
              </div>
            </div>

            <button className="fund-btn">Fund This Loan</button>
          </div>

          <div className="loan-card">
            <div className="loan-header">
              <div className="farmer-info">
                {/* <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiMyRDlDREIiLz4KPHRleHQgeD0iMjAiIHk9IjI2IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSJ3aGl0ZSIgZm9udC1zaXplPSIxNiIgZm9udC13ZWlnaHQ9ImJvbGQiPkFSPC90ZXh0Pgo8L3N2Zz4K" alt="Ana Rodriguez" /> */}
                <div>
                  <div className="farmer-name">Shoumik Trivedi</div>
                  <div className="farmer-status">
                    <span className="kyc-badge">KYC Verified</span>
                    <span className="farmer-type">Verified Farmer</span>
                  </div>
                </div>
              </div>
            </div>

            <h3 className="loan-title">Organic Fertilizer</h3>
            <p className="loan-description">
              Investment in organic fertilizers to improve soil quality and crop yield for sustainable farming.
            </p>

            <div className="loan-details">
              <div className="detail-row">
                <span className="detail-label">Loan Amount:</span>
                <span className="detail-value">Rs. 1,800</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Interest Rate:</span>
                <span className="detail-value">9.2%</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Duration:</span>
                <span className="detail-value">4 months</span>
              </div>
            </div>

            <div className="funding-progress">
              <div className="progress-header">
                <span>Funding Progress</span>
                <span>Rs. 900 / 1,800</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{width: '50%'}}></div>
              </div>
            </div>

            <button className="fund-btn">Fund This Loan</button>
          </div>
        </div>
      </div>

      {/* My Active Investments */}
      <div className="section">
        <h2>My Active Investments</h2>
        <div className="investments-table">
          <div className="table-header">
            <div className="col">Farmer</div>
            <div className="col">Amount</div>
            <div className="col">Interest Rate</div>
            <div className="col">Progress</div>
            <div className="col">Next Payment</div>
            <div className="col">Status</div>
          </div>
          
          <div className="table-row">
            <div className="col farmer-col">
              {/* <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiNFNUU3RUIiLz4KPHRleHQgeD0iMTYiIHk9IjIxIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjMzc0MTUxIiBmb250LXNpemU9IjEyIiBmb250LXdlaWdodD0iYm9sZCI+Q008L3RleHQ+Cjwvc3ZnPgo=" alt="Carlos Mendez" /> */}
              <div>
                <div className="farmer-name">Shail Shaji</div>
                <div className="farm-type">Rice Cultivation</div>
              </div>
            </div>
            <div className="col">Rs. 1,500</div>
            <div className="col">8.2%</div>
            <div className="col">
              <div className="progress-container">
                <div className="mini-progress-bar">
                  <div className="mini-progress-fill" style={{width: '65%'}}></div>
                </div>
                <span className="progress-text">65% repaid</span>
              </div>
            </div>
            <div className="col">Feb 15, 2024</div>
            <div className="col">
              <span className="status active">Active</span>
            </div>
          </div>

          <div className="table-row">
            <div className="col farmer-col">
              {/* <img src="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiNFNUU3RUIiLz4KPHRleHQgeD0iMTYiIHk9IjIxIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjMzc0MTUxIiBmb250LXNpemU9IjEyIiBmb250LXdlaWdodD0iYm9sZCI+TEM8L3RleHQ+Cjwvc3ZnPgo=" alt="Lisa Chen" /> */}
              <div>
                <div className="farmer-name">Shaunak Karve</div>
                <div className="farm-type">Vegetable Farm</div>
              </div>
            </div>
            <div className="col">Rs. 800</div>
            <div className="col">9.0%</div>
            <div className="col">
              <div className="progress-container">
                <div className="mini-progress-bar">
                  <div className="mini-progress-fill" style={{width: '30%'}}></div>
                </div>
                <span className="progress-text">30% repaid</span>
              </div>
            </div>
            <div className="col">Feb 20, 2024</div>
            <div className="col">
              <span className="status active">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LenderDashboard;