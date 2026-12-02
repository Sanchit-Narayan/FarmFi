import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { homePathFor, useAuth } from './authContext';

/*
 * Only renders its children for a logged-in user whose role is in `roles`.
 * - Not logged in      -> /login (and back here after signing in)
 * - Logged in, wrong role -> that user's own dashboard
 */
export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="empty" style={{ minHeight: '60vh', justifyContent: 'center' }}>
        <div className="skeleton" style={{ width: 160, height: 12 }} />
        <span className="caption">Loading your account…</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathFor(user.role)} replace />;
  }

  return children;
}
