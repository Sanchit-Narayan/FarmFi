const SystemOverview = () => {
    const stats = [
      { value: '2,543', label: 'Registered Users', color: '#10b981' },
      { value: '186', label: 'Active Resources', color: '#10b981' },
      { value: '94%', label: 'System Uptime', color: '#10b981' },
      { value: '12', label: 'Pending Tasks', color: '#10b981' }
    ];
  
    return (
      <div className="system-overview-section">
        <h3 className="section-title">System Overview</h3>
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className="stat-card">
              <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

export default SystemOverview;