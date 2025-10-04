const QuickActions = () => {
    return (
      <div className="quick-actions-section">
        <h3 className="section-title">Quick Actions</h3>
        <div className="quick-actions-grid">
          <button className="quick-action-btn primary">Create New User</button>
          <button className="quick-action-btn secondary">View Reports</button>
          <button className="quick-action-btn tertiary">System Settings</button>
        </div>
      </div>
    );
  };

export default QuickActions;