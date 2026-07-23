import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UsersManager from './pages/UsersManager';
import VendorsManager from './pages/VendorsManager';
import KYCQueue from './pages/KYCQueue';
import BookingsManager from './pages/BookingsManager';
import CategoryCRUD from './pages/CategoryCRUD';
import ServiceCRUD from './pages/ServiceCRUD';
import VendorsWallet from './pages/VendorsWallet';
import VendorDetail from './pages/VendorDetail';
import CommissionReport from './pages/CommissionReport';
import ContactMessages from './pages/ContactMessages';

import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SocketProvider>
          <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute><UsersManager /></ProtectedRoute>} />
            <Route path="/vendors" element={<ProtectedRoute><VendorsManager /></ProtectedRoute>} />
            <Route path="/vendors/:id" element={<ProtectedRoute><VendorDetail /></ProtectedRoute>} />
            <Route path="/commission" element={<ProtectedRoute><CommissionReport /></ProtectedRoute>} />
            <Route path="/kyc" element={<ProtectedRoute><KYCQueue /></ProtectedRoute>} />
            <Route path="/bookings" element={<ProtectedRoute><BookingsManager /></ProtectedRoute>} />
            <Route path="/categories" element={<ProtectedRoute><CategoryCRUD /></ProtectedRoute>} />
            <Route path="/services" element={<ProtectedRoute><ServiceCRUD /></ProtectedRoute>} />
            <Route path="/wallets" element={<ProtectedRoute><VendorsWallet /></ProtectedRoute>} />
            <Route path="/contacts" element={<ProtectedRoute><ContactMessages /></ProtectedRoute>} />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
