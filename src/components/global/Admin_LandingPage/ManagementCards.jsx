const ManagementCards = () => {
    const cards = [
      {
        icon: '👥',
        title: 'User Management',
        description: 'Manage user accounts, permissions, and roles',
        items: ['Add users', 'Create new accounts', 'Modify permissions'],
        btnText: 'Manage Users',
        btnClass: 'primary'
      },
      {
        icon: '📄',
        title: 'Content Management',
        description: 'Create and organize content and resources',
        items: ['Edit posts', 'Manage media library', 'Update resources'],
        btnText: 'Manage Content',
        btnClass: 'primary'
      },
      {
        icon: '⚙️',
        title: 'System Settings',
        description: 'Configure system preferences and global settings',
        items: ['General options', 'Email templates', 'Security options'],
        btnText: 'Configure Settings',
        btnClass: 'primary'
      }
    ];
  
    return (
      <div className="management-cards-grid">
        {cards.map((card, index) => (
          <div key={index} className="management-card">
            <div className="card-header">
              <span className="card-icon">{card.icon}</span>
              <h3 className="card-title">{card.title}</h3>
            </div>
            <p className="card-description">{card.description}</p>
            <ul className="card-list">
              {card.items.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
            <button className={`card-btn ${card.btnClass}`}>{card.btnText}</button>
          </div>
        ))}
      </div>
    );
  };

export default ManagementCards;