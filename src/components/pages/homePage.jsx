import React from 'react';
import './homePage.css';
import HeaderHomepage from '../global/header_homepage';

// Hero Section Component
const HeroSection = () => {
  return (
    <section className="hero">
      <div className="container">
        <div className="hero-content">
          <div className="hero-text">
            <h1>
              Empowering Through <span className="text-green">Farmers</span><br />
              <span className="text-blue">Decentralized</span> Microloans
            </h1>
            <p>
              Connect verified smallholder farmers with individual and
              institutional lenders through our secure MERN-based
              platform. Transparent, efficient, and impactful lending for
              agricultural growth.
            </p>
            <div className="hero-buttons">
              <button className="btn-farmer">
                <span>✓</span> I'm a Farmer
              </button>
              <button className="btn-lender">
                <span>→</span> I'm a Lender
              </button>
            </div>
          </div>
          <div className="hero-image">
            <div className="farmer-card">
              <div className="farmer-photo"></div>
              <div className="stats">
                <div className="stat">
                  <div className="stat-number">1.3M</div>
                  <div className="stat-label">Loans Funded</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Platform Modules Component
const PlatformModules = () => {
  const modules = [
    {
      title: "Farmer Module",
      icon: "🌾",
      color: "green",
      features: ["Profile verification", "Loan application", "Progress tracking", "Repayment management"]
    },
    {
      title: "Lender Module",
      icon: "📊",
      color: "blue", 
      features: ["Browse loan requests", "Risk assessment", "Portfolio management", "Return tracking"]
    },
    {
      title: "Admin/NGO Module",
      icon: "🛡️",
      color: "purple",
      features: ["User verification", "Platform oversight", "Analytics dashboard", "Compliance monitoring"]
    }
  ];

  return (
    <section className="platform-modules">
      <div className="container">
        <h2>Platform Modules</h2>
        <p className="section-subtitle">Comprehensive solution for all stakeholders</p>
        <div className="modules-grid">
          {modules.map((module, index) => (
            <div key={index} className={`module-card ${module.color}`}>
              <div className="module-icon">{module.icon}</div>
              <h3>{module.title}</h3>
              <ul>
                {module.features.map((feature, idx) => (
                  <li key={idx}>
                    <span className="check">✓</span> {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Technology Stack Component
const TechnologyStack = () => {
  const technologies = [
    { name: "React.js Frontend", desc: "Modern responsive user interface", icon: "⚛️" },
    { name: "Node.js + Express", desc: "Scalable backend infrastructure", icon: "🟢" },
    { name: "MongoDB", desc: "Flexible document database", icon: "🍃" },
    { name: "Secure Wallet", desc: "Decentralized payment system", icon: "💳" }
  ];

  return (
    <section className="technology-stack">
      <div className="container">
        <h2>Built with Modern Technology</h2>
        <p className="section-subtitle">MERN stack with secure wallet integration</p>
        <div className="tech-grid">
          {technologies.map((tech, index) => (
            <div key={index} className="tech-card">
              <div className="tech-icon">{tech.icon}</div>
              <h3>{tech.name}</h3>
              <p>{tech.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// Statistics Component
const Statistics1 = () => {
  const stats = [
    { number: "5,000+", label: "Verified Farmers", color: "green" },
    { number: "1,200+", label: "Active Lenders", color: "teal" },
    { number: "$2.5M", label: "Total Funded", color: "blue" },
    { number: "98%", label: "Success Rate", color: "purple" }
  ];

  return (
    <section className="statistics">
      <div className="container">
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className={`stat-card1 ${stat.color}`}>
              <div className="stat-number1">{stat.number}</div>
              <div className="stat-label1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

// CTA Section Component
const CTASection = () => {
  return (
    <section className="cta-section">
      <div className="container">
        <h2>Ready to Transform Agriculture?</h2>
        <p>Join thousands of farmers and lenders already using FarmFi to create sustainable agricultural growth.</p>
        <div className="cta-buttons">
          <button className="btn-primary">Start as Farmer</button>
          <button className="btn-secondary">Become a Lender</button>
        </div>
      </div>
    </section>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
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

// Main HomePage Component
const HomePage = ({ onNavigateToLogin, onNavigateToSignup }) => {
  return (
    <div className="homepage">
      <HeaderHomepage 
        onNavigateToLogin={onNavigateToLogin} 
        onNavigateToSignup={onNavigateToSignup} 
      />
      <HeroSection />
      <PlatformModules />
      <TechnologyStack />
      <Statistics1 />
      <CTASection />
      <Footer />
    </div>
  );
};

export default HomePage;