import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import AppShell from '../ui/AppShell';
import { Alert, Empty, PageHead, Skeleton, Stat } from '../ui';
import KycBanner from '../farmer/KycBanner';
import LoanCard from '../farmer/LoanCard';
import { ScoreFactors, ScoreGauge } from '../ui/CreditScore';
import api, { errorMessage } from '../../api/client';
import { useAuth } from '../../auth/authContext';
import { formatDate, formatINR } from '../../utils/format';
import '../farmer/farmer.css';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

// Active and overdue loans first, then newest
const ORDER = { Active: 0, Approved: 1, Funding: 1, Pending: 2, Completed: 3, Rejected: 4 };

function FarmerDashboard() {
  const { profile } = useAuth();
  const [data, setData] = useState({ dashboard: null, loans: [], kyc: null, score: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // quiet: refresh in place without the loading skeletons
  const load = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setLoading(true);
    setError('');
    try {
      const [dash, loans, kyc, score] = await Promise.all([
        api.get('/dashboard/farmer'),
        api.get('/loans/my-loans'),
        api.get('/kyc/me'),
        api.get('/farmers/me/credit-score').catch(() => null),
      ]);
      setData({
        dashboard: dash.data.dashboard,
        loans: loans.data.loans,
        kyc: kyc.data.kyc,
        score: score?.data?.creditScore || null,
      });
    } catch (err) {
      setError(errorMessage(err, 'Could not load your dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Pay the next installment, then refresh balances and loan progress
  const payInstallment = async (loan) => {
    const { data: result } = await api.post(`/loans/${loan._id}/repay`);
    await load({ quiet: true });
    return result;
  };

  const { dashboard, loans, kyc, score } = data;
  const canApply = kyc?.kycStatus === 'Verified';
  const wallet = dashboard?.walletBalance || 0;
  const active = loans.filter((l) => l.status === 'Active');
  const owed = active.reduce((s, l) => s + (l.remainingBalance || 0), 0);
  const next = active
    .map((l) => l.nextPayment)
    .filter(Boolean)
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
  const sorted = [...loans].sort(
    (a, b) => (ORDER[a.status] ?? 5) - (ORDER[b.status] ?? 5) || new Date(b.createdAt) - new Date(a.createdAt)
  );
  const firstName = (profile?.fullName || '').split(' ')[0];

  return (
    <AppShell>
      <div className="page">
        <PageHead
          eyebrow={greeting()}
          title={firstName ? `${firstName}’s farm account` : 'Your farm account'}
          sub="Your loans, what’s due next, and your wallet balance."
          actions={
            canApply && (
              <Link to="/apply-loan" className="btn btn-primary">
                <Plus size={18} aria-hidden="true" /> Apply for a loan
              </Link>
            )
          }
        />

        {error && (
          <Alert tone="error" action={<button className="btn btn-secondary btn-sm" onClick={() => load()}>Retry</button>}>
            {error}
          </Alert>
        )}

        <KycBanner kyc={kyc} />

        <div className="stat-row">
          <Stat
            tone="accent"
            label="Wallet balance"
            value={formatINR(wallet)}
            note={<Link to="/my-wallets" style={{ color: 'inherit' }}>Add or withdraw →</Link>}
            loading={loading}
          />
          <Stat label="Still owed" value={formatINR(owed)} note={`${active.length} active loan${active.length === 1 ? '' : 's'}`} loading={loading} />
          <Stat
            tone={next?.status === 'Overdue' ? 'alert' : undefined}
            label={next?.status === 'Overdue' ? 'Overdue installment' : 'Next installment'}
            value={next ? formatINR(next.amount) : 'Nothing due'}
            note={next ? `${next.status === 'Overdue' ? 'Was due' : 'Due'} ${formatDate(next.dueDate)}` : active.length ? 'No installment scheduled' : 'No active loans'}
            loading={loading}
          />
          <Stat
            label="Borrowed with FarmFi"
            value={formatINR(dashboard?.farmerProfile?.totalBorrowed ?? dashboard?.totalBorrowed)}
            note={`${loans.filter((l) => l.status === 'Completed').length} fully repaid`}
            loading={loading}
          />
        </div>

        <section className="section">
          <h2 className="section-title">My loans</h2>
          {loading ? (
            <div className="cards">
              {[1, 2].map((i) => (
                <div key={i} className="card" style={{ display: 'grid', gap: 12 }}>
                  <Skeleton width="40%" />
                  <Skeleton height={28} width="60%" />
                  <Skeleton height={80} />
                </div>
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="card">
              <Empty
                title="No loans yet"
                action={canApply && <Link to="/apply-loan" className="btn btn-primary">Apply for your first loan</Link>}
              >
                {canApply
                  ? 'Tell us what your farm needs and see the full cost before you apply.'
                  : 'Once your KYC is verified you can apply for a loan here.'}
              </Empty>
            </div>
          ) : (
            <div className="cards">
              {sorted.map((loan) => (
                <LoanCard key={loan._id} loan={loan} walletBalance={wallet} onPay={payInstallment} />
              ))}
            </div>
          )}
        </section>

        {score && (
          <section className="card score-card" aria-labelledby="score-title">
            <div className="score-card-main">
              <h2 id="score-title" className="card-title">Farm credit score</h2>
              <ScoreGauge score={score} />
              <p className="caption">
                Lenders see this score next to your loan requests. Paying on time and finishing loans raise it.
              </p>
            </div>
            <ScoreFactors factors={score.factors} />
          </section>
        )}
      </div>
    </AppShell>
  );
}

export default FarmerDashboard;
