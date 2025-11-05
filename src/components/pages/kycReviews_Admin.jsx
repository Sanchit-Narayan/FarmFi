import React, { useState } from 'react';
import Sidebar from '../global/Admin_Components/sidebar_admin';

// CSS Styles
const styles = `
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
  background-color: #f5f5f5;
}

/* Header Styles */
.header {
  background: white;
  padding: 16px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
}

.logo-icon {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
}

.admin-portal {
  color: #666;
  font-size: 14px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.notification-icon {
  position: relative;
  cursor: pointer;
}

.notification-icon svg {
  width: 24px;
  height: 24px;
  color: #666;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ef4444;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
}

.user-name {
  font-size: 14px;
  color: #1a1a1a;
  font-weight: 500;
}

.dropdown-arrow {
  color: #666;
  font-size: 12px;
}

/* Sidebar Styles */
.sidebar {
  position: fixed;
  left: 0;
  top: 65px;
  width: 240px;
  height: calc(100vh - 65px);
  background: white;
  padding: 24px 0;
  box-shadow: 1px 0 3px rgba(0, 0, 0, 0.05);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  color: #666;
  text-decoration: none;
  font-size: 15px;
  transition: all 0.2s;
  cursor: pointer;
}

.nav-item:hover {
  background: #f9fafb;
}

.nav-item.active {
  color: #10b981;
  background: #f0fdf4;
  border-right: 3px solid #10b981;
  font-weight: 500;
}

.nav-icon {
  font-size: 18px;
}

/* Main Content Styles */
.main-content {
  margin-left: 240px;
  padding: 32px;
  min-height: calc(100vh - 65px);
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.page-subtitle {
  color: #666;
  font-size: 14px;
}

/* Stats Cards */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.stat-label {
  font-size: 13px;
  color: #666;
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.stat-icon.green {
  background: #f0fdf4;
  color: #10b981;
}

.stat-icon.orange {
  background: #fff7ed;
  color: #f97316;
}

.stat-icon.blue {
  background: #eff6ff;
  color: #3b82f6;
}

.stat-icon.red {
  background: #fef2f2;
  color: #ef4444;
}

.stat-value {
  font-size: 36px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.stat-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.stat-change {
  color: #10b981;
  font-weight: 600;
}

.stat-period {
  color: #999;
}

.stat-note {
  color: #999;
  font-size: 13px;
}

/* Filters Section */
.filters-section {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.filters-row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}

.search-input::placeholder {
  color: #d1d5db;
}

.filter-btn {
  padding: 10px 20px;
  border: none;
  background: #f9fafb;
  color: #666;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn.active {
  background: #10b981;
  color: white;
}

.filter-btn:hover {
  background: #f3f4f6;
}

.filter-btn.active:hover {
  background: #059669;
}

.more-filters-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: 1px solid #e5e7eb;
  background: white;
  color: #666;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

/* Reviews List */
.reviews-list {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.review-card {
  padding: 24px;
  border-bottom: 1px solid #f3f4f6;
  display: flex;
  align-items: center;
  gap: 20px;
}

.review-card:last-child {
  border-bottom: none;
}

.review-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #666;
  flex-shrink: 0;
}

.review-content {
  flex: 1;
}

.review-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.review-farm {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.review-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: #999;
}

.review-meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.review-actions {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-reject {
  background: white;
  color: #ef4444;
  border: 1px solid #fee2e2;
}

.btn-reject:hover {
  background: #fef2f2;
}

.btn-approve {
  background: #10b981;
  color: white;
}

.btn-approve:hover {
  background: #059669;
}

.status-badge {
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
}

.status-badge.approved {
  background: #f0fdf4;
  color: #10b981;
}

.status-badge.rejected {
  background: #fef2f2;
  color: #ef4444;
}
`;

