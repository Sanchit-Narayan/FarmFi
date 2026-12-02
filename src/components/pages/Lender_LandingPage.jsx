import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PublicLayout from '../site/PublicLayout';

const STEPS = [
  { title: 'Open an account', text: 'Sign up as a lender and add money to your FarmFi wallet.' },
  { title: 'Choose a farmer', text: 'Browse approved loans. Each shows the farm, the purpose, the farmer’s FarmFi history and the interest you would earn.' },
  { title: 'Fund in one step', text: 'The full amount moves from your wallet to the farmer’s. If anything fails midway, it is undone.' },
  { title: 'Get paid monthly', text: 'Each installment arrives in your wallet with interest. Track progress and anything overdue on your dashboard.' },
];

const FAQ = [
  { q: 'What do I earn?', a: '12% a year, simple interest. Fund ₹1,00,000 for 12 months and you receive ₹1,12,000 back over the year.' },
  { q: 'Who am I lending to?', a: 'Only farmers whose ID and land ownership documents have been verified, for loans a reviewer has approved.' },
  { q: 'Can I withdraw?', a: 'Money in your wallet that is not lent out can be withdrawn at any time. Lent money returns as the farmer repays.' },
  { q: 'What are the risks?', a: 'A farmer can pay late or not at all, so lend only what you can wait for. Late installments are flagged for you and for our reviewers.' },
];

const LenderLanding = () => (
  <PublicLayout>
    <section className="subhero">
      <div className="subhero-inner">
        <div>
          <div className="eyebrow">For lenders</div>
          <h1>Lend directly to the farmers who feed you.</h1>
          <p>
            Pick the farm, see exactly what you’ll earn, and watch each repayment arrive. Every borrower is verified first.
          </p>
          <div className="hero-cta">
            <Link to="/signup?role=Lender" className="btn btn-primary btn-lg">
              Start lending <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">Sign in</Link>
          </div>
        </div>
        <dl className="fact-card">
          <div><dt>Return</dt><dd className="is-gold">12% a year</dd></div>
          <div><dt>Paid back</dt><dd>Monthly, into your wallet</dd></div>
          <div><dt>Borrowers</dt><dd>KYC-verified farmers</dd></div>
          <div><dt>Example: ₹1,00,000 for 12 months</dt><dd>₹12,000 interest</dd></div>
        </dl>
      </div>
    </section>

    <section className="band">
      <div className="band-inner">
        <div className="band-head">
          <div className="eyebrow">From wallet to harvest and back</div>
          <h2>How lending works</h2>
        </div>
        <ol className="steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="step">
              <span className="step-n num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="band band-alt">
      <div className="band-inner">
        <div className="band-head">
          <h2>Common questions</h2>
        </div>
        <div className="faq">
          {FAQ.map((f) => (
            <div key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </PublicLayout>
);

export default LenderLanding;
