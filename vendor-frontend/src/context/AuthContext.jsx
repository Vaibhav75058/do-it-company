import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginVendor, signupVendor, fetchVendorProfile, updateVendorProfile, updateVendorServices, submitVendorKYC } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [vendor, setVendor] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('doit_vendor_token'));
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadVendor = async () => {
      if (token) {
        try {
          const res = await fetchVendorProfile();
          if (res.success) {
            setVendor(res.data);
            setIsAuthenticated(true);
          } else {
            logout();
          }
        } catch (err) {
          console.error('Failed to load partner profile:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    loadVendor();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const data = await loginVendor(email, password);
      if (data.success) {
        localStorage.setItem('doit_vendor_token', data.token);
        localStorage.setItem('doit_vendor_profile', JSON.stringify(data.profile));
        setToken(data.token);
        setVendor(data.profile);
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
      const data = await signupVendor(formData);
      if (data.success) {
        localStorage.setItem('doit_vendor_token', data.token);
        localStorage.setItem('doit_vendor_profile', JSON.stringify(data.profile));
        setToken(data.token);
        setVendor(data.profile);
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
    localStorage.removeItem('doit_vendor_token');
    localStorage.removeItem('doit_vendor_profile');
    setToken(null);
    setVendor(null);
    setIsAuthenticated(false);
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await updateVendorProfile(profileData);
      if (res.success) {
        setVendor(res.data);
        return { success: true };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to update profile.' };
    }
  };

  const saveServices = async (services) => {
    try {
      const res = await updateVendorServices(services);
      if (res.success) {
        // Refetch profile to get populated services
        const profileRes = await fetchVendorProfile();
        if (profileRes.success) {
          setVendor(profileRes.data);
        }
        return { success: true };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to update services.' };
    }
  };

  const verifyKYC = async (kycData) => {
    try {
      const res = await submitVendorKYC(kycData);
      if (res.success) {
        setVendor(res.data);
        return { success: true };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'KYC submission failed.' };
    }
  };

  const refreshProfile = async () => {
    try {
      const res = await fetchVendorProfile();
      if (res.success) {
        setVendor(res.data);
      }
    } catch (err) {
      console.error('Refresh partner profile error:', err.message);
    }
  };

  return (
    <AuthContext.Provider value={{ vendor, token, isAuthenticated, loading, error, login, signup, logout, updateProfile, saveServices, verifyKYC, refreshProfile }}>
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
