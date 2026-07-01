import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async (username, password) => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000';
      const response = await axios.post(`${apiBase}/api/auth/login/`, { username, password });
      const { access, refresh, role, email, first_name, last_name } = response.data;
      
      localStorage.setItem('token', access);
      localStorage.setItem('refresh_token', refresh);
      
      const userData = { username, role, email, first_name, last_name };
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (err) {
      if (err.response && err.response.data) {
        throw new Error(err.response.data.detail || 'Invalid username or password');
      }
      throw new Error('Connection failed. Please check if backend is running.');
    }
  };

  const logout = async () => {
    const refresh = localStorage.getItem('refresh_token');
    const token = localStorage.getItem('token');
    if (refresh && token) {
      try {
        const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000';
        await axios.post(
          `${apiBase}/api/auth/logout/`, 
          { refresh },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch (e) {
        console.error("Logout API failed, proceeding with local cleanup", e);
      }
    }
    localStorage.clear();
    setUser(null);
  };

  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('token');
      const cachedUser = localStorage.getItem('user');
      
      if (token && cachedUser) {
        try {
          setUser(JSON.parse(cachedUser));
          const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8000';
          const res = await axios.get(`${apiBase}/api/auth/me/`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setUser(res.data);
          localStorage.setItem('user', JSON.stringify(res.data));
        } catch (err) {
          console.error("Session verification failed, resetting credentials", err);
          localStorage.clear();
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkAuthStatus();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
