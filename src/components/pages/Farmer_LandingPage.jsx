import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PublicLayout from '../site/PublicLayout';

const STEPS = [
  { title: 'Sign up and get verified', text: 'Upload your ID and a land ownership document. A FarmFi reviewer checks them, usually within a day.' },
  { title: 'Apply for what you need', text: 'Tell us the purpose, amount and how many months you need. You see the interest and total to repay before you send it.' },
  { title: 'Get funded', text: 'Once approved, lenders can fund your loan. The money lands in your FarmFi wallet the moment they do.' },
  { title: 'Repay in installments', text: 'Pay each monthly installment from your wallet with one tap. Your dashboard always shows what is due next.' },
];

const FAQ = [
  { q: 'What does a loan cost?', a: '12% a year, simple interest, with no other fees. ₹50,000 over 12 months costs ₹6,000 in interest, repaid as 12 monthly installments of about ₹4,667.' },
  { q: 'What can I borrow for?', a: 'Anything for the farm: seed and fertiliser, irrigation, equipment, polyhouses, certification, livestock.' },
  { q: 'Which documents do I need?', a: 'One ID proof (Aadhaar, voter ID or PAN) and one farm ownership document (7/12 extract, patta or lease). PDF, JPG or PNG up to 5 MB.' },
  { q: 'What if I pay late?', a: 'The installment is marked overdue on your dashboard and seen by FarmFi’s reviewers. Pay it as soon as you can to keep your record clean.' },
];

const FarmerLanding = () => (
  <PublicLayout>
    <section className="subhero">
      <div className="subhero-inner">
        <div>
          <div className="eyebrow">For farmers</div>
          <h1>Borrow for the season, on terms you can read.</h1>
          <p>
            One fixed rate, the full cost shown before you apply, and lenders who choose to back your farm.
          </p>
          <div className="hero-cta">
            <Link to="/signup?role=Farmer" className="btn btn-primary btn-lg">
              Apply as a farmer <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">Sign in</Link>
          </div>
        </div>
        <dl className="fact-card">
          <div><dt>Interest</dt><dd>12% a year</dd></div>
          <div><dt>Loan term</dt><dd>1 to 60 months</dd></div>
          <div><dt>Repayment</dt><dd>Equal monthly installments</dd></div>
          <div><dt>Example: ₹50,000 for 12 months</dt><dd className="is-gold">≈ ₹4,667 / month</dd></div>
        </dl>
      </div>
    </section>

    <section className="band">
      <div className="band-inner">
        <div className="band-head">
          <div className="eyebrow">From sign-up to final installment</div>
          <h2>How borrowing works</h2>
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

export default FarmerLanding;
