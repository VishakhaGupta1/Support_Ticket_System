import React, { useState, useEffect } from 'react';
import api from './services/api';
import TicketForm from './components/TicketForm';
import TicketList from './components/TicketList';
import StatsDashboard from './components/StatsDashboard';
import './App.css';

function App() {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTickets = async () => {
    try {
      const response = await api.get('/tickets/');
      setTickets(response.data.results || response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching tickets:', err);
      setError('Failed to fetch tickets');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await api.get('/tickets/stats/');
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  useEffect(() => {
    fetchTickets();
    fetchStats();
  }, []);

  const handleTicketCreated = (newTicket) => {
    setTickets(prev => [...prev, newTicket]);
    fetchStats();
  };

  const handleTicketUpdated = (updatedTicket) => {
    setTickets(prev => 
      prev.map(ticket => 
        ticket.id === updatedTicket.id ? updatedTicket : ticket
      )
    );
    fetchStats();
  };

  return (
    <div className="App">
      <header className="header">
        <div className="container">
          <h1>Support Ticket System</h1>
        </div>
      </header>

      <main className="container">
        {error && <div className="error">{error}</div>}
        {loading && <div className="loading">Loading...</div>}

        <div className="dashboard-grid">
          <div className="dashboard-section">
            <TicketForm onTicketCreated={handleTicketCreated} />
          </div>

          <div className="dashboard-section">
            <StatsDashboard stats={stats} loading={!stats} />
          </div>
        </div>

        <div className="dashboard-section">
          <TicketList 
            tickets={tickets} 
            loading={loading}
            onTicketUpdated={handleTicketUpdated}
            onTicketsFetched={setTickets}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
