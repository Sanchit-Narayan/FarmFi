const Features = () => {
const features = [
    {
    icon: '💰',
    title: 'Affordable Loans',
    description: 'Access tailored agricultural loans with competitive rates and flexible repayment terms.'
    },
    {
    icon: '📊',
    title: 'Progress Tracking',
    description: 'Monitor your farm\'s growth and crop revenues progress with our intuitive dashboard.'
    },
    {
    icon: '📚',
    title: 'Financial Education',
    description: 'Access resources and training to improve your financial literacy and farm management skills.'
    },
    {
    icon: '🤝',
    title: 'Community Support',
    description: 'Connect with other farmers, share experiences, and learn from agricultural experts.'
    }
];

return (
    <section className="features" id="features">
    <div className="container">
        <h2 className="section-title">Why Choose FarmFi?</h2>
        <p className="section-subtitle">We provide comprehensive financial solutions designed specifically for farmers</p>
        <div className="features-grid">
        {features.map((feature, index) => (
            <div key={index} className="feature-card">
            <div className="feature-icon">{feature.icon}</div>
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-description">{feature.description}</p>
            </div>
        ))}
        </div>
    </div>
    </section>
);
};

export default Features;