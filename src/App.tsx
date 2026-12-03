import React, { useState, useEffect } from 'react';
import { 
  BloodBank, 
  DonationCamp, 
  DonorRecord, 
  NotificationAlert, 
  EmergencyBloodRequest 
} from './types';
import { api } from './services/api';
import { MOCK_EMERGENCY_REQUESTS, MOCK_DONORS } from './data/mockData';

// Landing Homepage
import { LandingHomepage } from './components/Landing/LandingHomepage';

// Hospital Directory Page
import { HospitalDirectoryPage } from './components/Hospitals/HospitalDirectoryPage';

// Authentication & Profile Editing
import { LoginPage, CitizenUser, OrgUser } from './components/Auth/LoginPage';
import { EditProfileModal } from './components/Auth/EditProfileModal';

// Category 1: Citizen Portal (Donor & Requester Dual-Mode)
import { CitizenDualPortal } from './components/CitizenPortal/CitizenDualPortal';

// Category 2: Organization / Camp Host Portal
import { CampHostPortal } from './components/OrganizationPortal/CampHostPortal';

// Standout Features
import { SmartSosRadiusSection } from './components/StandoutFeatures/SmartSosRadiusSection';
import { NearbyDonorsSection } from './components/StandoutFeatures/NearbyDonorsSection';
import { InteractiveMapWidget } from './components/StandoutFeatures/InteractiveMapWidget';
import { BadgeCertificateViewer } from './components/StandoutFeatures/BadgeCertificateViewer';
import { DigitalDonorCard } from './components/DonorManagement/DigitalDonorCard';

// Shell & Global Widgets
import { Navbar } from './components/Navbar';
import { NotificationDrawer } from './components/NotificationDrawer';
import { RaktSevaChatbot } from './components/Assistant/RaktSevaChatbot';
import { SupportedLanguage } from './services/i18n';
import { Droplet } from 'lucide-react';

