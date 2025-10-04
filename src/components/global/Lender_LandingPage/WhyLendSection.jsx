const WhyLendSection = () => {
const features = [
    {
    title: "Verified Farmers",
    items: [
        "All farmers undergo verification process",
        "Background checks completed",
        "Farm inspections done"
    ]
    },
    {
    title: "Transparent Returns",
    items: [
        "Clear interest rates",
        "No hidden fees",
        "Regular updates on investments"
    ]
    },
    {
    title: "Sustainable Farming",
    items: [
        "Eco-friendly farming methods",
        "Organic practices supported",
        "Environmental impact tracked"
    ]
    },
    {
    title: "Fraud Detect",
    items: [
        "Secure payment gateway",
        "Advanced fraud detection",
        "Insurance coverage available"
    ]
    }
];

return (
    <section className="why-lend">
    <div className="container">
        <h2 className="section-title">Why Lend with FarmFi?</h2>
        <p className="section-description">
        We connect you directly with verified farmers, providing security and transparency to help building more sustainable future.
        </p>
        <div className="features-grid">
        {features.map((feature, index) => (
            <div key={index} className="feature-card">
            <h3 className="feature-title">{feature.title}</h3>
            <ul className="feature-list">
                {feature.items.map((item, i) => (
                <li key={i}>{item}</li>
                ))}
            </ul>
            </div>
        ))}
        </div>
    </div>
    </section>
);
};

export default WhyLendSection;