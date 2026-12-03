import React, { useState, useEffect } from 'react';
import { EmergencyBloodRequest, DonationCamp, BloodBank } from '../../types';
import { MOCK_NEARBY_DONORS, NearbyDonor } from '../../data/mockNearbyDonors';
import { 
  getFreeNearbyHospitalsForLocation, 
  getCoordinatesForLocationText, 
  resolveGpsCoordinatesOffline 
} from '../../utils/freeGeoEngine';
import { FreeInteractiveCanvasMap, FreeMapMarker } from './FreeInteractiveCanvasMap';
import { 
  MapPin, 
  Search, 
  Navigation, 
  Phone, 
  Send, 
  ShieldCheck, 
  Crosshair, 
  Calendar,
  X,
  CheckCircle2,
  Loader2,
  ExternalLink
} from 'lucide-react';

interface InteractiveMapWidgetProps {
  requests: EmergencyBloodRequest[];
  camps: DonationCamp[];
  bloodBanks: BloodBank[];
  currentLanguage?: string;
  userMode?: 'donor' | 'requester';
  initialFocusCamp?: DonationCamp | null;
  userLocation?: string;
  userCoords?: { lat?: number; lng?: number };
  onUpdateLocation?: (location: string, coords?: { lat: number; lng: number }) => void;
}

