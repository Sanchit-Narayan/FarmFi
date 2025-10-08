import React from 'react';
import { useNavigate } from "react-router-dom";
const HeroSection = ({ scrollToSection }) => {
    const navigate = useNavigate();
return (
    <section className="hero2">
    <div className="container2">
        <div className="hero-content2">
        <h1 className="hero-title">Investment Opportunities</h1>
        <h2 className="hero-subtitle">Trust Supports Farmers</h2>
        <p className="hero-description">
            Invest in agriculture and earn competitive returns by lending farmers the funds they need to grow their businesses. 
            Every loan you make empowers a farmer and contributes to a greener future for the planet.
        </p>
        <div className="hero-actions">
            <button className="btn-primary btn-large" onClick={() => navigate("/signup")}>Invest Now</button>
            <button className="btn-ghost" onClick={scrollToSection}>Learn more</button>
        </div>
        <div className="stats2">
            <div className="stat-item">
            <div className="stat-value">Rs. 2.5M+</div>
            <div className="stat-label">Total Funded Loans</div>
            </div>
            <div className="stat-item">
            <div className="stat-value">1,200+</div>
            <div className="stat-label">Active Investors</div>
            </div>
        </div>
        </div>
    </div>
    </section>
);
};

export default HeroSection;