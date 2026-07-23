import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, User, Mail, Phone, Plus, Trash, CheckCircle2, ChevronLeft, LogOut, Search, Map as MapIcon, Edit2, Check, Calendar, Navigation, AlertCircle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import useIndianLocations from '../hooks/useIndianLocations';
import api, { deleteUserAddress } from '../services/api';

import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, hoverLift, tapShrink, scrollViewport } from '../utils/animations';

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
  html: `<div style="background-color: #2563EB; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(37,99,235,0.4);"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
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
      eventHandlers={{ dragend: (e) => setPosition(e.target.getLatLng()) }}
    />
  ) : null;
};

const Profile = () => {
  const { user, addAddress, logout, refreshProfile, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Profile Edit States
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');

  // New Address States
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Map and Location States
  const [position, setPosition] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [isSearchingPincode, setIsSearchingPincode] = useState(false);
  const { getStates, getDistricts } = useIndianLocations();
  const mapRef = React.useRef();
  const defaultCenter = { lat: 28.6139, lng: 77.2090 };

  useEffect(() => {
    if (!isAuthenticated) navigate('/login');
    else {
      setEditName(user.name);
      setEditPhone(user.phone || '');
    }
  }, [isAuthenticated, user, navigate]);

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
        setStreet(data.display_name.split(',').slice(0, 2).join(','));
        setCity(data.address.city || data.address.town || data.address.village || '');
        setState(data.address.state || '');
        setZipCode(data.address.postcode || '');
      }
    } catch (err) {
      console.error('Reverse geocode error', err);
    }
  };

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
          alert('Could not get current location. Please search manually.');
          setIsLocating(false);
        }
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
      }
    } catch (err) {
      console.error('Nominatim error', err);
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

  const handleStateChange = (e) => {
    setState(e.target.value);
    setCity('');
  };

  const handleDistrictChange = async (e) => {
    const district = e.target.value;
    setCity(district);
    if (district && state) {
      const query = `${district}, ${state}, India`;
      setSearchQuery(query);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
        const data = await res.json();
        if (data && data.length > 0) {
          const newPos = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
          setPosition(newPos);
          if (mapRef.current) mapRef.current.flyTo(newPos, 12);
        }
      } catch (err) {}
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!position) {
      setError('Please select a location on the map');
      setLoading(false);
      return;
    }

    try {
      const res = await addAddress({
        street, city, state, zipCode,
        isDefault,
        coordinates: [position.lng, position.lat]
      });
      if (res.success) {
        setSuccess('Address added successfully!');
        setStreet(''); setCity(''); setState(''); setZipCode(''); setIsDefault(false); setPosition(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add address');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm("Are you sure you want to delete this address?")) return;
    try {
      const res = await deleteUserAddress(addressId);
      if (res.success) {
        setSuccess("Address deleted successfully!");
        refreshProfile();
      }
    } catch (err) {
      console.error("Delete address error:", err);
      setError("Failed to delete address.");
    }
  };

  const handleProfileUpdate = async () => {
    try {
      const res = await api.put('/users/profile', { name: editName, phone: editPhone });
      if (res.data.success) {
        refreshProfile();
        setIsEditing(false);
        setSuccess("Profile updated successfully!");
      }
    } catch(err) {
      alert("Failed to update profile.");
    }
  };

  if (!user) return null;

  const userInitials = user.name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-sans">
      <Navbar />

      <motion.main 
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="flex-1 w-full max-w-5xl mx-auto px-4 py-8 lg:py-12 flex flex-col lg:flex-row gap-8"
      >
        
        {/* LEFT COLUMN: Profile Info & Navigation */}
        <motion.div variants={fadeInUp} className="w-full lg:w-80 shrink-0">
          <button 
            onClick={() => window.history.length > 2 ? navigate(-1) : navigate('/')}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#2563EB] mb-6 transition-colors w-fit group"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
          </button>

          <div className="bg-white border border-slate-100 rounded-[20px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center relative overflow-hidden mb-6 group">
            <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-br from-[#2563EB]/10 to-[#1D4ED8]/5 z-0"></div>
            
            <div className="relative z-10 w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] p-1 shadow-lg shadow-[#2563EB]/20 mb-4">
              <div className="w-full h-full bg-white rounded-full flex items-center justify-center text-3xl font-black font-heading text-[#2563EB]">
                {userInitials}
              </div>
            </div>

            {isEditing ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative z-10 space-y-3 mb-4 mt-2 text-left">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
                  <input type="text" value={editName} onChange={e=>setEditName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold mt-1 outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 transition-all bg-slate-50 focus:bg-white" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                  <input type="tel" value={editPhone} onChange={e=>setEditPhone(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-bold mt-1 outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 transition-all bg-slate-50 focus:bg-white" />
                </div>
                <div className="flex gap-2 pt-3">
                  <motion.button whileTap={{ scale: 0.95 }} onClick={()=>setIsEditing(false)} className="flex-1 px-3 py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">Cancel</motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={handleProfileUpdate} className="flex-1 px-3 py-2.5 bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white rounded-xl text-xs font-bold flex justify-center items-center gap-1.5 shadow-md shadow-[#2563EB]/20 hover:shadow-lg hover:shadow-[#2563EB]/30 transition-all"><Check size={14}/> Save</motion.button>
                </div>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10">
                <h2 className="text-xl font-black font-heading text-slate-900 mb-1">{user.name}</h2>
                <div className="flex items-center justify-center gap-1.5 text-sm text-slate-500 font-medium mb-2">
                  <Mail size={14} className="text-[#2563EB]" /> {user.email}
                </div>
                {user.phone && (
                  <div className="flex items-center justify-center gap-1.5 text-sm text-slate-500 font-medium mb-5">
                    <Phone size={14} className="text-[#2563EB]" /> +91 {user.phone}
                  </div>
                )}
                
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsEditing(true)} 
                  className="text-xs font-bold text-[#2563EB] bg-[#EFF6FF] px-5 py-2.5 rounded-full flex items-center gap-1.5 mx-auto hover:bg-[#2563EB] hover:text-white transition-colors"
                >
                  <Edit2 size={14} /> Edit Profile
                </motion.button>
              </motion.div>
            )}
          </div>

          <div className="bg-white border border-slate-100 rounded-[20px] p-3 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="space-y-1">
              <motion.button 
                whileHover={{ x: 4 }}
                onClick={() => navigate('/my-bookings')}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-slate-600 hover:bg-[#EFF6FF] hover:text-[#2563EB] font-bold text-sm transition-colors text-left group"
              >
                <div className="w-9 h-9 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 group-hover:bg-white group-hover:border-[#2563EB]/20"><Calendar size={18} className="text-slate-500 group-hover:text-[#2563EB]" /></div>
                My Bookings
              </motion.button>
              <motion.button 
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl bg-[#EFF6FF] text-[#2563EB] font-bold text-sm transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shrink-0 border border-[#2563EB]/20 shadow-sm"><MapPin size={18} /></div>
                Saved Addresses
              </motion.button>
              <div className="h-px bg-slate-100 my-2 mx-4"></div>
              <motion.button 
                whileHover={{ x: 4 }}
                onClick={logout}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-rose-600 hover:bg-rose-50 font-bold text-sm transition-colors text-left group"
              >
                <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center shrink-0 border border-rose-100 group-hover:bg-white group-hover:border-rose-200"><LogOut size={18} className="text-rose-500 group-hover:text-rose-600" /></div>
                Log Out
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* RIGHT COLUMN: Addresses */}
        <motion.div variants={fadeInUp} className="flex-1 max-w-2xl">
          <h2 className="text-2xl font-black font-heading text-slate-900 mb-6">Manage Addresses</h2>

          {success && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-2xl flex gap-3 items-start text-sm mb-8 font-semibold shadow-sm">
              <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-emerald-500" />
              <span>{success}</span>
            </motion.div>
          )}
          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-2xl flex gap-3 items-start text-sm mb-8 font-semibold shadow-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5 text-rose-500" />
              <span>{error}</span>
            </motion.div>
          )}

          {/* Saved Addresses List */}
          <div className="mb-10">
            {user.addresses && user.addresses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {user.addresses.map((addr, idx) => (
                  <motion.div 
                    variants={fadeInUp}
                    whileHover={hoverLift.whileHover}
                    key={addr._id || idx} 
                    className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm relative group overflow-hidden transition-all hover:border-[#2563EB]/30 hover:shadow-md"
                  >
                    {/* Small Map Thumbnail in background */}
                    {addr.location?.coordinates && (
                      <div className="absolute inset-0 opacity-5 pointer-events-none z-0 mix-blend-multiply">
                        <img src={`https://static-maps.yandex.ru/1.x/?ll=${addr.location.coordinates[0]},${addr.location.coordinates[1]}&z=15&l=map&size=400,200`} className="w-full h-full object-cover blur-sm" alt="" />
                      </div>
                    )}
                    
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 rounded-full bg-[#EFF6FF] flex items-center justify-center text-[#2563EB] shadow-sm">
                            <MapPin size={18} />
                          </div>
                          {addr.isDefault && (
                            <span className="text-[10px] font-bold bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white px-2.5 py-1 rounded-full shadow-sm">Primary</span>
                          )}
                        </div>
                        <motion.button 
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors bg-white p-2 rounded-xl border border-slate-100 shadow-sm"
                        >
                          <Trash size={16} />
                        </motion.button>
                      </div>
                      <p className="text-[15px] font-bold text-slate-900 mt-2 leading-snug">{addr.street}</p>
                      <p className="text-sm text-slate-500 font-medium mt-1.5">{addr.city}, {addr.state} - {addr.zipCode}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div variants={fadeInUp} className="bg-white border border-slate-200 rounded-[20px] p-10 text-center flex flex-col items-center shadow-sm">
                <div className="w-16 h-16 bg-[#EFF6FF] rounded-full flex items-center justify-center mb-4">
                  <MapPin size={24} className="text-[#2563EB]" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">No saved addresses</h3>
                <p className="text-sm text-slate-500 max-w-sm">Add an address below to make booking services faster next time.</p>
              </motion.div>
            )}
          </div>

          {/* Add New Address Form */}
          <motion.div variants={fadeInUp} className="bg-white border border-slate-200 rounded-[20px] p-6 md:p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#2563EB]/5 rounded-bl-[100px] pointer-events-none"></div>

            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center shadow-md shadow-[#2563EB]/30">
                <Plus size={20} />
              </div>
              <h3 className="text-xl font-black font-heading text-slate-900">Add New Address</h3>
            </div>

            <div className="mb-6 relative h-64 rounded-2xl overflow-hidden border-2 border-slate-100 shadow-inner">
              <MapContainer 
                center={position || defaultCenter} 
                zoom={14} 
                scrollWheelZoom={true} 
                style={{ height: '100%', width: '100%' }}
                ref={mapRef}
                className="z-0"
              >
                <TileLayer
                  attribution='&copy; CARTO'
                  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />
                <LocationPicker position={position} setPosition={setPosition} />
              </MapContainer>
              <div className="absolute top-4 right-4 z-[400]">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleGetCurrentLocation}
                  disabled={isLocating}
                  className="bg-white hover:bg-slate-50 text-[#2563EB] font-bold py-2.5 px-4 rounded-xl shadow-lg border border-slate-100 text-xs flex items-center gap-2 transition-colors disabled:opacity-70"
                >
                  <Navigation size={16} /> 
                  {isLocating ? 'Locating...' : 'Locate Me'}
                </motion.button>
              </div>
            </div>

            <form onSubmit={handleSearch} className="flex gap-2 relative mb-8">
              <div className="flex-1 flex items-center bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus-within:border-[#2563EB] focus-within:ring-4 focus-within:ring-[#2563EB]/10 focus-within:bg-white transition-all">
                <Search size={18} className="text-slate-400 mr-2 shrink-0" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for your building or area..."
                  className="bg-transparent border-none outline-none text-sm w-full font-bold text-slate-900 placeholder-slate-400"
                />
              </div>
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit" 
                disabled={isSearching}
                className="bg-slate-900 hover:bg-slate-800 text-white px-6 rounded-xl text-xs font-bold transition-colors disabled:opacity-70"
              >
                {isSearching ? '...' : 'Search'}
              </motion.button>
              
              {suggestions.length > 0 && (
                <ul className="absolute top-full mt-2 left-0 right-0 bg-white border border-slate-200 rounded-xl shadow-xl z-[500] max-h-60 overflow-y-auto">
                  {suggestions.map((s, idx) => (
                    <li 
                      key={idx} 
                      onClick={() => handleSelectSuggestion(s)}
                      className="p-3.5 hover:bg-[#EFF6FF] cursor-pointer text-sm border-b border-slate-100 last:border-none flex items-start gap-2.5 transition-colors"
                    >
                      <MapPin size={16} className="text-[#2563EB] shrink-0 mt-0.5" />
                      <span className="text-slate-700 font-medium">{s.display_name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </form>

            <form onSubmit={handleAddAddress} className="space-y-5 relative z-10">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">House / Flat / Block No.</label>
                <input 
                  type="text" 
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="e.g. Flat 402, Signature Towers"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm focus:bg-white focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 outline-none font-bold text-slate-900 transition-all"
                  required 
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">Pincode</label>
                  <input 
                    type="text" 
                    maxLength={6}
                    value={zipCode}
                    onChange={handlePincodeChange}
                    placeholder="e.g. 110001"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm focus:bg-white focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 outline-none font-bold text-slate-900 transition-all"
                    required 
                  />
                  {isSearchingPincode && <p className="text-[10px] text-[#2563EB] font-bold mt-1.5 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse"></span> Fetching city...</p>}
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">State</label>
                  <select 
                    value={state}
                    onChange={handleStateChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm focus:bg-white focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 outline-none font-bold text-slate-900 appearance-none transition-all cursor-pointer"
                    required
                  >
                    <option value="">Select State</option>
                    {getStates().map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">City / District</label>
                <select 
                  value={city}
                  onChange={handleDistrictChange}
                  disabled={!state}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm focus:bg-white focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/10 outline-none font-bold text-slate-900 appearance-none disabled:opacity-50 transition-all cursor-pointer"
                  required
                >
                  <option value="">Select City</option>
                  {state && getDistricts(state).map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className="flex items-center gap-3 py-2 mt-2">
                <input 
                  type="checkbox" 
                  id="defaultAddress" 
                  checked={isDefault}
                  onChange={(e) => setIsDefault(e.target.checked)}
                  className="w-5 h-5 text-[#2563EB] border-slate-300 rounded focus:ring-[#2563EB] accent-[#2563EB] cursor-pointer"
                />
                <label htmlFor="defaultAddress" className="text-sm font-bold text-slate-700 cursor-pointer select-none">
                  Save as Primary Address
                </label>
              </div>

              <motion.button 
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                type="submit" 
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white font-bold px-6 py-4 rounded-xl text-sm transition-all disabled:opacity-70 shadow-lg shadow-[#2563EB]/30 hover:shadow-xl hover:shadow-[#2563EB]/40 flex justify-center items-center gap-2 mt-4"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : 'Save New Address'}
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      </motion.main>
    </div>
  );
};
export default Profile;
