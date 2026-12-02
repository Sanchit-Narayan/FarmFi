import React, { useState } from 'react';
import { BadgeCheck, MapPin } from 'lucide-react';
import { expectedInterest, formatINR } from '../../utils/format';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';

/**
 * An approved loan a lender can fund. Without `onFund` it is a preview card
 * whose button calls `onOpen` instead.
 */
export default function LoanOffer({ loan, walletBalance = 0, busy, onFund, onOpen }) {
  const [confirming, setConfirming] = useState(false);
  const farmer = loan.farmerId || {};
  const farm = farmer.farmDetails || {};
  const interest = expectedInterest(loan);
  const enough = walletBalance >= loan.amount;
  const place = [farm.location?.city, farm.location?.state].filter(Boolean).join(', ');

  return (
    <article className="card offer">
      <header className="offer-head">
        <div className="offer-avatar" aria-hidden="true">{initials(farmer.fullName)}</div>
        <div style={{ minWidth: 0 }}>
          <div className="offer-name">
            {farmer.fullName || 'Farmer'}
            {farmer.kycStatus === 'Verified' && (
              <BadgeCheck size={16} className="offer-verified" aria-label="KYC verified" />
            )}
          </div>
          <div className="caption">
            {[farm.farmType && `${farm.farmType}`, farm.farmSize && `${farm.farmSize} acres`].filter(Boolean).join(' · ') || 'Farmer'}
            {place && (
              <>
                {' '}· <MapPin size={12} aria-hidden="true" style={{ verticalAlign: '-1px' }} /> {place}
              </>
            )}
          </div>
        </div>
        <span className="offer-id num">{loan.loanId}</span>
      </header>

      <h3 className="offer-purpose">{loan.purpose}</h3>

      <div className="offer-amount">
        <span className="num">{formatINR(loan.amount)}</span>
        <span className="caption">for {loan.durationMonths} months</span>
      </div>

      <dl className="offer-terms">
        <div><dt>Rate</dt><dd className="num">{loan.interestRate}% p.a.</dd></div>
        <div><dt>You earn</dt><dd className="num positive">+{formatINR(interest)}</dd></div>
        <div><dt>History</dt><dd>{farmer.totalBorrowed ? `${formatINR(farmer.totalBorrowed)} before` : 'First loan'}</dd></div>
      </dl>

      {!onFund ? (
        <button type="button" className="btn btn-secondary btn-block" onClick={onOpen}>View and fund</button>
      ) : confirming ? (
        <div className="offer-confirm">
          {enough ? (
            <p>
              Fund <strong className="num">{formatINR(loan.amount)}</strong> from your wallet? You’ll have{' '}
              <span className="num">{formatINR(walletBalance - loan.amount)}</span> left.
            </p>
          ) : (
            <p>Your wallet has <span className="num">{formatINR(walletBalance)}</span>. Add money to fund this loan.</p>
          )}
          <div className="offer-confirm-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setConfirming(false)} disabled={busy}>Cancel</button>
            {enough && (
              <button type="button" className="btn btn-primary" onClick={() => onFund(loan)} disabled={busy}>
                {busy ? 'Funding…' : 'Confirm'}
              </button>
            )}
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-primary btn-block" onClick={() => setConfirming(true)} disabled={busy}>
          Fund this loan
        </button>
      )}
    </article>
  );
}
