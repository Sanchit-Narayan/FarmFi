import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Lender_LandingPage.css';

import Header from '../global/header_homepage';
import HeroSection from '../global/Lender_LandingPage/HeroSection';
import WhyLendSection from '../global/Lender_LandingPage/WhyLendSection';
import LoanOpportunities from '../global/Lender_LandingPage/LoanOppurtunities';
import HowItWorks from '../global/Lender_LandingPage/HowItWorks';
import SuccessStories from '../global/Lender_LandingPage/SuccessStories';
import ReadySection from '../global/Lender_LandingPage/ReadySection';
import Footer from '../global/footer_homepage';

const LenderLanding = () => {
    const navigate = useNavigate();
    
    return (
        <div className="app">
        <Header 
            onNavigateToLogin={() => navigate('/login')} 
            onNavigateToSignup={() => navigate('/signup')} 
        />
        <HeroSection />
        <WhyLendSection />
        <LoanOpportunities />
        <HowItWorks />
        <SuccessStories />
        <ReadySection />
        <Footer />
        </div>
    )
}

export default LenderLanding;