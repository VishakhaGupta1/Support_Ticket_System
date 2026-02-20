import React from 'react';

function StatsDashboard({ stats, loading }) {
  if (loading) {
    return (
      <div className="card">
        <h2>Statistics</h2>
        <div className="loading">Loading statistics...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="card">
        <h2>Statistics</h2>
        <div className="error">Unable to load statistics</div>
      </div>
    );
  }

  const getPriorityColor = (priority) => {
    const colors = {
      low: '#27ae60',
      medium: '#f39c12',
      high: '#e67e22',
      critical: '#e74c3c'
    };
    return colors[priority] || '#95a5a6';
  };

  const getCategoryColor = (category) => {
    const colors = {
      billing: '#3498db',
      technical: '#9b59b6',
      account: '#1abc9c',
      general: '#95a5a6'
    };
    return colors[category] || '#95a5a6';
  };

  return (
    <div className="card">
      <h2>Statistics</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.total_tickets}</div>
          <div className="stat-label">Total Tickets</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-number">{stats.open_tickets}</div>
          <div className="stat-label">Open Tickets</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-number">{stats.avg_tickets_per_day}</div>
          <div className="stat-label">Avg Tickets/Day</div>
        </div>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h3>Priority Breakdown</h3>
        <div className="breakdown-grid">
          {Object.entries(stats.priority_breakdown).map(([priority, count]) => (
            <div key={priority} className="breakdown-item">
              <div 
                className="breakdown-bar"
                style={{
                  backgroundColor: getPriorityColor(priority),
                  width: `${(count / stats.total_tickets) * 100}%`
                }}
              />
              <div className="breakdown-label">
                <strong>{priority.charAt(0).toUpperCase() + priority.slice(1)}:</strong> {count}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '30px' }}>
        <h3>Category Breakdown</h3>
        <div className="breakdown-grid">
          {Object.entries(stats.category_breakdown).map(([category, count]) => (
            <div key={category} className="breakdown-item">
              <div 
                className="breakdown-bar"
                style={{
                  backgroundColor: getCategoryColor(category),
                  width: `${(count / stats.total_tickets) * 100}%`
                }}
              />
              <div className="breakdown-label">
                <strong>{category.charAt(0).toUpperCase() + category.slice(1)}:</strong> {count}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default StatsDashboard;
