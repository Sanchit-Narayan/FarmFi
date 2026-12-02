import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../ui/Logo';
import LogoutButton from '../ui/LogoutButton';
import { homePathFor, useAuth } from '../../auth/authContext';
import './site.css';

const LINKS = [
  { to: '/farmers', label: 'For farmers' },
  { to: '/lenders', label: 'For lenders' },
  { to: '/admin', label: 'How we verify' },
];

export const SiteHeader = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Logo />
        <nav className={`site-nav ${open ? 'is-open' : ''}`} aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="site-actions">
          {user ? (
            <>
              <button className="btn btn-primary btn-sm" onClick={() => navigate(homePathFor(user.role))}>
                My dashboard
              </button>
              <LogoutButton className="btn btn-ghost btn-sm" />
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign in</Link>
              <Link to="/signup" className="btn btn-primary btn-sm">Get started</Link>
            </>
          )}
          <button className="site-menu" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
};

export const SiteFooter = () => (
  <footer className="site-footer">
    <div className="site-footer-inner">
      <div className="site-footer-brand">
        <Logo tone="light" />
        <p>Fair, transparent loans from people to the farmers who feed them.</p>
      </div>
      <div className="site-footer-cols">
        <div>
          <div className="site-footer-head">Borrow</div>
          <Link to="/farmers">How it works for farmers</Link>
          <Link to="/signup?role=Farmer">Apply as a farmer</Link>
        </div>
        <div>
          <div className="site-footer-head">Lend</div>
          <Link to="/lenders">How lending works</Link>
          <Link to="/signup?role=Lender">Open a lender account</Link>
        </div>
        <div>
          <div className="site-footer-head">Trust</div>
          <Link to="/admin">How we verify</Link>
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
    <div className="site-footer-base">
      © {new Date().getFullYear()} FarmFi · A working model. Payments are simulated and no real money moves.
    </div>
  </footer>
);

export default function PublicLayout({ children, bare = false }) {
  return (
    <div className="site">
      <SiteHeader />
      <main>{children}</main>
      {!bare && <SiteFooter />}
    </div>
  );
}
