import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, CalendarClock, HandCoins, Scale, ShieldCheck, Sprout } from 'lucide-react';
import PublicLayout from '../site/PublicLayout';
import LoanTicket from '../site/LoanTicket';

const STEPS = [
  { title: 'Farmer gets verified', text: 'ID and land papers are checked by a FarmFi reviewer before anyone can borrow.' },
  { title: 'Loan is reviewed', text: 'Each application is approved or turned down with a reason, so lenders only see sound requests.' },
  { title: 'A lender funds it', text: 'The full amount moves to the farmer’s wallet in one step, or not at all.' },
  { title: 'Repaid month by month', text: 'Installments go straight back to the lender with 12% yearly interest.' },
];

const HomePage = () => (
  <PublicLayout>
    <section className="hero">
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="hero-kicker">
            <Sprout size={16} aria-hidden="true" /> Peer-to-peer farm lending
          </div>
          <h1 className="hero-title">
            Credit that grows <em>with the crop.</em>
          </h1>
          <p className="hero-lede">
            FarmFi connects verified smallholder farmers with people who want their money to do real work.
            Clear terms, one fixed rate, and every rupee accounted for from funding to final installment.
          </p>
          <div className="hero-cta">
            <Link to="/signup?role=Farmer" className="btn btn-accent btn-lg">
              I need a loan <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/signup?role=Lender" className="btn btn-hero-secondary btn-lg">
              I want to lend
            </Link>
          </div>
          <ul className="hero-facts">
            <li><strong>12%</strong> a year, simple interest</li>
            <li><strong>1–60</strong> month terms</li>
            <li><strong>100%</strong> of borrowers KYC-verified</li>
          </ul>
        </div>
        <div className="hero-art">
          <LoanTicket />
        </div>
      </div>
    </section>

    <section className="band">
      <div className="band-inner">
        <div className="band-head">
          <div className="eyebrow">How a loan moves</div>
          <h2>Four steps, nothing hidden</h2>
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
      <div className="band-inner audiences">
        <article className="audience">
          <div className="audience-icon"><Sprout size={22} aria-hidden="true" /></div>
          <h2>For farmers</h2>
          <p>Borrow for seed, irrigation, equipment or certification. See the full cost before you apply and pay in fixed monthly installments from your FarmFi wallet.</p>
          <ul className="ticks">
            <li>Total to repay shown up front</li>
            <li>Your next installment and due date always on your dashboard</li>
            <li>Money arrives the moment a lender funds you</li>
          </ul>
          <Link to="/farmers" className="link-arrow">How borrowing works <ArrowRight size={16} aria-hidden="true" /></Link>
        </article>
        <article className="audience">
          <div className="audience-icon is-gold"><HandCoins size={22} aria-hidden="true" /></div>
          <h2>For lenders</h2>
          <p>Choose a farmer, read their verified profile and history, and fund the loan from your wallet. Repayments land back in your wallet every month with interest.</p>
          <ul className="ticks">
            <li>Every borrower verified by a reviewer</li>
            <li>See interest earned before you commit</li>
            <li>Track each repayment as it arrives</li>
          </ul>
          <Link to="/lenders" className="link-arrow">How lending works <ArrowRight size={16} aria-hidden="true" /></Link>
        </article>
      </div>
    </section>

    <section className="band">
      <div className="band-inner">
        <div className="band-head">
          <div className="eyebrow">Why it can be trusted</div>
          <h2>Built so money never goes missing</h2>
        </div>
        <div className="trust">
          <div className="trust-item">
            <ShieldCheck size={22} aria-hidden="true" />
            <h3>Verified people</h3>
            <p>No one borrows until their ID and land ownership documents have been checked.</p>
          </div>
          <div className="trust-item">
            <Scale size={22} aria-hidden="true" />
            <h3>All-or-nothing transfers</h3>
            <p>Funding and repayments either complete in full or are undone. Two requests can never spend the same balance.</p>
          </div>
          <div className="trust-item">
            <CalendarClock size={22} aria-hidden="true" />
            <h3>Late payments surface fast</h3>
            <p>Installments past their due date are flagged automatically for the farmer and for FarmFi’s reviewers.</p>
          </div>
          <div className="trust-item">
            <BadgeCheck size={22} aria-hidden="true" />
            <h3>A full ledger</h3>
            <p>Every deposit, loan and repayment is recorded and visible in your wallet history.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="cta-band">
      <div className="cta-inner">
        <h2>Ready when the season is.</h2>
        <p>Open an account in a minute. Farmers apply after verification; lenders can fund straight away.</p>
        <div className="hero-cta">
          <Link to="/signup?role=Farmer" className="btn btn-accent btn-lg">Apply as a farmer</Link>
          <Link to="/signup?role=Lender" className="btn btn-hero-secondary btn-lg">Start lending</Link>
        </div>
      </div>
    </section>
  </PublicLayout>
);

export default HomePage;
