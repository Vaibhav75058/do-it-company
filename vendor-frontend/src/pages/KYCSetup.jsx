import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, MapPin, AlertCircle, CheckCircle2, ChevronRight, Navigation, Search, Upload } from 'lucide-react';
import { uploadFileRequest } from '../services/api';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer, hoverLift, tapShrink } from '../utils/animations';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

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
      eventHandlers={{
        dragend: (e) => {
          setPosition(e.target.getLatLng());
        }
      }}
    />
  ) : null;
};

const KYCSetup = () => {
  const { vendor, verifyKYC, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [position, setPosition] = useState(null); 
  const [description, setDescription] = useState('');
  const [serviceRadiusKm, setServiceRadiusKm] = useState(10);
  const [idProofFile, setIdProofFile] = useState(null);
  const [certificationFile, setCertificationFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  const mapRef = useRef();

  const defaultCenter = { lat: 28.6139, lng: 77.2090 };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (vendor?.location?.coordinates && vendor.location.coordinates[0] !== 0) {
      const vendorLng = vendor.location.coordinates[0];
      const vendorLat = vendor.location.coordinates[1];
      setPosition({ lat: vendorLat, lng: vendorLng });
    }
    if (vendor?.description) {
      setDescription(vendor.description);
    }
    if (vendor?.serviceRadiusKm) {
      setServiceRadiusKm(vendor.serviceRadiusKm);
    }
  }, [vendor, isAuthenticated]);

  const handleGetCurrentLocation = () => {
    setIsLocating(true);
    setError('');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setPosition(newPos);
          if (mapRef.current) {
            mapRef.current.flyTo(newPos, 14);
          }
          setIsLocating(false);
        },
        (err) => {
          setError('Could not retrieve browser geolocation coordinates. Please search manually.');
          setIsLocating(false);
        }
      );
    } else {
      setError('Geolocation not supported in browser.');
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
        if (mapRef.current) {
          mapRef.current.flyTo(newPos, 14);
        }
      } else {
        alert('Location not found. Try a different search query.');
      }
    } catch (err) {
      console.error('Nominatim error', err);
      alert('Search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!position) {
      setError('Please select a service base location on the map.');
      setLoading(false);
      return;
    }

    try {
      let idProofUrl = null;
      let certificationUrl = null;

      if (idProofFile) {
        const uploadRes = await uploadFileRequest(idProofFile);
        if (uploadRes.success) idProofUrl = uploadRes.url;
      }

      if (certificationFile) {
        const uploadRes = await uploadFileRequest(certificationFile);
        if (uploadRes.success) certificationUrl = uploadRes.url;
      }

      const kycData = {
        coordinates: [position.lng, position.lat], 
        description,
        serviceRadiusKm: Number(serviceRadiusKm)
      };

      if (idProofUrl) kycData.idProof = idProofUrl;
      if (certificationUrl) kycData.certification = certificationUrl;

      const res = await verifyKYC(kycData);

      if (res.success) {
        setSuccess('KYC details updated and approved!');
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('An error occurred during KYC submission.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col font-sans">
      <header className="bg-white/80 backdrop-blur-xl border-b border-[#E2E8F0] py-4 shadow-sm sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 flex justify-between items-center">
          <span className="font-black text-xl tracking-tight text-[#0F172A] flex items-center gap-1.5">
            Do It <span className="bg-[#2563EB] text-white px-2 py-0.5 rounded-lg text-sm">Partner</span>
          </span>
          <button onClick={logout} className="text-sm font-bold text-[#E11D48] hover:text-[#BE123C] transition-colors cursor-pointer">
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-12">
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          <motion.div variants={fadeInUp} className="text-center">
            <div className="inline-flex bg-[#EFF6FF] text-[#2563EB] p-4 rounded-[20px] mb-5 shadow-sm border border-[#2563EB]/10">
              <ShieldCheck size={32} />
            </div>
            <h2 className="text-3xl font-black text-[#0F172A]">Verification & KYC</h2>
            <p className="text-[#64748B] mt-2 font-medium">Define your business service area and upload required documents.</p>
          </motion.div>

          {vendor?.kycStatus === 'approved' && (
            <motion.div variants={fadeInUp} className="bg-[#059669]/10 border border-[#059669]/20 text-[#059669] p-5 rounded-[20px] flex gap-3 items-start font-semibold shadow-sm">
              <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-[#065F46] text-sm">Verification Approved!</p>
                <p className="text-sm mt-1 text-[#047857]">Your partner console is active and you are visible to nearby customers.</p>
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div variants={fadeInUp} className="bg-[#E11D48]/10 border border-[#E11D48]/20 text-[#E11D48] p-4 rounded-[20px] flex gap-3 items-start text-sm font-semibold">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div variants={fadeInUp} className="bg-[#059669]/10 border border-[#059669]/20 text-[#059669] p-4 rounded-[20px] flex gap-3 items-start text-sm font-semibold">
              <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
              <span>{success}</span>
            </motion.div>
          )}

          <motion.form variants={fadeInUp} onSubmit={handleSubmit} className="bg-white border border-[#E2E8F0] p-8 rounded-[24px] shadow-sm space-y-6">
            
            {/* Map Section */}
            <div>
              <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-3">Service Base Location</label>
              <div className="w-full h-[300px] rounded-[20px] overflow-hidden border border-[#E2E8F0] relative group shadow-sm">
                <div className="absolute top-4 left-4 right-14 z-[1000] flex shadow-md rounded-xl overflow-hidden border border-[#E2E8F0] bg-white/95 backdrop-blur-md">
                  <div className="pl-3 flex items-center pointer-events-none">
                    {isSearching ? <div className="w-4 h-4 border-2 border-[#2563EB] border-t-transparent rounded-full animate-spin"></div> : <Search size={16} className="text-[#64748B]" />}
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
                    placeholder="Search city or area... (Press Enter)"
                    className="w-full bg-transparent py-3 px-3 text-sm font-medium text-[#0F172A] focus:outline-none placeholder-[#94A3B8]"
                  />
                </div>
                
                <MapContainer 
                  center={position || defaultCenter} 
                  zoom={13} 
                  style={{ height: '100%', width: '100%' }}
                  ref={mapRef}
                  zoomControl={false}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap'
                  />
                  <LocationPicker position={position} setPosition={setPosition} />
                </MapContainer>

                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleGetCurrentLocation}
                  disabled={isLocating}
                  className="absolute bottom-4 right-4 z-[1000] w-10 h-10 bg-white rounded-xl shadow-md border border-[#E2E8F0] flex items-center justify-center text-[#0F172A] hover:text-[#2563EB] transition-colors cursor-pointer disabled:opacity-50"
                  title="Find my location"
                >
                  <Navigation size={18} className={`${isLocating ? "animate-spin text-[#2563EB]" : ""}`} />
                </motion.button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2">Service Radius (km)</label>
                <select 
                  value={serviceRadiusKm}
                  onChange={(e) => setServiceRadiusKm(e.target.value)}
                  className="w-full bg-[#FAFBFC] border border-[#E2E8F0] rounded-xl px-4 py-3.5 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] text-sm font-semibold appearance-none"
                  required
                >
                  <option value="5">5 km radius</option>
                  <option value="10">10 km radius</option>
                  <option value="15">15 km radius</option>
                  <option value="20">20 km radius</option>
                  <option value="25">25 km radius</option>
                </select>
                <p className="text-[11px] text-[#94A3B8] mt-2 font-medium">Job requests will be filtered by this distance.</p>
              </div>
              
              <div className="row-span-2">
                <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2">Business Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your expertise, tools, and specialized services..."
                  rows={5}
                  className="w-full bg-[#FAFBFC] border border-[#E2E8F0] rounded-xl p-4 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] placeholder-[#94A3B8] font-medium resize-none h-[118px]"
                  required
                ></textarea>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#E2E8F0] pt-6 mt-6">
              {/* Document Uploads */}
              <div>
                <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2">Govt ID Proof</label>
                <div className="relative group">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setIdProofFile(e.target.files[0])}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    required={!vendor?.kycDocs?.idProof}
                  />
                  <div className={`w-full bg-[#FAFBFC] border-2 border-dashed ${idProofFile || vendor?.kycDocs?.idProof ? 'border-[#059669] bg-[#059669]/5' : 'border-[#E2E8F0] group-hover:border-[#2563EB]'} rounded-xl p-4 flex flex-col items-center justify-center text-center transition-colors h-[100px]`}>
                    <Upload size={20} className={idProofFile || vendor?.kycDocs?.idProof ? 'text-[#059669] mb-1' : 'text-[#94A3B8] mb-1 group-hover:text-[#2563EB]'} />
                    <span className={`text-xs font-semibold ${idProofFile || vendor?.kycDocs?.idProof ? 'text-[#059669]' : 'text-[#64748B]'}`}>
                      {idProofFile ? idProofFile.name : (vendor?.kycDocs?.idProof ? 'Document Uploaded' : 'Tap to upload ID')}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#64748B] uppercase tracking-wider mb-2">Trade License</label>
                <div className="relative group">
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setCertificationFile(e.target.files[0])}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    required={!vendor?.kycDocs?.certification}
                  />
                  <div className={`w-full bg-[#FAFBFC] border-2 border-dashed ${certificationFile || vendor?.kycDocs?.certification ? 'border-[#059669] bg-[#059669]/5' : 'border-[#E2E8F0] group-hover:border-[#2563EB]'} rounded-xl p-4 flex flex-col items-center justify-center text-center transition-colors h-[100px]`}>
                    <Upload size={20} className={certificationFile || vendor?.kycDocs?.certification ? 'text-[#059669] mb-1' : 'text-[#94A3B8] mb-1 group-hover:text-[#2563EB]'} />
                    <span className={`text-xs font-semibold ${certificationFile || vendor?.kycDocs?.certification ? 'text-[#059669]' : 'text-[#64748B]'}`}>
                      {certificationFile ? certificationFile.name : (vendor?.kycDocs?.certification ? 'Document Uploaded' : 'Tap to upload License')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <motion.button
              variants={tapShrink}
              whileHover="hover"
              whileTap="tap"
              type="submit"
              disabled={loading}
              className="w-full bg-[#0F172A] hover:bg-[#1e293b] text-white font-bold py-4 rounded-xl text-sm flex items-center justify-center gap-2 transition-all shadow-md disabled:opacity-70 mt-6"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>{vendor?.kycStatus === 'approved' ? 'Update Details' : 'Submit KYC & Launch Console'} <ChevronRight size={16} /></>
              )}
            </motion.button>
          </motion.form>
        </motion.div>
      </main>
    </div>
  );
};

export default KYCSetup;
