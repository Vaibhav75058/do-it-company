import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if token exists in localStorage
    const token = localStorage.getItem('doit_admin_token');
    const storedProfile = localStorage.getItem('doit_admin_profile');

    if (token && storedProfile) {
      setAdmin(JSON.parse(storedProfile));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/admin/login', { email, password });
      if (response.data.success) {
        const { token, profile } = response.data;
        localStorage.setItem('doit_admin_token', token);
        localStorage.setItem('doit_admin_profile', JSON.stringify(profile));
        setAdmin(profile);
        return { success: true };
      }
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Login failed' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('doit_admin_token');
    localStorage.removeItem('doit_admin_profile');
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
