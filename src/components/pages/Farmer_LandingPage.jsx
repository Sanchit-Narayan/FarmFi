import React, { useRef } from 'react';
import './Farmer_LandingPage.css';

import Header from '../global/header_homepage';
import Features from '../global/Farmer_LandingPage/Features';
import Hero from '../global/Farmer_LandingPage/HeroSection';
import HowItWorks from '../global/Farmer_LandingPage/HowItWorks';
import SuccessStories from '../global/Farmer_LandingPage/SuccessStories';
import Footer from '../global/footer_homepage';

const FarmerLanding = () => {
  const howItWorksRef = useRef(null);
    return (
      <div className="app">
    <Header />
      <Hero scrollToSection={() => howItWorksRef.current?.scrollIntoView({ behavior: 'smooth' })}/>
      <Features />
      <HowItWorks ref={howItWorksRef}/>
      <SuccessStories />
      <Footer />
    </div>
  );
};

export default FarmerLanding;