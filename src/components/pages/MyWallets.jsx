import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import WalletCard from '../global/Wallets_Components/WalletCard/WalletCard';
import TransactionHistory from '../global/Wallets_Components/TransactionHistory/TransactionHistory';
import { isIncoming } from '../../utils/transactions';
import Header_KYC from '../global/Header_KYC';
import Header_Lender from '../global/Header_Lender';
import { useAuth } from '../../auth/authContext';
import api, { errorMessage } from '../../api/client';
import { formatINR } from '../../utils/format';
import './MyWallets.css';

const QUICK_AMOUNTS = [1000, 5000, 10000, 50000];

const MyWallets = () => {
  const { user } = useAuth();
  const isLender = user?.role === 'Lender';
  const PageHeader = isLender ? Header_Lender : Header_KYC;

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
    <main className="my-wallets-page">
      <PageHeader />
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">My Wallet</h1>
          <p className="page-subtitle">
            {isLender
              ? 'Add money here to fund loans. Repayments from farmers land here with interest.'
              : 'Loan money arrives here when a lender funds your loan. Installments are paid from here.'}
          </p>
        </div>

        {loadError && (
          <div className="wallet-notice error" role="alert">
            {loadError} <button onClick={load}>Retry</button>
          </div>
        )}

        <div className="wallets-grid">
          <div className="wallet-item">
            <WalletCard type="FarmFi Wallet" balance={balance} loading={loading} color="green" icon="💼" />
            <div className="wallet-totals">
              <div>
                <span className="wallet-totals-label">Money in</span>
                <span className="wallet-totals-value positive">{formatINR(totals.in)}</span>
              </div>
              <div>
                <span className="wallet-totals-label">Money out</span>
                <span className="wallet-totals-value negative">{formatINR(totals.out)}</span>
              </div>
            </div>
            <Link className="wallet-next-step" to={isLender ? '/browseLoans' : '/farmer-dashboard'}>
              {isLender ? 'Browse loans to fund →' : 'Go to my loans →'}
            </Link>
          </div>

          <form className="wallet-form" onSubmit={submit}>
            <div className="wallet-form-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'deposit'}
                className={mode === 'deposit' ? 'active' : ''}
                onClick={() => switchMode('deposit')}
              >
                Add money
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'withdraw'}
                className={mode === 'withdraw' ? 'active' : ''}
                onClick={() => switchMode('withdraw')}
              >
                Withdraw
              </button>
            </div>

            <label className="wallet-field">
              <span>Amount (₹)</span>
              <input
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                aria-label="Amount"
                required
              />
            </label>

            <div className="quick-amounts">
              {QUICK_AMOUNTS.map((a) => (
                <button type="button" key={a} onClick={() => setAmount(String(a))}>
                  {formatINR(a)}
                </button>
              ))}
              {mode === 'withdraw' && balance > 0 && (
                <button type="button" onClick={() => setAmount(String(balance))}>
                  All
                </button>
              )}
            </div>

            <label className="wallet-field">
              <span>{mode === 'deposit' ? 'Pay with' : 'Send to'}</span>
              <select value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Method">
                {methods.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>

            {tooMuch && <p className="wallet-hint">That is more than your balance of {formatINR(balance)}.</p>}

            <button className="wallet-submit" type="submit" disabled={submitting || tooMuch || loading}>
              {submitting ? 'Working…' : mode === 'deposit' ? 'Add money' : 'Withdraw'}
            </button>

            {notice && (
              <div className={`wallet-notice ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
                {notice.text}
              </div>
            )}

            <p className="wallet-demo-note">
              Demo mode: no real bank or UPI payment happens. Balances change only inside FarmFi.
            </p>
          </form>
        </div>

        <TransactionHistory transactions={transactions} loading={loading} />
      </div>
    </main>
  );
};

export default MyWallets;
