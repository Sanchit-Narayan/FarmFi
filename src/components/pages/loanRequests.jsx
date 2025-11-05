import React, { useState } from 'react';
import Sidebar from "../global/Admin_Components/sidebar_admin";

/* STYLES - In a real project, move this to styles.css */
const styles = `
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
  background-color: #f9fafb;
}

.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

/* Header Styles */
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 32px;
  background-color: white;
  border-bottom: 1px solid #e5e7eb;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.logo-text {
  font-size: 20px;
  font-weight: 600;
  color: #111827;
}

.portal-title {
  color: #6b7280;
  font-size: 14px;
  margin-left: 24px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.notification-bell {
  position: relative;
  font-size: 20px;
  cursor: pointer;
}

.notification-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  background-color: #ef4444;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.user-profile img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
}

.user-profile span {
  font-size: 14px;
  color: #111827;
  font-weight: 500;
}

.dropdown-arrow {
  font-size: 10px;
  color: #6b7280;
}

/* Main Container */
.main-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* Sidebar Styles */
.sidebar {
  width: 240px;
  background-color: white;
  border-right: 1px solid #e5e7eb;
  padding: 24px 0;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.menu-item:hover {
  background-color: #f3f4f6;
}

.menu-item.active {
  background-color: #d1fae5;
  border-left: 3px solid #10B981;
  color: #065f46;
}

.menu-icon {
  font-size: 18px;
}

.menu-label {
  font-size: 14px;
  font-weight: 500;
}

/* Content Area */
.content {
  flex: 1;
  padding: 32px;
  overflow-y: auto;
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 24px;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.stats-card {
  background-color: white;
  border-radius: 8px;
  padding: 24px;
  border: 1px solid #e5e7eb;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.stats-title {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.stats-icon {
  font-size: 24px;
}

.stats-value {
  font-size: 32px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 8px;
}

.stats-subtitle {
  font-size: 13px;
  font-weight: 500;
}

/* Table Container */
.table-container {
  background-color: white;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  padding: 24px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.table-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
}

.view-all {
  color: #10B981;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
}

.table-controls {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}

.search-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 14px;
}

.search-input::placeholder {
  color: #9ca3af;
}

.filter-dropdown {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background-color: white;
}

.filter-dropdown select {
  border: none;
  outline: none;
  font-size: 14px;
  cursor: pointer;
  background-color: transparent;
}

/* Table Styles */
.loan-table {
  width: 100%;
  border-collapse: collapse;
}

.loan-table thead {
  background-color: #f9fafb;
}

.loan-table th {
  padding: 12px 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.loan-table td {
  padding: 16px;
  border-top: 1px solid #e5e7eb;
  font-size: 14px;
  color: #111827;
}

.farmer-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.farmer-name {
  font-weight: 600;
  color: #111827;
}

.farm-type {
  font-size: 13px;
  color: #6b7280;
}

.amount {
  font-weight: 600;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  display: inline-block;
}

.status-pending {
  background-color: #fef3c7;
  color: #92400e;
}

.status-under-review {
  background-color: #dbeafe;
  color: #1e40af;
}

.status-approved {
  background-color: #d1fae5;
  color: #065f46;
}

.status-rejected {
  background-color: #fee2e2;
  color: #991b1b;
}

.submitted-time {
  color: #6b7280;
  font-size: 13px;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.approve-btn, .reject-btn, .view-details-btn {
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s;
}

.approve-btn {
  background-color: #10B981;
  color: white;
}

.reject-btn {
  background-color: #ef4444;
  color: white;
}

.view-details-btn {
  background-color: #f3f4f6;
  color: #111827;
  border: 1px solid #e5e7eb;
}

.approve-btn:hover, .reject-btn:hover, .view-details-btn:hover {
  opacity: 0.8;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #e5e7eb;
}

.pagination-info {
  font-size: 14px;
  color: #6b7280;
}

.pagination-controls {
  display: flex;
  gap: 8px;
}

.pagination-btn {
  padding: 8px 12px;
  border: 1px solid #e5e7eb;
  background-color: white;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background-color: #f3f4f6;
}

.pagination-btn.active {
  background-color: #10B981;
  color: white;
  border-color: #10B981;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 1024px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .sidebar {
    display: none;
  }
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.innerText = styles;
  document.head.appendChild(styleSheet);
}


// Sidebar Component

// Stats Card Component
const StatsCard = ({ title, value, subtitle, icon, subtitleColor }) => {
  return (
    <div className="stats-card">
      <div className="stats-content">
        <div className="stats-header">
          <span className="stats-title">{title}</span>
          <span className="stats-icon">{icon}</span>
        </div>
        <div className="stats-value">{value}</div>
        <div className="stats-subtitle" style={{ color: subtitleColor }}>
          {subtitle}
        </div>
      </div>
    </div>
  );
};

// Loan Request Row Component
const LoanRequestRow = ({ request }) => {
  return (
    <tr>
      <td>
        <div className="farmer-info">
          <div className="farmer-name">{request.farmer}</div>
          <div className="farm-type">{request.farmType}</div>
        </div>
      </td>
      <td className="amount">{request.amount}</td>
      <td>{request.purpose}</td>
      <td>
        <span className={`status-badge status-${request.status.toLowerCase().replace(' ', '-')}`}>
          {request.status}
        </span>
      </td>
      <td className="submitted-time">{request.submitted}</td>
      <td>
        <div className="action-buttons">
          {request.status === 'Approved' || request.status === 'Rejected' ? (
            <button className="view-details-btn">
              👁️ View Details
            </button>
          ) : (
            <>
              <button className="approve-btn">✓ Approve</button>
              <button className="reject-btn">✕ Reject</button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

// Main App Component
const LoanRequests = () => {
  const [activeTab, setActiveTab] = useState('loans');
  const [currentPage, setCurrentPage] = useState(1);

  const loanRequests = [
    {
      farmer: 'Carlos Rodriguez',
      farmType: 'Wheat Farm',
      amount: '$2,500',
      purpose: 'Seeds & Equipment',
      status: 'Pending',
      submitted: '2 hours ago'
    },
    {
      farmer: 'Priya Patel',
      farmType: 'Rice Farm',
      amount: '$1,800',
      purpose: 'Irrigation System',
      status: 'Under review',
      submitted: '5 hours ago'
    },
    {
      farmer: 'Maria Santos',
      farmType: 'Coffee Farm - Brazil',
      amount: '$3,200',
      purpose: 'Harvest Equipment',
      status: 'Pending',
      submitted: '1 day ago'
    },
    {
      farmer: 'James Ochieng',
      farmType: 'Maize Farm - Kenya',
      amount: '$1,500',
      purpose: 'Fertilizers & Seeds',
      status: 'Approved',
      submitted: '2 days ago'
    },
    {
      farmer: 'Ahmed Hassan',
      farmType: 'Cotton Farm',
      amount: '$4,000',
      purpose: 'Land Expansion',
      status: 'Rejected',
      submitted: '3 days ago'
    },
    {
      farmer: 'Sarah Johnson',
      farmType: 'Vegetable Farm',
      amount: '$2,200',
      purpose: 'Greenhouse Construction',
      status: 'Approved',
      submitted: '4 days ago'
    }
  ];

  return (
    <div className="app">
      <div className="main-container">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="content">
          <h1 className="page-title">Loan Requests</h1>
          
          <div className="stats-grid">
            <StatsCard
              title="Total Requests"
              value="156"
              subtitle="↑ 12 new this week"
              icon="💵"
              subtitleColor="#10B981"
            />
            <StatsCard
              title="Pending Review"
              value="23"
              subtitle="Requires attention"
              icon="🕐"
              subtitleColor="#F59E0B"
            />
            <StatsCard
              title="Approved"
              value="98"
              subtitle="↑ 8.5% from last month"
              icon="✓"
              subtitleColor="#10B981"
            />
            <StatsCard
              title="Total Amount"
              value="$847,250"
              subtitle="↑ 15.2% from last month"
              icon="📈"
              subtitleColor="#10B981"
            />
          </div>

          <div className="table-container">
            <div className="table-header">
              <h2>All Loan Requests</h2>
              <a href="#" className="view-all">View All</a>
            </div>

            <div className="table-controls">
              <input
                type="text"
                placeholder="Search by farmer or farm type..."
                className="search-input"
              />
              <div className="filter-dropdown">
                <span>🔽</span>
                <select>
                  <option>All Status</option>
                  <option>Pending</option>
                  <option>Under Review</option>
                  <option>Approved</option>
                  <option>Rejected</option>
                </select>
              </div>
            </div>

            <table className="loan-table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Amount</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loanRequests.map((request, index) => (
                  <LoanRequestRow key={index} request={request} />
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <span className="pagination-info">Showing 6 of 6 requests</span>
              <div className="pagination-controls">
                <button className="pagination-btn" disabled>Previous</button>
                <button className="pagination-btn active">1</button>
                <button className="pagination-btn">2</button>
                <button className="pagination-btn">Next</button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default LoanRequests;