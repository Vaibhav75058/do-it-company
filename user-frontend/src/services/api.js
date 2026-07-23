import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || `http://${window.location.hostname}:5000/api`,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to append authorization token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('doit_user_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- Auth Endpoints ---
export const loginUser = async (email, password) => {
  const response = await api.post('/auth/user/login', { email, password });
  return response.data;
};

export const signupUser = async (formData) => {
  const response = await api.post('/auth/user/signup', formData);
  return response.data;
};

// --- Category & Service Endpoints ---
export const fetchCategories = async () => {
  const response = await api.get('/categories');
  return response.data;
};

export const fetchMostBookedServices = async (limit = 4) => {
  const response = await api.get(`/services/top/most-booked?limit=${limit}`);
  return response.data;
};

export const fetchServicesByCategory = async (categoryId, page = 1, limit = 20) => {
  const response = await api.get(`/services?category=${categoryId}&page=${page}&limit=${limit}`);
  return response.data;
};

export const fetchServiceById = async (serviceId) => {
  const response = await api.get(`/services/${serviceId}`);
  return response.data;
};

// --- Vendor Endpoints ---
export const fetchNearbyVendors = async (lng, lat, serviceId, maxDistance = 10000) => {
  let url = `/vendors/nearby?lng=${lng}&lat=${lat}&maxDistance=${maxDistance}`;
  if (serviceId) {
    url += `&serviceId=${serviceId}`;
  }
  const response = await api.get(url);
  return response.data;
};

export const fetchVendorById = async (vendorId) => {
  const response = await api.get(`/vendors/${vendorId}`);
  return { success: true, data: response.data.data };
};

// --- User Profile Endpoints ---
export const fetchUserProfile = async () => {
  // Let's call /api/auth/me or similar, but since we retrieve profile on login, 
  // we can get the profile from database. Let's make sure we have a profile route on backend,
  // or return profile from local storage.
  // Wait, let's create a profile fetching route on the backend! In Phase 2, we built login/signup. We didn't build GET /profile yet.
  // But wait, the User model has `addresses` that can be updated. We can implement profile updates in Phase 4.
  // Let's check: We need a backend API to add/update user profile addresses!
  // Let's implement `/api/auth/user/profile` and `/api/auth/user/address` endpoints in our controller if needed.
  // Wait, we can implement address adding directly in the user controller and route!
  // Let's add that to api.js as:
  const response = await api.get('/auth/user/profile');
  return response.data;
};

export const addUserAddress = async (addressData) => {
  const response = await api.post('/auth/user/address', addressData);
  return response.data;
};

export const deleteUserAddress = async (addressId) => {
  const response = await api.delete(`/auth/user/address/${addressId}`);
  return response.data;
};

// --- Booking Endpoints ---
export const createBookingRequest = async (bookingData) => {
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

export const fetchUserBookings = async () => {
  const response = await api.get('/bookings');
  return response.data;
};

export const cancelBookingRequest = async (bookingId) => {
  const response = await api.put(`/bookings/${bookingId}/cancel`);
  return response.data;
};

// --- Review Endpoints (will be fully integrated in subsequent phases) ---
export const submitReview = async (reviewData) => {
  // Endpoint: /api/reviews
  const response = await api.post('/reviews', reviewData);
  return response.data;
};

export const fetchVendorReviews = async (vendorId) => {
  const response = await api.get(`/reviews/vendor/${vendorId}`);
  return response.data;
};

export default api;
// ==========================================
// Payment APIs (Phase 8)
// ==========================================

export const createRazorpayOrder = async (bookingId) => {
  try {
    const res = await api.post('/payments/create-order', { bookingId });
    return res.data;
  } catch (error) {
    throw error;
  }
};

export const verifyRazorpayPayment = async (paymentData) => {
  try {
    const res = await api.post('/payments/verify', paymentData);
    return res.data;
  } catch (error) {
    throw error;
  }
};

export const submitContactMessage = async (contactData) => {
  try {
    const res = await api.post('/contact', contactData);
    return res.data;
  } catch (error) {
    throw error;
  }
};

// ==========================================
// Messaging APIs
// ==========================================
export const getMessages = async (bookingId) => {
  const response = await api.get(`/messages/${bookingId}`);
  return response.data;
};
