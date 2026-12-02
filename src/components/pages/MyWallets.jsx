import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../ui/AppShell';
import { Alert, PageHead } from '../ui';
import Ledger from '../wallet/Ledger';
import { isIncoming } from '../../utils/transactions';
import { useAuth } from '../../auth/authContext';
import api, { errorMessage } from '../../api/client';
import { formatINR } from '../../utils/format';
import '../wallet/wallet.css';

const QUICK_AMOUNTS = [1000, 5000, 10000, 50000];

const MyWallets = () => {
  const { user } = useAuth();
  const isLender = user?.role === 'Lender';

  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [methods, setMethods] = useState(['UPI']);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [mode, setMode] = useState('deposit');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('UPI');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState(null);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      const { data } = await api.get('/wallet/me');
      setWallet(data.wallet);
      setTransactions(data.transactions || []);
      if (data.methods?.length) setMethods(data.methods);
    } catch (err) {
      setLoadError(errorMessage(err, 'Could not load your wallet.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = useMemo(
    () =>
      transactions.reduce(
        (acc, tx) => {
          if (isIncoming(tx)) acc.in += tx.amount;
          else acc.out += tx.amount;
          return acc;
        },
        { in: 0, out: 0 }
      ),
    [transactions]
  );

  const balance = wallet?.balance || 0;
  const numericAmount = Number(amount);
  const tooMuch = mode === 'withdraw' && numericAmount > balance;

  const submit = async (e) => {
    e.preventDefault();
    if (!(numericAmount > 0)) {
      setNotice({ type: 'error', text: 'Enter an amount greater than zero.' });
      return;
    }
    setSubmitting(true);
    setNotice(null);
    try {
      const { data } = await api.post(`/wallet/${mode}`, { amount: numericAmount, method });
      setNotice({
        type: 'success',
        text:
          mode === 'deposit'
            ? `${formatINR(numericAmount)} added to your wallet.`
            : `${formatINR(numericAmount)} withdrawn to your ${method}.`,
      });
      setWallet(data.wallet);
      setAmount('');
      load();
    } catch (err) {
      setNotice({ type: 'error', text: errorMessage(err, 'That did not go through. Try again.') });
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (next) => {
    setMode(next);
    setNotice(null);
  };

  return (
    <AppShell>
      <div className="page">
        <PageHead
          eyebrow="Money"
          title="Wallet"
          sub={
            isLender
              ? 'Add money here to fund loans. Repayments from farmers land here with interest.'
              : 'Loan money arrives here when a lender funds your loan. Installments are paid from here.'
          }
        />

        {loadError && (
          <Alert tone="error" action={<button type="button" className="btn btn-secondary btn-sm" onClick={load}>Retry</button>}>
            {loadError}
          </Alert>
        )}

        <div className="split">
          <div className="wallet-hero">
            <div>
              <div className="wallet-hero-label">Available balance</div>
              <div className="wallet-hero-balance num" data-testid="wallet-balance" aria-live="polite">
                {loading ? '…' : formatINR(balance)}
              </div>
            </div>
            <div className="wallet-hero-flows">
              <div>
                <span>Money in</span>
                <strong className="num">{formatINR(totals.in)}</strong>
              </div>
              <div>
                <span>Money out</span>
                <strong className="num">{formatINR(totals.out)}</strong>
              </div>
            </div>
            <Link className="link-arrow" to={isLender ? '/browseLoans' : '/farmer-dashboard'}>
              {isLender ? 'Browse loans to fund' : 'Go to my loans'} →
            </Link>
          </div>

          <form className="card wallet-form" onSubmit={submit}>
            <div className="segmented" role="tablist" aria-label="Add or withdraw">
              <button type="button" role="tab" aria-selected={mode === 'deposit'} onClick={() => switchMode('deposit')}>
                Add money
              </button>
              <button type="button" role="tab" aria-selected={mode === 'withdraw'} onClick={() => switchMode('withdraw')}>
                Withdraw
              </button>
            </div>

            <label className="field" htmlFor="wallet-amount">
              <span className="field-label">Amount (₹)</span>
              <input
                id="wallet-amount"
                className="input num"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                aria-label="Amount"
                aria-invalid={tooMuch}
                required
              />
              {tooMuch && <span className="field-hint negative">That is more than your balance of {formatINR(balance)}.</span>}
            </label>

            <div className="chips">
              {QUICK_AMOUNTS.map((a) => (
                <button type="button" key={a} className="chip" onClick={() => setAmount(String(a))}>
                  {formatINR(a)}
                </button>
              ))}
              {mode === 'withdraw' && balance > 0 && (
                <button type="button" className="chip" onClick={() => setAmount(String(balance))}>
                  All
                </button>
              )}
            </div>

            <label className="field" htmlFor="wallet-method">
              <span className="field-label">{mode === 'deposit' ? 'Pay with' : 'Send to'}</span>
              <select id="wallet-method" className="input" value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Method">
                {methods.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>

            <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={submitting || tooMuch || loading}>
              {submitting ? 'Working…' : mode === 'deposit' ? 'Add money' : 'Withdraw'}
            </button>

            {notice && <Alert tone={notice.type}>{notice.text}</Alert>}

            <p className="wallet-demo">Demo mode: no real bank or UPI payment happens. Balances change only inside FarmFi.</p>
          </form>
        </div>

        <Ledger transactions={transactions} loading={loading} />
      </div>
    </AppShell>
  );
};

export default MyWallets;
