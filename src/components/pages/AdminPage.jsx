import React from 'react';
import './AdminPage.css';

import Sidebar from '../global/sidebar_admin';
import Header from '../global/header_homepage';
import Stats_admin from '../global/stats_admin';
import KYC_admin from '../global/KYC_admin';
import Loan_admin from '../global/Loan_admin';
import Payment_admin from '../global/Payment_admin';

const AdminPage = () => {
  return (
    <div className="admin-container">
        <Header />
      <Sidebar />

      <div className="dashboard">
        
        <Stats_admin />
        <KYC_admin />
        <Loan_admin />
        <Payment_admin />
      </div>
    </div>
  );
};

export default AdminPage;
