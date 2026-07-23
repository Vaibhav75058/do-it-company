import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to append authorization token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('doit_vendor_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Auth Endpoints ---
export const loginVendor = async (email, password) => {
  const response = await api.post('/auth/vendor/login', { email, password });
  return response.data;
};

export const signupVendor = async (formData) => {
  const response = await api.post('/auth/vendor/signup', formData);
  return response.data;
};

// --- Vendor Profile, Services, & KYC Endpoints ---
export const fetchVendorProfile = async () => {
  const response = await api.get('/auth/vendor/profile');
  return response.data;
};

export const updateVendorProfile = async (profileData) => {
  const response = await api.put('/auth/vendor/profile', profileData);
  return response.data;
};

export const updateVendorServices = async (services) => {
  const response = await api.put('/auth/vendor/services', { services });
  return response.data;
};

export const submitVendorKYC = async (kycData) => {
  const response = await api.put('/auth/vendor/kyc', kycData);
  return response.data;
};

export const uploadFileRequest = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

// --- Category & Service Queries (For Config Panel) ---
export const fetchCategories = async () => {
  const response = await api.get('/categories');
  return response.data;
};

export const fetchServices = async () => {
  // Fetch all services without pagination constraints for checklists
  const response = await api.get('/services?limit=100');
  return response.data;
};

// --- Bookings Endpoints ---
export const fetchVendorBookings = async () => {
  const response = await api.get('/bookings');
  return response.data;
};

export const acceptBookingRequest = async (bookingId) => {
  const response = await api.put(`/bookings/${bookingId}/accept`);
  return response.data;
};

export const rejectBookingRequest = async (bookingId) => {
  const response = await api.put(`/bookings/${bookingId}/reject`);
  return response.data;
};

export const updateBookingJobStatus = async (bookingId, status) => {
  const response = await api.put(`/bookings/${bookingId}/status`, { status });
  return response.data;
};

export const markBookingAsPaid = async (bookingId) => {
  const response = await api.put(`/bookings/${bookingId}/mark-paid`);
  return response.data;
};

export const generateOtp = async (bookingId, type) => {
  const response = await api.post(`/bookings/${bookingId}/otp/generate`, { type });
  return response.data;
};

export const verifyOtp = async (bookingId, type, otp) => {
  const response = await api.post(`/bookings/${bookingId}/otp/verify`, { type, otp });
  return response.data;
};

// ==========================================
// Messaging APIs
// ==========================================
export const getMessages = async (bookingId) => {
  const response = await api.get(`/messages/${bookingId}`);
  return response.data;
};

export default api;
