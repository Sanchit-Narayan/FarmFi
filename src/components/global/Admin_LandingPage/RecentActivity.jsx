const RecentActivity = () => {
    const activities = [
      {
        icon: '👤',
        title: 'New user registered',
        description: 'John Smith created a new account',
        time: '2 hours ago',
        bgColor: '#dbeafe'
      },
      {
        icon: '📄',
        title: 'Content updated',
        description: 'Homepage content was modified',
        time: '5 hours ago',
        bgColor: '#dcfce7'
      },
      {
        icon: '⚠️',
        title: 'Security alert',
        description: 'Multiple failed login attempts detected',
        time: '1 day ago',
        bgColor: '#fee2e2'
      }
    ];
  
    return (
      <div className="recent-activity-section">
        <h3 className="section-title">Recent Activity</h3>
        <div className="activity-list">
          {activities.map((activity, index) => (
            <div key={index} className="activity-item">
              <div className="activity-icon" style={{ backgroundColor: activity.bgColor }}>
                {activity.icon}
              </div>
              <div className="activity-content">
                <div className="activity-title">{activity.title}</div>
                <div className="activity-description">{activity.description}</div>
                <div className="activity-time">{activity.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

export default RecentActivity;