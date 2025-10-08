import React from 'react';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-brand">
          <div className="footer-logo">🌾 FarmFi</div>
          <p className="footer-tagline">
            Empowering smallholder farmers through decentralized microloans.
          </p>
        </div>

        <div className="footer-links">
          <div className="footer-column">
            <h4>For Farmers</h4>
            <a href="#">Apply for Loans</a>
            <a href="#">Success Stories</a>
            <a href="#">Farming Resources</a>
            <a href="#">Verification Process</a>
          </div>

          <div className="footer-column">
            <h4>For Lenders</h4>
            <a href="#">Browse Opportunities</a>
            <a href="#">How It Works</a>
            <a href="#">Impact Reports</a>
            <a href="#">Risk Assessment</a>
          </div>

          <div className="footer-column">
            <h4>Company</h4>
            <a href="#">About Us</a>
            <a href="#">Contact</a>
            <a href="#">Terms of Service</a>
            <a href="#">Privacy Policy</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 FarmFi. All rights reserved.</p>
        <p className="footer-description">
          A secure, decentralized microloan platform connecting farmers and lenders.
        </p>
      </div>
    </footer>
  );
}

export default Footer;