import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import API from '../api/api';
import '../StyleSheets/UserDashboard.css';

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUserComplaints();
  }, []);

  const fetchUserComplaints = async () => {
    try {
      setLoading(true);
      const response = await API.get('/complaints');
      setComplaints(response.data.data.complaints);
    } catch (err) {
      console.error('Error fetching complaints:', err);
      setError('Failed to load your complaints. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved': return '#2ecc71';
      case 'in-progress': return '#f39c12';
      case 'pending': return '#3498db';
      case 'rejected': return '#e74c3c';
      default: return '#95a5a6';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#e74c3c';
      case 'medium': return '#f39c12';
      case 'low': return '#2ecc71';
      default: return '#95a5a6';
    }
  };

  return (
    <div className="user-dashboard">
      <header className="dashboard-header">
        <div>
          <h1>My Complaints</h1>
          <p>Welcome back, {user?.name || 'User'}!</p>
        </div>
        <button onClick={logout} className="logout-btn">
          Logout
        </button>
      </header>

      <div className="dashboard-content">
        {loading ? (
          <div className="loading">Loading your complaints...</div>
        ) : error ? (
          <div className="error">
            {error}
            <button onClick={fetchUserComplaints} className="retry-btn">Retry</button>
          </div>
        ) : (
          <>
            <div className="stats-cards">
              <div className="stat-card">
                <h3>Total Complaints</h3>
                <p className="count">{complaints.length}</p>
              </div>
              <div className="stat-card">
                <h3>Resolved</h3>
                <p className="count">{complaints.filter(c => c.status === 'resolved').length}</p>
              </div>
              <div className="stat-card">
                <h3>In Progress</h3>
                <p className="count">{complaints.filter(c => c.status === 'in-progress').length}</p>
              </div>
              <div className="stat-card">
                <h3>Pending</h3>
                <p className="count">{complaints.filter(c => c.status === 'pending').length}</p>
              </div>
            </div>

            <div className="complaints-section">
              <h2>Your Complaints</h2>
              {complaints.length === 0 ? (
                <div className="no-complaints">
                  <p>You haven't submitted any complaints yet.</p>
                  <a href="/submit-complaint" className="submit-btn">Submit Your First Complaint</a>
                </div>
              ) : (
                <div className="complaints-list">
                  {complaints.map((complaint) => (
                    <div key={complaint._id} className="complaint-card">
                      <div className="complaint-header">
                        <h3>{complaint.title}</h3>
                        <div className="complaint-badges">
                          <span 
                            className="status-badge"
                            style={{ backgroundColor: getStatusColor(complaint.status) }}
                          >
                            {complaint.status}
                          </span>
                          <span 
                            className="priority-badge"
                            style={{ backgroundColor: getPriorityColor(complaint.priority) }}
                          >
                            {complaint.priority}
                          </span>
                        </div>
                      </div>
                      <p className="complaint-description">{complaint.description}</p>
                      <div className="complaint-meta">
                        <span className="category">{complaint.category}</span>
                        <span className="date">
                          {new Date(complaint.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
