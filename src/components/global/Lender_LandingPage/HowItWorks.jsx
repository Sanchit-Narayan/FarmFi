import React, { forwardRef } from 'react';
import { useNavigate } from "react-router-dom";

const HowItWorks = forwardRef((props, ref) => {
    const navigate = useNavigate();
const steps = [
    {
    number: 1,
    title: "Create your lender account",
    description: "Sign up in minutes and get access to our vetted loan opportunities waiting to be funded."
    },
    {
    number: 2,
    title: "Browse loan requests",
    description: "Review detailed profiles of each loan, their loan requests terms, and risk assessments."
    },
    {
    number: 3,
    title: "Fund a loan",
    description: "Choose how much you want to lend, transfer funds and track your investments."
    },
    {
    number: 4,
    title: "Track returns",
    description: "Monitor your portfolio in real-time and watch your repayments through our dashboard."
    }
];

return (
    <section ref={ref} className="how-it-works">
    <div className="container">
        <h2 className="section-title">How Lending Works</h2>
        <div className="steps">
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
        <button className="btn-primary2" onClick={() => navigate("/login")}>Start Now</button>
    </div>
    </section>
);
});

export default HowItWorks;