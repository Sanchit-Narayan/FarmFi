import React, { useState, useEffect } from 'react';

const DashboardStats = () => {
  const [stats, setStats] = useState({
    activeLoans: 0,
    totalBorrowed: 0,
    kycStatus: 'Pending',
    nextPayment: null
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching dashboard stats...');

      const url = 'http://localhost:3001/api/dashboard/farmer';
      console.log('📍 Fetching from:', url);

      const response = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log('📥 Response status:', response.status);
      console.log('📥 Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error response:', errorText);
        throw new Error(`Failed to fetch dashboard stats: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Data received:', data);
      setStats({
        activeLoans: data.dashboard.activeLoans || 0,
        totalBorrowed: data.dashboard.totalBorrowed || 0,
        kycStatus: data.dashboard.farmerProfile?.kycStatus || 'Pending',
        nextPayment: null
      });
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
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="stats-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="stats-card loading">
            <div className="skeleton-loader"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-message">
        <span>⚠️</span>
        <p>Error loading dashboard stats: {error}</p>
        <button onClick={fetchDashboardStats}>Retry</button>
      </div>
    );
  }

  return (
    <div className="stats-grid">
      <div className="stats-card">
        <div className="stats-content">
          <div className="stats-label">Active Loans</div>
          <div className="stats-value">{stats.activeLoans}</div>
        </div>
        <div className="stats-icon money">💵</div>
      </div>

      <div className="stats-card">
        <div className="stats-content">
          <div className="stats-label">Total Borrowed</div>
          <div className="stats-value">{formatCurrency(stats.totalBorrowed)}</div>
        </div>
        <div className="stats-icon dollar">$</div>
      </div>

      <div className="stats-card">
        <div className="stats-content">
          <div className="stats-label">KYC Status</div>
          <div className={`stats-value ${stats.kycStatus.toLowerCase()}`}>
            {stats.kycStatus}
          </div>
        </div>
        <div className={`stats-icon ${stats.kycStatus.toLowerCase()}`}>
          {stats.kycStatus === 'Verified' ? '✓' : '⏳'}
        </div>
      </div>

      <div className="stats-card">
        <div className="stats-content">
          <div className="stats-label">Next Payment</div>
          <div className="stats-value">
            {formatDate(stats.nextPayment)}
          </div>
        </div>
        <div className="stats-icon calendar">📅</div>
      </div>

      <style jsx>{`
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          padding: 20px;
        }

        .stats-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .stats-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .stats-card.loading {
          min-height: 120px;
        }

        .skeleton-loader {
          width: 100%;
          height: 80px;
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
          0% {
            background-position: 200% 0;
          }
          100% {
            background-position: -200% 0;
          }
        }

        .stats-content {
          flex: 1;
        }

        .stats-label {
          font-size: 14px;
          color: #666;
          margin-bottom: 8px;
          font-weight: 500;
        }

        .stats-value {
          font-size: 28px;
          font-weight: 700;
          color: #333;
        }

        .stats-value.verified {
          color: #10b981;
        }

        .stats-value.pending {
          color: #f59e0b;
        }

        .stats-icon {
          font-size: 40px;
          opacity: 0.8;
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

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardStats;