import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <div className="footer-brand">
            <span className="footer-logo-icon">🌾</span>
            <span className="footer-logo-text">FarmFi</span>
          </div>
          <p className="footer-description">
            Connecting farmers with lenders through secure, talent-led microloans.
          </p>
          <div className="social-links">
            <a href="#facebook" className="social-link">📘</a>
            <a href="#twitter" className="social-link">🐦</a>
            <a href="#instagram" className="social-link">📷</a>
          </div>
        </div>

        <div className="footer-section">
          <h4 className="footer-heading">Quick Links</h4>
          <ul className="footer-links">
            <li><a href="#home">Home</a></li>
            <li><a href="#about">About Us</a></li>
            <li><a href="#how-it-works">How It Works</a></li>
            <li><a href="#faq">FAQ</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4 className="footer-heading">Contact Us</h4>
          <ul className="footer-contact">
            <li>
              <span className="contact-icon">📍</span>
              123 Farming Land, Rural District
            </li>
            <li>
              <span className="contact-icon">📞</span>
              +1 (555) 123-4567
            </li>
            <li>
              <span className="contact-icon">✉️</span>
              support@farmfi.com
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2025 - FarmFi. All rights reserved</p>
      </div>
    </footer>
  );
};

export default Footer;