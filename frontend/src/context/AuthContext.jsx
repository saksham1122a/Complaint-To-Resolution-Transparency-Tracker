// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/api';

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

  // Check if token exists on load
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        setAuthHeader(token);
        try {
          const { data } = await API.get('/auth/me');
          setUser(data.user);
        } catch (err) {
          console.error('Auth check failed:', err);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await API.post('/auth/login', { email, password });
      console.log('Login response:', response.data);
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        setAuthHeader(response.data.token);
        setUser(response.data.data.user);
      }
      
      return { 
        success: true, 
        data: response.data,
        user: response.data.data.user
      };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  // Add the signup function
  const signup = async (name, email, password, passwordConfirm) => {
    try {
      const response = await API.post('/auth/signup', { 
        name, 
        email, 
        password, 
        passwordConfirm 
      });
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        setAuthHeader(response.data.token);
        setUser(response.data.data.user);
        return { 
          success: true, 
          user: response.data.data.user 
        };
      }
      return { 
        success: false, 
        message: response.data.message || 'Signup failed' 
      };
    } catch (err) {
      console.error('Signup error:', err);
      return { 
        success: false, 
        message: err.response?.data?.message || 'Signup failed. Please try again.' 
      };
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await API.post('/auth/logout');
    } catch (err) {
      console.error('Logout error:', err);
    }
    localStorage.removeItem('token');
    setAuthHeader(null);
    setUser(null);
  };

  // Admin check function
  const isAdmin = () => user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      login, 
      signup, 
      logout, 
      isAdmin 
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);