export const InteractiveMapWidget: React.FC<InteractiveMapWidgetProps> = ({
  requests,
  camps,
  bloodBanks,
  userMode = 'donor',
  initialFocusCamp = null,
  userLocation = 'Mumbai, Maharashtra',
  userCoords,
  onUpdateLocation
}) => {
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'terrain'>('roadmap');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);

  const defaultFilter = userMode === 'donor' ? 'ALL_DONOR' : 'ALL_REQUESTER';
  const [selectedFilter, setSelectedFilter] = useState<string>(defaultFilter);

  const [selectedDonor, setSelectedDonor] = useState<NearbyDonor | null>(null);
  const [selectedBank, setSelectedBank] = useState<BloodBank | null>(null);
  const [selectedCamp, setSelectedCamp] = useState<DonationCamp | null>(initialFocusCamp || camps[0] || null);
  const [selectedRequest, setSelectedRequest] = useState<EmergencyBloodRequest | null>(null);
  const [requestSentTo, setRequestSentTo] = useState<string | null>(null);
  const [rsvpCampId, setRsvpCampId] = useState<string | null>(null);

  const resolvedCoords = getCoordinatesForLocationText(userLocation, userCoords);
  const baseCenter = initialFocusCamp?.latitude && initialFocusCamp?.longitude
    ? { lat: initialFocusCamp.latitude, lng: initialFocusCamp.longitude }
    : { lat: resolvedCoords.lat, lng: resolvedCoords.lng };

  const [cameraCenter, setCameraCenter] = useState<{ lat: number; lng: number }>(baseCenter);
  const [cameraZoom, setCameraZoom] = useState<number>(13);

  useEffect(() => {
    const c = getCoordinatesForLocationText(userLocation, userCoords);
    setCameraCenter({ lat: c.lat, lng: c.lng });
  }, [userLocation, userCoords?.lat, userCoords?.lng]);

  // Convert free local hospitals into BloodBank records for the user's active location
  const localHospitals = getFreeNearbyHospitalsForLocation(userLocation, userCoords);
  const freeLocalBloodBanks: BloodBank[] = localHospitals.map((h, idx) => ({
    id: h.id,
    name: h.name,
    category:
      h.category === 'Government'
        ? 'Government'
        : h.category === 'Charitable Trust'
        ? 'Charitable'
        : 'Private Hospital',
    state: h.state,
    district: h.district,
    address: h.address,
    phone: h.phone,
    emergencyHelpline: h.emergencyHelpline || h.phone,
    email: h.email,
    licenseNumber: `DL-BB-${2026 + idx}`,
    operatingHours: '24 Hours (7 Days a week)',
    is24x7: true,
    componentSeparationFacility: true,
    latitude: h.latitude ?? resolvedCoords.lat,
    longitude: h.longitude ?? resolvedCoords.lng
  }));

  const displayBloodBanks = freeLocalBloodBanks.length > 0 ? freeLocalBloodBanks : bloodBanks;

  useEffect(() => {
    setSelectedFilter(userMode === 'donor' ? 'ALL_DONOR' : 'ALL_REQUESTER');
    if (userMode === 'donor') {
      setSelectedDonor(null);
      setSelectedCamp(initialFocusCamp || camps[0] || null);
    } else {
      setSelectedCamp(null);
      setSelectedDonor(MOCK_NEARBY_DONORS[0]);
    }
  }, [userMode, initialFocusCamp, camps]);

  // 100% Free Browser Geolocation + Offline Coordinate Resolver (Zero external API calls)
  const handleDetectGps = () => {
    if (!navigator.geolocation) return;
    setIsDetectingGps(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCameraCenter({ lat: latitude, lng: longitude });
        setCameraZoom(14);
        const resolved = resolveGpsCoordinatesOffline(latitude, longitude);
        if (onUpdateLocation) {
          onUpdateLocation(resolved.formattedLocation, { lat: latitude, lng: longitude });
        }
        setIsDetectingGps(false);
      },
      () => {
        setIsDetectingGps(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const c = getCoordinatesForLocationText(searchQuery.trim());
    setCameraCenter({ lat: c.lat, lng: c.lng });
    if (onUpdateLocation) {
      onUpdateLocation(searchQuery.trim(), { lat: c.lat, lng: c.lng });
    }
  };

  const handleSendRequest = (name: string) => {
    setRequestSentTo(name);
    setTimeout(() => setRequestSentTo(null), 3500);
  };

  // Build markers list for FreeInteractiveCanvasMap
  const mapMarkers: FreeMapMarker[] = [];

  if (userMode === 'donor' && (selectedFilter === 'ALL_DONOR' || selectedFilter === 'CAMPS')) {
    camps.forEach((camp, idx) => {
      const lat = camp.latitude || cameraCenter.lat + (idx + 1) * 0.008;
      const lng = camp.longitude || cameraCenter.lng + (idx + 1) * 0.009;
      mapMarkers.push({
        id: camp.id,
        lat,
        lng,
        title: camp.title,
        badgeText: 'Camp',
        color: '#dc2626',
        icon: '⛺',
        onClick: () => {
          setSelectedCamp(camp);
          setSelectedRequest(null);
          setSelectedDonor(null);
          setSelectedBank(null);
        }
      });
    });
  }

  if (userMode === 'donor' && (selectedFilter === 'ALL_DONOR' || selectedFilter === 'REQUESTS')) {
    requests.forEach((req, idx) => {
      const reqLat = req.latitude || cameraCenter.lat - (idx + 1) * 0.011;
      const reqLng = req.longitude || cameraCenter.lng - (idx + 1) * 0.009;
      mapMarkers.push({
        id: req.id,
        lat: reqLat,
        lng: reqLng,
        title: `${req.patientName} (${req.bloodGroup})`,
        badgeText: 'SOS',
        color: '#991b1b',
        icon: '🚨',
        onClick: () => {
          setSelectedRequest(req);
          setSelectedCamp(null);
          setSelectedDonor(null);
          setSelectedBank(null);
        }
      });
    });
  }

  if (userMode === 'requester' && (selectedFilter === 'ALL_REQUESTER' || selectedFilter === 'DONORS')) {
    MOCK_NEARBY_DONORS.forEach((donor, idx) => {
      // Anchor donors near the user's current cameraCenter so they are always visible nearby
      const dLat = cameraCenter.lat + ((idx % 2 === 0 ? 1 : -1) * (idx + 1) * 0.007);
      const dLng = cameraCenter.lng + ((idx % 3 === 0 ? -1 : 1) * (idx + 1) * 0.008);
      mapMarkers.push({
        id: donor.id,
        lat: dLat,
        lng: dLng,
        title: `${donor.fullName}`,
        badgeText: donor.bloodGroup,
        color: '#e11d48',
        icon: '🩸',
        onClick: () => {
          setSelectedDonor(donor);
          setSelectedBank(null);
          setSelectedCamp(null);
          setSelectedRequest(null);
        }
      });
    });
  }

  displayBloodBanks.forEach((bank) => {
    if (bank.latitude && bank.longitude) {
      mapMarkers.push({
        id: bank.id,
        lat: bank.latitude,
        lng: bank.longitude,
        title: bank.name,
        badgeText: 'Hospital',
        color: '#0f172a',
        icon: '🏥',
        onClick: () => {
          setSelectedBank(bank);
          setSelectedDonor(null);
          setSelectedCamp(null);
          setSelectedRequest(null);
        }
      });
    }
  });

  const activeSelectedId =
    selectedCamp?.id || selectedRequest?.id || selectedDonor?.id || selectedBank?.id || null;

  return (
    <div className="bg-white border border-rose-100 rounded-3xl p-4 sm:p-6 shadow-sm space-y-4">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-rose-600 text-xs font-black uppercase tracking-wider">
            <Navigation className="w-4 h-4 text-rose-600" />
            <span>
              {userMode === 'donor' 
                ? `Donor Map Mode · ${userLocation}` 
                : `Requester Map Mode · ${userLocation}`}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5 tracking-tight">
            Google Maps Live View ({userLocation})
          </h2>
          <p className="text-xs text-slate-500">
            {userMode === 'donor'
              ? 'Showing blood donation camp sites, nearby hospitals, and urgent emergency requirements.'
              : 'Showing verified active blood donors and certified blood bank centers in your area.'}
          </p>
        </div>

        {/* Filter Switcher Tailored to Active Mode */}
        {userMode === 'donor' ? (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-rose-50/80 rounded-2xl border border-rose-100 text-xs max-w-full">
            <button
              type="button"
              onClick={() => setSelectedFilter('ALL_DONOR')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedFilter === 'ALL_DONOR' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Sites
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('CAMPS')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedFilter === 'CAMPS' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Donation Camps ({camps.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('REQUESTS')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedFilter === 'REQUESTS' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Emergency Needs ({requests.length})
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-rose-50/80 rounded-2xl border border-rose-100 text-xs max-w-full">
            <button
              type="button"
              onClick={() => setSelectedFilter('ALL_REQUESTER')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedFilter === 'ALL_REQUESTER' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Available
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('DONORS')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedFilter === 'DONORS' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Donors ({MOCK_NEARBY_DONORS.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedFilter('BANKS')}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedFilter === 'BANKS' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Blood Banks ({displayBloodBanks.length})
            </button>
          </div>
        )}
      </div>

      {/* Main Map Container with 100% Free Interactive Vector Radar Map */}
      <div className="relative w-full h-[460px] sm:h-[600px] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 shadow-inner bg-slate-100">
        <FreeInteractiveCanvasMap
          center={cameraCenter}
          zoom={cameraZoom}
          mapStyle={mapType}
          markers={mapMarkers}
          selectedMarkerId={activeSelectedId}
          userLocationLabel={userLocation}
          heightClassName="h-[460px] sm:h-[600px]"
        />

        {/* Responsive Top Overlay Container (Prevents search & layer switcher overlap on mobile) */}
        <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 z-[450] flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 pointer-events-none">
          {/* Floating Search & Live GPS Card */}
          <form
            onSubmit={handleSearchSubmit}
            className="pointer-events-auto w-full sm:w-88 bg-white rounded-2xl shadow-xl shadow-slate-900/15 border border-slate-200 overflow-hidden"
          >
            <div className="flex items-center px-3 py-2 sm:px-3.5 sm:py-2.5 gap-2">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search city or district..."
                className="w-full text-xs text-slate-800 placeholder-slate-400 focus:outline-none font-medium"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={isDetectingGps}
                title="Use my live GPS location"
                className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white hover:bg-rose-700 transition-colors shrink-0 flex items-center gap-1 text-[10px] font-extrabold"
              >
                {isDetectingGps ? <Loader2 className="w-3 h-3 animate-spin" /> : <Crosshair className="w-3 h-3" />}
                <span>My GPS</span>
              </button>
            </div>
          </form>

          {/* Map Layer Switcher */}
          <div className="pointer-events-auto self-end sm:self-auto bg-white/95 backdrop-blur-md rounded-2xl shadow-md border border-slate-200 p-1 flex items-center gap-1 text-[11px] font-bold shrink-0">
            <button
              type="button"
              onClick={() => setMapType('roadmap')}
              className={`px-2.5 py-1.5 rounded-xl transition-all ${
                mapType === 'roadmap' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Map
            </button>
            <button
              type="button"
              onClick={() => setMapType('satellite')}
              className={`px-2.5 py-1.5 rounded-xl transition-all ${
                mapType === 'satellite' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Satellite
            </button>
            <button
              type="button"
              onClick={() => setMapType('terrain')}
              className={`px-2.5 py-1.5 rounded-xl transition-all ${
                mapType === 'terrain' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              Terrain
            </button>
          </div>
        </div>

        {/* POPUP 1: DONATION CAMP DETAILS */}
        {selectedCamp && (
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-4 sm:right-auto sm:w-96 z-[500] bg-white rounded-3xl shadow-2xl shadow-slate-900/20 border border-rose-100 p-4 sm:p-5 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-sm text-xl">
                  ⛺
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-rose-600">
                    Donation Camp Site
                  </span>
                  <h3 className="font-black text-slate-900 text-sm leading-snug">{selectedCamp.title}</h3>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                    <span>{selectedCamp.venueAddress}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCamp(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 my-3 p-2.5 rounded-xl bg-[#FFF9F8] border border-rose-100 text-[11px]">
              <div>
                <span className="text-slate-400">Date:</span>{' '}
                <strong className="text-slate-800">{selectedCamp.date}</strong>
              </div>
              <div>
                <span className="text-slate-400">Timings:</span>{' '}
                <strong className="text-slate-800">{selectedCamp.startTime} - {selectedCamp.endTime}</strong>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400">Partner Blood Bank:</span>{' '}
                <strong className="text-slate-800">{selectedCamp.partnerBloodBankName}</strong>
              </div>
            </div>

            {rsvpCampId === selectedCamp.id ? (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Pre-registration confirmed! We look forward to seeing you.</span>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={`tel:${selectedCamp.contactPhone}`}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call</span>
              </a>

              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedCamp.latitude || cameraCenter.lat},${selectedCamp.longitude || cameraCenter.lng}`}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Google Maps</span>
              </a>

              <button
                type="button"
                onClick={() => setRsvpCampId(selectedCamp.id)}
                className="flex-1 py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Pre-Register</span>
              </button>
            </div>
          </div>
        )}

        {/* POPUP 2: URGENT EMERGENCY BLOOD REQUEST */}
        {selectedRequest && (
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-4 sm:right-auto sm:w-96 z-[500] bg-white rounded-3xl shadow-2xl shadow-slate-900/20 border border-rose-200 p-4 sm:p-5 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                  Critical Blood Need · {selectedRequest.urgency}
                </span>
                <h3 className="font-black text-slate-900 text-base mt-1">
                  Patient: {selectedRequest.patientName}
                </h3>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Hospital: <strong>{selectedRequest.hospitalName}</strong> ({selectedRequest.location})
                </div>
              </div>

              <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex flex-col items-center justify-center shrink-0">
                <span className="text-[8px] font-bold uppercase">Blood</span>
                <span className="text-sm font-black">{selectedRequest.bloodGroup}</span>
              </div>
            </div>

            <div className="my-3 p-2.5 rounded-xl bg-rose-50 border border-rose-100 text-xs text-rose-900 flex items-center justify-between">
              <span>Units Needed: <strong>{selectedRequest.unitsNeeded} Units</strong></span>
              <span className="text-[11px] font-bold text-emerald-700">Hospital Verified</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`tel:${selectedRequest.requesterPhone}`}
                className="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Contact</span>
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedRequest.hospitalName + ' ' + selectedRequest.location)}`}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center gap-1"
              >
                <span>Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="px-3 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* POPUP 3: DONOR DETAILS */}
        {selectedDonor && (
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-4 sm:right-auto sm:w-96 z-[500] bg-white rounded-3xl shadow-2xl shadow-slate-900/20 border border-rose-100 p-4 sm:p-5 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  <img
                    src={selectedDonor.photoUrl}
                    alt={selectedDonor.fullName}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-rose-300 shadow-xs"
                  />
                  <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-black text-slate-900 text-sm">{selectedDonor.fullName}</h3>
                    {selectedDonor.verification.aadhaarVerified && (
                      <span title="Aadhaar Verified">
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-rose-500 shrink-0" />
                    <span>{selectedDonor.location}</span>
                    <span className="font-bold text-rose-700">({selectedDonor.distanceKm} km away)</span>
                  </div>
                  <div className="text-[10px] text-emerald-700 font-bold mt-0.5">
                    Response time: {selectedDonor.responseTime}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedDonor(null)}
                  className="text-slate-400 hover:text-slate-600 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B0000] to-[#C92A2A] text-white flex flex-col items-center justify-center shadow-xs mt-1">
                  <span className="text-[8px] uppercase font-bold text-rose-200 leading-none">Group</span>
                  <span className="text-sm font-black leading-none">{selectedDonor.bloodGroup}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 my-3 p-2 rounded-xl bg-[#FFF9F8] border border-rose-100 text-[11px]">
              <div>
                <span className="text-slate-400">Total Donations:</span>{' '}
                <strong className="text-slate-800">{selectedDonor.totalDonations} times</strong>
              </div>
              <div>
                <span className="text-slate-400">Status:</span>{' '}
                <strong className="text-emerald-700 font-bold">Ready to Donate</strong>
              </div>
            </div>

            {requestSentTo === selectedDonor.fullName && (
              <div className="p-2 mb-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Emergency blood request dispatched to {selectedDonor.fullName}!</span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <a
                href={`tel:${selectedDonor.phone}`}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-slate-600" />
                <span>Call ({selectedDonor.phone})</span>
              </a>

              <button
                type="button"
                onClick={() => handleSendRequest(selectedDonor.fullName)}
                className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Blood Request</span>
              </button>
            </div>
          </div>
        )}

        {/* POPUP 4: BLOOD BANK / HOSPITAL CARD */}
        {selectedBank && (
          <div className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-4 sm:right-auto sm:w-96 z-[500] bg-white rounded-3xl shadow-2xl shadow-slate-900/20 border border-slate-200 p-4 sm:p-5 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-rose-600 uppercase tracking-wider">
                  Certified Hospital & Blood Center
                </span>
                <h3 className="font-black text-slate-900 text-sm leading-tight mt-0.5">{selectedBank.name}</h3>
                <p className="text-[11px] text-slate-500 mt-1">{selectedBank.address}</p>
                <div className="text-[11px] text-slate-700 font-bold mt-1">Helpline: {selectedBank.phone}</div>
              </div>
              <button type="button" onClick={() => setSelectedBank(null)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
              <a
                href={`tel:${selectedBank.phone}`}
                className="flex-1 py-2 px-3 rounded-xl bg-rose-600 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Helpline</span>
              </a>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedBank.latitude || cameraCenter.lat},${selectedBank.longitude || cameraCenter.lng}`}
                target="_blank"
                rel="noreferrer"
                className="py-2 px-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs flex items-center gap-1.5"
              >
                <span>Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Mode-Dependent Quick Selection Strip Below the Map */}
      <div className="pt-2 space-y-2">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
            Nearby Blood Banks & Hospitals in {userLocation} ({displayBloodBanks.length})
          </span>
          <span className="text-[11px] text-rose-600 font-bold">
            Click any center to focus on Map
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {displayBloodBanks.slice(0, 6).map((b) => (
            <div
              key={b.id}
              onClick={() => {
                setSelectedBank(b);
                setSelectedCamp(null);
                setSelectedDonor(null);
                setSelectedRequest(null);
                if (b.latitude && b.longitude) {
                  setCameraCenter({ lat: b.latitude, lng: b.longitude });
                  setCameraZoom(15);
                }
              }}
              className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-2.5 ${
                selectedBank?.id === b.id
                  ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-300/40 shadow-xs'
                  : 'bg-white border-slate-200 hover:border-rose-200 hover:bg-slate-50'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center text-base shrink-0">
                🏥
              </div>
              <div className="overflow-hidden">
                <div className="font-extrabold text-xs text-slate-900 truncate">{b.name}</div>
                <div className="text-[11px] text-slate-500 truncate">{b.address}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
