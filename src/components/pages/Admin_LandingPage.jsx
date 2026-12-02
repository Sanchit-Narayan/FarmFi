import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ClipboardList, CreditCard } from 'lucide-react';
import PublicLayout from '../site/PublicLayout';
import { useAuth } from '../../auth/authContext';

const DUTIES = [
  {
    icon: BadgeCheck,
    title: 'Every farmer is verified',
    text: 'A reviewer opens each farmer’s ID and land documents and verifies them or sends them back with a reason. Only verified farmers can borrow.',
  },
  {
    icon: ClipboardList,
    title: 'Every loan is reviewed',
    text: 'Applications are checked against the farm’s size, history and purpose before lenders ever see them.',
  },
  {
    icon: CreditCard,
    title: 'Every repayment is tracked',
    text: 'Reviewers see overdue installments the day they slip, what is due in the next 30 days, and what has been collected.',
  },
];

const AdminLanding = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  return (
    <PublicLayout>
      <section className="subhero">
        <div className="subhero-inner" style={{ gridTemplateColumns: '1fr' }}>
          <div>
            <div className="eyebrow">How we verify</div>
            <h1>A person checks every step.</h1>
            <p>
              FarmFi’s reviewers are the checkpoint between farmers and lenders. Here is what they do before money moves,
              and while it is being repaid.
            </p>
            <div className="hero-cta">
              <Link to={isAdmin ? '/admin-dashboard' : '/login'} className="btn btn-primary btn-lg">
                {isAdmin ? 'Open the reviewer dashboard' : 'Reviewer sign in'}
              </Link>
            </div>
            {!isAdmin && (
              <p className="caption" style={{ fontSize: 'var(--text-sm)' }}>
                Reviewer accounts are created by the FarmFi team, not through sign-up.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="band-inner">
          <div className="trust">
            {DUTIES.map((d) => {
              const Icon = d.icon;
              return (
                <div key={d.title} className="trust-item">
                  <Icon size={24} aria-hidden="true" />
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default AdminLanding;
