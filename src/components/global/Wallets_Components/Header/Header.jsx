import React from 'react';
import './Header.css';

const Header = () => {
  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <div className="logo">
            <span className="logo-icon">🌾</span>
            <span className="logo-text">FarmFi</span>
          </div>
          <span className="tagline">Empowering Farmers with Microloans</span>
        </div>
        
        <nav className="header-nav">
          <a href="#dashboard">Dashboard</a>
          <a href="#my-loans">My Loans</a>
          <a href="#apply">Apply</a>
          <button className="kyc-button">KYC Verification</button>
        </nav>

        <div className="header-right">
          <div className="user-menu">
            <span className="user-icon">👤</span>
            <span className="user-name">Farmer</span>
            <span className="dropdown-arrow">▼</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;