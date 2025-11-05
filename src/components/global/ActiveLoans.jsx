import React, { useState, useEffect } from 'react';

const ActiveLoans = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchActiveLoans();
  }, []);

  const fetchActiveLoans = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching active loans...');
      
      // Try different endpoint paths
      const response = await fetch('http://localhost:3001/api/loans/active', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log('📥 Response status:', response.status);

      if (!response.ok) {
        throw new Error(`Failed to fetch loans: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Loans received:', data);
      setLoans(data);
      setLoading(false);
    } catch (err) {
      console.error('❌ Fetch error:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const calculateProgress = (amount, remaining) => {
    if (!amount || amount === 0) return 0;
    const paid = amount - remaining;
    return Math.round((paid / amount) * 100);
  };

  const getLoanIcon = (purpose) => {
    const purposeLower = purpose?.toLowerCase() || '';
    if (purposeLower.includes('seed')) return '🌱';
    if (purposeLower.includes('equipment') || purposeLower.includes('tractor')) return '🚜';
    if (purposeLower.includes('fertilizer')) return '🌾';
    if (purposeLower.includes('irrigation')) return '💧';
    return '💵';
  };

  const getLoanIconClass = (purpose) => {
    const purposeLower = purpose?.toLowerCase() || '';
    if (purposeLower.includes('seed')) return 'seeds';
    if (purposeLower.includes('equipment') || purposeLower.includes('tractor')) return 'equipment';
    if (purposeLower.includes('fertilizer')) return 'fertilizer';
    if (purposeLower.includes('irrigation')) return 'irrigation';
    return 'default';
  };

  if (loading) {
    return (
      <section className="section">
        <h2 className="section-title">Active Loans</h2>
        <div className="loans-grid">
          {[1, 2].map((i) => (
            <div key={i} className="loan-card loading">
              <div className="skeleton-loader"></div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section">
        <h2 className="section-title">Active Loans</h2>
        <div className="error-message">
          <span>⚠️</span>
          <p>Error loading loans: {error}</p>
          <button onClick={fetchActiveLoans}>Retry</button>
        </div>
      </section>
    );
  }

  if (loans.length === 0) {
    return (
      <section className="section">
        <h2 className="section-title">Active Loans</h2>
        <div className="empty-state">
          <span className="empty-icon">📋</span>
          <p>No active loans found</p>
          <p className="empty-subtitle">Apply for a loan to get started</p>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <h2 className="section-title">Active Loans</h2>
      <div className="loans-grid">
        {loans.map((loan) => {
          const progress = calculateProgress(loan.amount, loan.remainingBalance);
          
          return (
            <div key={loan._id} className="loan-card">
              <div className="loan-header">
                <div className="loan-title">
                  <span className={`loan-icon ${getLoanIconClass(loan.purpose)}`}>
                    {getLoanIcon(loan.purpose)}
                  </span>
                  <div className="loan-info">
                    <h3>{loan.purpose}</h3>
                    <p className="loan-id">Loan ID: {loan.loanId}</p>
                  </div>
                </div>
                <span className={`status ${loan.status.toLowerCase()}`}>
                  {loan.status}
                </span>
              </div>
              
              <div className="loan-details">
                <div className="loan-detail">
                  <span className="label">Amount:</span>
                  <span className="value">{formatCurrency(loan.amount)}</span>
                </div>
                <div className="loan-detail">
                  <span className="label">Remaining:</span>
                  <span className="value">{formatCurrency(loan.remainingBalance)}</span>
                </div>
                <div className="loan-detail">
                  <span className="label">Due Date:</span>
                  <span className="value">{formatDate(loan.dueDate)}</span>
                </div>
              </div>
              
              <div className="progress-container">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <span className="progress-text">{progress}% Paid</span>
              </div>
              
              <button className="make-payment-btn">Make Payment</button>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        .section {
          margin-bottom: 40px;
        }

        .section-title {
          font-size: 24px;
          font-weight: 700;
          margin-bottom: 20px;
          color: #1f2937;
        }

        .loans-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
          gap: 24px;
          align-items: stretch;
        }

        .loan-card {
          background: white;
          border-radius: 16px;
          padding: 28px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
          border: 1px solid #e5e7eb;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .loan-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
          border-color: #d1d5db;
        }

        .loan-card.loading {
          min-height: 380px;
        }

        .skeleton-loader {
          width: 100%;
          height: 250px;
          background: linear-gradient(
            90deg,
            #f0f0f0 25%,
            #e0e0e0 50%,
            #f0f0f0 75%
          );
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: 8px;
        }

        @keyframes loading {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .loan-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
          min-height: 60px;
        }

        .loan-title {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          flex: 1;
        }

        .loan-icon {
          font-size: 36px;
          padding: 12px;
          border-radius: 12px;
          background: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 60px;
          min-height: 60px;
          flex-shrink: 0;
        }

        .loan-icon.seeds { background: #dcfce7; }
        .loan-icon.equipment { background: #dbeafe; }
        .loan-icon.fertilizer { background: #fef3c7; }
        .loan-icon.irrigation { background: #cffafe; }

        .loan-info {
          flex: 1;
          min-width: 0;
        }

        .loan-info h3 {
          font-size: 18px;
          font-weight: 600;
          margin: 0 0 6px 0;
          color: #1f2937;
          line-height: 1.4;
          word-wrap: break-word;
        }

        .loan-id {
          font-size: 13px;
          color: #6b7280;
          margin: 0;
          font-weight: 500;
        }

        .status {
          padding: 6px 14px;
          border-radius: 14px;
          font-size: 12px;
          font-weight: 600;
          white-space: nowrap;
          flex-shrink: 0;
          margin-left: 12px;
        }

        .status.active {
          background: #dcfce7;
          color: #166534;
        }

        .status.pending {
          background: #fef3c7;
          color: #92400e;
        }

        .loan-details {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 24px;
          flex: 1;
        }

        .loan-detail {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
        }

        .loan-detail .label {
          font-size: 14px;
          color: #6b7280;
          font-weight: 500;
        }

        .loan-detail .value {
          font-size: 16px;
          font-weight: 700;
          color: #1f2937;
          text-align: right;
        }

        .progress-container {
          margin-bottom: 20px;
        }

        .progress-bar {
          width: 100%;
          height: 10px;
          background: #e5e7eb;
          border-radius: 6px;
          overflow: hidden;
          margin-bottom: 10px;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #10b981 0%, #059669 100%);
          border-radius: 6px;
          transition: width 0.5s ease;
        }

        .progress-text {
          font-size: 13px;
          color: #6b7280;
          font-weight: 600;
        }

        .make-payment-btn {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 2px 8px rgba(16, 185, 129, 0.3);
          margin-top: auto;
        }

        .make-payment-btn:hover {
          background: linear-gradient(135deg, #059669 0%, #047857 100%);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
          transform: translateY(-1px);
        }

        .make-payment-btn:active {
          transform: translateY(0);
        }

        .error-message {
          background: #fee;
          border: 1px solid #fcc;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
          color: #c33;
        }

        .error-message span {
          font-size: 32px;
          display: block;
          margin-bottom: 10px;
        }

        .error-message button {
          margin-top: 10px;
          padding: 8px 16px;
          background: #c33;
          color: white;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 600;
        }

        .error-message button:hover {
          background: #a22;
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .empty-icon {
          font-size: 64px;
          display: block;
          margin-bottom: 16px;
        }

        .empty-state p {
          font-size: 18px;
          color: #6b7280;
          margin: 8px 0;
        }

        .empty-subtitle {
          font-size: 14px !important;
          color: #9ca3af !important;
        }

        @media (max-width: 768px) {
          .loans-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (min-width: 769px) and (max-width: 1200px) {
          .loans-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (min-width: 1201px) {
          .loans-grid {
            grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
            max-width: 1400px;
          }
        }
      `}</style>
    </section>
  );
};

export default ActiveLoans;