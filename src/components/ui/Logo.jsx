import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';

// FarmFi wordmark. `tone="light"` for dark backgrounds.
export default function Logo({ to = '/', tone = 'dark' }) {
  return (
    <Link to={to} className={`logo logo-${tone}`} aria-label="FarmFi home">
      <span className="logo-mark" aria-hidden="true">
        <Sprout size={18} strokeWidth={2.4} />
      </span>
      <span className="logo-word">
        Farm<span>Fi</span>
      </span>
    </Link>
  );
}
