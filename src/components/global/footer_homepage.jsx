import React from "react";
import './footer_homepage.css';

const Footer = () => {
    return (
      <footer className="footer1">
        <div className="container1">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="logo">
                <span className="logo-text">FarmFi</span>
              </div>
              <p>Empowering smallholder farmers through decentralized microloans</p>
              <div className="social-links">
                <a href="#twitter">🐦</a>
                <a href="#linkedin">💼</a>
                <a href="#facebook">📘</a>
              </div>
            </div>
            <div className="footer-links">
              <div className="link-column">
                <h4>Platform</h4>
                <a href="#farmers">For Farmers</a>
                <a href="#lenders">For Lenders</a>
                <a href="#admin">Admin Panel</a>
                <a href="#security">Security</a>
              </div>
              <div className="link-column">
                <h4>Company</h4>
                <a href="#about">About Us</a>
                <a href="#careers">Careers</a>
                <a href="#press">Press</a>
                <a href="#contact">Contact</a>
              </div>
              <div className="link-column">
                <h4>Legal</h4>
                <a href="#privacy">Privacy Policy</a>
                <a href="#terms">Terms of Service</a>
                <a href="#cookies">Cookie Policy</a>
                <a href="#compliance">Compliance</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2025 FarmFi. All rights reserved.</p>
          </div>
        </div>
      </footer>
    );
  };

export default Footer;