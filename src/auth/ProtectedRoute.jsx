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
      <div style={{ padding: '4rem', textAlign: 'center', color: '#6b7280' }}>
        Loading…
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
