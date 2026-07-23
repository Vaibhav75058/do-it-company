import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchVendorById, fetchServiceById, createBookingRequest, createRazorpayOrder, verifyRazorpayPayment } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MapPin, Calendar, Clock, ChevronLeft, CheckCircle, AlertCircle, Search, CreditCard, ShieldCheck, User, Phone, Home, Building } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import useIndianLocations from '../hooks/useIndianLocations';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp } from '../utils/animations';
import { playSound } from '../utils/audioNotification';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const locationIcon = L.divIcon({
  className: 'custom-location-marker',
  html: `<div style="background-color: #2563EB; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(37,99,235,0.4);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10]
});

const LocationPicker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });
  return position ? (
    <Marker 
      position={position} 
      draggable={true}
      icon={locationIcon}
      eventHandlers={{
        dragend: (e) => {
          setPosition(e.target.getLatLng());
        }
      }}
    />
  ) : null;
};

const BookingForm = () => {
  const { vendorId, serviceId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [vendor, setVendor] = useState(null);
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentStep, setCurrentStep] = useState(1); // 1: Location & Contact, 2: Schedule, 3: Payment

  // Form Contact & Address States
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [selectedAddressId, setSelectedAddressId] = useState('');

  // Schedule & Payment States
  const [bookingDate, setBookingDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('online');

  // Map & Search States
  const [position, setPosition] = useState(null); 
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isSearchingPincode, setIsSearchingPincode] = useState(false);
  const { getStates, getDistricts } = useIndianLocations();
  const mapRef = useRef();
  const defaultCenter = { lat: 28.6139, lng: 77.2090 };

  const slots = [
    { label: 'Morning', time: '09:00 AM - 12:00 PM', icon: '☀️' },
    { label: 'Afternoon', time: '12:00 PM - 03:00 PM', icon: '🌤' },
    { label: 'Evening', time: '03:00 PM - 06:00 PM', icon: '🌙' },
    { label: 'Night', time: '06:00 PM - 09:00 PM', icon: '🌌' }
  ];

  const isSlotAvailable = (slotTimeStr, selectedDateStr) => {
    if (!selectedDateStr) return false;
    const todayStr = new Date().toISOString().split('T')[0];
    if (selectedDateStr > todayStr) return true;
    if (selectedDateStr < todayStr) return false;
    
    const startTimeStr = slotTimeStr.split(' - ')[0];
    const [time, modifier] = startTimeStr.split(' ');
    let [hours] = time.split(':');
    let slotHour = parseInt(hours, 10);
    if (slotHour === 12) slotHour = 0;
    if (modifier === 'PM') slotHour += 12;

    const now = new Date();
    const minAllowedHour = now.getHours() + 1;

    return slotHour >= minAllowedHour;
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (user) {
      setContactName(user.name || '');
      setContactPhone(user.phone || '');
    }

    setBookingDate(new Date().toISOString().split('T')[0]);

    const loadData = async () => {
      try {
        const [vendorRes, serviceRes] = await Promise.all([
          fetchVendorById(vendorId),
          fetchServiceById(serviceId)
        ]);

        if (vendorRes.success) setVendor(vendorRes.data);
        if (serviceRes.success) setService(serviceRes.data);
      } catch (err) {
        setError('Failed to fetch vendor or service details.');
      } finally {
        setLoading(false);
        handleGetCurrentLocation();
      }
    };

    loadData();
  }, [vendorId, serviceId, isAuthenticated, user]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim().length > 2) {
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`)
          .then(res => res.json())
          .then(data => { if(data) setSuggestions(data); })
          .catch(err => console.error(err));
      } else {
        setSuggestions([]);
      }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const fetchAddressFromCoords = async (lat, lng) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      if (data && data.address) {
        setLandmark(data.display_name.split(',').slice(0, 2).join(','));
        setCity(data.address.city || data.address.town || data.address.village || '');
        setState(data.address.state || '');
        setZipCode(data.address.postcode || '');
      }
    } catch (err) {
      console.error('Reverse geocode error', err);
    }
  };

  useEffect(() => {
    if (position) {
      fetchAddressFromCoords(position.lat, position.lng);
    }
  }, [position]);

  const handleGetCurrentLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setPosition(newPos);
          fetchAddressFromCoords(newPos.lat, newPos.lng);
          if (mapRef.current) mapRef.current.flyTo(newPos, 14);
          setIsLocating(false);
        },
        (err) => {
          console.warn('Geolocation error:', err);
          setIsLocating(false);
        },
        { enableHighAccuracy: true }
      );
    } else {
      setIsLocating(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const newPos = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        setPosition(newPos);
        fetchAddressFromCoords(newPos.lat, newPos.lng);
        if (mapRef.current) mapRef.current.flyTo(newPos, 14);
      } else {
        setError('Location not found on map.');
      }
    } catch (err) {
      setError('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSuggestion = (suggestion) => {
    setSearchQuery(suggestion.display_name);
    setSuggestions([]);
    const newCoords = { lat: parseFloat(suggestion.lat), lng: parseFloat(suggestion.lon) };
    setPosition(newCoords);
    if (mapRef.current) mapRef.current.flyTo(newCoords, 14);
    fetchAddressFromCoords(newCoords.lat, newCoords.lng);
  };

  const handlePincodeChange = async (e) => {
    const code = e.target.value.replace(/\D/g, '');
    setZipCode(code);
    if (code.length === 6) {
      setIsSearchingPincode(true);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${code}`);
        const data = await res.json();
        if (data && data[0].Status === 'Success' && data[0].PostOffice?.length > 0) {
          const po = data[0].PostOffice[0];
          setState(po.State);
          setCity(po.District);
          const query = `${po.District}, ${po.State}, India`;
          setSearchQuery(query);
          const nomRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
          const nomData = await nomRes.json();
          if (nomData && nomData.length > 0) {
             const newCoords = { lat: parseFloat(nomData[0].lat), lng: parseFloat(nomData[0].lon) };
             setPosition(newCoords);
             if (mapRef.current) mapRef.current.flyTo(newCoords, 12);
          }
        }
      } catch (err) {
        console.error('Pincode fetch error', err);
      } finally {
        setIsSearchingPincode(false);
      }
    }
  };

  const handleSavedAddressChange = (e) => {
    const addrId = e.target.value;
    setSelectedAddressId(addrId);
    if (addrId && user?.addresses?.length > 0) {
      const selected = user.addresses.find(a => a._id === addrId);
      if (selected) {
        setStreet(selected.street || '');
        setCity(selected.city || '');
        setState(selected.state || '');
        setZipCode(selected.zipCode || '');
      }
    }
  };

  const validateStep1 = () => {
    if (!contactName.trim() || !contactPhone.trim()) {
      return 'Please enter contact person name and phone number.';
    }
    if (contactPhone.trim().length !== 10 || isNaN(contactPhone)) {
      return 'Phone number must be exactly 10 digits.';
    }
    if (!position) {
      return 'Please pick a location on the map or search your address.';
    }
    if (!street.trim() || !city.trim() || !state.trim() || !zipCode.trim()) {
      return 'Please fill in complete address details (House/Flat No., Pincode, City, State).';
    }
    return null;
  };

  const validateStep2 = () => {
    if (!bookingDate || !selectedSlot) return 'Please select a date and time slot.';
    if (!isSlotAvailable(selectedSlot, bookingDate)) {
      return 'The selected slot has passed. Please pick a future slot.';
    }
    return null;
  };

  const nextStep = () => {
    setError('');
    let err = null;
    if (currentStep === 1) err = validateStep1();
    else if (currentStep === 2) err = validateStep2();

    if (err) {
      setError(err);
      return;
    }
    setCurrentStep(prev => prev + 1);
  };

  const handleFormSubmit = async () => {
    setError('');
    setSuccess('');
    setSubmitLoading(true);

    try {
      const startTimeStr = selectedSlot.split(' - ')[0];
      const [time, modifier] = startTimeStr.split(' ');
      let [hours, minutes] = time.split(':');
      if (hours === '12') hours = '00';
      if (modifier === 'PM') hours = parseInt(hours, 10) + 12;

      const scheduledDateTime = new Date(bookingDate);
      scheduledDateTime.setHours(parseInt(hours, 10));
      scheduledDateTime.setMinutes(parseInt(minutes, 10));

      const fullStreet = landmark ? `${street}, ${landmark}` : street;

      const lng = position ? position.lng : 77.2090;
      const lat = position ? position.lat : 28.6139;

      const bookingPayload = {
        vendorId,
        serviceId,
        scheduledDateTime: scheduledDateTime.toISOString(),
        address: {
          street: fullStreet,
          city,
          state,
          zipCode
        },
        contactPerson: contactName,
        contactPhone: contactPhone,
        bookingLocation: [lng, lat],
        paymentMethod
      };

      const res = await createBookingRequest(bookingPayload);

      if (res.success) {
        const newBooking = res.data;
        
        if (paymentMethod === 'online') {
          try {
            const orderRes = await createRazorpayOrder(newBooking._id);
            if (orderRes.success) {
              const rzpData = orderRes.data || orderRes;
              const rzpKey = orderRes.key || rzpData.key || 'rzp_test_TB0rliA2GnWc5I';
              const options = {
                key: rzpKey,
                amount: rzpData.amount,
                currency: rzpData.currency || 'INR',
                name: 'Do It Company',
                description: `Payment for ${service.name}`,
                order_id: rzpData.orderId,
                handler: async function (response) {
                  const verifyRes = await verifyRazorpayPayment({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    bookingId: newBooking._id
                  });
                  if (verifyRes.success) {
                    playSound('booking');
                    setSuccess('Payment successful! Booking confirmed.');
                    setTimeout(() => navigate('/my-bookings'), 1200);
                  }
                }
              };
              const rzp1 = new window.Razorpay(options);
              rzp1.on('payment.failed', function (response) {
                setError(response.error.description || 'Payment failed.');
                setSubmitLoading(false);
              });
              rzp1.open();
            }
          } catch (orderErr) {
            setError(orderErr.response?.data?.message || 'Razorpay order creation failed.');
            setSubmitLoading(false);
          }
        } else {
          playSound('booking');
          setSuccess('Booking request sent successfully!');
          setTimeout(() => {
            navigate('/my-bookings');
          }, 1200);
        }
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to create booking.';
      setError(errMsg);
      setSubmitLoading(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFBFC] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-3 text-xs font-bold text-slate-500 animate-pulse">Initializing Checkout...</p>
      </div>
    );
  }

  if (!vendor || !service) {
    return (
      <div className="min-h-screen bg-[#FAFBFC] flex flex-col items-center justify-center p-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm max-w-sm w-full text-center border border-slate-200">
          <AlertCircle size={36} className="text-rose-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900 mb-1">Details Not Found</h2>
          <p className="text-xs text-slate-500 mb-6">{error || 'Could not load service information.'}</p>
          <button 
            onClick={() => navigate(-1)} 
            className="bg-[#2563EB] text-white font-bold px-6 py-2.5 rounded-xl text-xs w-full"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const servicePrice = vendor?.services?.find(s => s.service === serviceId || s.service?._id === serviceId)?.price || 299;
  const platformFee = 49;
  const totalAmount = servicePrice + platformFee;

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-4 lg:py-6">
        
        {/* Back Button */}
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#2563EB] mb-3 transition-colors w-fit group"
        >
          <ChevronLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" /> Back
        </button>

        <div className="flex flex-col lg:flex-row gap-5 items-start">
          
          {/* Main Multi-step Content Area */}
          <div className="flex-1 w-full">
            
            {/* Visual Progress Stepper - Compact SaaS Pill Style */}
            <div className="flex items-center justify-between mb-4 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-sm relative">
              <div className="absolute top-1/2 left-8 right-8 h-0.5 bg-slate-200 -translate-y-1/2 z-0"></div>
              <motion.div 
                className="absolute top-1/2 left-8 h-0.5 bg-[#2563EB] -translate-y-1/2 z-0"
                initial={{ width: '0%' }}
                animate={{ width: currentStep === 1 ? '0%' : currentStep === 2 ? '50%' : '100%' }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
              />
              
              {[
                { step: 1, label: 'Location & Contact', icon: MapPin },
                { step: 2, label: 'Schedule', icon: Calendar },
                { step: 3, label: 'Payment', icon: CreditCard }
              ].map((item) => {
                const Icon = item.icon;
                const isActive = currentStep >= item.step;
                const isCurrent = currentStep === item.step;
                
                return (
                  <div key={item.step} className="relative z-10 flex items-center gap-2 bg-white px-2">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all shadow-xs text-xs ${isActive ? 'bg-[#2563EB] text-white shadow-[#2563EB]/20' : 'bg-slate-100 text-slate-400 border border-slate-200'}`}>
                      <Icon size={14} />
                    </div>
                    <span className={`text-[11px] font-bold hidden sm:inline ${isCurrent ? 'text-slate-900' : isActive ? 'text-slate-600' : 'text-slate-400'}`}>
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                  className="bg-rose-50 border border-rose-200 text-rose-600 p-3 rounded-xl flex gap-2.5 items-center text-xs mb-4 font-bold"
                >
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
              
              {success && (
                <motion.div 
                  initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                  className="bg-emerald-50 border border-emerald-200 text-emerald-600 p-3 rounded-xl flex gap-2.5 items-center text-xs mb-4 font-bold"
                >
                  <CheckCircle size={16} className="shrink-0" />
                  <span>{success}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-sm relative">
              
              <AnimatePresence mode="wait">
              {/* STEP 1: COMPACT LOCATION & CONTACT */}
              {currentStep === 1 && (
                <motion.div 
                  key="step1"
                  variants={fadeInUp} initial="initial" animate="animate" exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className="space-y-4"
                >
                  <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-black text-slate-900">1. Contact & Address</h2>
                      <p className="text-slate-500 text-[11px] font-medium">Verify your details for partner visit</p>
                    </div>
                    {user?.addresses?.length > 0 && (
                      <select 
                        value={selectedAddressId}
                        onChange={handleSavedAddressChange}
                        className="bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-1 text-slate-800 text-xs font-bold outline-none"
                      >
                        <option value="">Quick Address Fill</option>
                        {user.addresses.map(a => (
                          <option key={a._id} value={a._id}>{a.street}, {a.city}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Contact Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                        <User size={12} className="text-[#2563EB]" /> Full Name
                      </label>
                      <input 
                        type="text" 
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:border-[#2563EB] focus:bg-white outline-none transition-all"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                        <Phone size={12} className="text-[#2563EB]" /> Mobile (10 Digits)
                      </label>
                      <input 
                        type="tel" 
                        maxLength={10}
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="9876543210"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:border-[#2563EB] focus:bg-white outline-none transition-all"
                        required
                      />
                    </div>
                  </div>

                  {/* Compact Map Picker */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-extrabold text-[#2563EB] uppercase tracking-wider">Pin Location</label>
                      <button 
                        type="button"
                        onClick={handleGetCurrentLocation}
                        disabled={isLocating}
                        className="text-[11px] font-bold text-[#2563EB] bg-[#EFF6FF] hover:bg-[#2563EB] hover:text-white px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                      >
                        <MapPin size={12} /> {isLocating ? 'Locating...' : 'GPS Detect'}
                      </button>
                    </div>

                    <div className="relative h-36 rounded-xl overflow-hidden border border-slate-200">
                      <MapContainer 
                        center={position || defaultCenter} 
                        zoom={14} 
                        scrollWheelZoom={true} 
                        style={{ height: '100%', width: '100%' }}
                        ref={mapRef}
                      >
                        <TileLayer
                          attribution='&copy; CARTO'
                          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                        />
                        <LocationPicker position={position} setPosition={setPosition} />
                      </MapContainer>
                    </div>
                  </div>

                  {/* Search Bar */}
                  <form onSubmit={handleSearch} className="flex gap-2 relative">
                    <div className="flex-1 flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus-within:border-[#2563EB] focus-within:bg-white transition-all">
                      <Search size={14} className="text-slate-400 mr-2 shrink-0" />
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search area, landmark or society..."
                        className="bg-transparent border-none outline-none text-xs w-full font-medium text-slate-900 placeholder-slate-400"
                      />
                    </div>
                    <button 
                      type="submit" 
                      disabled={isSearching}
                      className="bg-slate-900 hover:bg-[#2563EB] text-white px-4 rounded-xl text-xs font-bold transition-colors disabled:opacity-70"
                    >
                      {isSearching ? '...' : 'Search'}
                    </button>
                    
                    <AnimatePresence>
                    {suggestions.length > 0 && (
                      <motion.ul 
                        initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                        className="absolute top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl z-[2000] max-h-48 overflow-y-auto"
                      >
                        {suggestions.map((s, idx) => (
                          <li 
                            key={idx} 
                            onClick={() => handleSelectSuggestion(s)}
                            className="p-2.5 hover:bg-[#EFF6FF] cursor-pointer text-xs border-b border-slate-50 last:border-none flex items-start gap-2 transition-colors"
                          >
                            <MapPin size={14} className="text-[#2563EB] shrink-0 mt-0.5" />
                            <span className="text-slate-700 font-medium">{s.display_name}</span>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                    </AnimatePresence>
                  </form>

                  {/* Address Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                        <Home size={12} className="text-[#2563EB]" /> House / Flat / Floor
                      </label>
                      <input 
                        type="text" 
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        placeholder="e.g. Flat 402, Block B"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:border-[#2563EB] focus:bg-white outline-none transition-all"
                        required 
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1 flex items-center gap-1">
                        <Building size={12} className="text-[#2563EB]" /> Landmark / Area
                      </label>
                      <input 
                        type="text" 
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder="e.g. Near City Mall"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:border-[#2563EB] focus:bg-white outline-none transition-all"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">Pincode</label>
                      <input 
                        type="text" 
                        maxLength={6}
                        value={zipCode}
                        onChange={handlePincodeChange}
                        placeholder="110001"
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:border-[#2563EB] focus:bg-white outline-none transition-all"
                        required 
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">State</label>
                      <select 
                        value={state}
                        onChange={(e) => { setState(e.target.value); setCity(''); }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:border-[#2563EB] focus:bg-white outline-none transition-all"
                        required
                      >
                        <option value="">State</option>
                        {getStates().map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">City</label>
                      <select 
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        disabled={!state}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-900 focus:border-[#2563EB] focus:bg-white outline-none disabled:opacity-50 transition-all"
                        required
                      >
                        <option value="">City</option>
                        {state && getDistricts(state).map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button 
                      onClick={nextStep}
                      className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white font-extrabold px-6 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-[#2563EB]/20 flex items-center gap-1.5"
                    >
                      Next: Schedule <ChevronLeft size={14} className="rotate-180" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 2: COMPACT SCHEDULE */}
              {currentStep === 2 && (
                <motion.div 
                  key="step2"
                  variants={fadeInUp} initial="initial" animate="animate" exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className="space-y-4"
                >
                  <div className="border-b border-slate-100 pb-2.5">
                    <h2 className="text-base font-black text-slate-900">2. Pick Schedule</h2>
                    <p className="text-slate-500 text-[11px] font-medium">Select date & available slot</p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Date</label>
                    <input 
                      type="date" 
                      min={minDate}
                      value={bookingDate}
                      onChange={(e) => {
                        setBookingDate(e.target.value);
                        setSelectedSlot('');
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-900 focus:border-[#2563EB] outline-none transition-all shadow-xs"
                      required 
                    />
                  </div>
                  
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Time Slot</label>
                    
                    {bookingDate === minDate && slots.every(s => !isSlotAvailable(s.time, bookingDate)) && (
                      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-xl text-xs font-bold flex items-center gap-2 mb-3">
                        <AlertCircle size={16} className="shrink-0 text-amber-600" />
                        <span>Today's slots have passed. Please select a future date above!</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {slots.map((slot, i) => {
                        const available = isSlotAvailable(slot.time, bookingDate);
                        const isSelected = selectedSlot === slot.time;

                        return (
                          <div 
                            key={i}
                            onClick={() => { if (available) setSelectedSlot(slot.time); }}
                            className={`p-3 rounded-xl border transition-all flex items-center justify-between ${
                              !available 
                                ? 'opacity-40 bg-slate-100 border-slate-200 cursor-not-allowed' 
                                : isSelected 
                                ? 'border-[#2563EB] bg-[#EFF6FF] shadow-xs cursor-pointer' 
                                : 'border-slate-200 bg-white hover:border-[#2563EB]/40 cursor-pointer'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-xl shrink-0">{slot.icon}</span>
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <p className={`font-bold text-xs ${isSelected ? 'text-[#2563EB]' : 'text-slate-900'}`}>{slot.label}</p>
                                  {!available && <span className="text-[9px] font-bold text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">Passed</span>}
                                </div>
                                <p className="text-[10px] text-slate-500 font-medium">{slot.time}</p>
                              </div>
                            </div>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-[#2563EB] bg-[#2563EB]' : 'border-slate-300 bg-white'}`}>
                              {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-3 flex justify-between items-center border-t border-slate-100">
                    <button 
                      onClick={() => setCurrentStep(1)}
                      className="text-slate-500 font-bold hover:text-[#2563EB] text-xs px-2 py-1 transition-colors"
                    >
                      Back
                    </button>
                    <button 
                      onClick={nextStep}
                      className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white font-extrabold px-6 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-[#2563EB]/20 flex items-center gap-1.5"
                    >
                      Next: Payment <ChevronLeft size={14} className="rotate-180" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: COMPACT PAYMENT */}
              {currentStep === 3 && (
                <motion.div 
                  key="step3"
                  variants={fadeInUp} initial="initial" animate="animate" exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  className="space-y-4"
                >
                  <div className="border-b border-slate-100 pb-2.5">
                    <h2 className="text-base font-black text-slate-900">3. Payment Method</h2>
                    <p className="text-slate-500 text-[11px] font-medium">Encrypted checkout</p>
                  </div>

                  <div className="space-y-2.5">
                    <div 
                      onClick={() => setPaymentMethod('online')}
                      className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                        paymentMethod === 'online' ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                          <CreditCard size={18} />
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 text-xs">Pay Online Now (Razorpay / UPI / Cards)</p>
                          <p className="text-[10px] text-slate-500 font-medium">Instant booking confirmation</p>
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'online' ? 'border-[#2563EB] bg-[#2563EB]' : 'border-slate-300'}`}>
                        {paymentMethod === 'online' && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                      </div>
                    </div>

                    <div 
                      onClick={() => setPaymentMethod('cash')}
                      className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between ${
                        paymentMethod === 'cash' ? 'border-[#2563EB] bg-[#EFF6FF]' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                          <ShieldCheck size={18} />
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 text-xs">Pay After Service (Cash / UPI)</p>
                          <p className="text-[10px] text-slate-500 font-medium">Pay directly to partner after completion</p>
                        </div>
                      </div>
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === 'cash' ? 'border-[#2563EB] bg-[#2563EB]' : 'border-slate-300'}`}>
                        {paymentMethod === 'cash' && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 flex justify-between items-center border-t border-slate-100">
                    <button 
                      onClick={() => setCurrentStep(2)}
                      className="text-slate-500 font-bold hover:text-[#2563EB] text-xs px-2 py-1 transition-colors"
                    >
                      Back
                    </button>
                    <button 
                      onClick={handleFormSubmit}
                      disabled={submitLoading}
                      className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white font-extrabold px-8 py-3 rounded-xl text-xs transition-all shadow-md shadow-[#2563EB]/25 flex items-center gap-2 disabled:opacity-70"
                    >
                      {submitLoading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        `Confirm Booking • ₹${totalAmount}`
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
              </AnimatePresence>

            </div>
          </div>

          {/* Right Summary Sidebar - Compact SaaS Glass Card */}
          <div className="w-full lg:w-72 shrink-0">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-4 sticky top-20">
              <span className="text-[10px] font-extrabold text-[#2563EB] uppercase tracking-wider block">Order Summary</span>
              
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#2563EB]/20 flex items-center justify-center text-[#2563EB] shrink-0 font-bold text-lg">
                  🛠️
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-xs leading-snug line-clamp-1">{service.name}</h4>
                  <p className="text-[10px] text-slate-500 font-medium">By {vendor.name}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Service Charge</span>
                  <span className="font-bold text-slate-900">₹{servicePrice}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Safety & Convenience</span>
                  <span className="font-bold text-slate-900">₹{platformFee}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 flex justify-between text-sm font-black text-slate-900">
                  <span>Total Payable</span>
                  <span className="text-[#2563EB]">₹{totalAmount}</span>
                </div>
              </div>

              <div className="bg-emerald-50 p-2.5 rounded-xl flex items-center gap-2 text-emerald-800 text-[10px] font-bold">
                <ShieldCheck size={14} className="shrink-0 text-emerald-600" />
                <span>100% Satisfaction Guarantee</span>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default BookingForm;
