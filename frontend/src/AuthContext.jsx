import React, { createContext, useState, useEffect, useContext } from 'react';
import API from './api/api';
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

   // Set Authorization header if token exists
  const setAuthHeader = (token) => {
    if (token) {
      API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete API.defaults.headers.common['Authorization'];
    }
  };

  // Initialize user from localStorage
 useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          setAuthHeader(token);
          const { data } = await API.get('/auth/me');
          setUser(data.user);
        } catch (error) {
          console.error('Auth check failed:', error);
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  // In AuthContext.jsx
const checkAuth = async () => {
  const token = localStorage.getItem('token');
  if (token) {
    try {
      const { data } = await API.get('/auth/me');
      setUser(data.user);
    } catch (error) {
      console.error('Auth check failed:', error);
      // Clear invalid token
      localStorage.removeItem('token');
      setUser(null);
    }
  }
  setLoading(false);
};

  const login = async (email, password) => {
    try {
      const { data } = await API.post('/auth/login', { email, password });
      if (data.token) {
        localStorage.setItem('token', data.token);
        setAuthHeader(data.token);
        setUser(data.user);
        return { success: true };
      }
      return { success: false, message: data.message || 'Login failed' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: error.response?.data?.message || 'Login failed' };
    }
  };

   const signup = async (name, email, password, passwordConfirm) => {
    try {
      const { data } = await API.post('/auth/signup', { name, email, password, passwordConfirm });
      if (data.token) {
        localStorage.setItem('token', data.token);
        setAuthHeader(data.token);
        setUser(data.user);
        return { success: true };
      }
      return { success: false, message: data.message || 'Signup failed' };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: error.response?.data?.message || 'Signup failed' };
    }
  };

  const logout = async () => {
    try {
      await API.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('token');
    setAuthHeader(null);
    setUser(null);
  };

 const isAdmin = () => user?.email === 'sakshamnnda01@gmail.com';

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
