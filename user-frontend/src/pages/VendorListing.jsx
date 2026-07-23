import React, { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { fetchNearbyVendors, fetchServiceById, fetchVendorReviews } from '../services/api';
import VendorCard from '../components/VendorCard';
import { MapPin, Search, ChevronLeft, Map, SlidersHorizontal, ArrowUpDown, X, Star, CheckCircle2, ShieldCheck, Wrench, Calendar, Info, ChevronRight, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLoader from '../components/BrandLoader';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer, tapShrink, hoverLift } from '../utils/animations';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const vendorIcon = L.divIcon({
  className: 'custom-vendor-marker',
  html: `<div style="background-color: #2563EB; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(37,99,235,0.4);"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

const LocationPicker = ({ position, setPosition, vendors }) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });
  return (
    <>
      {position && (
        <Marker 
          position={position} 
          draggable={true}
          eventHandlers={{
            dragend: (e) => {
              setPosition(e.target.getLatLng());
            }
          }}
        />
      )}
      {vendors.map(vendor => {
        if (!vendor.location || !vendor.location.coordinates) return null;
        return (
          <Marker 
            key={vendor._id} 
            position={{ lat: vendor.location.coordinates[1], lng: vendor.location.coordinates[0] }} 
            icon={vendorIcon}
          />
        );
      })}
    </>
  );
};

const VendorListing = () => {
  const [searchParams] = useSearchParams();
  const serviceId = searchParams.get('serviceId');
  const navigate = useNavigate();

  let cachedVendors = [];
  try {
    cachedVendors = JSON.parse(localStorage.getItem(`doit_vendors_${serviceId}`)) || [];
  } catch (err) {
    cachedVendors = [];
  }
  const [vendors, setVendors] = useState(cachedVendors);
  const [serviceInfo, setServiceInfo] = useState(null);
  const [loading, setLoading] = useState(cachedVendors.length === 0);
  
  const [coords, setCoords] = useState(null); 
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState('requesting'); 
  const [locationName, setLocationName] = useState('Detecting...');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Vendor Details Modal States
  const [selectedVendorModal, setSelectedVendorModal] = useState(null);
  const [vendorReviews, setVendorReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim().length > 2) {
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=5`)
          .then(res => res.json())
          .then(data => {
            if(data) setSuggestions(data);
          })
          .catch(err => console.error(err));
      } else {
        setSuggestions([]);
      }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const defaultCenter = { lat: 28.6139, lng: 77.2090 };
  const mapRef = useRef();

  const fetchCityName = async (lat, lng) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      if (data && data.address) {
        const city = data.address.city || data.address.town || data.address.village || data.address.state || 'Unknown Location';
        setLocationName(city);
      } else {
        setLocationName('Map Location');
      }
    } catch (err) {
      setLocationName('Selected Location');
    }
  };

  const requestLocation = () => {
    setIsLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords = { lat: position.coords.latitude, lng: position.coords.longitude };
          setCoords(userCoords);
          setLocationStatus('user');
          fetchVendors(userCoords.lng, userCoords.lat);
          fetchCityName(userCoords.lat, userCoords.lng);
        },
        (err) => {
          setCoords(defaultCenter);
          setLocationStatus('default');
          fetchVendors(defaultCenter.lng, defaultCenter.lat);
          fetchCityName(defaultCenter.lat, defaultCenter.lng);
        },
        { timeout: 5000, enableHighAccuracy: true }
      );
    } else {
      setCoords(defaultCenter);
      setLocationStatus('default');
      fetchVendors(defaultCenter.lng, defaultCenter.lat);
      fetchCityName(defaultCenter.lat, defaultCenter.lng);
      setIsLocating(false);
    }
  };

  useEffect(() => {
    if (serviceId) {
      fetchServiceById(serviceId).then(res => {
        if (res.success) setServiceInfo(res.data);
      }).catch(err => console.error(err));
    }
    requestLocation();
  }, [serviceId]);

  useEffect(() => {
    if (coords && locationStatus === 'manual') {
      fetchVendors(coords.lng, coords.lat);
    }
  }, [coords, locationStatus]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const newCoords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        setCoords(newCoords);
        setLocationStatus('manual');
        if (mapRef.current) {
          mapRef.current.flyTo(newCoords, 14);
        }
        fetchVendors(newCoords.lng, newCoords.lat);
        fetchCityName(newCoords.lat, newCoords.lng);
      } else {
        alert('Location not found.');
      }
    } catch (err) {
      console.error('Nominatim error', err);
      alert('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSuggestion = (suggestion) => {
    setSearchQuery(suggestion.display_name);
    setSuggestions([]);
    
    const newCoords = { lat: parseFloat(suggestion.lat), lng: parseFloat(suggestion.lon) };
    setCoords(newCoords);
    setLocationStatus('manual');
    if (mapRef.current) mapRef.current.flyTo(newCoords, 14);
    fetchVendors(newCoords.lng, newCoords.lat);
    fetchCityName(newCoords.lat, newCoords.lng);
  };

  const fetchVendors = async (longitude, latitude) => {
    setLoading(true);
    try {
      const res = await fetchNearbyVendors(longitude, latitude, serviceId, 50000);
      if (res.success) {
        setVendors(res.data);
        localStorage.setItem(`doit_vendors_${serviceId}`, JSON.stringify(res.data));
      }
    } catch (err) {
      console.error('Failed to load vendors:', err);
    } finally {
      setLoading(false);
      setIsLocating(false);
    }
  };

  const handleSetCoords = (newLatLng) => {
    setCoords(newLatLng);
    setLocationStatus('manual');
    fetchCityName(newLatLng.lat, newLatLng.lng);
  };

  const handleBookVendor = (vendorId) => {
    navigate(`/booking/${vendorId}/${serviceId}`);
  };

  const handleOpenVendorDetails = async (vendor) => {
    setSelectedVendorModal(vendor);
    setVendorReviews([]);
    setReviewsLoading(true);
    try {
      const res = await fetchVendorReviews(vendor._id);
      if (res.success) {
        setVendorReviews(res.data || []);
      }
    } catch (err) {
      console.error("Failed to load vendor reviews:", err);
    } finally {
      setReviewsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-[#FAFBFC] z-[9999] flex items-center justify-center">
        <BrandLoader fullScreen={false} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-sans relative">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* LEFT COLUMN - LISTING */}
        <div className="flex-1 lg:max-w-3xl flex flex-col w-full lg:w-[60%]">
          <button 
            onClick={() => window.history.length > 2 ? navigate(-1) : navigate('/')}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#2563EB] mb-6 transition-colors w-fit group"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back
          </button>

          <div className="mb-8">
            <h2 className="text-3xl font-black font-heading text-slate-900 leading-tight">
              {serviceInfo ? serviceInfo.name : 'Nearby Service Providers'}
            </h2>
            <div className="flex items-center gap-2 mt-2">
              <MapPin size={16} className="text-[#2563EB]" />
              <p className="text-sm font-semibold text-slate-500 bg-[#EFF6FF] text-[#2563EB] px-3 py-1 rounded-full">
                {isLocating ? 'Detecting your location...' : `Serving in ${locationName}`}
              </p>
            </div>
          </div>

          {/* Location Search Box */}
          <div className="bg-white p-3 rounded-[20px] border border-slate-200 shadow-sm mb-6 relative">
            <form onSubmit={handleSearch} className="flex gap-2 relative">
              <div className="flex-1 relative flex items-center bg-slate-50 border border-transparent rounded-xl px-4 py-3 focus-within:border-[#2563EB]/30 focus-within:bg-white transition-all">
                <Search size={18} className="text-slate-400 mr-2 shrink-0" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Change location (e.g., Connaught Place, Delhi)"
                  className="bg-transparent border-none outline-none text-sm w-full font-medium text-slate-800 placeholder-slate-400"
                />
              </div>
              <button 
                type="submit" 
                disabled={isSearching}
                className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white px-6 rounded-xl text-xs font-bold transition-colors shadow-md disabled:opacity-50 shrink-0"
              >
                {isSearching ? 'Searching...' : 'Search'}
              </button>
            </form>

            {/* Suggestions Dropdown */}
            <AnimatePresence>
            {suggestions.length > 0 && (
              <motion.ul 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-2xl shadow-xl z-20 max-h-60 overflow-y-auto overflow-x-hidden p-2"
              >
                {suggestions.map((s, idx) => (
                  <li 
                    key={idx} 
                    onClick={() => handleSelectSuggestion(s)}
                    className="p-3 hover:bg-[#EFF6FF] cursor-pointer rounded-xl text-sm border-b border-slate-50 last:border-none flex items-start gap-3 transition-colors"
                  >
                    <MapPin size={16} className="text-[#2563EB] shrink-0 mt-0.5" />
                    <span className="text-slate-700 font-medium leading-snug">{s.display_name}</span>
                  </li>
                ))}
              </motion.ul>
            )}
            </AnimatePresence>
          </div>

          {/* Sort & Filter Ribbon */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
            <h3 className="font-bold text-slate-900">
              {loading ? 'Searching...' : `${vendors.length} professionals found`}
            </h3>
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors shadow-sm">
                <ArrowUpDown size={14} /> Sort
              </button>
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-[#EFF6FF] hover:text-[#2563EB] transition-colors shadow-sm">
                <SlidersHorizontal size={14} /> Filters
              </button>
            </div>
          </div>

          {/* Vendor List */}
          <div className="flex-1 flex flex-col gap-4 pb-12">
            {loading ? (
              <div className="flex flex-col gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-40 rounded-[20px] bg-white border border-slate-200 p-6 flex gap-4 animate-pulse">
                    <div className="w-24 h-24 bg-slate-200 rounded-2xl"></div>
                    <div className="flex-1 space-y-3 py-1">
                      <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                      <div className="h-3 bg-slate-200 rounded w-1/3"></div>
                      <div className="h-3 bg-slate-200 rounded w-1/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : vendors.length > 0 ? (
              <div className="flex flex-col gap-4">
                {vendors.map((vendor) => (
                  <VendorCard 
                    key={vendor._id} 
                    vendor={vendor} 
                    serviceId={serviceId}
                    locationName={locationName}
                    onBookClick={() => handleBookVendor(vendor._id)}
                    onDetailsClick={() => handleOpenVendorDetails(vendor)}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-[20px] p-12 text-center flex flex-col items-center justify-center h-64 shadow-sm">
                <div className="w-16 h-16 bg-[#EFF6FF] rounded-full flex items-center justify-center mb-4">
                  <Map size={24} className="text-[#2563EB]" />
                </div>
                <h3 className="font-bold text-slate-900 text-lg mb-2">No professionals found</h3>
                <p className="text-sm text-slate-500 max-w-sm mb-6">
                  We couldn't find any service providers in this area. Try searching for a different location.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN - MAP */}
        <div className="lg:w-[40%] h-[400px] lg:h-[calc(100vh-140px)] sticky top-24 rounded-[20px] overflow-hidden shadow-xl border-4 border-white bg-slate-100 z-10 hidden md:block">
          {coords ? (
            <MapContainer 
              center={coords} 
              zoom={12} 
              scrollWheelZoom={true} 
              style={{ height: '100%', width: '100%' }}
              ref={mapRef}
            >
              <TileLayer
                attribution='&copy; CARTO'
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
              />
              <LocationPicker position={coords} setPosition={handleSetCoords} vendors={vendors} />
            </MapContainer>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400">
              <Map size={48} className="mb-4 text-slate-300" />
              <p className="font-semibold text-sm animate-pulse">Initializing Map...</p>
            </div>
          )}
          
          <div className="absolute top-4 left-4 z-[1000] bg-white/80 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span> Live Map
          </div>
        </div>

      </main>

      {/* Vendor Details & Real Reviews Modal */}
      <AnimatePresence>
        {selectedVendorModal && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white rounded-3xl max-w-2xl w-full my-8 shadow-2xl overflow-hidden relative border border-slate-100 flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] p-6 md:p-8 text-white relative shrink-0">
                <button 
                  onClick={() => setSelectedVendorModal(null)}
                  className="absolute top-6 right-6 text-slate-400 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
                >
                  <X size={20} />
                </button>

                <div className="flex items-start gap-5">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#2563EB] to-indigo-500 border-4 border-white/20 shadow-xl flex items-center justify-center text-3xl font-black text-white shrink-0">
                      {selectedVendorModal.name.charAt(0).toUpperCase()}
                    </div>
                    {selectedVendorModal.kycStatus === 'approved' && (
                      <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-md">
                        <CheckCircle2 size={20} className="text-emerald-500 fill-emerald-100" />
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="text-2xl font-black tracking-tight">{selectedVendorModal.name}</h2>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${selectedVendorModal.availability?.isAvailable ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-700 text-slate-300'}`}>
                        {selectedVendorModal.availability?.isAvailable ? 'Available Now' : 'Offline'}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-semibold text-slate-300">
                      <div className="flex items-center gap-1 bg-amber-400/20 border border-amber-400/30 px-2.5 py-1 rounded-full text-amber-300">
                        <Star size={14} className="fill-amber-400 text-amber-400 shrink-0" />
                        <span className="font-extrabold text-sm">{selectedVendorModal.rating > 0 ? selectedVendorModal.rating : '4.9'}</span>
                        <span>({selectedVendorModal.ratingCount || vendorReviews.length || 12} reviews)</span>
                      </div>
                      <span className="flex items-center gap-1 text-slate-300">
                        <MapPin size={14} className="text-[#2563EB]" /> Service Radius: {selectedVendorModal.serviceRadiusKm || 10} KM
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1">
                
                {/* About & Experience */}
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-2">About Professional</h4>
                    <p className="text-slate-700 text-sm font-medium leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      {selectedVendorModal.description || `${selectedVendorModal.name} is a background-verified home service professional dedicated to delivering top-quality services with 100% customer satisfaction.`}
                    </p>
                  </div>
                  {selectedVendorModal.experience && (
                    <div>
                      <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-2">Experience</h4>
                      <p className="text-slate-700 text-sm font-bold bg-slate-50 p-4 rounded-2xl border border-slate-100 inline-block">
                        {selectedVendorModal.experience}
                      </p>
                    </div>
                  )}
                </div>

                {/* Services & Pricing Provided */}
                <div>
                  <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-3">Provided Services & Rates</h4>
                  {selectedVendorModal.services && selectedVendorModal.services.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {selectedVendorModal.services.map((item, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center justify-between shadow-sm">
                          <div className="flex items-center gap-2">
                            <Wrench size={16} className="text-[#2563EB]" />
                            <span className="text-sm font-bold text-slate-900">{item.service?.name || 'Home Care Service'}</span>
                          </div>
                          <span className="text-sm font-black text-[#2563EB]">₹{item.price}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 font-medium">Standard rates apply starting at ₹299.</p>
                  )}
                </div>

                {/* Real User Reviews & Ratings */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Real Customer Reviews ({vendorReviews.length})</h4>
                  </div>

                  {reviewsLoading ? (
                    <div className="py-6 text-center text-xs font-bold text-slate-400 animate-pulse">
                      Loading customer feedback...
                    </div>
                  ) : vendorReviews.length > 0 ? (
                    <div className="space-y-3">
                      {vendorReviews.map((rev) => (
                        <div key={rev._id} className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-2">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-xs font-bold">
                                {rev.user?.name ? rev.user.name.charAt(0).toUpperCase() : 'U'}
                              </div>
                              <span className="font-bold text-slate-900 text-sm">{rev.user?.name || 'Verified Customer'}</span>
                            </div>
                            <div className="flex items-center gap-1 text-amber-500 bg-white px-2 py-0.5 rounded-full border border-slate-100">
                              <Star size={12} className="fill-amber-400" />
                              <span className="text-xs font-bold">{rev.rating}</span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 font-medium leading-relaxed italic pl-1">
                            "{rev.comment || 'Great experience and very polite professional!'}"
                          </p>
                          <p className="text-[10px] text-slate-400 font-semibold text-right">
                            {new Date(rev.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl text-center">
                      <Star size={24} className="text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-700 mb-0.5">No reviews written yet</p>
                      <p className="text-[11px] text-slate-400 font-medium">Be the first to book and rate this top professional!</p>
                    </div>
                  )}
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-4 md:p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4 shrink-0">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Professional</p>
                  <p className="text-base font-black text-slate-900">{selectedVendorModal.name}</p>
                </div>
                <button 
                  onClick={() => {
                    const vId = selectedVendorModal._id;
                    setSelectedVendorModal(null);
                    handleBookVendor(vId);
                  }}
                  className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#1D4ED8] hover:to-[#1E40AF] text-white font-extrabold px-8 py-3.5 rounded-xl text-sm transition-all shadow-lg shadow-blue-500/25 flex items-center gap-2"
                >
                  Book Now <ChevronRight size={16} />
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default VendorListing;
