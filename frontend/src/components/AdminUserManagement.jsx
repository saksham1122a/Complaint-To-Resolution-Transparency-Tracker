import React, { useState, useEffect } from 'react';
import { useAuth } from '../AuthContext';
import API from '../api/api';
import '../StyleSheets/AdminUserManagement.css';

const AdminUserManagement = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateAdmin, setShowCreateAdmin] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [isCreating, setIsCreating] = useState(false);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalAdmins: 0,
    totalRegularUsers: 0
  });

  useEffect(() => {
    fetchUsers();
    fetchStats();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await API.get('/admin/users');
      setUsers(response.data.data.users);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Failed to load users. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await API.get('/admin/users/stats');
      setStats(response.data.data.stats);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setIsCreating(true);

    try {
      await API.post('/admin/users', newAdmin);
      setNewAdmin({ name: '', email: '', password: '' });
      setShowCreateAdmin(false);
      fetchUsers();
      fetchStats();
    } catch (err) {
      console.error('Error creating admin:', err);
      setError('Failed to create admin. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await API.patch(`/admin/users/${userId}/role`, { role: newRole });
      fetchUsers();
      fetchStats();
    } catch (err) {
      console.error('Error updating role:', err);
      setError('Failed to update user role. Please try again.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await API.delete(`/admin/users/${userId}`);
        fetchUsers();
        fetchStats();
      } catch (err) {
        console.error('Error deleting user:', err);
        setError('Failed to delete user. Please try again.');
      }
    }
  };

  const getRoleBadgeClass = (role) => {
    return role === 'admin' ? 'role-admin' : 'role-user';
  };

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="admin-user-management">
      <div className="admin-header">
        <h1>User Management</h1>
        <button 
          className="create-admin-btn"
          onClick={() => setShowCreateAdmin(true)}
        >
          Create New Admin
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError('')} className="close-error">×</button>
        </div>
      )}

      <div className="stats-cards">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="count">{stats.totalUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Admins</h3>
          <p className="count">{stats.totalAdmins}</p>
        </div>
        <div className="stat-card">
          <h3>Regular Users</h3>
          <p className="count">{stats.totalRegularUsers}</p>
        </div>
      </div>

      {showCreateAdmin && (
        <div className="create-admin-modal">
          <div className="modal-content">
            <h2>Create New Admin</h2>
            <form onSubmit={handleCreateAdmin}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={newAdmin.name}
                  onChange={(e) => setNewAdmin({...newAdmin, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={newAdmin.email}
                  onChange={(e) => setNewAdmin({...newAdmin, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={newAdmin.password}
                  onChange={(e) => setNewAdmin({...newAdmin, password: e.target.value})}
                  required
                  minLength="8"
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowCreateAdmin(false)}>
                  Cancel
                </button>
                <button type="submit" disabled={isCreating}>
                  {isCreating ? 'Creating...' : 'Create Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`role-badge ${getRoleBadgeClass(user.role)}`}>
                    {user.role}
                  </span>
                </td>
                <td className="actions">
                  {user.email !== 'sakshamnnda01@gmail.com' && (
                    <>
                      <button
                        className={`role-btn ${user.role === 'admin' ? 'demote' : 'promote'}`}
                        onClick={() => handleRoleChange(user._id, user.role === 'admin' ? 'user' : 'admin')}
                      >
                        {user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => handleDeleteUser(user._id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                  {user.email === 'sakshamnnda01@gmail.com' && (
                    <span className="default-admin">Default Admin</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUserManagement;
