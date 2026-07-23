import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000/api`,
});

// Add a request interceptor to attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('doit_admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token expiry / unauthenticated errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Clear token and redirect to login if not already there
      localStorage.removeItem('doit_admin_token');
      localStorage.removeItem('doit_admin_profile');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Admin Endpoints
export const loginAdmin = async (email, password) => {
  const response = await api.post('/auth/admin/login', { email, password });
  return response.data;
};

export const fetchAdminStats = async () => {
  const response = await api.get('/admin/stats');
  return response.data;
};

export const fetchAdminUsers = async (page = 1) => {
  const response = await api.get(`/admin/users?page=${page}`);
  return response.data;
};

export const toggleUserBlock = async (id, isBlocked) => {
  const response = await api.put(`/admin/users/${id}/block`, { isBlocked });
  return response.data;
};

export const fetchAdminVendors = async (page = 1) => {
  const response = await api.get(`/admin/vendors?page=${page}`);
  return response.data;
};

export const toggleVendorBlock = async (id, isBlocked) => {
  const response = await api.put(`/admin/vendors/${id}/block`, { isBlocked });
  return response.data;
};

export const reviewVendorKYC = async (id, status, notes = '') => {
  const response = await api.put(`/admin/vendors/${id}/kyc`, { status, notes });
  return response.data;
};

export const fetchAdminBookings = async (page = 1) => {
  const response = await api.get(`/admin/bookings?page=${page}`);
  return response.data;
};

export const fetchAdminContactMessages = async () => {
  const response = await api.get('/contact/admin');
  return response.data;
};

export const markAdminContactMessageRead = async (id) => {
  const response = await api.patch(`/contact/admin/${id}/read`);
  return response.data;
};

export const deleteAdminContactMessage = async (id) => {
  const response = await api.delete(`/contact/admin/${id}`);
  return response.data;
};

export default api;
