import React from 'react';
import './AdminPage.css';

import Sidebar from '../global/Admin_Components/sidebar_admin';
import Header from '../global/header_homepage';
import Stats_admin from '../global/Admin_Components/stats_admin';
import KYC_admin from '../global/Admin_Components/KYC_admin';
import Loan_admin from '../global/Admin_Components/Loan_admin';
import Payment_admin from '../global/Admin_Components/Payment_admin';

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
