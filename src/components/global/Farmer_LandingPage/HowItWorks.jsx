import React, { forwardRef } from 'react';
import { useNavigate } from "react-router-dom";

const HowItWorks = forwardRef((props, ref) => {
  const navigate = useNavigate();
  const steps = [
    {
      number: '01',
      title: 'Create your account',
      description: 'Sign up and complete your farmer profile with your farm details and financial information.'
    },
    {
      number: '02',
      title: 'Apply for financing',
      description: 'Submit your loan request with required documentation and submit your application online.'
    },
    {
      number: '03',
      title: 'Get approved',
      description: 'Our team reviews your application and provides quick approval with transparent terms.'
    },
    {
      number: '04',
      title: 'Receive funds',
      description: 'Once approved, funds are disbursed directly to your account within 3–5 business days.'
    }
  ];

  return (
    <section ref={ref} className="how-it-works" id="how-it-works">
      <div className="container">
        <h2 className="section-title">How FarmFi Works</h2>
        <p className="section-subtitle">
          Our streamlined process makes it easy to access the financial support you need for your farm.
        </p>
        <div className="steps-container">
          {steps.map((step, index) => (
            <div key={index} className="step">
              <div className="step-number">{step.number}</div>
              <div className="step-content">
                <h3 className="step-title">{step.title}</h3>
                <p className="step-description">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
        <button className="btn-primary-large" onClick={() => navigate("/signup")}>Get Started Now</button>
      </div>
    </section>
  );
});

export default HowItWorks;
