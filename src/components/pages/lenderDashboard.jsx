// src/components/pages/lenderDashboard.jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './lenderDashboard.css';
import Header_Lender from '../global/Header_Lender';
import api, { errorMessage } from '../../api/client';
import { expectedInterest, formatDate, formatINR } from '../../utils/format';

const ICONS = {
  invested: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2V22M17 5H9.5C8.57 5 7.75 5.84 7.75 6.89C7.75 7.95 8.57 8.78 9.5 8.78H14.5C15.43 8.78 16.25 9.62 16.25 10.67C16.25 11.73 15.43 12.56 14.5 12.56H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
  ),
  active: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 12L11 14L15 10M21 12C21 16.97 16.97 21 12 21C7.03 21 3 16.97 3 12C3 7.03 7.03 3 12 3C16.97 3 21 7.03 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
  ),
  returns: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M3 3V21L9 18L15 21L21 18V6L15 9L9 6L3 9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
  ),
  wallet: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
  ),
};

const StatCard = ({ label, value, color, icon }) => (
  <div className="stats-card">
    <div className="stat-content">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
    <div className={`stat-icon ${color}`}>{icon}</div>
  </div>
);

const LenderDashboard = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState({});
  const [investments, setInvestments] = useState([]);
  const [available, setAvailable] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/loans/my-investments'),
      api.get('/loans/available'),
      api.get('/wallet/me').catch(() => ({ data: { wallet: { balance: 0 } } })),
    ])
      .then(([inv, avail, wallet]) => {
        setSummary(inv.data.summary);
        setInvestments(inv.data.loans.filter((l) => l.status === 'Active'));
        setAvailable(avail.data.loans);
        setWalletBalance(wallet.data.wallet?.balance || 0);
      })
      .catch((err) => setError(errorMessage(err, 'Could not load your dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="lender-dashboard">
      <Header_Lender />

      {error && (
        <div role="alert" style={{ background: '#FEF2F2', color: '#B91C1C', padding: 12, borderRadius: 8, margin: '16px 32px' }}>
          {error}
        </div>
      )}

      <div className="lender-dashboard-title">
        <h1>Lender Dashboard</h1>
        <Link to="/my-wallets" className="lender-dashboard-add">+ Add money</Link>
      </div>

      {/* Dashboard Stats */}
      <div className="dashboard-stats">
        <StatCard label="Total Invested" value={formatINR(summary.totalInvested)} color="green" icon={ICONS.invested} />
        <StatCard label="Active Loans" value={summary.activeCount ?? 0} color="blue" icon={ICONS.active} />
        <StatCard label="Repaid to You" value={formatINR(summary.totalRepaid)} color="purple" icon={ICONS.returns} />
        <StatCard label="Wallet Balance" value={formatINR(walletBalance)} color="orange" icon={ICONS.wallet} />
      </div>

      {/* Available Loan Requests */}
      <div className="section">
        <div className="section-header">
          <h2>Available Loan Requests</h2>
          <div className="section-controls">
            <Link to="/browseLoans" className="filter-btn" style={{ textDecoration: 'none' }}>
              View all ({available.length})
            </Link>
          </div>
        </div>

        <div className="loan-requests">
          {!loading && available.length === 0 && (
            <p>No loans are waiting for funding right now.</p>
          )}
          {available.slice(0, 3).map((loan) => {
            const farmer = loan.farmerId || {};
            const farm = farmer.farmDetails || {};
            return (
              <div className="loan-card" key={loan._id}>
                <div className="loan-header">
                  <div className="farmer-info">
                    <div>
                      <div className="farmer-name">{farmer.fullName}</div>
                      <div className="farmer-status">
                        {farmer.kycStatus === 'Verified' && <span className="kyc-badge">KYC Verified</span>}
                        <span className="farmer-type">{farm.farmType ? `${farm.farmType} farm` : 'Farmer'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <h3 className="loan-title">{loan.purpose}</h3>
                <p className="loan-description">
                  {[farm.farmName, farm.location?.state].filter(Boolean).join(', ')}
                </p>

                <div className="loan-details">
                  <div className="detail-row">
                    <span className="detail-label">Loan Amount:</span>
                    <span className="detail-value">{formatINR(loan.amount)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Interest Rate:</span>
                    <span className="detail-value">{loan.interestRate}%</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Duration:</span>
                    <span className="detail-value">{loan.durationMonths} months</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">You earn (approx.):</span>
                    <span className="detail-value">{formatINR(expectedInterest(loan))}</span>
                  </div>
                </div>

                <button className="fund-btn" onClick={() => navigate('/browseLoans')}>
                  Fund This Loan
                </button>
              </div>
            );
          })}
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

          {!loading && investments.length === 0 && (
            <div className="table-row">
              <div className="col">No active investments yet.</div>
            </div>
          )}
          {investments.map((inv) => (
            <div className="table-row" key={inv._id}>
              <div className="col farmer-col">
                <div>
                  <div className="farmer-name">{inv.farmerId?.fullName}</div>
                  <div className="farm-type">{inv.purpose}</div>
                </div>
              </div>
              <div className="col">{formatINR(inv.amount)}</div>
              <div className="col">{inv.interestRate}%</div>
              <div className="col">
                <div className="progress-container">
                  <div className="mini-progress-bar">
                    <div className="mini-progress-fill" style={{ width: `${inv.repaidPercent}%` }}></div>
                  </div>
                  <span className="progress-text">{inv.repaidPercent}% repaid</span>
                </div>
              </div>
              <div className="col">{inv.nextPayment ? formatDate(inv.nextPayment.dueDate) : '–'}</div>
              <div className="col">
                <span className="status active">Active</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LenderDashboard;
