import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import "./farmerDashboard.css";
import Header_KYC from '../global/Header_KYC.jsx';
import DashboardStats from '../global/DashboardStats.jsx';
import ActiveLoans from '../global/ActiveLoans.jsx';
import KYCVerification from '../global/KYCVerification.jsx';
import api, { errorMessage } from '../../api/client';
import '../../App.css';

function FarmerDashboard() {
  const [data, setData] = useState({ dashboard: null, loans: [], kyc: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dash, loans, kyc] = await Promise.all([
        api.get('/dashboard/farmer'),
        api.get('/loans/my-loans'),
        api.get('/kyc/me'),
      ]);
      setData({ dashboard: dash.data.dashboard, loans: loans.data.loans, kyc: kyc.data.kyc });
    } catch (err) {
      setError(errorMessage(err, 'Could not load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const canApply = data.kyc?.kycStatus === 'Verified';

  return (
    <div className="app">
      <Header_KYC />

      <main className="main">
        <div className="container">
          <div className="dashboard-header">
            <h1 className="dashboard-title">Farmer Dashboard</h1>

            {canApply ? (
              <Link to="/apply-loan" className="apply-loan-btn">
                + Apply for Loan
              </Link>
            ) : (
              !loading && (
                <span className="apply-loan-hint" title="Verify your KYC to apply">
                  Verify your KYC to apply for a loan
                </span>
              )
            )}
          </div>

          <DashboardStats
            dashboard={data.dashboard}
            loans={data.loans}
            kycStatus={data.kyc?.kycStatus}
            loading={loading}
            error={error}
            onRetry={load}
          />

          <KYCVerification kyc={data.kyc} />

          <ActiveLoans loans={data.loans} loading={loading} error={error} onRetry={load} />
        </div>
      </main>
    </div>
  );
}

export default FarmerDashboard;
