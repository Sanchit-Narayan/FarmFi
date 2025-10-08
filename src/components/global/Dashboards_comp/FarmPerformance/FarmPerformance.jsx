import React from 'react';
import './FarmPerformance.css';

function FarmPerformance() {
  return (
    <section className="section">
      <div className="section-header">
        <h2>Farm Performance</h2>
        <span className="period-label">Last 12 months</span>
      </div>
      <div className="performance-placeholder">
        <p className="placeholder-text">Yield and income charts would appear here</p>
        <p className="placeholder-subtext">Showing farm productivity and financial data</p>
      </div>
    </section>
  );
}

export default FarmPerformance;