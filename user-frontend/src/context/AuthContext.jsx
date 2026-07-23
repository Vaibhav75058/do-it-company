import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, signupUser, fetchUserProfile, addUserAddress } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('doit_user_token'));
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const res = await fetchUserProfile();
          if (res.success) {
            setUser(res.data);
            setIsAuthenticated(true);
          } else {
            logout();
          }
        } catch (err) {
          console.error('Failed to load user profile:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await loginUser(email, password);
      if (data.success) {
        localStorage.setItem('doit_user_token', data.token);
        localStorage.setItem('doit_user_profile', JSON.stringify(data.profile));
        setToken(data.token);
        setUser(data.profile); // Will trigger the profile fetch on mount anyway
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true };
      }
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.message || 'Login failed. Please check credentials.';
      setError(errMsg);
      return { success: false, message: errMsg };
    }
  };

  const signup = async (formData) => {
    setLoading(true);
    setError(null);
    try {
      const data = await signupUser(formData);
      if (data.success) {
        localStorage.setItem('doit_user_token', data.token);
        localStorage.setItem('doit_user_profile', JSON.stringify(data.profile));
        setToken(data.token);
        setUser(data.profile);
        setIsAuthenticated(true);
        setLoading(false);
        return { success: true };
      }
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || 'Registration failed.';
      setError(errMsg);
      return { success: false, message: errMsg };
    }
  };

  const logout = () => {
    localStorage.removeItem('doit_user_token');
    localStorage.removeItem('doit_user_profile');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
  };

  const addAddress = async (addressData) => {
    try {
      const res = await addUserAddress(addressData);
      if (res.success) {
        // Refetch profile to update addresses in AuthContext
        const profileRes = await fetchUserProfile();
        if (profileRes.success) {
          setUser(profileRes.data);
        }
        return { success: true };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to add address.' };
    }
  };

  const refreshProfile = async () => {
    try {
      const res = await fetchUserProfile();
      if (res.success) {
        setUser(res.data);
      }
    } catch (err) {
      console.error('Refresh profile error:', err.message);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, loading, error, login, signup, logout, addAddress, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
