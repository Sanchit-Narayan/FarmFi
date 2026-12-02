import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Loan_admin.css';

const formatINR = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const STATUS_COLOR = {
  Pending: '#f59e0b',
  Approved: '#10b981',
  Active: '#2563eb',
  Completed: '#6b7280',
  Rejected: '#ef4444',
};

// Latest loan applications on the admin dashboard
const LoanRequests = ({ loans = [] }) => {
  const navigate = useNavigate();
  const loanData = loans.slice(0, 5).map((l) => ({
    id: l._id,
    farmer: l.farmerId?.fullName || 'Unknown',
    farm: l.farmerId?.farmDetails?.farmType ? `${l.farmerId.farmDetails.farmType} farm` : '',
    amount: formatINR(l.amount),
    purpose: l.purpose,
    status: l.status,
    statusColor: STATUS_COLOR[l.status],
  }));

  return (
    <div className="loan-container">
      <div className="loan-header">
        <h3>Recent Loan Requests</h3>
      </div>

      <div className="loan-table-wrapper">
        <table className="loan-table">
          <thead>
            <tr>
              <th>Farmer</th>
              <th>Amount</th>
              <th>Purpose</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loanData.length === 0 && (
              <tr>
                <td colSpan={5}>No loan applications yet.</td>
              </tr>
            )}
            {loanData.map((loan, index) => (
              <tr
                key={loan.id}
                className={index < loanData.length - 1 ? 'with-border' : ''}
              >
                <td>
                  <div className="farmer-name">{loan.farmer}</div>
                  <div className="farmer-farm">{loan.farm}</div>
                </td>
                <td className="loan-amount">{loan.amount}</td>
                <td className="loan-purpose">{loan.purpose}</td>
                <td>
                  <span
                    className={`loan-status ${
                      loan.status === 'Approved' ? 'approved' : 'pending'
                    }`}
                    style={{ color: loan.statusColor }}
                  >
                    {loan.status}
                  </span>
                </td>
                <td>
                  <div className="loan-actions">
                    <button className="btn-review" onClick={() => navigate('/loan-requests')}>
                      {loan.status === 'Pending' ? 'Review' : 'View'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LoanRequests;
