const ReadySection = () => {
return (
    <section className="ready-section">
    <div className="container">
        <h2 className="section-title">Ready to Make an Impact?</h2>
        <p className="section-description">
        Join our community of lenders supporting sustainable agriculture
        </p>
        <div className="ready-actions">
        <input type="email" placeholder="Enter your email" className="email-input" />
        <button className="btn-primary">Create an Account</button>
        </div>
        <div className="impact-stats">
        <div className="impact-stat">
            <div className="impact-value">Rs. 3.5M+</div>
            <div className="impact-label">Total Amount Lent</div>
        </div>
        <div className="impact-stat">
            <div className="impact-value">1,000+</div>
            <div className="impact-label">Farmers Supported</div>
        </div>
        <div className="impact-stat">
            <div className="impact-value">85%</div>
            <div className="impact-label">On-Time Repayment Rate</div>
        </div>
        </div>
    </div>
    </section>
);
};

export default ReadySection;