import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./header_homepage.css";

function Header() {
  const navigate = useNavigate();
  return (
    <header className="header-1">
      <div className="container-1">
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
  <button className="btn-secondary" onClick={() => navigate("/login")}>
    Sign In
  </button>
  <button className="btn-primary" onClick={() => navigate("/signup")}>
    Get Started
  </button>
</div>
      </div>
    </header>
  );
};

export default Header;