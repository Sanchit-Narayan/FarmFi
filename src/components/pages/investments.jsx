import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../ui/AppShell';
import { Alert, Empty, PageHead, Skeleton, Stat } from '../ui';
import InvestmentsTable from '../lender/InvestmentsTable';
import api, { errorMessage } from '../../api/client';
import { formatINR } from '../../utils/format';
import '../lender/lender.css';

const FILTERS = ['All', 'Raising', 'Active', 'Completed'];
const statusOf = (l) => (l.status === 'Approved' || l.status === 'Funding' ? 'Raising' : l.status);

const InvestmentPage = () => {
  const [data, setData] = useState({ summary: null, loans: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    api
      .get('/loans/my-investments')
      .then(({ data }) => setData({ summary: data.summary, loans: data.loans }))
      .catch((err) => setError(errorMessage(err, 'Could not load your investments.')))
      .finally(() => setLoading(false));
  }, []);

  const s = data.summary || {};
  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f, f === 'All' ? data.loans.length : data.loans.filter((l) => statusOf(l) === f).length])),
    [data.loans]
  );
  const visible = filter === 'All' ? data.loans : data.loans.filter((l) => statusOf(l) === filter);

  return (
    <AppShell>
      <div className="page">
        <PageHead
          eyebrow="Lender"
          title="My investments"
          sub="Every loan you’ve put money into, your share of it, and what has come back."
          actions={<Link to="/browseLoans" className="btn btn-primary">Fund another loan</Link>}
        />

        {error && <Alert tone="error">{error}</Alert>}

        <div className="stat-row">
          <Stat label="Lent so far" value={formatINR(s.totalInvested)} loading={loading} />
          <Stat label="Repaid to you" tone="accent" value={formatINR(s.totalRepaid)} loading={loading} />
          <Stat label="Still to come back" value={formatINR(s.outstanding)} loading={loading} />
          <Stat label="Active loans" value={s.activeCount ?? 0} note={s.raisingCount ? `${s.raisingCount} still raising` : undefined} loading={loading} />
        </div>

        <section className="section">
          <div className="chips" role="tablist" aria-label="Filter investments">
            {FILTERS.map((f) => (
              <button key={f} type="button" role="tab" aria-selected={filter === f}
                className={`chip ${filter === f ? 'is-active' : ''}`} onClick={() => setFilter(f)}>
                {f} <span className="chip-count">{counts[f]}</span>
              </button>
            ))}
          </div>
          {loading ? (
            <div className="card"><Skeleton height={140} /></div>
          ) : data.loans.length === 0 ? (
            <Empty title="You haven’t funded a loan yet" action={<Link to="/browseLoans" className="btn btn-primary">Browse loans</Link>}>
              Pick a verified farmer’s request and fund it from your wallet.
            </Empty>
          ) : visible.length === 0 ? (
            <Empty title={`No ${filter.toLowerCase()} loans`} />
          ) : (
            <InvestmentsTable loans={visible} />
          )}
        </section>
      </div>
    </AppShell>
  );
};

export default InvestmentPage;
