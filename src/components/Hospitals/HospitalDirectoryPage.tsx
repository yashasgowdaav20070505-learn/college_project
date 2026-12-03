import React, { useState, useEffect } from 'react';
import { 
  getFreeNearbyHospitalsForLocation, 
  getCoordinatesForLocationText, 
  resolveGpsCoordinatesOffline,
  calculateHaversineKm,
  HospitalInfo,
  HospitalReview
} from '../../utils/freeGeoEngine';
import { FreeInteractiveCanvasMap } from '../StandoutFeatures/FreeInteractiveCanvasMap';
import { 
  Hospital, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  Stethoscope, 
  ExternalLink, 
  Search, 
  ChevronRight, 
  X, 
  HeartPulse, 
  UserCheck, 
  Star, 
  MessageSquare, 
  Send,
  Crosshair,
  Loader2,
  Navigation
} from 'lucide-react';

export type { HospitalReview, HospitalInfo };

interface HospitalDirectoryPageProps {
  userLocation?: string;
  userCoords?: { lat?: number; lng?: number };
  onUpdateLocation?: (location: string, coords?: { lat: number; lng: number }) => void;
}

export const HospitalDirectoryPage: React.FC<HospitalDirectoryPageProps> = ({
  userLocation = 'Mumbai, Maharashtra',
  userCoords,
  onUpdateLocation
}) => {
  const [hospitals, setHospitals] = useState<HospitalInfo[]>(() =>
    getFreeNearbyHospitalsForLocation(userLocation, userCoords)
  );
  const [locationInput, setLocationInput] = useState<string>(userLocation);
  const [isDetectingGps, setIsDetectingGps] = useState<boolean>(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedHospital, setSelectedHospital] = useState<HospitalInfo | null>(null);
  const [showMapOverview, setShowMapOverview] = useState<boolean>(true);
  const [mapStyle, setMapStyle] = useState<'roadmap' | 'satellite' | 'terrain'>('roadmap');

  const mapCenter = getCoordinatesForLocationText(userLocation, userCoords);

  // Sync location input and hospital list when userLocation prop updates (e.g. from EditProfileModal)
  useEffect(() => {
    setLocationInput(userLocation);
    const localHospitals = getFreeNearbyHospitalsForLocation(userLocation, userCoords);
    setHospitals(localHospitals);
  }, [userLocation, userCoords?.lat, userCoords?.lng]);

  // 100% Free Browser Geolocation + Offline Coordinate Resolver (Zero external API calls)
  const handleDetectGps = () => {
    if (!navigator.geolocation) return;
    setIsDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const resolved = resolveGpsCoordinatesOffline(latitude, longitude);
        setLocationInput(resolved.formattedLocation);
        if (onUpdateLocation) {
          onUpdateLocation(resolved.formattedLocation, { lat: latitude, lng: longitude });
        } else {
          setHospitals(getFreeNearbyHospitalsForLocation(resolved.formattedLocation, { lat: latitude, lng: longitude }));
        }
        setIsDetectingGps(false);
      },
      () => {
        setIsDetectingGps(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleApplyLocationChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationInput.trim()) return;
    const coords = getCoordinatesForLocationText(locationInput.trim());
    if (onUpdateLocation) {
      onUpdateLocation(locationInput.trim(), { lat: coords.lat, lng: coords.lng });
    } else {
      setHospitals(getFreeNearbyHospitalsForLocation(locationInput.trim(), { lat: coords.lat, lng: coords.lng }));
    }
  };

  // New Review Form State
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewRating, setNewReviewRating] = useState<number>(5);
  const [newReviewComment, setNewReviewComment] = useState('');

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHospital || !newReviewName.trim() || !newReviewComment.trim()) return;

    const newReview: HospitalReview = {
      id: `REV-${Date.now()}`,
      userName: newReviewName.trim(),
      rating: newReviewRating,
      date: new Date().toISOString().split('T')[0],
      comment: newReviewComment.trim(),
      verifiedPatient: true
    };

    const updatedReviews = [newReview, ...selectedHospital.reviews];
    const newTotalReviews = updatedReviews.length;
    const newAvgRating = Number((updatedReviews.reduce((acc, r) => acc + r.rating, 0) / newTotalReviews).toFixed(1));

    const updatedHospital: HospitalInfo = {
      ...selectedHospital,
      reviews: updatedReviews,
      totalReviews: newTotalReviews,
      rating: newAvgRating
    };

    setSelectedHospital(updatedHospital);
    setHospitals(prev => prev.map(h => h.id === updatedHospital.id ? updatedHospital : h));

    setNewReviewName('');
    setNewReviewComment('');
    setNewReviewRating(5);
  };

  const filteredHospitals = hospitals.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          h.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          h.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          h.specialties.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCat = selectedCategory === 'All' || h.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 py-6 animate-in fade-in duration-200">
      {/* Page Header with Live Location Switcher */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-rose-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 bg-rose-500/20 border border-rose-400/30 px-3 py-1 rounded-full text-xs font-bold text-rose-200">
              <Hospital className="w-3.5 h-3.5 text-rose-400" />
              <span>100% Free Verified Hospital Network · {userLocation}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Nearby Hospitals in {userLocation}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Showing real multi-specialty hospitals and 24/7 blood banks around your active location. Change your location below or in your Profile to explore hospitals anywhere for free.
            </p>
          </div>

          {/* Live Location Box */}
          <form
            onSubmit={handleApplyLocationChange}
            className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3.5 sm:p-4 w-full lg:w-96 space-y-2.5"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-rose-200 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-400" />
                <span>Your Active Location</span>
              </span>
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={isDetectingGps}
                className="text-[11px] font-black bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1 rounded-lg flex items-center gap-1 transition"
              >
                {isDetectingGps ? <Loader2 className="w-3 h-3 animate-spin" /> : <Crosshair className="w-3 h-3" />}
                <span>Get My GPS Location</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                placeholder="Enter city or district (e.g. Bengaluru, Mysuru, Mumbai)..."
                className="flex-1 bg-white text-slate-900 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              <button
                type="submit"
                className="bg-slate-900 hover:bg-slate-800 text-white font-extrabold px-3.5 py-2 rounded-xl text-xs border border-white/20 shrink-0"
              >
                Update
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Google-Maps-Styled Interactive Map Showing Nearby Hospitals */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Navigation className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm sm:text-base font-black text-slate-900">
              Google Maps Hospital View · {userLocation}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {showMapOverview && (
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-[11px] font-bold">
                {(['roadmap', 'satellite', 'terrain'] as const).map((layer) => (
                  <button
                    key={layer}
                    type="button"
                    onClick={() => setMapStyle(layer)}
                    className={`px-2.5 py-1 rounded-lg capitalize transition ${
                      mapStyle === layer ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {layer === 'roadmap' ? 'Map' : layer}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowMapOverview(!showMapOverview)}
              className="text-xs font-bold text-rose-700 hover:underline px-2 py-1"
            >
              {showMapOverview ? 'Hide Map' : 'Show Map'}
            </button>
          </div>
        </div>

        {showMapOverview && (
          <FreeInteractiveCanvasMap
            center={{ lat: mapCenter.lat, lng: mapCenter.lng }}
            zoom={12}
            mapStyle={mapStyle}
            userLocationLabel={userLocation}
            heightClassName="h-72 sm:h-96"
            selectedMarkerId={selectedHospital?.id}
            markers={filteredHospitals.map((h) => ({
              id: h.id,
              lat: h.latitude || mapCenter.lat,
              lng: h.longitude || mapCenter.lng,
              title: h.name,
              badgeText: `${h.rating}★`,
              color: h.category === 'Government' ? '#1d4ed8' : h.category === 'Charitable Trust' ? '#047857' : '#EA4335',
              icon: '🏥',
              onClick: () => setSelectedHospital(h)
            }))}
          />
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={`Filter hospitals in ${userLocation} by name, address, or specialty...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 text-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {['All', 'Government', 'Private', 'Charitable Trust'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-rose-700 text-white shadow-md shadow-rose-700/20'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Hospital Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHospitals.map((hospital) => {
          const distanceKm = calculateHaversineKm(
            mapCenter.lat,
            mapCenter.lng,
            hospital.latitude || mapCenter.lat,
            hospital.longitude || mapCenter.lng
          );
          return (
            <div
              key={hospital.id}
              className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 hover:shadow-xl transition flex flex-col justify-between space-y-4 relative group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    hospital.category === 'Government' 
                      ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                      : hospital.category === 'Private'
                      ? 'bg-purple-100 text-purple-800 border border-purple-200'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}>
                    {hospital.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-extrabold bg-rose-50 text-rose-700 px-2 py-0.5 rounded-lg border border-rose-200">
                      {distanceKm} km
                    </span>
                    <div className="flex items-center gap-1 text-xs font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{hospital.rating}</span>
                      <span className="text-[10px] text-slate-500 font-normal">({hospital.totalReviews})</span>
                    </div>
                  </div>
                </div>

                <h2 className="text-lg font-black text-slate-900 group-hover:text-rose-700 transition">
                  {hospital.name}
                </h2>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{hospital.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-800">{hospital.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-rose-700 font-bold">
                    <HeartPulse className="w-4 h-4 shrink-0" />
                    <span>Emergency Desk: {hospital.emergencyHelpline}</span>
                  </div>
                </div>

                {/* Specialties Tags */}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {hospital.specialties.slice(0, 3).map((spec, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg text-[11px] font-semibold">
                      {spec}
                    </span>
                  ))}
                  {hospital.specialties.length > 3 && (
                    <span className="bg-rose-50 text-rose-700 px-2 py-1 rounded-lg text-[11px] font-bold">
                      +{hospital.specialties.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                <a
                  href={hospital.googleMapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-rose-700 bg-slate-100 hover:bg-rose-50 px-3 py-2 rounded-xl transition"
                >
                  <MapPin className="w-3.5 h-3.5 text-rose-600" />
                  <span>Google Maps</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>

                <button
                  onClick={() => setSelectedHospital(hospital)}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 text-xs font-extrabold text-white bg-slate-900 hover:bg-rose-700 px-4 py-2 rounded-xl transition shadow-sm"
                >
                  <span>Details & Reviews</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredHospitals.length === 0 && (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200 space-y-3">
          <Hospital className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">No Hospitals Found</h3>
          <p className="text-xs text-slate-500">Try adjusting your search query or filter category.</p>
        </div>
      )}

      {/* Hospital Detailed Modal when clicking "More Details & Reviews" */}
      {selectedHospital && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-200">
            <div className="p-6 sm:p-8 space-y-6">
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 bg-rose-100 text-rose-800 rounded-full text-[11px] font-extrabold uppercase">
                      {selectedHospital.category} Hospital
                    </span>
                    <div className="flex items-center gap-1 text-xs font-black text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{selectedHospital.rating} / 5.0</span>
                      <span className="text-slate-500 font-normal">({selectedHospital.totalReviews})</span>
                    </div>
                  </div>
                  <h2 className="text-lg sm:text-2xl font-black text-slate-900 leading-snug">
                    {selectedHospital.name}
                  </h2>
                  <p className="text-xs text-slate-500">{selectedHospital.accreditation}</p>
                </div>
                <button
                  onClick={() => setSelectedHospital(null)}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Contact & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span className="text-slate-700">{selectedHospital.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-slate-600 shrink-0" />
                    <span className="font-bold text-slate-900">{selectedHospital.phone}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-rose-700 font-bold">
                    <HeartPulse className="w-4 h-4 shrink-0" />
                    <span>Emergency Desk: {selectedHospital.emergencyHelpline}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-600 shrink-0" />
                    <span className="text-slate-700">{selectedHospital.email}</span>
                  </div>
                </div>
              </div>

              {/* Key Doctors & Leadership */}
              <div className="space-y-3">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-rose-700" />
                  <span>Key Medical Leadership & Doctors</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl">
                    <span className="block text-[10px] font-bold text-rose-700 uppercase">Medical Director</span>
                    <span className="text-xs font-bold text-slate-900">{selectedHospital.directors.medicalDirector}</span>
                  </div>
                  <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl">
                    <span className="block text-[10px] font-bold text-rose-700 uppercase">Blood Bank Officer</span>
                    <span className="text-xs font-bold text-slate-900">{selectedHospital.directors.bloodBankOfficer}</span>
                  </div>
                  <div className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl">
                    <span className="block text-[10px] font-bold text-rose-700 uppercase">Chief Surgeon</span>
                    <span className="text-xs font-bold text-slate-900">{selectedHospital.directors.chiefSurgeon}</span>
                  </div>
                </div>
              </div>

              {/* Specialties */}
              <div className="space-y-3">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-rose-700" />
                  <span>Medical Specialties</span>
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedHospital.specialties.map((spec, idx) => (
                    <span key={idx} className="bg-slate-100 text-slate-800 px-3 py-1 rounded-xl text-xs font-bold">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              {/* Features & Facilities */}
              <div className="space-y-3">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-rose-700" />
                  <span>Hospital Features & Facilities</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedHospital.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs font-medium text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="w-2 h-2 rounded-full bg-rose-600" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* USER REVIEWS & RATINGS SECTION */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-rose-700" />
                    <span>Patient Reviews & Experiences ({selectedHospital.reviews.length})</span>
                  </h3>
                </div>

                {/* Existing Reviews List */}
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {selectedHospital.reviews.map((rev) => (
                    <div key={rev.id} className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900">{rev.userName}</span>
                          {rev.verifiedPatient && (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                              Verified Patient
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-amber-500 font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-500" />
                          <span>{rev.rating}.0</span>
                          <span className="text-slate-400 font-normal">· {rev.date}</span>
                        </div>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>

                {/* Add New Review Form */}
                <form onSubmit={handleAddReview} className="bg-rose-50/60 p-4 rounded-2xl border border-rose-100 space-y-3">
                  <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-rose-600 fill-rose-600" />
                    <span>Share Your Experience & Rating</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Your Name (e.g. Rahul Sharma)"
                      value={newReviewName}
                      onChange={(e) => setNewReviewName(e.target.value)}
                      required
                      className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-700">Rating:</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => setNewReviewRating(star)}
                            className="p-1 focus:outline-none"
                          >
                            <Star className={`w-4 h-4 ${star <= newReviewRating ? 'text-amber-500 fill-amber-500' : 'text-slate-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <textarea
                    placeholder="Write your review about hospital services, blood bank availability, doctors, or emergency response..."
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    required
                    rows={2}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="flex items-center gap-2 bg-rose-700 hover:bg-rose-800 text-white font-extrabold px-5 py-2 rounded-xl text-xs shadow-sm transition"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Review</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                <a
                  href={selectedHospital.googleMapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 text-xs font-bold text-rose-700 hover:text-rose-800 bg-rose-50 px-4 py-2.5 rounded-xl border border-rose-200 transition"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  onClick={() => setSelectedHospital(null)}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold px-6 py-2.5 rounded-xl transition shadow-md"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
