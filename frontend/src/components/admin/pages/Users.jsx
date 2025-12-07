// frontend/src/components/admin/pages/Users.jsx
import React, { useState, useContext, useEffect } from 'react';
import { 
  FiUserPlus, 
  FiEdit2, 
  FiTrash2, 
  FiChevronLeft, 
  FiChevronRight, 
  FiUserCheck, 
  FiUserX, 
  FiX 
} from 'react-icons/fi';
import './User.css';
import { AdminSearchContext } from '../../AdminLayout';
import { getUsers, updateUserStatus, deleteUser } from '../../../api/userApi';
import API from '../../../api/api';

const Users = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { globalSearch, setGlobalSearch } = useContext(AdminSearchContext);
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
    active: true
  });
  const [formErrors, setFormErrors] = useState({});
  const usersPerPage = 5;

  useEffect(() => {
    if (globalSearch !== searchTerm) {
      setSearchTerm(globalSearch);
    }
  }, [globalSearch]);

  useEffect(() => {
 const fetchUsers = async () => {
  try {
    setLoading(true);
    console.log('Fetching users...');
    const data = await getUsers();
    console.log('Users data received:', data);
    setUsers(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error('Failed to fetch users:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        headers: error.config?.headers
      }
    });
    setError(`Failed to load users: ${error.message}. Please check the console for more details.`);
    setUsers([]);
  } finally {
    setLoading(false);
  }
};
  fetchUsers();
}, []);

  const filteredUsers = Array.isArray(users) 
  ? users.filter(u => {
      const name = (u.name || '').toLowerCase();
      const email = (u.email || '').toLowerCase();
      const matchesSearch = name.includes(searchTerm.toLowerCase()) || 
                          email.includes(searchTerm.toLowerCase());
      const status = u.active ? 'active' : 'inactive';
      const matchesStatus = statusFilter === 'all' || status === statusFilter;
      const matchesRole = roleFilter === 'all' || 
                         (u.role || '').toLowerCase() === roleFilter.toLowerCase();
      return matchesSearch && matchesStatus && matchesRole;
    })
  : [];

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage) || 1;

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      setLoading(true);
      await updateUserStatus(userId, !currentStatus);
      setUsers(users.map(user => 
        user._id === userId ? { ...user, active: !currentStatus } : user
      ));
    } catch (error) {
      console.error('Failed to update user status', error);
      setError('Failed to update user status');
    } finally {
      setLoading(false);
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowAddUserModal(true);
    setNewUser({
      name: user.name,
      email: user.email,
      password: '',
      confirmPassword: '',
      role: user.role,
      active: user.active
    });
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }
    
    try {
      setLoading(true);
      await deleteUser(userId);
      setUsers(users.filter(user => user._id !== userId));
    } catch (error) {
      console.error('Failed to delete user', error);
      setError('Failed to delete user');
    } finally {
      setLoading(false);
      setShowDeleteConfirm(null);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!newUser.name.trim()) errors.name = 'Name is required';
    if (!newUser.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(newUser.email)) {
      errors.email = 'Email is invalid';
    }
    
    // Only validate password if it's a new user or password is being changed
    if (!editingUser) {
      if (!newUser.password) {
        errors.password = 'Password is required';
      } else if (newUser.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      }
      if (newUser.password !== newUser.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
      }
    } else if (newUser.password && newUser.password !== newUser.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    return errors;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewUser(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    
    try {
      setIsSubmitting(true);
      setError('');
      
      const userData = {
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        active: newUser.active
      };
      
      // Only include password if it's provided
      if (newUser.password) {
        userData.password = newUser.password;
        userData.passwordConfirm = newUser.confirmPassword;
      }
      
      let response;
      if (editingUser) {
        response = await API.patch(`/users/${editingUser._id}`, userData);
        setUsers(users.map(user => 
          user._id === editingUser._id ? { ...user, ...response.data.data } : user
        ));
        alert('User updated successfully!');
      } else {
        response = await API.post('/users', {
          ...userData,
          password: newUser.password,
          passwordConfirm: newUser.confirmPassword
        });
        setUsers(prevUsers => [response.data.data, ...prevUsers]);
        alert('User created successfully!');
      }
      
      // Reset form
      setNewUser({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'user',
        active: true
      });
      setFormErrors({});
      setShowAddUserModal(false);
      setEditingUser(null);
      
      // Refresh users
      const usersData = await getUsers();
      setUsers(usersData);
      
    } catch (error) {
      console.error('Failed to save user', error);
      const errorMessage = error.response?.data?.message || 
                         (editingUser ? 'Failed to update user' : 'Failed to create user');
      setError(errorMessage);
      alert(`Error: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    setShowAddUserModal(false);
    setEditingUser(null);
    setNewUser({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'user',
      active: true
    });
    setFormErrors({});
  };

  if (loading && users.length === 0) {
    return <div className="p-6">Loading users...</div>;
  }

  return (
    <div className="user-management-container">
      {error && (
        <div className="error-message">{error}</div>
      )}

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p>Manage system users and their permissions</p>
        </div>
        <button 
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setError('');
            setFormErrors({});
            setEditingUser(null);
            setShowAddUserModal(true);
          }}
          disabled={loading}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '0.5rem 1rem',
            backgroundColor: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '0.375rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1
          }}
        >
          <FiUserPlus style={{ marginRight: '0.5rem' }} />
          {loading ? 'Loading...' : 'Add New User'}
        </button>
      </div>

      {/* Filters and Search */}
      <div className="user-filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setGlobalSearch(e.target.value);
            }}
          />
        </div>
        
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="user-table-container">
        <div className="table-responsive">
          <table className="user-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Status</th>
                <th>Role</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {currentUsers.length > 0 ? (
                currentUsers.map((user) => {
                  const status = user.active ? 'active' : 'inactive';
                  const initials = (user.name || 'U').split(' ').map(s => s[0]).slice(0,2).join('').toUpperCase();
                  return (
                    <tr key={user._id}>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {initials}
                          </div>
                          <div className="user-details">
                            <div className="user-name">{user.name}</div>
                            <div className="user-email">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${status}`}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
                      </td>
                      <td>
                        <span className={`role-badge ${user.role || 'user'}`}>
                          {(user.role || 'user').charAt(0).toUpperCase() + (user.role || 'user').slice(1)}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            onClick={() => handleStatusToggle(user._id, user.active)}
                            className={`btn btn-icon ${status === 'active' ? 'btn-deactivate' : 'btn-activate'}`}
                            title={status === 'active' ? 'Deactivate User' : 'Activate User'}
                            disabled={loading}
                          >
                            {status === 'active' ? <FiUserX /> : <FiUserCheck />}
                          </button>
                          <button 
                            onClick={() => handleEditUser(user)}
                            className="btn btn-icon btn-edit"
                            title="Edit User"
                            disabled={loading}
                          >
                            <FiEdit2 />
                          </button>
                          <button 
                            onClick={() => handleDeleteUser(user._id)}
                            className="btn btn-icon btn-delete"
                            title="Delete User"
                            disabled={loading}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="no-results">
                    {loading ? 'Loading...' : 'No users found matching your criteria.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredUsers.length > usersPerPage && (
          <div className="pagination">
            <div className="pagination-info">
              Showing <span>{indexOfFirstUser + 1}</span> to{' '}
              <span>{Math.min(indexOfLastUser, filteredUsers.length)}</span> of{' '}
              <span>{filteredUsers.length}</span> users
            </div>
            <div className="pagination-buttons">
              <button
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                <FiChevronLeft className="double-arrow" />
              </button>
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                <FiChevronLeft />
              </button>
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`pagination-btn ${currentPage === pageNum ? 'active' : ''}`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              
              <button
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                <FiChevronRight />
              </button>
              <button
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                <FiChevronRight className="double-arrow" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit User Modal */}
      {showAddUserModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? 'Edit User' : 'Add New User'}</h2>
              <button 
                className="close-btn"
                onClick={closeModal}
                disabled={isSubmitting}
              >
                <FiX />
              </button>
            </div>
            
            <form onSubmit={handleAddUser}>
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={newUser.name}
                  onChange={handleInputChange}
                  className={formErrors.name ? 'error' : ''}
                  disabled={isSubmitting}
                />
                {formErrors.name && <span className="error-message">{formErrors.name}</span>}
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={newUser.email}
                  onChange={handleInputChange}
                  className={formErrors.email ? 'error' : ''}
                  disabled={isSubmitting || !!editingUser}
                />
                {formErrors.email && <span className="error-message">{formErrors.email}</span>}
              </div>
              
              <div className="form-group">
                <label>Password {editingUser && '(leave blank to keep current)'}</label>
                <input
                  type="password"
                  name="password"
                  value={newUser.password}
                  onChange={handleInputChange}
                  className={formErrors.password ? 'error' : ''}
                  disabled={isSubmitting}
                  placeholder={editingUser ? '••••••••' : ''}
                />
                {formErrors.password && <span className="error-message">{formErrors.password}</span>}
              </div>
              
              <div className="form-group">
                <label>Confirm Password {editingUser && '(leave blank to keep current)'}</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={newUser.confirmPassword}
                  onChange={handleInputChange}
                  className={formErrors.confirmPassword ? 'error' : ''}
                  disabled={isSubmitting}
                  placeholder={editingUser ? '••••••••' : ''}
                />
                {formErrors.confirmPassword && (
                  <span className="error-message">{formErrors.confirmPassword}</span>
                )}
              </div>
              
              <div className="form-group">
                <label>Role</label>
                <select
                  name="role"
                  value={newUser.role}
                  onChange={handleInputChange}
                  disabled={isSubmitting}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="active"
                    checked={newUser.active}
                    onChange={handleInputChange}
                    disabled={isSubmitting}
                  />
                  <span>Active Account</span>
                </label>
              </div>
              
              <div className="form-actions">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting 
                    ? (editingUser ? 'Updating...' : 'Creating...')
                    : (editingUser ? 'Update User' : 'Create User')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;