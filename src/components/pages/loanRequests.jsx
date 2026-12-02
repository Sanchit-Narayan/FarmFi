import React, { useCallback, useEffect, useState } from 'react';
import Sidebar from "../global/Admin_Components/sidebar_admin";
import api, { errorMessage } from '../../api/client';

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

.status-active {
  background: #DBEAFE;
  color: #1E40AF;
}

.status-completed {
  background: #F3F4F6;
  color: #374151;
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
.reject-inline {
  display: flex;
  gap: 6px;
  align-items: center;
}

.reject-inline input {
  border: 1px solid #E5E7EB;
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 13px;
  min-width: 180px;
}

.page-message {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}

.page-message.error { background: #FEF2F2; color: #B91C1C; }
.page-message.success { background: #F0FDF4; color: #15803D; }

.loan-table button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loan-note {
  font-size: 12px;
  color: #6B7280;
  margin-top: 4px;
}
`;

const formatINR = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const timeAgo = (date) => {
  if (!date) return '';
  const hours = Math.floor((Date.now() - new Date(date)) / 3600000);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(date).toLocaleDateString('en-IN');
};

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
const LoanRequestRow = ({ loan, busy, onApprove, onReject }) => {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const farmer = loan.farmerId || {};
  const farm = farmer.farmDetails || {};
  const canDecide = loan.status === 'Pending';
  const canReject = loan.status === 'Pending' || loan.status === 'Approved';

  return (
    <tr>
      <td>
        <div className="farmer-info">
          <div className="farmer-name">{farmer.fullName || 'Unknown farmer'}</div>
          <div className="farm-type">
            {[farm.farmType && `${farm.farmType} farm`, farm.location?.state].filter(Boolean).join(' · ')}
            {farmer.kycStatus && farmer.kycStatus !== 'Verified' && ` · KYC ${farmer.kycStatus}`}
          </div>
        </div>
      </td>
      <td className="amount">
        {formatINR(loan.amount)}
        <div className="loan-note">{loan.durationMonths} months · {loan.interestRate}%</div>
      </td>
      <td>
        {loan.purpose}
        <div className="loan-note">{loan.loanId}</div>
      </td>
      <td>
        <span className={`status-badge status-${loan.status.toLowerCase()}`}>{loan.status}</span>
        {loan.lenderId?.fullName && <div className="loan-note">Funded by {loan.lenderId.fullName}</div>}
        {loan.status === 'Approved' && <div className="loan-note">Waiting for a lender</div>}
        {loan.rejectionReason && <div className="loan-note">{loan.rejectionReason}</div>}
      </td>
      <td className="submitted-time">{timeAgo(loan.createdAt)}</td>
      <td>
        <div className="action-buttons">
          {rejecting ? (
            <div className="reject-inline">
              <input
                placeholder="Reason (farmer sees this)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                aria-label="Rejection reason"
              />
              <button
                className="reject-btn"
                disabled={busy || !reason.trim()}
                onClick={() => onReject(loan._id, reason.trim())}
              >
                Reject
              </button>
              <button className="view-details-btn" onClick={() => setRejecting(false)} disabled={busy}>
                Cancel
              </button>
            </div>
          ) : (
            <>
              {canDecide && (
                <button className="approve-btn" disabled={busy} onClick={() => onApprove(loan._id)}>
                  ✓ Approve
                </button>
              )}
              {canReject && (
                <button className="reject-btn" disabled={busy} onClick={() => setRejecting(true)}>
                  ✕ Reject
                </button>
              )}
              {!canReject && <span className="loan-note">No action needed</span>}
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

const STATUS_OPTIONS = ['all', 'Pending', 'Approved', 'Active', 'Completed', 'Rejected'];

// Main App Component
const LoanRequests = () => {
  const [status, setStatus] = useState('Pending');
  const [search, setSearch] = useState('');
  const [loans, setLoans] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const load = useCallback(async (filter) => {
    setLoading(true);
    try {
      const { data } = await api.get('/loans', { params: { status: filter } });
      setLoans(data.loans);
      setCounts(data.counts);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not load loan requests.') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(status);
  }, [status, load]);

  const act = async (loanId, action, reason) => {
    setBusyId(loanId);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.patch(`/loans/${loanId}/${action}`, reason ? { reason } : {});
      setMessage({ type: 'success', text: data.message });
      await load(status);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not update this loan.') });
    } finally {
      setBusyId(null);
    }
  };

  const count = (s) => counts[s]?.count || 0;
  const totalRequests = Object.values(counts).reduce((a, c) => a + c.count, 0);
  const totalFunded = ['Active', 'Completed'].reduce((a, s) => a + (counts[s]?.amount || 0), 0);

  const term = search.trim().toLowerCase();
  const visible = term
    ? loans.filter((l) =>
        [l.farmerId?.fullName, l.farmerId?.farmDetails?.farmType, l.purpose, l.loanId]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(term))
      )
    : loans;

  return (
    <div className="app">
      <style>{styles}</style>
      <div className="main-container">
        <Sidebar />
        <main className="content">
          <h1 className="page-title">Loan Requests</h1>

          <div className="stats-grid">
            <StatsCard
              title="Total Requests"
              value={totalRequests}
              subtitle={`${count('Rejected')} rejected`}
              icon="💵"
              subtitleColor="#6B7280"
            />
            <StatsCard
              title="Pending Review"
              value={count('Pending')}
              subtitle={count('Pending') ? 'Requires attention' : 'All caught up'}
              icon="🕐"
              subtitleColor="#F59E0B"
            />
            <StatsCard
              title="Approved, awaiting funding"
              value={count('Approved')}
              subtitle={`${count('Active')} active · ${count('Completed')} completed`}
              icon="✓"
              subtitleColor="#10B981"
            />
            <StatsCard
              title="Total Funded"
              value={formatINR(totalFunded)}
              subtitle="active and completed loans"
              icon="📈"
              subtitleColor="#10B981"
            />
          </div>

          {message.text && (
            <div className={`page-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
              {message.text}
            </div>
          )}

          <div className="table-container">
            <div className="table-header">
              <h2>{status === 'all' ? 'All Loan Requests' : `${status} Loans`}</h2>
            </div>

            <div className="table-controls">
              <input
                type="text"
                placeholder="Search by farmer, purpose or loan ID..."
                className="search-input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="filter-dropdown">
                <span>🔽</span>
                <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s === 'all' ? 'All Status' : s}
                    </option>
                  ))}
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
                {loading ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32 }}>Loading…</td></tr>
                ) : visible.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: 32 }}>No loans here.</td></tr>
                ) : (
                  visible.map((loan) => (
                    <LoanRequestRow
                      key={loan._id}
                      loan={loan}
                      busy={busyId === loan._id}
                      onApprove={(id) => act(id, 'approve')}
                      onReject={(id, reason) => act(id, 'reject', reason)}
                    />
                  ))
                )}
              </tbody>
            </table>

            <div className="pagination">
              <span className="pagination-info">
                Showing {visible.length} of {loans.length} {status === 'all' ? '' : status.toLowerCase()} loans
              </span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default LoanRequests;