export default function App() {
  // Landing state
  const [showLanding, setShowLanding] = useState<boolean>(true);

  // Multilingual state (English, Kannada, Hindi, Tamil, Telugu, Malayalam, Marathi)
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>('en');

  // Authentication session state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<CitizenUser | null>(null);
  const [currentOrg, setCurrentOrg] = useState<OrgUser | null>(null);

  // Citizen Mode ('donor' or 'requester')
  const [citizenMode, setCitizenMode] = useState<'donor' | 'requester'>('donor');

  // Active view tab: 'citizen', 'sos', 'map', 'hospitals', 'host'
  const [activeTab, setActiveTab] = useState<string>('citizen');

  // Focused camp when clicking "View on Map" from camp card
  const [focusCampOnMap, setFocusCampOnMap] = useState<DonationCamp | null>(null);

  // App data states
  const [camps, setCamps] = useState<DonationCamp[]>([]);
  const [bloodBanks, setBloodBanks] = useState<BloodBank[]>([]);
  const [notifications, setNotifications] = useState<NotificationAlert[]>([]);
  const [emergencyRequests, setEmergencyRequests] = useState<EmergencyBloodRequest[]>(MOCK_EMERGENCY_REQUESTS);

  // Modals
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState<'details' | 'verification'>('details');
  const [isBadgeViewerOpen, setIsBadgeViewerOpen] = useState(false);
  const [isDonorCardOpen, setIsDonorCardOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Load initial backend data
  useEffect(() => {
    const loadData = async () => {
      try {
        const [banks, campList, notifs, emReqs] = await Promise.all([
          api.getBloodBanks(),
          api.getCamps(),
          api.getNotifications(),
          api.getEmergencyRequests()
        ]);
        setBloodBanks(banks);
        setCamps(campList);
        setNotifications(notifs);
        if (emReqs && emReqs.length > 0) {
          setEmergencyRequests(emReqs);
        }
      } catch (err) {
        console.error('Failed to load data', err);
      }
    };
    loadData();
  }, []);

  // Guest location state when browsing Hospital Directory before login
  const [guestLocation, setGuestLocation] = useState<string>('Mumbai, Maharashtra');
  const [guestCoords, setGuestCoords] = useState<{ lat?: number; lng?: number }>({});

  // Active user location & coordinates synced across Profile, Hospitals, Maps, and Chatbot
  const activeLocation = currentUser?.location || currentOrg?.location || guestLocation;
  const activeCoords = {
    lat: currentUser?.latitude ?? currentOrg?.latitude ?? guestCoords.lat,
    lng: currentUser?.longitude ?? currentOrg?.longitude ?? guestCoords.lng
  };

  const handleUpdateActiveLocation = (newLocation: string, coords?: { lat: number; lng: number }) => {
    setGuestLocation(newLocation);
    if (coords) {
      setGuestCoords({ lat: coords.lat, lng: coords.lng });
    }
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        location: newLocation,
        latitude: coords?.lat ?? currentUser.latitude,
        longitude: coords?.lng ?? currentUser.longitude
      });
    } else if (currentOrg) {
      setCurrentOrg({
        ...currentOrg,
        location: newLocation,
        latitude: coords?.lat ?? currentOrg.latitude,
        longitude: coords?.lng ?? currentOrg.longitude
      });
    }
  };

  // Direct Citizen Login (No destination modal)
  const handleCitizenLogin = (user: CitizenUser) => {
    setCurrentUser(user);
    setCurrentOrg(null);
    setIsLoggedIn(true);
    setShowLanding(false);
    setActiveTab('citizen');
  };

  // Direct Organization / Camp Host Login (Direct to host dashboard)
  const handleOrgLogin = (org: OrgUser) => {
    setCurrentOrg(org);
    setCurrentUser(null);
    setIsLoggedIn(true);
    setShowLanding(false);
    setActiveTab('host');
  };

  // Handle Logout
  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentOrg(null);
    setShowLanding(true);
  };

  // Helper active donor record
  const activeDonorRecord: DonorRecord = {
    id: currentUser?.id || 'CITIZEN-101',
    fullName: currentUser?.name || 'Rahul Sharma',
    bloodGroup: currentUser?.bloodGroup || 'O+',
    gender: currentUser?.gender || 'Male',
    dateOfBirth: '1995-04-14',
    phone: currentUser?.phone || '+91 98765 43210',
    email: currentUser?.email || 'rahul.sharma@example.com',
    state: activeLocation.split(',')[1]?.trim() || 'Maharashtra',
    district: activeLocation.split(',')[0]?.trim() || 'Mumbai',
    address: activeLocation,
    weightKg: 72,
    hemoglobinGdl: 14.8,
    donorCardNumber: 'RS-MH-9504-01001',
    registeredDate: '2023-01-15',
    lastDonationDate: '2026-07-30',
    totalDonations: currentUser?.totalDonations || 8,
    emergencyDonor: true,
    history: MOCK_DONORS[0]?.history || []
  };

  const handleCreateEmergencyRequest = async (newReq: Partial<EmergencyBloodRequest>) => {
    const created: EmergencyBloodRequest = {
      id: `REQ-SOS-${Math.floor(100 + Math.random() * 900)}`,
      patientName: newReq.patientName || 'Emergency Patient',
      bloodGroup: newReq.bloodGroup || 'O-',
      unitsNeeded: Number(newReq.unitsNeeded) || 1,
      hospitalName: newReq.hospitalName || 'City Hospital',
      location: newReq.location || activeLocation,
      distanceKm: newReq.distanceKm || 2.4,
      urgency: newReq.urgency || 'Critical',
      verificationStatus: newReq.verificationStatus || 'Hospital Verified',
      requesterPhone: newReq.requesterPhone || '+91 98200 44551',
      prescriptionUrl: newReq.prescriptionUrl,
      createdAt: 'Just now',
      respondersCount: 0,
      acceptedByMe: false,
      notes: newReq.notes
    };

    setEmergencyRequests([created, ...emergencyRequests]);
    await api.createEmergencyRequest(created);
  };

  const handleAcceptEmergencyRequest = (reqId: string) => {
    setEmergencyRequests(prev => prev.map(r => {
      if (r.id === reqId) {
        return { ...r, respondersCount: r.respondersCount + 1, acceptedByMe: true };
      }
      return r;
    }));
  };

  const handleNavigateToCampOnMap = (camp: DonationCamp) => {
    setFocusCampOnMap(camp);
    setActiveTab('map');
  };

  return (
    <>
      {/* 1. IF SHOW LANDING HOMEPAGE */}
      {showLanding ? (
        <LandingHomepage
          onOpenApp={(defaultMode) => {
            if (defaultMode === 'hospitals') {
              setActiveTab('hospitals');
            } else {
              setActiveTab('citizen');
            }
            setShowLanding(false);
          }}
        />
      ) : !isLoggedIn && activeTab === 'hospitals' ? (
        /* 1b. DIRECT PUBLIC HOSPITAL DIRECTORY ACCESS FROM LANDING PAGE */
        <div className="min-h-screen bg-[var(--theme-app-bg)] flex flex-col justify-between antialiased selection:bg-rose-500 selection:text-white">
          <header className="sticky top-0 z-40 py-3 sm:py-4 px-3 sm:px-6 border-b border-rose-100 bg-white/95 backdrop-blur-md flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <button
                onClick={() => setShowLanding(true)}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-rose-700 to-rose-600 text-white flex items-center justify-center shadow-sm hover:opacity-90 transition shrink-0"
                title="Back to Landing Homepage"
              >
                <Droplet className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
              </button>
              <div className="min-w-0">
                <span className="font-black text-slate-900 text-sm sm:text-lg tracking-tight block leading-none truncate">
                  Rakt Seva · Hospitals
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold text-rose-700 uppercase tracking-wider hidden sm:block">
                  100% Free Location-Based Hospital & Blood Bank Network
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                onClick={() => setShowLanding(true)}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 px-2.5 sm:px-3 py-2 rounded-xl hover:bg-slate-100 transition"
              >
                <span className="hidden sm:inline">← Back to Homepage</span>
                <span className="sm:hidden">← Home</span>
              </button>
              <button
                onClick={() => setActiveTab('citizen')}
                className="text-xs font-extrabold text-white bg-rose-600 hover:bg-rose-700 px-3 sm:px-4 py-2 rounded-xl shadow-xs transition"
              >
                <span className="hidden sm:inline">Sign In / Blood Portal →</span>
                <span className="sm:hidden">Login →</span>
              </button>
            </div>
          </header>

          <main className="flex-1 w-full pb-20 sm:pb-8">
            <HospitalDirectoryPage
              userLocation={activeLocation}
              userCoords={activeCoords}
              onUpdateLocation={handleUpdateActiveLocation}
            />
          </main>

          <RaktSevaChatbot
            category="citizen"
            citizenMode="donor"
            userLocation={activeLocation}
            hasMobileBottomNav={false}
          />

          <footer className="py-4 px-4 text-center text-xs text-slate-400 border-t border-rose-100 bg-white/50">
            Rakt Seva · Drugs & Cosmetics Act Compliant · 100% Free Open Community Platform
          </footer>
        </div>
      ) : !isLoggedIn ? (
        /* 2. IF NOT LOGGED IN: SHOW DEDICATED LOGIN PAGE (With Sign In, Sign Up, Google Auth & Password Eye Toggle) */
        <div className="min-h-screen bg-[var(--theme-app-bg)] flex flex-col justify-between antialiased selection:bg-rose-500 selection:text-white">
          <header className="py-3 sm:py-4 px-3 sm:px-6 border-b border-rose-100 bg-white/80 backdrop-blur-md flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <button
                onClick={() => setShowLanding(true)}
                className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-700 to-rose-600 text-white flex items-center justify-center shadow-sm hover:opacity-90 transition shrink-0"
                title="Back to Landing Homepage"
              >
                <Droplet className="w-5 h-5 fill-white" />
              </button>
              <span className="font-black text-slate-900 text-sm sm:text-lg tracking-tight truncate">
                Rakt Seva & Hospital Grid
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                onClick={() => setActiveTab('hospitals')}
                className="text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition"
              >
                Hospitals
              </button>
              <button
                onClick={() => setShowLanding(true)}
                className="text-xs font-bold text-rose-700 hover:underline"
              >
                ← Home
              </button>
            </div>
          </header>

          <main className="flex-1 flex items-center justify-center py-6 sm:py-8">
            <LoginPage
              onCitizenLogin={handleCitizenLogin}
              onOrgLogin={handleOrgLogin}
            />
          </main>

          <footer className="py-4 text-center text-xs text-slate-400 border-t border-rose-100 bg-white/50">
            Rakt Seva · Drugs & Cosmetics Act Compliant · 100% Free Open Community Platform
          </footer>
        </div>
      ) : (
        /* 3. IF LOGGED IN: SHOW SINGLE CLEAN NAVBAR WITH TABS */
        <div className="min-h-screen bg-[var(--theme-app-bg)] text-slate-900 flex flex-col antialiased selection:bg-rose-500 selection:text-white">
          {/* Unified Navbar with Map Radar followed by Nearby Hospitals */}
          <Navbar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            currentUser={currentUser}
            currentOrg={currentOrg}
            citizenMode={citizenMode}
            notifications={notifications}
            currentLanguage={currentLanguage}
            onLanguageChange={setCurrentLanguage}
            onOpenNotifications={() => setIsNotificationsOpen(true)}
            onOpenEditProfile={() => {
              setProfileModalTab('details');
              setIsEditProfileOpen(true);
            }}
            onOpenVerificationCenter={() => {
              setProfileModalTab('verification');
              setIsEditProfileOpen(true);
            }}
            onOpenDonorCard={() => setIsDonorCardOpen(true)}
            onOpenBadges={() => setIsBadgeViewerOpen(true)}
            onLogout={handleLogout}
          />

          {/* Main Content Area */}
          <main className="flex-1 w-full">
            {activeTab === 'hospitals' ? (
              <HospitalDirectoryPage
                userLocation={activeLocation}
                userCoords={activeCoords}
                onUpdateLocation={handleUpdateActiveLocation}
              />
            ) : (
              <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
                {/* CATEGORY 1: CITIZEN PORTAL */}
                {currentUser && activeTab === 'citizen' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <CitizenDualPortal
                      donor={activeDonorRecord}
                      emergencyRequests={emergencyRequests}
                      camps={camps}
                      citizenMode={citizenMode}
                      onChangeCitizenMode={setCitizenMode}
                      currentLanguage={currentLanguage}
                      onCreateEmergencyRequest={handleCreateEmergencyRequest}
                      onNavigateToStockSearch={() => setActiveTab('sos')}
                      onNavigateToCamps={() => setActiveTab('map')}
                      onNavigateToMap={() => {
                        setFocusCampOnMap(null);
                        setActiveTab('map');
                      }}
                      onNavigateToMapWithCamp={handleNavigateToCampOnMap}
                    />
                  </div>
                )}

                {/* EMERGENCY SOS / DONOR LIST (CITIZEN ONLY) */}
                {currentUser && activeTab === 'sos' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    {citizenMode === 'donor' ? (
                      <SmartSosRadiusSection
                        requests={emergencyRequests}
                        onAcceptRequest={handleAcceptEmergencyRequest}
                      />
                    ) : (
                      <NearbyDonorsSection
                        currentLanguage={currentLanguage}
                        patientBloodGroup={currentUser.bloodGroup}
                        onNavigateToMap={() => setActiveTab('map')}
                      />
                    )}
                  </div>
                )}

                {/* INTERACTIVE MAP RADAR (AVAILABLE TO BOTH CITIZEN & ORGANIZATION) */}
                {activeTab === 'map' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <InteractiveMapWidget
                      requests={emergencyRequests}
                      camps={camps}
                      bloodBanks={bloodBanks}
                      currentLanguage={currentLanguage}
                      userMode={currentUser ? citizenMode : 'donor'}
                      initialFocusCamp={focusCampOnMap}
                      userLocation={activeLocation}
                      userCoords={activeCoords}
                      onUpdateLocation={handleUpdateActiveLocation}
                    />
                  </div>
                )}

                {/* CATEGORY 2: THE ORGANIZATION / CAMP HOST PORTAL */}
                {currentOrg && activeTab === 'host' && (
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <CampHostPortal
                      camps={camps}
                      bloodBanks={bloodBanks}
                      currentOrg={currentOrg}
                      onCreateCamp={async (camp) => {
                        await api.createCamp(camp);
                        const updated = await api.getCamps();
                        setCamps(updated);
                      }}
                    />
                  </div>
                )}
              </div>
            )}
          </main>

          {/* Role-Aware Floating 24/7 Assistant (Distinct for Category 1 Citizen vs Category 2 Organization) */}
          <RaktSevaChatbot
            category={currentOrg ? 'organization' : 'citizen'}
            citizenMode={citizenMode}
            userLocation={activeLocation}
            userName={currentUser ? currentUser.name : currentOrg ? currentOrg.orgName : undefined}
          />

          {/* Notification Drawer */}
          <NotificationDrawer
            notifications={notifications}
            isOpen={isNotificationsOpen}
            onClose={() => setIsNotificationsOpen(false)}
            onSelectNotification={() => {
              setIsNotificationsOpen(false);
              if (currentUser) setActiveTab('sos');
              else if (currentOrg) setActiveTab('host');
            }}
          />

          {/* EDIT PROFILE, LOCATION & VERIFICATION MODAL */}
          {isEditProfileOpen && (
            <EditProfileModal
              citizenUser={currentUser}
              orgUser={currentOrg}
              initialTab={profileModalTab}
              onSaveCitizen={(updated) => setCurrentUser(updated)}
              onSaveOrg={(updated) => setCurrentOrg(updated)}
              onClose={() => setIsEditProfileOpen(false)}
            />
          )}

          {/* DIGITAL BADGES VIEWER MODAL */}
          {isBadgeViewerOpen && (
            <BadgeCertificateViewer
              donor={activeDonorRecord}
              onClose={() => setIsBadgeViewerOpen(false)}
            />
          )}

          {/* DIGITAL DONOR ID CARD MODAL */}
          {isDonorCardOpen && (
            <DigitalDonorCard
              donor={activeDonorRecord}
              onClose={() => setIsDonorCardOpen(false)}
            />
          )}

          {/* Minimal Footer (extra bottom padding on mobile for sticky bottom nav) */}
          <footer className="border-t border-rose-100 bg-white/80 backdrop-blur-md py-6 pb-24 md:pb-6 mt-12 text-xs text-slate-500">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-rose-600 text-white flex items-center justify-center">
                  <Droplet className="w-3.5 h-3.5 fill-white" />
                </div>
                <span className="font-black text-slate-900">Rakt Seva</span>
                <span className="text-slate-400">· Everyone Could Be A Hero</span>
              </div>

              <div className="flex items-center gap-4 text-[11px] text-slate-600">
                <span>
                  Logged in as: <strong>{currentUser ? currentUser.name : currentOrg ? currentOrg.orgName : 'Guest'}</strong> ({activeLocation})
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-rose-700 hover:underline font-extrabold"
                >
                  Log Out
                </button>
              </div>
            </div>
          </footer>
        </div>
      )}
    </>
  );
}
