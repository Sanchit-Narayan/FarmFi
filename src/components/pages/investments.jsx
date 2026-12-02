import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header_Lender from '../global/Header_Lender';
import api, { errorMessage } from '../../api/client';
import { formatDate, formatINR } from '../../utils/format';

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
  gap: 12px;
  font-size: 22px;
  font-weight: 600;
  color: #1f2937;
}

.logo-icon {
  width: 50px;
  height: 50px;
  background-color: #10b981;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 26px;
}

.nav {
  display: flex;
  gap: 32px;
}

.nav-item {
  color: #6b7280;
  text-decoration: none;
  font-size: 16px;
  padding: 8px 0;
  transition: color 0.2s;
  font-weight: 400;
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
  gap: 12px;
}

.balance-text {
  font-size: 16px;
  color: #6b7280;
}

.balance-amount {
  font-size: 18px;
  font-weight: 600;
  color: #10b981;
  margin-left: 8px;
}

/* Main Content Styles */
.main-content {
  padding: 48px;
  max-width: 1400px;
  margin: 0 auto;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 40px;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 40px;
}

.stat-card {
  background-color: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-info h3 {
  font-size: 15px;
  color: #6b7280;
  font-weight: 400;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 38px;
  font-weight: 700;
  color: #1f2937;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.stat-icon.green {
  background-color: #d1fae5;
  color: #10b981;
}

.stat-icon.blue {
  background-color: #dbeafe;
  color: #3b82f6;
}

.stat-icon.purple {
  background-color: #e9d5ff;
  color: #a855f7;
}

.stat-icon.orange {
  background-color: #fed7aa;
  color: #f97316;
}

/* Investments Table */
.investments-table {
  background-color: white;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1.5fr 1fr 1fr;
  gap: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f3f4f6;
  margin-bottom: 8px;
}

.table-header-cell {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1.5fr 1fr 1fr;
  gap: 24px;
  padding: 24px 0;
  border-bottom: 1px solid #f3f4f6;
  align-items: center;
}

.table-row:last-child {
  border-bottom: none;
}

.farmer-cell h4 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.farmer-cell p {
  font-size: 14px;
  color: #6b7280;
}

.amount-cell {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.interest-cell {
  font-size: 16px;
  font-weight: 600;
  color: #10b981;
}

.progress-cell {
  display: flex;
  flex-direction: column;
  gap: 8px;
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

.progress-text {
  font-size: 13px;
  color: #6b7280;
}

.next-payment-cell {
  font-size: 15px;
  color: #1f2937;
}

.status-badge {
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  display: inline-block;
  text-align: center;
}

.status-badge.active {
  background-color: #d1fae5;
  color: #065f46;
}

.status-badge.completed {
  background-color: #dbeafe;
  color: #1e40af;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .table-header {
    display: none;
  }
  
  .table-row {
    padding: 20px;
    background-color: #f9fafb;
    border-radius: 8px;
    margin-bottom: 12px;
  }
}

@media (max-width: 768px) {
  .header {
    padding: 16px 24px;
    flex-direction: column;
    gap: 16px;
  }
  
  .header-left {
    flex-direction: column;
    gap: 16px;
    width: 100%;
  }
  
  .nav {
    gap: 16px;
    flex-wrap: wrap;
  }
  
  .main-content {
    padding: 24px;
  }
}
`;

// Stat Card Component
const StatCard = ({ title, value, icon, iconColor }) => {
  return (
    <div className="stat-card">
      <div className="stat-info">
        <h3>{title}</h3>
        <div className="stat-value">{value}</div>
      </div>
      <div className={`stat-icon ${iconColor}`}>
        {icon}
      </div>
    </div>
  );
};

// Investment Row Component
const InvestmentRow = ({ investment }) => {
  const farmer = investment.farmerId || {};
  const progressText =
    investment.status === 'Completed' ? 'Completed' : `${investment.repaidPercent}% repaid`;
  return (
    <div className="table-row">
      <div className="farmer-cell">
        <h4>{farmer.fullName || 'Farmer'}</h4>
        <p>
          {investment.purpose} · {investment.loanId}
        </p>
      </div>
      <div className="amount-cell">{formatINR(investment.amount)}</div>
      <div className="interest-cell">{investment.interestRate}%</div>
      <div className="progress-cell">
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${investment.repaidPercent}%` }}></div>
        </div>
        <span className="progress-text">{progressText}</span>
      </div>
      <div className="next-payment-cell">
        {investment.nextPayment
          ? `${formatINR(investment.nextPayment.amount)} · ${formatDate(investment.nextPayment.dueDate)}`
          : '–'}
      </div>
      <div>
        <span className={`status-badge ${investment.status.toLowerCase()}`}>{investment.status}</span>
      </div>
    </div>
  );
};

// Main App Component
const InvestmentPage = () => {
  const [data, setData] = useState({ summary: null, loans: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/loans/my-investments')
      .then(({ data }) => setData({ summary: data.summary, loans: data.loans }))
      .catch((err) => setError(errorMessage(err, 'Could not load your investments.')))
      .finally(() => setLoading(false));
  }, []);

  const s = data.summary || {};

  return (
    <>
      <style>{styles}</style>
      <div>
        <Header_Lender />
        <main className="main-content">
          <h1 className="page-title">My Investments</h1>

          <div className="stats-grid">
            <StatCard title="Total Invested" value={formatINR(s.totalInvested)} icon="₹" iconColor="green" />
            <StatCard title="Active Loans" value={s.activeCount ?? 0} icon="📈" iconColor="blue" />
            <StatCard title="Repaid to You" value={formatINR(s.totalRepaid)} icon="%" iconColor="purple" />
            <StatCard title="Outstanding" value={formatINR(s.outstanding)} icon="📅" iconColor="orange" />
          </div>

          {error && (
            <div role="alert" style={{ background: '#FEF2F2', color: '#B91C1C', padding: 12, borderRadius: 8, marginBottom: 16 }}>
              {error}
            </div>
          )}

          <div className="investments-table">
            <div className="table-header">
              <div className="table-header-cell">Farmer</div>
              <div className="table-header-cell">Amount</div>
              <div className="table-header-cell">Interest Rate</div>
              <div className="table-header-cell">Progress</div>
              <div className="table-header-cell">Next Payment</div>
              <div className="table-header-cell">Status</div>
            </div>

            {loading && <div className="table-row">Loading…</div>}
            {!loading && data.loans.length === 0 && (
              <div className="table-row" style={{ display: 'block' }}>
                You haven&apos;t funded any loans yet. <Link to="/browseLoans">Browse loans →</Link>
              </div>
            )}
            {data.loans.map((investment) => (
              <InvestmentRow key={investment._id} investment={investment} />
            ))}
          </div>
        </main>
      </div>
    </>
  );
};

export default InvestmentPage;
