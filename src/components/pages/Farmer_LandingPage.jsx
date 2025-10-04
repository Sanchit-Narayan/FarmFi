import React from 'react';
import './Farmer_LandingPage.css';

import Header from '../global/header_homepage';
import Features from '../global/Farmer_LandingPage/Features';
import Hero from '../global/Farmer_LandingPage/HeroSection';
import HowItWorks from '../global/Farmer_LandingPage/HowItWorks';
import SuccessStories from '../global/Farmer_LandingPage/SuccessStories';
import Footer from '../global/footer_homepage';

const FarmerLanding = () => {
    return (
      <div className="app">
    <Header />
      <Hero />
      <Features />
      <HowItWorks />
      <SuccessStories />
      <Footer />
    </div>
  );
};

export default FarmerLanding;