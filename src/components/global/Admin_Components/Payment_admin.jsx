import React from 'react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../../utils/format';
import './Payment_admin.css';

const DAY = 24 * 60 * 60 * 1000;

const daysBetween = (a, b) => Math.max(0, Math.round((a - b) / DAY));

const PaymentItem = ({ name, detail, icon, color }) => (
  <div className="payment-item">
    <div className="payment-left">
      <div className="payment-avatar">👤</div>
      <div>
        <div className="payment-name">{name}</div>
        <div className="payment-details">{detail}</div>
      </div>
    </div>
    <div className="payment-status" style={{ backgroundColor: color }}>
      {icon}
    </div>
  </div>
);

const relativeDay = (date) => {
  const days = daysBetween(Date.now(), new Date(date));
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
};

// Overdue installments and latest repayments, from GET /api/payments
const Payments = ({ payments = [] }) => {
  const overdue = payments
    .filter((p) => p.status === 'Overdue')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);
  const recent = payments
    .filter((p) => p.status === 'Paid')
    .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt))
    .slice(0, 5);

  return (
    <div className="payments-container">
      <div className="payment-card">
        <div className="payment-header">
          <h3>Overdue Payments</h3>
        </div>
        <div className="payment-body">
          {overdue.length === 0 && <p className="payment-empty">Nothing overdue. 🎉</p>}
          {overdue.map((p) => {
            const late = daysBetween(Date.now(), new Date(p.dueDate));
            return (
              <PaymentItem
                key={p._id}
                name={p.farmerId?.fullName || 'Unknown farmer'}
                detail={`${formatINR(p.amount)} · ${p.loanId?.loanId || ''} · ${late} day${late === 1 ? '' : 's'} overdue`}
                icon="⚠️"
                color={late > 14 ? '#ef4444' : '#f59e0b'}
              />
            );
          })}
        </div>
      </div>

      <div className="payment-card">
        <div className="payment-header">
          <h3>Recent Repayments</h3>
        </div>
        <div className="payment-body">
          {recent.length === 0 && <p className="payment-empty">No repayments yet.</p>}
          {recent.map((p) => (
            <PaymentItem
              key={p._id}
              name={p.farmerId?.fullName || 'Unknown farmer'}
              detail={`${formatINR(p.amount)} · ${p.loanId?.loanId || ''} · paid ${relativeDay(p.paidAt)}`}
              icon="✓"
              color="#10b981"
            />
          ))}
          <Link to="/payments-admin" className="payment-view-all">
            View all payments →
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Payments;
