const SuccessStories = () => {
const testimonials = [
    {
    quote: "FarmFi helped me expand my wheat farming operation. Their affordable loan and simple application process was exactly what I needed for my farm without dealing with complicated paperwork.",
    name: "Sanchit Narayan",
    location: "Thane, Maharashtra",
    avatar: "https://i.pravatar.cc/50?img=45"
    },
    {
    quote: "The progress tracking tools are amazing. I can now track my expenses and revenue in one place. FarmFi provided financing that matched exactly my farming cycle.",
    name: "Shlok Gawade",
    location: "Punjab",
    avatar: "https://i.pravatar.cc/50?img=12"
    },
    {
    quote: "I was skeptical at first, but FarmFi changed my farm finances. I can now track my expenses and make better decisions based on real data.",
    name: "Shoumik Trivedi",
    location: "Kerala",
    avatar: "https://i.pravatar.cc/50?img=47"
    }
];

return (
    <section className="success-stories" id="success-stories">
    <div className="container">
        <h2 className="section-title">Success Stories</h2>
        <p className="section-subtitle">Hear from farmers who have transformed their operations with FarmFi</p>
        <div className="testimonials-grid">
        {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
            <div className="quote-icon">"</div>
            <p className="testimonial-quote">{testimonial.quote}</p>
            <div className="testimonial-author">
                <img src={testimonial.avatar} alt={testimonial.name} className="author-avatar" />
                <div className="author-info">
                <p className="author-name">{testimonial.name}</p>
                <p className="author-location">{testimonial.location}</p>
                </div>
            </div>
            </div>
        ))}
        </div>
    </div>
    </section>
);
};

export default SuccessStories;