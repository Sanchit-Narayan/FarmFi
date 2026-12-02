import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CircleCheck, Wheat } from 'lucide-react';
import AppShell from '../ui/AppShell';
import { Alert, PageHead, Skeleton } from '../ui';
import KycBanner from '../farmer/KycBanner';
import api, { errorMessage } from '../../api/client';
import { useAuth } from '../../auth/authContext';
import { formatDate, formatINR } from '../../utils/format';
import { MONTHS, SEASONS, planLabel, previewSchedule } from '../../utils/schedule';
import '../farmer/farmer.css';

const RATE = 12; // % a year, set by the platform
const PURPOSES = ['Seeds & fertiliser', 'Irrigation', 'Equipment', 'Livestock', 'Polyhouse / storage', 'Certification', 'Other'];
const TERMS = [3, 6, 9, 12, 18, 24, 36];
const QUICK = [25000, 50000, 100000, 200000];
const FARM_TYPES = ['Wheat', 'Rice', 'Cotton', 'Sugarcane', 'Vegetable', 'Fruit', 'Pulses', 'Dairy', 'Mixed'];


const LoanApplicationForm = () => {
  const { profile, refresh } = useAuth();
  const [kyc, setKyc] = useState(null);
  const [loan, setLoan] = useState({ category: PURPOSES[0], details: '', amount: '', months: 12, plan: 'monthly', harvestMonths: [4] });
  const [farm, setFarm] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    api
      .get('/kyc/me')
      .then(({ data }) => setKyc(data.kyc))
      .catch(() => setKyc({ kycStatus: 'Not Submitted' }));
  }, []);

  // Prefill the farm card from the profile once it loads
  useEffect(() => {
    if (profile && !farm) {
      const f = profile.farmDetails || {};
      setFarm({
        farmName: f.farmName || '',
        farmType: f.farmType || '',
        farmSize: f.farmSize ?? '',
        city: f.location?.city || '',
        state: f.location?.state || '',
        pincode: f.location?.pincode || '',
      });
    }
  }, [profile, farm]);

  const amount = Number(loan.amount) || 0;
  const terms = useMemo(
    () => ({ amount, interestRate: RATE, durationMonths: Number(loan.months), repaymentPlan: loan.plan, harvestMonths: loan.harvestMonths }),
    [amount, loan.months, loan.plan, loan.harvestMonths]
  );
  const schedule = useMemo(() => previewSchedule(terms), [terms]);
  const total = Math.round(amount * (1 + (RATE * Number(loan.months)) / 1200));
  const noHarvestInTerm = loan.plan === 'harvest' && schedule.length === 0;

  const toggleMonth = (m) =>
    setLoan((s) => {
      const has = s.harvestMonths.includes(m);
      const next = has ? s.harvestMonths.filter((x) => x !== m) : [...s.harvestMonths, m].slice(-4);
      return { ...s, harvestMonths: next.sort((a, b) => a - b) };
    });
  const sameMonths = (a, b) => a.length === b.length && a.every((m, i) => m === b[i]);

  const setL = (k) => (e) => setLoan((s) => ({ ...s, [k]: e.target.value }));
  const setF = (k) => (e) => setFarm((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!(amount >= 1000)) return setError('Enter an amount of at least ₹1,000.');
    if (amount > 1000000) return setError('The most you can apply for is ₹10,00,000.');
    if (loan.plan === 'harvest' && !loan.harvestMonths.length) return setError('Pick at least one harvest month.');
    if (noHarvestInTerm) return setError('None of your harvest months fall within this term. Choose a longer term.');
    if (!farm.farmName || !farm.farmType || !farm.farmSize || !farm.state) {
      return setError('Fill in your farm’s name, type, size and state.');
    }
    setSubmitting(true);
    setError('');
    try {
      await api.put('/farmers/me', {
        farmDetails: {
          farmName: farm.farmName,
          farmType: farm.farmType,
          farmSize: farm.farmSize,
          location: { city: farm.city, state: farm.state, pincode: farm.pincode, country: 'India' },
        },
      });
      const purpose = loan.details.trim() ? `${loan.category}: ${loan.details.trim()}` : loan.category;
      const { data } = await api.post('/loans', {
        purpose,
        amount,
        durationMonths: Number(loan.months),
        repaymentPlan: loan.plan,
        harvestMonths: loan.plan === 'harvest' ? loan.harvestMonths : [],
      });
      setDone(data.loan);
      refresh();
    } catch (err) {
      setError(errorMessage(err, 'Could not submit your application. Try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const verified = kyc?.kycStatus === 'Verified';

  if (done) {
    return (
      <AppShell>
        <div className="page" style={{ maxWidth: 640 }}>
          <div className="card section" style={{ alignItems: 'flex-start' }}>
            <CircleCheck size={40} className="positive" aria-hidden="true" />
            <h1 className="page-title">Application sent</h1>
            <p className="muted">
              A reviewer will look at <strong>{done.loanId}</strong> shortly. Once approved, lenders can fund it and the money
              goes straight to your wallet.
            </p>
            <dl className="kv" style={{ width: '100%' }}>
              <dt>Amount</dt>
              <dd>{formatINR(done.amount)}</dd>
              <dt>Term</dt>
              <dd>{done.durationMonths} months</dd>
              <dt>Total to repay</dt>
              <dd>{formatINR(done.totalRepayable)}</dd>
              <dt>Repayment</dt>
              <dd>{planLabel(done)}</dd>
            </dl>
            <Link to="/farmer-dashboard" className="btn btn-primary">Back to dashboard</Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="page">
        <PageHead
          title="Apply for a loan"
          sub="Tell us what your farm needs. You’ll see the full cost before you send it."
        />

        {kyc && !verified && <KycBanner kyc={kyc} />}

        {!kyc || !farm ? (
          <div className="card" style={{ display: 'grid', gap: 12 }}>
            <Skeleton height={20} width="30%" />
            <Skeleton height={44} />
            <Skeleton height={44} />
          </div>
        ) : (
          <form className="split" onSubmit={submit} noValidate>
            <div className="section">
              <fieldset className="card section" disabled={!verified}>
                <h2 className="card-title">What do you need?</h2>

                <div className="field">
                  <span className="field-label">Purpose</span>
                  <div className="chips" role="radiogroup" aria-label="Purpose">
                    {PURPOSES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        role="radio"
                        aria-checked={loan.category === p}
                        className={`chip ${loan.category === p ? 'is-active' : ''}`}
                        onClick={() => setLoan((s) => ({ ...s, category: p }))}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="field" htmlFor="loan-details">
                  <span className="field-label">Details</span>
                  <input
                    id="loan-details"
                    className="input"
                    placeholder="e.g. Drip irrigation for 3 acres of tomatoes"
                    value={loan.details}
                    onChange={setL('details')}
                    maxLength={120}
                  />
                </label>

                <div className="form-grid">
                  <label className="field" htmlFor="loan-amount">
                    <span className="field-label">Amount (₹)</span>
                    <input
                      id="loan-amount"
                      className="input num"
                      type="number"
                      inputMode="numeric"
                      min="1000"
                      step="1000"
                      placeholder="50000"
                      value={loan.amount}
                      onChange={setL('amount')}
                    />
                    <div className="chips">
                      {QUICK.map((q) => (
                        <button key={q} type="button" className="chip" onClick={() => setLoan((s) => ({ ...s, amount: String(q) }))}>
                          {formatINR(q)}
                        </button>
                      ))}
                    </div>
                  </label>

                  <label className="field" htmlFor="loan-term">
                    <span className="field-label">Repay over</span>
                    <select id="loan-term" className="input" value={loan.months} onChange={setL('months')}>
                      {TERMS.map((m) => (
                        <option key={m} value={m}>
                          {m} months
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </fieldset>

              <fieldset className="card section" disabled={!verified}>
                <div>
                  <h2 className="card-title">When will you repay?</h2>
                  <p className="caption">Pay a little every month, or pay only after you sell your harvest. Interest is the same either way.</p>
                </div>
                <div className="segmented" role="tablist" aria-label="Repayment plan">
                  <button type="button" role="tab" aria-selected={loan.plan === 'monthly'} onClick={() => setLoan((s) => ({ ...s, plan: 'monthly' }))}>
                    <CalendarDays size={16} aria-hidden="true" /> Every month
                  </button>
                  <button type="button" role="tab" aria-selected={loan.plan === 'harvest'} onClick={() => setLoan((s) => ({ ...s, plan: 'harvest' }))}>
                    <Wheat size={16} aria-hidden="true" /> At harvest
                  </button>
                </div>

                {loan.plan === 'harvest' && (
                  <>
                    <div className="season-pick" role="radiogroup" aria-label="Crop season">
                      {SEASONS.map((season) => (
                        <button
                          key={season.key}
                          type="button"
                          role="radio"
                          aria-checked={sameMonths(loan.harvestMonths, season.months)}
                          className={`season ${sameMonths(loan.harvestMonths, season.months) ? 'is-active' : ''}`}
                          onClick={() => setLoan((s) => ({ ...s, harvestMonths: season.months }))}
                        >
                          <strong>{season.label}</strong>
                          <span>{season.note}</span>
                          <span className="season-months">Pay in {season.months.map((m) => MONTHS[m - 1]).join(' + ')}</span>
                        </button>
                      ))}
                    </div>
                    <div className="field">
                      <span className="field-label">Or pick your harvest months</span>
                      <div className="month-grid" role="group" aria-label="Harvest months">
                        {MONTHS.map((name, i) => (
                          <button
                            key={name}
                            type="button"
                            aria-pressed={loan.harvestMonths.includes(i + 1)}
                            className={`chip ${loan.harvestMonths.includes(i + 1) ? 'is-active' : ''}`}
                            onClick={() => toggleMonth(i + 1)}
                          >
                            {name}
                          </button>
                        ))}
                      </div>
                      <span className="field-hint">Installments fall due at the end of each harvest month. Up to four months.</span>
                    </div>
                  </>
                )}
              </fieldset>

              <fieldset className="card section" disabled={!verified}>
                <div>
                  <h2 className="card-title">Your farm</h2>
                  <p className="caption">Lenders see this with your application. Changes are saved to your profile.</p>
                </div>
                <div className="form-grid">
                  <label className="field span-all" htmlFor="farm-name">
                    <span className="field-label">Farm name</span>
                    <input id="farm-name" className="input" value={farm.farmName} onChange={setF('farmName')} />
                  </label>
                  <label className="field" htmlFor="farm-type">
                    <span className="field-label">Main crop or type</span>
                    <input id="farm-type" className="input" list="farm-types" value={farm.farmType} onChange={setF('farmType')} />
                    <datalist id="farm-types">
                      {FARM_TYPES.map((t) => (
                        <option key={t} value={t} />
                      ))}
                    </datalist>
                  </label>
                  <label className="field" htmlFor="farm-size">
                    <span className="field-label">Size (acres)</span>
                    <input id="farm-size" className="input num" type="number" min="0" step="0.5" value={farm.farmSize} onChange={setF('farmSize')} />
                  </label>
                  <label className="field" htmlFor="farm-city">
                    <span className="field-label">Village or town</span>
                    <input id="farm-city" className="input" value={farm.city} onChange={setF('city')} />
                  </label>
                  <label className="field" htmlFor="farm-state">
                    <span className="field-label">State</span>
                    <input id="farm-state" className="input" value={farm.state} onChange={setF('state')} />
                  </label>
                </div>
              </fieldset>
            </div>

            <aside className="card section summary">
              <div className="eyebrow">Cost of this loan</div>
              <div className="summary-amount num">{formatINR(amount)}</div>
              <dl className="kv">
                <dt>Interest ({RATE}% a year)</dt>
                <dd>{formatINR(total - amount)}</dd>
                <dt>Total to repay</dt>
                <dd>{formatINR(total)}</dd>
                <dt>Term</dt>
                <dd>{loan.months} months</dd>
              </dl>
              {noHarvestInTerm ? (
                <Alert tone="warn">None of your harvest months fall within {loan.months} months. Choose a longer term.</Alert>
              ) : (
                <>
                  <div className="summary-monthly">
                    <span>
                      {schedule.length} {loan.plan === 'harvest' ? 'harvest' : 'monthly'} installment{schedule.length === 1 ? '' : 's'} of
                    </span>
                    <strong className="num">{formatINR(schedule[0]?.amount || 0)}</strong>
                  </div>
                  {amount > 0 && (
                    <ol className="schedule-preview" aria-label="Repayment schedule if funded today">
                      {schedule.slice(0, 6).map((p, i) => (
                        <li key={i}>
                          <span>{formatDate(p.dueDate)}</span>
                          <span className="num">{formatINR(p.amount)}</span>
                        </li>
                      ))}
                      {schedule.length > 6 && <li className="caption">and {schedule.length - 6} more</li>}
                    </ol>
                  )}
                  <p className="caption">Dates assume a lender funds the loan today. They start from the day it’s fully funded.</p>
                </>
              )}
              {error && <Alert tone="error">{error}</Alert>}
              <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={!verified || submitting}>
                {submitting ? 'Sending…' : 'Send application'}
              </button>
            </aside>
          </form>
        )}
      </div>
    </AppShell>
  );
};

export default LoanApplicationForm;
