import React from 'react';
import { useNavigate } from "react-router-dom";

const Hero = ({ scrollToSection }) => {
    const navigate = useNavigate();
return (
    <section className="hero1">
    <div className="container1">
        <div className="hero-content1">
        <h1 className="hero-title">
            Financial Solutions<br />
            <span className="hero-title-highlight">For Every Farmer</span>
        </h1>
        <p className="hero-description">
            FarmFi helps farmers access affordable loans, track their farm progress, and build financial stability. Join thousands of farmers growing their businesses with us.
        </p>
        <div className="hero-buttons">
            <button className="btn-primary-large" onClick={() => navigate("/login")}>Apply for a Loan</button>
            <button className="btn-secondary-large" onClick={scrollToSection}>Learn More</button>
        </div>
        <div className="farmer-card">
            <img src="https://i.pravatar.cc/50?img=33" alt="Farmer" className="farmer-avatar" />
            <div className="farmer-info">
            <p className="farmer-name">Aman Verma</p>
            <p className="farmer-location">New Gujarat Farm</p>
            </div>
            <div className="farmer-stat">
            <p className="stat-value">Rs. 1.8m+</p>
            <p className="stat-label">funded</p>
            </div>
        </div>
        </div>
    </div>
    </section>
);
};

export default Hero;