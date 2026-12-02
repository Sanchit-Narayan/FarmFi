import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header_Lender from '../global/Header_Lender';
import api, { errorMessage } from '../../api/client';
import { expectedInterest, formatINR } from '../../utils/format';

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
.page-message {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 14px;
}

.page-message.error { background: #FEF2F2; color: #B91C1C; }
.page-message.success { background: #F0FDF4; color: #15803D; }

.wallet-pill {
  margin-left: auto;
  white-space: nowrap;
  background: #F0FDF4;
  color: #15803D;
  padding: 8px 14px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
}

.farmer-avatar.initials {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #D1FAE5;
  color: #065F46;
  font-weight: 700;
}

.confirm-box {
  background: #F9FAFB;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  padding: 12px;
  font-size: 14px;
  color: #374151;
}

.confirm-actions {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.confirm-actions button {
  flex: 1;
  padding: 10px;
  border-radius: 8px;
  border: none;
  font-weight: 600;
  cursor: pointer;
}

.confirm-actions .cancel { background: #E5E7EB; color: #374151; }
.confirm-actions .confirm { background: #10B981; color: white; }
.confirm-actions button:disabled, .fund-button:disabled { opacity: 0.6; cursor: not-allowed; }

.empty-state {
  grid-column: 1 / -1;
  text-align: center;
  padding: 48px;
  background: white;
  border-radius: 12px;
  color: #6B7280;
}
`;

const initials = (name = '') =>
  name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';

// Loan Card Component
const LoanCard = ({ loan, walletBalance, busy, onFund }) => {
  const [confirming, setConfirming] = useState(false);
  const farmer = loan.farmerId || {};
  const farm = farmer.farmDetails || {};
  const interest = expectedInterest(loan);
  const enough = walletBalance >= loan.amount;

  return (
    <div className="loan-card">
      <div className="loan-header">
        <div className="farmer-info">
          <div className="farmer-avatar initials">{initials(farmer.fullName)}</div>
          <div className="farmer-details">
            <h3>{farmer.fullName}</h3>
            <p>
              {[farm.farmType && `${farm.farmType} farm`, farm.farmSize && `${farm.farmSize} acres`, farm.location?.state]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>
        {farmer.kycStatus === 'Verified' && <span className="kyc-badge">KYC Verified</span>}
      </div>

      <h2 className="loan-title">{loan.purpose}</h2>
      <p className="loan-description">
        Loan {loan.loanId}
        {farmer.totalBorrowed ? ` · Has borrowed ${formatINR(farmer.totalBorrowed)} on FarmFi before` : ' · First loan on FarmFi'}
      </p>

      <div className="loan-details">
        <div className="detail-row">
          <span className="detail-label">Loan Amount:</span>
          <span className="detail-value">{formatINR(loan.amount)}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Interest Rate:</span>
          <span className="detail-value green">{loan.interestRate}% p.a.</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Duration:</span>
          <span className="detail-value">{loan.durationMonths} months</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">You earn (approx.):</span>
          <span className="detail-value green">{formatINR(interest)}</span>
        </div>
      </div>

      {confirming ? (
        <div className="confirm-box">
          {enough ? (
            <>
              Fund <strong>{formatINR(loan.amount)}</strong> from your wallet? Your balance will be{' '}
              {formatINR(walletBalance - loan.amount)}.
            </>
          ) : (
            <>Your wallet has {formatINR(walletBalance)}. Add money to your wallet to fund this loan.</>
          )}
          <div className="confirm-actions">
            <button className="cancel" onClick={() => setConfirming(false)} disabled={busy}>
              Cancel
            </button>
            {enough && (
              <button className="confirm" onClick={() => onFund(loan)} disabled={busy}>
                {busy ? 'Funding…' : 'Confirm'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <button className="fund-button" onClick={() => setConfirming(true)} disabled={busy}>
          Fund This Loan
        </button>
      )}
    </div>
  );
};

const SORTS = {
  newest: { label: 'Newest first', fn: () => 0 },
  amountAsc: { label: 'Smallest amount', fn: (a, b) => a.amount - b.amount },
  amountDesc: { label: 'Largest amount', fn: (a, b) => b.amount - a.amount },
  shortest: { label: 'Shortest term', fn: (a, b) => a.durationMonths - b.durationMonths },
};

// Main App Component
const BrowseLoans = () => {
  const [loans, setLoans] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [farmType, setFarmType] = useState('all');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const load = useCallback(async () => {
    try {
      const [available, wallet] = await Promise.all([
        api.get('/loans/available'),
        api.get('/wallet/me').catch(() => ({ data: { wallet: { balance: 0 } } })),
      ]);
      setLoans(available.data.loans);
      setWalletBalance(wallet.data.wallet?.balance || 0);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not load loans.') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const fund = async (loan) => {
    setBusyId(loan._id);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.post(`/loans/${loan._id}/fund`);
      setMessage({ type: 'success', text: data.message });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not fund this loan.') });
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const farmTypes = [...new Set(loans.map((l) => l.farmerId?.farmDetails?.farmType).filter(Boolean))];
  const visible = loans
    .filter((l) => farmType === 'all' || l.farmerId?.farmDetails?.farmType === farmType)
    .sort(SORTS[sort].fn);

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

          {message.text && (
            <div className={`page-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
              {message.text}{' '}
              {message.type === 'success' && <Link to="/investments">See your investments →</Link>}
            </div>
          )}

          <div className="controls">
            <select
              className="category-dropdown"
              value={farmType}
              onChange={(e) => setFarmType(e.target.value)}
              aria-label="Farm type"
            >
              <option value="all">All farm types</option>
              {farmTypes.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select
              className="category-dropdown"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort loans"
            >
              {Object.entries(SORTS).map(([key, s]) => (
                <option key={key} value={key}>{s.label}</option>
              ))}
            </select>
            <span className="wallet-pill">Wallet: {formatINR(walletBalance)}</span>
          </div>

          <div className="loans-grid">
            {loading ? (
              <div className="empty-state">Loading loans…</div>
            ) : visible.length === 0 ? (
              <div className="empty-state">
                No loans are waiting for funding right now. New requests appear here once an admin approves them.
              </div>
            ) : (
              visible.map((loan) => (
                <LoanCard
                  key={loan._id}
                  loan={loan}
                  walletBalance={walletBalance}
                  busy={busyId === loan._id}
                  onFund={fund}
                />
              ))
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default BrowseLoans;
