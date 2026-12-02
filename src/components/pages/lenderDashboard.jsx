import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppShell from '../ui/AppShell';
import { Alert, Empty, PageHead, Skeleton, Stat } from '../ui';
import LoanOffer from '../lender/LoanOffer';
import InvestmentsTable from '../lender/InvestmentsTable';
import api, { errorMessage } from '../../api/client';
import { useAuth } from '../../auth/authContext';
import { formatINR } from '../../utils/format';
import '../lender/lender.css';

const LenderDashboard = () => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [summary, setSummary] = useState({});
  const [investments, setInvestments] = useState([]);
  const [available, setAvailable] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/loans/my-investments'),
      api.get('/loans/available'),
      api.get('/wallet/me').catch(() => ({ data: { wallet: { balance: 0 } } })),
    ])
      .then(([inv, avail, wallet]) => {
        setSummary(inv.data.summary || {});
        setInvestments(inv.data.loans.filter((l) => l.status !== 'Completed'));
        setAvailable(avail.data.loans);
        setWalletBalance(wallet.data.wallet?.balance || 0);
      })
      .catch((err) => setError(errorMessage(err, 'Could not load your dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  const firstName = (profile?.fullName || '').split(' ')[0];

  return (
    <AppShell>
      <div className="page">
        <PageHead
          eyebrow="Lender"
          title={firstName ? `Welcome back, ${firstName}` : 'Your portfolio'}
          sub="Your money in the field, and farmers waiting for funding."
          actions={
            <Link to="/my-wallets" className="btn btn-accent">
              <Plus size={18} aria-hidden="true" /> Add money
            </Link>
          }
        />

        {error && <Alert tone="error">{error}</Alert>}

        <div className="stat-row">
          <Stat label="Wallet" tone="accent" value={formatINR(walletBalance)} note="Ready to lend" loading={loading} />
          <Stat label="Lent so far" value={formatINR(summary.totalInvested)} loading={loading} />
          <Stat label="Repaid to you" value={formatINR(summary.totalRepaid)} loading={loading} />
          <Stat label="Active loans" value={summary.activeCount ?? 0} note={summary.raisingCount ? `${summary.raisingCount} still raising` : undefined} loading={loading} />
        </div>

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">Waiting for funding</h2>
            <Link to="/browseLoans" className="link-arrow">See all {available.length ? `(${available.length})` : ''} →</Link>
          </div>
          {loading ? (
            <div className="cards"><div className="card"><Skeleton height={160} /></div><div className="card"><Skeleton height={160} /></div></div>
          ) : available.length === 0 ? (
            <Empty title="No loans need funding right now">New requests appear here as soon as a reviewer approves them.</Empty>
          ) : (
            <div className="cards">
              {available.slice(0, 3).map((loan) => (
                <LoanOffer key={loan._id} loan={loan} onOpen={() => navigate('/browseLoans')} />
              ))}
            </div>
          )}
        </section>

        <section className="section">
          <div className="section-head">
            <h2 className="section-title">Your loans in progress</h2>
            <Link to="/investments" className="link-arrow">All investments →</Link>
          </div>
          {loading ? (
            <div className="card"><Skeleton height={120} /></div>
          ) : investments.length === 0 ? (
            <Empty title="Nothing in the field yet">Fund a loan above and track its repayments here.</Empty>
          ) : (
            <InvestmentsTable loans={investments} />
          )}
        </section>
      </div>
    </AppShell>
  );
};

export default LenderDashboard;
