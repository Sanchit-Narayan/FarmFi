import React from 'react';
import { BadgeCheck, CalendarClock } from 'lucide-react';

// The hero illustration: one loan as FarmFi shows it. Example data.
export default function LoanTicket() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  return (
    <figure className="ticket" aria-label="Example loan card">
      <div className="ticket-top">
        <span className="ticket-tag">Example loan</span>
        <span className="badge badge-green">
          <BadgeCheck size={12} aria-hidden="true" /> KYC verified
        </span>
      </div>
      <div className="ticket-who">
        <span className="ticket-avatar" aria-hidden="true">MD</span>
        <div>
          <div className="ticket-name">Meena Devi</div>
          <div className="ticket-place">Vegetable farm · 5 acres · Nashik, Maharashtra</div>
        </div>
      </div>
      <div className="ticket-purpose">Polyhouse for off-season vegetables</div>
      <div className="ticket-amount num">₹2,00,000</div>
      <dl className="ticket-terms">
        <div>
          <dt>Interest</dt>
          <dd className="num">12% a year</dd>
        </div>
        <div>
          <dt>Term</dt>
          <dd className="num">24 months</dd>
        </div>
        <div>
          <dt>Lender earns</dt>
          <dd className="num ticket-earn">₹48,000</dd>
        </div>
      </dl>
      <div className="ticket-schedule">
        <div className="ticket-schedule-head">
          <CalendarClock size={14} aria-hidden="true" /> Repayment schedule
        </div>
        <div className="ticket-months">
          {months.map((m, i) => (
            <span key={m} className={i < 3 ? 'is-paid' : i === 3 ? 'is-next' : ''}>
              {m}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}
