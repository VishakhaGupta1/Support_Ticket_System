import React, { useState, useEffect } from 'react';
import api from '../services/api';

const CATEGORIES = ['all', 'billing', 'technical', 'account', 'general'];
const PRIORITIES = ['all', 'low', 'medium', 'high', 'critical'];
const STATUSES = ['all', 'open', 'in_progress', 'resolved', 'closed'];

function TicketList({ tickets: initialTickets, loading, onTicketUpdated, onTicketsFetched }) {
  const [tickets, setTickets] = useState(initialTickets || []);
  const [filters, setFilters] = useState({
    category: 'all',
    priority: 'all',
    status: 'all',
    search: ''
  });
  const [updatingTicketId, setUpdatingTicketId] = useState(null);

  // Simple initial API call with cache busting
  useEffect(() => {
    const fetchInitialTickets = async () => {
      try {
        const timestamp = new Date().getTime();
        const response = await api.get(`/tickets/?_t=${timestamp}`);
        setTickets(response.data.results || response.data);
        onTicketsFetched(response.data.results || response.data);
      } catch (err) {
        console.error('Error fetching initial tickets:', err);
      }
    };
    
    fetchInitialTickets();
  }, []);

  const handleFilterChange = (filterName, value) => {
    const newFilters = { ...filters, [filterName]: value };
    setFilters(newFilters);
    fetchFilteredTickets(newFilters);
  };

  const fetchFilteredTickets = async (currentFilters) => {
    try {
      const params = new URLSearchParams();
      
      if (currentFilters.category !== 'all') {
        params.append('category', currentFilters.category);
      }
      if (currentFilters.priority !== 'all') {
        params.append('priority', currentFilters.priority);
      }
      if (currentFilters.status !== 'all') {
        params.append('status', currentFilters.status);
      }
      if (currentFilters.search.trim()) {
        params.append('search', currentFilters.search.trim());
      }

      const response = await api.get(`/tickets/?${params.toString()}`);
      if (response.status === 200 && response.data) {
        onTicketsFetched(response.data.results || response.data);
      } else {
        console.error('API Error Response:', response.status, response.data);
      }
    } catch (err) {
      console.error('Error fetching filtered tickets:', err);
    }
  };

  const handleStatusChange = async (ticketId, newStatus) => {
    setUpdatingTicketId(ticketId);
    try {
      const response = await api.patch(`/tickets/${ticketId}/`, {
        status: newStatus
      });
      if (response.status === 200 && response.data) {
        onTicketUpdated(response.data);
      } else {
        const errorMsg = response.data?.detail || response.data?.message || `HTTP ${response.status}`;
        console.error(`Failed to update ticket: ${errorMsg}`);
        console.error('API Error Response:', response.status, response.data);
      }
    } catch (err) {
      console.error('Error updating ticket:', err);
    } finally {
      setUpdatingTicketId(null);
    }
  };

  const truncateText = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getNextStatus = (currentStatus) => {
    const statusFlow = {
      'open': 'in_progress',
      'in_progress': 'resolved',
      'resolved': 'closed',
      'closed': 'open'
    };
    return statusFlow[currentStatus] || 'open';
  };

  if (loading) {
    return <div className="loading">Loading tickets...</div>;
  }

  return (
    <div className="card">
      <h2>Tickets ({tickets.length})</h2>
      
      <div className="filters">
        <div className="form-group">
          <label>Search</label>
          <input
            type="text"
            placeholder="Search tickets..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>
        
        <div className="form-group">
          <label>Category</label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
          >
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </div>
        
        <div className="form-group">
          <label>Priority</label>
          <select
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
          >
            {PRIORITIES.map(priority => (
              <option key={priority} value={priority}>
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>
        </div>
        
        <div className="form-group">
          <label>Status</label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            {STATUSES.map(status => (
              <option key={status} value={status}>
                {status.replace('_', ' ').charAt(0).toUpperCase() + status.replace('_', ' ').slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {tickets.length === 0 ? (
        <div className="loading">No tickets found matching your criteria.</div>
      ) : (
        <div className="ticket-list">
          {tickets.map(ticket => (
            <div key={ticket.id} className="ticket-item">
              <div className="ticket-header">
                <div className="ticket-title">{ticket.title}</div>
                <div className="ticket-meta">
                  <span className={`badge badge-${ticket.priority}`}>
                    {ticket.priority}
                  </span>
                  <span className={`badge badge-${ticket.category}`}>
                    {ticket.category}
                  </span>
                  <span className={`badge badge-${ticket.status}`}>
                    {ticket.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
              
              <div className="ticket-description">
                {truncateText(ticket.description)}
              </div>
              
              <div className="ticket-footer">
                <small className="ticket-date">
                  {formatDate(ticket.created_at)}
                </small>
                
                <button
                  className={`btn btn-secondary btn-sm`}
                  onClick={() => handleStatusChange(ticket.id, getNextStatus(ticket.status))}
                  disabled={updatingTicketId === ticket.id}
                >
                  {updatingTicketId === ticket.id ? 'Updating...' : 
                   `Mark as ${getNextStatus(ticket.status).replace('_', ' ')}`}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TicketList;
