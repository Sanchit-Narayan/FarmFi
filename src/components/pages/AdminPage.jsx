import React, { useEffect, useState } from 'react';
import './AdminPage.css';

import Sidebar from '../global/Admin_Components/sidebar_admin';
import Stats_admin from '../global/Admin_Components/stats_admin';
import KYC_admin from '../global/Admin_Components/KYC_admin';
import Loan_admin from '../global/Admin_Components/Loan_admin';
import Payment_admin from '../global/Admin_Components/Payment_admin';
import api, { errorMessage } from '../../api/client';

const AdminPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [pendingKyc, setPendingKyc] = useState([]);
  const [recentLoans, setRecentLoans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/admin'),
      api.get('/kyc/reviews', { params: { status: 'Pending' } }),
      api.get('/loans'),
      api.get('/payments'),
    ])
      .then(([dash, kyc, loans, pays]) => {
        setDashboard(dash.data.dashboard);
        setPendingKyc(kyc.data.reviews);
        setRecentLoans(loans.data.loans);
        setPayments(pays.data.payments);
      })
      .catch((err) => setError(errorMessage(err, 'Could not load the admin dashboard.')));
  }, []);

  return (
    <div className="admin-container">
      <Sidebar />

      <div className="dashboard admin-main">
        {error && (
          <div role="alert" style={{ background: '#fef2f2', color: '#b91c1c', padding: 12, borderRadius: 8 }}>
            {error}
          </div>
        )}
        <Stats_admin dashboard={dashboard} />
        <KYC_admin reviews={pendingKyc} />
        <Loan_admin loans={recentLoans} />
        <Payment_admin payments={payments} />
      </div>
    </div>
  );
};

export default AdminPage;
