import React from "react";
import { Link } from "react-router-dom";
import "./header_homepage.css";

const Header = ({ onNavigateToLogin, onNavigateToSignup }) => {
  return (
    <header className="header">
      <div className="container">
        {/* Logo / Brand */}
        <div className="nav-brand">
          <div className="logo">
            <span className="logo-text">FarmFi</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="nav-menu">
          <Link to="/">Home</Link>
          <Link to="/farmers">For Farmers</Link>
          <Link to="/lenders">For Lenders</Link>
          <Link to="/admin">For Admins</Link>
        </nav>

        {/* Actions (Auth buttons) */}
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
