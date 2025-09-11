import React from 'react';
import Header from '../global/Header';
import './HomePage.css';

const HomePage = () => {
  return (
    <div className="homepage">
      <Header />
      <main className="main-content">
        <div className="hero-section">
          <h1 className="hero-title">Welcome to FarmFi</h1>
          <p className="hero-subtitle">
            Connecting farmers with lenders for agricultural financing
          </p>
          <div className="features-grid">
            <div className="feature-card">
              <h3 className="feature-title">For Farmers</h3>
              <p className="feature-description">
                Access funding for your agricultural projects and grow your business.
              </p>
            </div>
            <div className="feature-card">
              <h3 className="feature-title">For Lenders</h3>
              <p className="feature-description">
                Invest in sustainable agriculture and support local farmers.
              </p>
            </div>
            <div className="feature-card">
              <h3 className="feature-title">For Admins</h3>
              <p className="feature-description">
                Manage the platform and oversee all transactions.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HomePage;