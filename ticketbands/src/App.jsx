import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [tickets, setTickets] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Open',
    creator: ''
  });
  const [filter, setFilter] = useState({
    status: '',
    priority: '',
    search: ''
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchTickets();
  }, [filter]);

  const fetchTickets = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.status) params.append('status', filter.status);
      if (filter.priority) params.append('priority', filter.priority);
      if (filter.search) params.append('search', filter.search);

      const response = await axios.get(`http://localhost:5000/api/tickets?${params}`);
      setTickets(response.data);
    } catch (error) {
      console.error('Error fetching tickets:', error);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFilterChange = (e) => {
    setFilter({
      ...filter,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`http://localhost:5000/api/tickets/${editingId}`, formData);
        setEditingId(null);
      } else {
        await axios.post('http://localhost:5000/api/tickets', formData);
      }
      setFormData({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Open',
        creator: ''
      });
      fetchTickets();
    } catch (error) {
      console.error('Error saving ticket:', error);
    }
  };

  const handleEdit = (ticket) => {
    setFormData({
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority,
      status: ticket.status,
      creator: ticket.creator
    });
    setEditingId(ticket._id);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/tickets/${id}`);
      fetchTickets();
    } catch (error) {
      console.error('Error deleting ticket:', error);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      status: 'Open',
      creator: ''
    });
  };

  return (
    <div className="App">
      <div className="navbar">
        <div className="navbar-brand">Ticket Raising Platform</div>
      </div>

      <h2>{editingId ? 'Edit Ticket' : 'Create New Ticket'}</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Title:
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            required
          />
        </label>

        <label>
          Description:
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
          />
        </label>

        <label>
          Priority:
          <select
            name="priority"
            value={formData.priority}
            onChange={handleInputChange}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </label>

        <label>
          Status:
          <select
            name="status"
            value={formData.status}
            onChange={handleInputChange}
          >
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Closed">Closed</option>
          </select>
        </label>

        <label>
          Creator:
          <input
            type="text"
            name="creator"
            value={formData.creator}
            onChange={handleInputChange}
            required
          />
        </label>

        <button type="submit">{editingId ? 'Update Ticket' : 'Create Ticket'}</button>
        {editingId && <button type="button" onClick={cancelEdit}>Cancel</button>}
      </form>

      <h2>Filters & Search</h2>
      <form>
        <label>
          Status:
          <select name="status" value={filter.status} onChange={handleFilterChange}>
            <option value="">All</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Closed">Closed</option>
          </select>
        </label>

        <label>
          Priority:
          <select name="priority" value={filter.priority} onChange={handleFilterChange}>
            <option value="">All</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </label>

        <label htmlFor="search">
          Search:
          <input
            type="text"
            id="search"
            name="search"
            value={filter.search}
            onChange={handleFilterChange}
            placeholder="Search tickets..."
          />
        </label>
      </form>

      <h2>Ticket List</h2>
      <div className="card-container">
        {tickets.map((ticket) => (
          <div key={ticket._id} className="card">
            <div className="card-content">
              <strong>{ticket.title}</strong>
              <p>{ticket.description}</p>
              <small>Priority: {ticket.priority}</small>
              <br />
              <small>Status: {ticket.status}</small>
              <br />
              <small>Creator: {ticket.creator}</small>
              <br />
              <small>Created: {new Date(ticket.createdAt).toLocaleString()}</small>
              <div>
                <button onClick={() => handleEdit(ticket)}>Edit</button>
                <button onClick={() => handleDelete(ticket._id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;