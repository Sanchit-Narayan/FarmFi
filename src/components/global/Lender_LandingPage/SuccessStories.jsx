const SuccessStories = () => {
const stories = [
    {
    name: "Catherine Wilson",
    quote: "I went from 2 to 8 acres thanks to the funding I received from FarmFi. The repayment terms were flexible and fair.",
    rating: 5
    },
    {
    name: "David Clark",
    quote: "FarmFi made getting a loan easy and quick. I was worried how I was going to buy new farm equipment but the investors came through for me.",
    rating: 5
    },
    {
    name: "Sophia Martinez",
    quote: "Investing through FarmFi has been fantastic. I saw my first return within 3 months and the process was transparent and straightforward.",
    rating: 5
    }
];

return (
    <section className="success-stories">
    <div className="container">
        <h2 className="section-title">Success Stories</h2>
        <p className="section-description">
        Here's what some of our happy lenders and borrowers have to say!
        </p>
        <div className="stories-grid">
        {stories.map((story, index) => (
            <div key={index} className="story-card">
            <div className="rating">
                {[...Array(story.rating)].map((_, i) => (
                <span key={i} className="star">★</span>
                ))}
            </div>
            <p className="story-quote">"{story.quote}"</p>
            <div className="story-author">
                <div className="author-avatar"></div>
                <span className="author-name">{story.name}</span>
            </div>
            </div>
        ))}
        </div>
    </div>
    </section>
);
};

export default SuccessStories;