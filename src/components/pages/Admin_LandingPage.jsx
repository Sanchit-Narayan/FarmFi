import React from 'react';
import { Link } from 'react-router-dom';
import './Admin_LandingPage.css';

import Header from '../global/header_homepage';
import Footer from '../global/Footer_KYC';
import { useAuth } from '../../auth/authContext';

const DUTIES = [
  {
    icon: '🪪',
    title: 'Verify farmers',
    text: 'Open each farmer’s ID and land documents, then verify them or send them back with a reason. Only verified farmers can borrow.',
  },
  {
    icon: '📋',
    title: 'Approve loans',
    text: 'Check every application against the farm’s size, history and purpose. Approved loans appear to lenders straight away.',
  },
  {
    icon: '💳',
    title: 'Watch repayments',
    text: 'See overdue installments the day they slip, what is due in the next 30 days, and what has been collected.',
  },
];

const AdminLanding = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  return (
    <div className="admin-landing">
      <Header />
      <main className="admin-landing-main">
        <section className="admin-landing-hero">
          <h1>Keeping FarmFi trustworthy</h1>
          <p>
            Admins are the checkpoint between farmers and lenders. Every borrower is verified, every loan is
            reviewed, and every repayment is tracked.
          </p>
          <Link to={isAdmin ? '/admin-dashboard' : '/login'} className="admin-landing-cta">
            {isAdmin ? 'Open the admin dashboard' : 'Admin sign in'}
          </Link>
          {!isAdmin && (
            <p className="admin-landing-note">
              Admin accounts are created by the platform team, not through sign-up.
            </p>
          )}
        </section>

        <section className="admin-landing-duties">
          {DUTIES.map((d) => (
            <article key={d.title} className="admin-landing-card">
              <div className="admin-landing-icon" aria-hidden="true">{d.icon}</div>
              <h2>{d.title}</h2>
              <p>{d.text}</p>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default AdminLanding;
