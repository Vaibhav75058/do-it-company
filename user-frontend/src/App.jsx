import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';
import Footer from './components/Footer';
import BrandLoader from './components/BrandLoader';
import { useAuth } from './context/AuthContext';
import { subscribeUserToPush } from './utils/push';
import GlobalNotificationListener from './components/GlobalNotificationListener';

// Import Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import VendorListing from './pages/VendorListing';
import BookingForm from './pages/BookingForm';
import MyBookings from './pages/MyBookings';
import Profile from './pages/Profile';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import TermsPage from './pages/TermsPage';
import PrivacyPage from './pages/PrivacyPage';
import ReviewsPage from './pages/ReviewsPage';

const ScrollManager = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const AppContent = () => {
  const [initialLoading, setInitialLoading] = useState(true);
  const { pathname } = useLocation();
  const hideFooter = pathname === '/login' || pathname === '/signup';

  useEffect(() => {
    const timer = setTimeout(() => {
      setInitialLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const { isAuthenticated } = useAuth();
  
  useEffect(() => {
    if (isAuthenticated) {
      subscribeUserToPush('user');
    }
  }, [isAuthenticated]);

  return (
    <div className="flex flex-col min-h-screen relative">
      <AnimatePresence>
        {initialLoading && (
          <motion.div
            key="brand-loader-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="fixed inset-0 z-[99999]"
          >
            <BrandLoader fullScreen={true} />
          </motion.div>
        )}
      </AnimatePresence>
      <ScrollManager />
      <div className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/vendors" element={<VendorListing />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />

          {/* Protected Routes */}
          <Route 
            path="/booking/:vendorId/:serviceId" 
            element={
              <ProtectedRoute>
                <BookingForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/my-bookings" 
            element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </div>
      {!hideFooter && <Footer />}
    </div>
  );
};

import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SocketProvider>
          <Router>
            <GlobalNotificationListener />
            <AppContent />
          </Router>
        </SocketProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