// Stats Card Component
const StatCard = ({ label, value, change, period, icon, iconColor, note }) => (
  <div className="stat-card">
    <div className="stat-header">
      <span className="stat-label">{label}</span>
      <div className={`stat-icon ${iconColor}`}>{icon}</div>
    </div>
    <div className="stat-value">{value}</div>
    {change && (
      <div className="stat-footer">
        <span className="stat-change">{change}</span>
        <span className="stat-period">{period}</span>
      </div>
    )}
    {note && <div className="stat-note">{note}</div>}
  </div>
);

// Review Card Component
const ReviewCard = ({ avatar, name, farm, country, submitted, documents, status }) => (
  <div className="review-card">
    <div className="review-avatar">{avatar}</div>
    <div className="review-content">
      <div className="review-name">{name}</div>
      <div className="review-farm">{farm}</div>
      <div className="review-meta">
        <span className="review-meta-item">📍 {country}</span>
        <span className="review-meta-item">📅 Submitted {submitted}</span>
        <span className="review-meta-item">📄 {documents} documents</span>
      </div>
    </div>
    <div className="review-actions">
      {status === 'pending' ? (
        <>
          <button className="btn btn-reject">✕ Reject</button>
          <button className="btn btn-approve">✓ Approve</button>
        </>
      ) : (
        <span className={`status-badge ${status}`}>
          {status === 'approved' ? 'Approved' : 'Rejected'}
        </span>
      )}
    </div>
  </div>
);

// Main App Component
const Review = () => {
  const [activeFilter, setActiveFilter] = useState('All');

  const reviews = [
    { avatar: 'MS', name: 'Maria Santos', farm: 'Coffee Farm', country: 'Brazil', submitted: '2 days ago', documents: 5, status: 'pending' },
    { avatar: 'JO', name: 'James Ochieng', farm: 'Maize Farm', country: 'Kenya', submitted: '1 day ago', documents: 4, status: 'pending' },
    { avatar: 'PP', name: 'Priya Patel', farm: 'Rice Farm', country: 'India', submitted: '5 hours ago', documents: 6, status: 'pending' },
    { avatar: 'CR', name: 'Carlos Rodriguez', farm: 'Wheat Farm', country: 'Mexico', submitted: '1 week ago', documents: 5, status: 'approved' },
    { avatar: 'SJ', name: 'Sarah Johnson', farm: 'Vegetable Farm', country: 'USA', submitted: '3 days ago', documents: 7, status: 'approved' },
    { avatar: 'AH', name: 'Ahmed Hassan', farm: 'Cotton Farm', country: 'Egypt', submitted: '2 weeks ago', documents: 3, status: 'rejected' }
  ];

  return (
    <>
      <style>{styles}</style>
      <div>
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <h1 className="page-title">KYC Reviews</h1>
            <p className="page-subtitle">Review and approve farmer verification documents</p>
          </div>

          <div className="stats-grid">
            <StatCard
              label="Total Submissions"
              value="156"
              change="↑ 8.5%"
              period="from last month"
              icon="📄"
              iconColor="green"
            />
            <StatCard
              label="Pending Review"
              value="23"
              note="requires attention"
              icon="🕐"
              iconColor="orange"
            />
            <StatCard
              label="Approved"
              value="118"
              change="↑ 12.3%"
              period="this month"
              icon="✓"
              iconColor="blue"
            />
            <StatCard
              label="Rejected"
              value="15"
              note="this month"
              icon="✕"
              iconColor="red"
            />
          </div>

          <div className="filters-section">
            <div className="filters-row">
              <input
                type="text"
                className="search-input"
                placeholder="Search by name or farm..."
              />
              {['All', 'Pending', 'Approved', 'Rejected'].map((filter) => (
                <button
                  key={filter}
                  className={`filter-btn ${activeFilter === filter ? 'active' : ''}`}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              ))}
              <button className="more-filters-btn">
                ⚙️ More Filters
              </button>
            </div>
          </div>

          <div className="reviews-list">
            {reviews.map((review, index) => (
              <ReviewCard key={index} {...review} />
            ))}
          </div>
        </main>
      </div>
    </>
  );
};

export default Review;