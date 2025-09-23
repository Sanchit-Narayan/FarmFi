import React from 'react';
import './header_homepage.css';

const Header = ({ onNavigateToLogin, onNavigateToSignup }) => {
  return (
    <header className="header">
      <div className="container">
        <div className="nav-brand">
          <div className="logo">
            <span className="logo-text">FarmFi</span>
          </div>
        </div>
        <nav className="nav-menu">
          <a href="#home">Home</a>
          <a href="#farmers">For Farmers</a>
          <a href="#lenders">For Lenders</a>
          <a href="#about">About</a>
        </nav>
        <div className="nav-actions">
          <button className="btn-secondary" onClick={onNavigateToLogin}>
            Sign In
          </button>
          <button className="btn-primary" onClick={onNavigateToSignup}>
            Get Started
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;