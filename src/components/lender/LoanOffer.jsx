import React, { useState } from 'react';
import { BadgeCheck, MapPin, Users, Wheat } from 'lucide-react';
import { Progress } from '../ui';
import { ScoreBadge } from '../ui/CreditScore';
import { formatINR } from '../../utils/format';
import { planLabel } from '../../utils/schedule';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';

// Interest a lender earns on `share` rupees of this loan
const interestOn = (loan, share) => Math.round((share * (loan.interestRate || 0) * (loan.durationMonths || 0)) / 1200);

const roundTo = (n, step) => Math.max(step, Math.round(n / step) * step);

/**
 * An approved loan a lender can fund, in full or in part. Without `onFund`
 * it is a preview card whose button calls `onOpen` instead.
 */
export default function LoanOffer({ loan, walletBalance = 0, minShare = 1000, busy, onFund, onOpen }) {
  const [open, setOpen] = useState(false);
  const farmer = loan.farmerId || {};
  const farm = farmer.farmDetails || {};
  const place = [farm.location?.city, farm.location?.state].filter(Boolean).join(', ');
  const raised = loan.fundedAmount || 0;
  const left = Math.max(0, loan.amount - raised);
  const lenders = loan.lenderCount || 0;
  const [amount, setAmount] = useState(String(left));

  const share = Number(amount) || 0;
  const smallest = Math.min(minShare, left);
  const valid = Number.isInteger(share) && share >= smallest && share <= left;
  const enough = walletBalance >= share;
  const presets = [...new Set([smallest, left > 2 * minShare ? roundTo(left / 2, 1000) : null, left].filter(Boolean))];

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
            {[farm.farmType, farm.farmSize && `${farm.farmSize} acres`].filter(Boolean).join(' · ') || 'Farmer'}
            {place && (
              <>
                {' '}· <MapPin size={12} aria-hidden="true" style={{ verticalAlign: '-1px' }} /> {place}
              </>
            )}
          </div>
        </div>
        <ScoreBadge score={loan.creditScore} />
      </header>

      <div>
        <div className="caption num">{loan.loanId}</div>
        <h3 className="offer-purpose">{loan.purpose}</h3>
      </div>

      <div className="offer-amount">
        <span className="num">{formatINR(loan.amount)}</span>
        <span className="caption">for {loan.durationMonths} months</span>
      </div>

      <div className="offer-raised">
        <Progress value={(raised / loan.amount) * 100} />
        <div className="offer-raised-text caption">
          <span className="num">{raised ? `${formatINR(raised)} raised` : 'Be the first to fund'}</span>
          <span className="num">
            {lenders > 0 && (
              <>
                <Users size={12} aria-hidden="true" style={{ verticalAlign: '-1px' }} /> {lenders} ·{' '}
              </>
            )}
            {formatINR(left)} to go
          </span>
        </div>
      </div>

      <dl className="offer-terms">
        <div><dt>Rate</dt><dd className="num">{loan.interestRate}% p.a.</dd></div>
        <div><dt>Earn on {formatINR(left)}</dt><dd className="num positive">+{formatINR(interestOn(loan, left))}</dd></div>
        <div>
          <dt>Repaid</dt>
          <dd>
            {loan.repaymentPlan === 'harvest' && <Wheat size={13} aria-hidden="true" style={{ verticalAlign: '-2px' }} />}{' '}
            {loan.repaymentPlan === 'harvest' ? planLabel(loan).replace('Repaid at harvest: ', '') : 'Monthly'}
          </dd>
        </div>
      </dl>

      {loan.myShare > 0 && (
        <p className="offer-mine caption">You’ve put in <strong className="num">{formatINR(loan.myShare)}</strong> so far.</p>
      )}

      {!onFund ? (
        <button type="button" className="btn btn-secondary btn-block" onClick={onOpen}>View and fund</button>
      ) : open ? (
        <div className="offer-confirm">
          <label className="field" htmlFor={`share-${loan._id}`}>
            <span className="field-label">How much do you want to put in?</span>
            <input
              id={`share-${loan._id}`}
              className="input num"
              type="number"
              inputMode="numeric"
              min={smallest}
              max={left}
              step="500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-invalid={!valid}
            />
          </label>
          <div className="chips">
            {presets.map((p) => (
              <button key={p} type="button" className={`chip ${share === p ? 'is-active' : ''}`} onClick={() => setAmount(String(p))}>
                {p === left ? `All ${formatINR(p)}` : formatINR(p)}
              </button>
            ))}
          </div>
          {!valid ? (
            <p>Enter between {formatINR(smallest)} and {formatINR(left)}.</p>
          ) : enough ? (
            <p>
              You’ll earn about <strong className="num positive">{formatINR(interestOn(loan, share))}</strong> and have{' '}
              <span className="num">{formatINR(walletBalance - share)}</span> left in your wallet.
              {share < left && ' The farmer is paid once the loan is fully funded.'}
            </p>
          ) : (
            <p>Your wallet has <span className="num">{formatINR(walletBalance)}</span>. Add money or choose a smaller amount.</p>
          )}
          <div className="offer-confirm-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)} disabled={busy}>Cancel</button>
            <button type="button" className="btn btn-primary" onClick={() => onFund(loan, share)} disabled={busy || !valid || !enough}>
              {busy ? 'Funding…' : `Fund ${valid ? formatINR(share) : ''}`}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn btn-primary btn-block" onClick={() => { setAmount(String(left)); setOpen(true); }} disabled={busy}>
          Fund this loan
        </button>
      )}
    </article>
  );
}
