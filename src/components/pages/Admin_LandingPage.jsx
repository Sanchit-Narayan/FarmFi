import React from 'react';
import './Admin_LandingPage.css';

import Header from '../global/header_homepage';
import QuickActions from '../global/Admin_LandingPage/QuickActions';
import ManagementCards from '../global/Admin_LandingPage/ManagementCards';
import SystemOverview from '../global/Admin_LandingPage/SystemOverview';
import RecentActivity from '../global/Admin_LandingPage/RecentActivity';
import Footer from '../global/footer_homepage';

const AdminLanding = () => {
return (
    <div className="app">
    <Header />
    <main className="main-content">
        <div className="container">
        <div className="page-header">
            <h1 className="page-title">Control Center</h1>
            <p className="page-subtitle">Manage your platform settings and resources</p>
        </div>
        
        <QuickActions />
        <ManagementCards />
        <SystemOverview />
        <RecentActivity />
        </div>
    </main>
    <Footer />
    </div>
);
};

export default AdminLanding;