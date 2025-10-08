const LoanOpportunities = () => {
const loans = [
    {
    name: "Sanchit Narayan",
    amount: "Rs. 5,000",
    purpose: "Equipment",
    grade: "A",
    term: "12 months",
    funded: "65%"
    },
    {
    name: "Shlok Gawade",
    amount: "Rs. 8,000",
    purpose: "Expansion",
    grade: "B",
    term: "18 months",
    funded: "42%"
    },
    {
    name: "Shoumik Trivedi",
    amount: "Rs. 7,500",
    purpose: "Seed Purchase",
    grade: "A",
    term: "9 months",
    funded: "78%"
    }
];

return (
    <section className="loan-opportunities">
    <div className="container">
        <h2 className="section-title">Available Loan Opportunities</h2>
        <p className="section-description">
        Choose from our vetted farmers looking to grow their operations and earn great returns.
        </p>
        <div className="loans-grid">
        {loans.map((loan, index) => (
            <div key={index} className="loan-card">
            <div className="loan-header">
                <div className="borrower-avatar"></div>
                <div className="borrower-info">
                <h4 className="borrower-name">{loan.name}</h4>
                <span className="loan-grade">Grade {loan.grade}</span>
                </div>
            </div>
            <div className="loan-details">
                <div className="loan-detail-row">
                <span className="detail-label">Amount</span>
                <span className="detail-value">{loan.amount}</span>
                </div>
                <div className="loan-detail-row">
                <span className="detail-label">Purpose</span>
                <span className="detail-value">{loan.purpose}</span>
                </div>
                <div className="loan-detail-row">
                <span className="detail-label">Term</span>
                <span className="detail-value">{loan.term}</span>
                </div>
            </div>
            <div className="loan-progress">
                <div className="progress-bar">
                <div className="progress-fill" style={{width: loan.funded}}></div>
                </div>
                <span className="progress-label">{loan.funded} Funded</span>
            </div>
            <button className="btn-primary btn-full">Invest in this Loan</button>
            </div>
        ))}
        </div>
        <div className="view-all">
        <a href="#" className="link-primary">View All Loan Opportunities →</a>
        </div>
    </div>
    </section>
);
};

export default LoanOpportunities;