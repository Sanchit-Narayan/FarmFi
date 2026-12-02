import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet } from 'lucide-react';
import AppShell from '../ui/AppShell';
import { Alert, Empty, PageHead, Skeleton } from '../ui';
import LoanOffer from '../lender/LoanOffer';
import api, { errorMessage } from '../../api/client';
import { formatINR } from '../../utils/format';
import '../lender/lender.css';

const SORTS = {
  newest: { label: 'Newest first', fn: () => 0 },
  amountAsc: { label: 'Smallest amount', fn: (a, b) => a.amount - b.amount },
  amountDesc: { label: 'Largest amount', fn: (a, b) => b.amount - a.amount },
  shortest: { label: 'Shortest term', fn: (a, b) => a.durationMonths - b.durationMonths },
  score: { label: 'Highest credit score', fn: (a, b) => (b.creditScore?.score || 0) - (a.creditScore?.score || 0) },
  closest: { label: 'Closest to funded', fn: (a, b) => (a.amount - (a.fundedAmount || 0)) - (b.amount - (b.fundedAmount || 0)) },
};

const BrowseLoans = () => {
  const [loans, setLoans] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [minShare, setMinShare] = useState(1000);
  const [farmType, setFarmType] = useState('all');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const load = useCallback(async () => {
    try {
      const [available, wallet] = await Promise.all([
        api.get('/loans/available'),
        api.get('/wallet/me').catch(() => ({ data: { wallet: { balance: 0 } } })),
      ]);
      setLoans(available.data.loans);
      if (available.data.minShare) setMinShare(available.data.minShare);
      setWalletBalance(wallet.data.wallet?.balance || 0);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not load loans.') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const fund = async (loan, amount) => {
    setBusyId(loan._id);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.post(`/loans/${loan._id}/fund`, { amount });
      setMessage({ type: 'success', text: data.message });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not fund this loan.') });
      await load();
    } finally {
      setBusyId(null);
    }
  };

  const farmTypes = [...new Set(loans.map((l) => l.farmerId?.farmDetails?.farmType).filter(Boolean))];
  const visible = loans
    .filter((l) => farmType === 'all' || l.farmerId?.farmDetails?.farmType === farmType)
    .sort(SORTS[sort].fn);

  return (
    <AppShell>
      <div className="page">
        <PageHead
          eyebrow="Lender"
          title="Browse loans"
          sub="Every request comes from a farmer whose ID and land papers we’ve checked. Fund a whole loan or any part of it from ₹1,000; the farmer is paid once it’s fully funded."
        />

        {message.text && (
          <Alert
            tone={message.type}
            action={message.type === 'success' && <Link to="/investments" className="link-arrow">See your investments →</Link>}
          >
            {message.text}
          </Alert>
        )}

        <div className="toolbar">
          <select className="input" value={farmType} onChange={(e) => setFarmType(e.target.value)} aria-label="Farm type">
            <option value="all">All farm types</option>
            {farmTypes.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort loans">
            {Object.entries(SORTS).map(([key, s]) => (
              <option key={key} value={key}>{s.label}</option>
            ))}
          </select>
          <Link to="/my-wallets" className="wallet-chip toolbar-end">
            <Wallet size={16} aria-hidden="true" /> <span className="num">{formatINR(walletBalance)}</span>
          </Link>
        </div>

        {loading ? (
          <div className="cards">
            {[0, 1, 2].map((i) => <div key={i} className="card"><Skeleton height={200} /></div>)}
          </div>
        ) : visible.length === 0 ? (
          <Empty title="No loans need funding right now">
            New requests appear here once a reviewer approves them.
          </Empty>
        ) : (
          <div className="cards">
            {visible.map((loan) => (
              <LoanOffer key={loan._id} loan={loan} walletBalance={walletBalance} minShare={minShare} busy={busyId === loan._id} onFund={fund} />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default BrowseLoans;
