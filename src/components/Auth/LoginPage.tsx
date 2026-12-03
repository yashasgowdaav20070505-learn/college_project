import React, { useState } from 'react';
import { BloodGroup } from '../../types';
import { resolveGpsCoordinatesOffline } from '../../utils/freeGeoEngine';
import { 
  Heart, 
  Building2, 
  Droplet, 
  ArrowRight, 
  CheckCircle2, 
  Zap,
  UserPlus,
  LogIn,
  Mail,
  MapPin,
  Lock,
  Eye,
  EyeOff,
  Crosshair,
  Loader2,
  X,
  ShieldCheck
} from 'lucide-react';

export interface CitizenUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  bloodGroup: BloodGroup;
  gender: 'Male' | 'Female' | 'Other';
  location: string;
  latitude?: number;
  longitude?: number;
  photoUrl: string;
  totalDonations: number;
}

export interface OrgUser {
  id: string;
  orgName: string;
  orgType: 'NGO' | 'College Club / NSS' | 'Corporate CSR' | 'Hospital Trust';
  registrationNumber: string;
  email: string;
  phone: string;
  location: string;
  latitude?: number;
  longitude?: number;
  logoUrl: string;
  campsHosted: number;
}

interface LoginPageProps {
  onCitizenLogin: (user: CitizenUser) => void;
  onOrgLogin: (org: OrgUser) => void;
}

const CITIZEN_PHOTO_PRESETS = [
  { label: 'Avatar 1', url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&h=200&q=80' },
  { label: 'Avatar 2', url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80' },
  { label: 'Avatar 3', url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&h=200&q=80' },
];

const ORG_LOGO_PRESETS = [
  { label: 'Rotary / NGO', url: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=200&h=200&q=80' },
  { label: 'Youth Club', url: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=200&h=200&q=80' },
  { label: 'Medical Trust', url: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=200&h=200&q=80' },
];

const GOOGLE_ICON_SVG = (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const LoginPage: React.FC<LoginPageProps> = ({ onCitizenLogin, onOrgLogin }) => {
  const [activeCategory, setActiveCategory] = useState<'citizen' | 'organization'>('citizen');
  
  // Auth Mode: 'signin' (existing user) or 'signup' (new user registration)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Password visibility states (DEFAULT: false / closed as requested)
  const [showCitizenSignInPassword, setShowCitizenSignInPassword] = useState(false);
  const [showCitizenSignUpPassword, setShowCitizenSignUpPassword] = useState(false);
  const [showOrgSignInPassword, setShowOrgSignInPassword] = useState(false);
  const [showOrgSignUpPassword, setShowOrgSignUpPassword] = useState(false);

  // Google Auth Modal State
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleCustomName, setGoogleCustomName] = useState('');
  const [googleCustomEmail, setGoogleCustomEmail] = useState('');
  const [googleLocation, setGoogleLocation] = useState('Bengaluru, Karnataka');
  const [googleBloodGroup, setGoogleBloodGroup] = useState<BloodGroup>('O+');
  const [isDetectingLoc, setIsDetectingLoc] = useState(false);
  const [detectedCoords, setDetectedCoords] = useState<{ lat: number; lng: number } | undefined>(undefined);

  // Citizen Sign In State
  const [citizenSignInEmail, setCitizenSignInEmail] = useState('rahul.sharma@example.com');
  const [citizenSignInPassword, setCitizenSignInPassword] = useState('password123');
  const [citizenRememberMe, setCitizenRememberMe] = useState(true);

  // Citizen Sign Up State
  const [citizenSignUpName, setCitizenSignUpName] = useState('');
  const [citizenSignUpEmail, setCitizenSignUpEmail] = useState('');
  const [citizenSignUpPassword, setCitizenSignUpPassword] = useState('');
  const [citizenSignUpPhone, setCitizenSignUpPhone] = useState('');
  const [citizenSignUpBloodGroup, setCitizenSignUpBloodGroup] = useState<BloodGroup>('O+');
  const [citizenSignUpLocation, setCitizenSignUpLocation] = useState('Mumbai, Maharashtra');
  const [citizenSignUpPhoto, setCitizenSignUpPhoto] = useState<string>(CITIZEN_PHOTO_PRESETS[0].url);

  // Organization Sign In State
  const [orgSignInEmail, setOrgSignInEmail] = useState('contact@rotary3141.org');
  const [orgSignInPassword, setOrgSignInPassword] = useState('hostpass123');
  const [orgRememberMe, setOrgRememberMe] = useState(true);

  // Organization Sign Up State
  const [orgSignUpName, setOrgSignUpName] = useState('');
  const [orgSignUpType, setOrgSignUpType] = useState<OrgUser['orgType']>('NGO');
  const [orgSignUpRegNo, setOrgSignUpRegNo] = useState('');
  const [orgSignUpEmail, setOrgSignUpEmail] = useState('');
  const [orgSignUpPassword, setOrgSignUpPassword] = useState('');
  const [orgSignUpPhone, setOrgSignUpPhone] = useState('');
  const [orgSignUpLocation, setOrgSignUpLocation] = useState('Mumbai, Maharashtra');
  const [orgSignUpLogo, setOrgSignUpLogo] = useState<string>(ORG_LOGO_PRESETS[0].url);

  // Detect live GPS location using browser Geolocation + 100% free offline coordinate lookup
  const handleDetectGpsLocation = (target: 'citizen' | 'org' | 'google') => {
    if (!navigator.geolocation) return;
    setIsDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setDetectedCoords({ lat: latitude, lng: longitude });
        const resolved = resolveGpsCoordinatesOffline(latitude, longitude);
        if (target === 'citizen') setCitizenSignUpLocation(resolved.formattedLocation);
        else if (target === 'org') setOrgSignUpLocation(resolved.formattedLocation);
        else setGoogleLocation(resolved.formattedLocation);
        setIsDetectingLoc(false);
      },
      () => {
        setIsDetectingLoc(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Submit Citizen Existing Sign In
  const handleCitizenSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCitizenLogin({
      id: 'CITIZEN-101',
      name: 'Rahul Sharma',
      email: citizenSignInEmail || 'rahul.sharma@example.com',
      phone: '+91 98765 43210',
      bloodGroup: 'O+',
      gender: 'Male',
      location: citizenSignUpLocation || 'Worli, Mumbai',
      latitude: detectedCoords?.lat,
      longitude: detectedCoords?.lng,
      photoUrl: CITIZEN_PHOTO_PRESETS[0].url,
      totalDonations: 8
    });
  };

  // Submit Citizen New User Sign Up
  const handleCitizenSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCitizenLogin({
      id: `CITIZEN-${Date.now().toString().slice(-4)}`,
      name: citizenSignUpName || 'New Citizen Donor',
      email: citizenSignUpEmail,
      phone: citizenSignUpPhone || '+91 98000 11223',
      bloodGroup: citizenSignUpBloodGroup,
      gender: 'Male',
      location: citizenSignUpLocation || 'Mumbai, Maharashtra',
      latitude: detectedCoords?.lat,
      longitude: detectedCoords?.lng,
      photoUrl: citizenSignUpPhoto,
      totalDonations: 0
    });
  };

  // Submit Org Existing Sign In
  const handleOrgSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOrgLogin({
      id: 'HOST-01',
      orgName: 'Rotary Club of Central Mumbai',
      orgType: 'NGO',
      registrationNumber: 'REG-MH-2018-8841',
      email: orgSignInEmail || 'contact@rotary3141.org',
      phone: '+91 98200 12345',
      location: orgSignUpLocation || 'Central Mumbai',
      latitude: detectedCoords?.lat,
      longitude: detectedCoords?.lng,
      logoUrl: ORG_LOGO_PRESETS[0].url,
      campsHosted: 14
    });
  };

  // Submit Org New Registration Sign Up
  const handleOrgSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOrgLogin({
      id: `HOST-${Date.now().toString().slice(-4)}`,
      orgName: orgSignUpName || 'New Camp Host Organization',
      orgType: orgSignUpType,
      registrationNumber: orgSignUpRegNo || 'REG-MH-2026-9011',
      email: orgSignUpEmail,
      phone: orgSignUpPhone || '+91 98200 99887',
      location: orgSignUpLocation || 'Mumbai, Maharashtra',
      latitude: detectedCoords?.lat,
      longitude: detectedCoords?.lng,
      logoUrl: orgSignUpLogo,
      campsHosted: 0
    });
  };

  // Complete Google Sign-In / Sign-Up for activeCategory
  const handleCompleteGoogleAuth = (account: { name: string; email: string; avatar: string }) => {
    setShowGoogleModal(false);
    if (activeCategory === 'citizen') {
      onCitizenLogin({
        id: `CITIZEN-G-${Date.now().toString().slice(-4)}`,
        name: account.name,
        email: account.email,
        phone: '+91 98450 67890',
        bloodGroup: googleBloodGroup,
        gender: 'Male',
        location: googleLocation || 'Bengaluru, Karnataka',
        latitude: detectedCoords?.lat,
        longitude: detectedCoords?.lng,
        photoUrl: account.avatar,
        totalDonations: authMode === 'signin' ? 5 : 0
      });
    } else {
      onOrgLogin({
        id: `HOST-G-${Date.now().toString().slice(-4)}`,
        orgName: account.name.includes('Club') || account.name.includes('Trust') || account.name.includes('Foundation')
          ? account.name
          : `${account.name} Blood Foundation`,
        orgType: 'NGO',
        registrationNumber: `REG-IN-${new Date().getFullYear()}-4421`,
        email: account.email,
        phone: '+91 98450 11223',
        location: googleLocation || 'Bengaluru, Karnataka',
        latitude: detectedCoords?.lat,
        longitude: detectedCoords?.lng,
        logoUrl: ORG_LOGO_PRESETS[0].url,
        campsHosted: authMode === 'signin' ? 9 : 0
      });
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-4 sm:py-6 animate-in fade-in duration-200">
      {/* Category Selection Tabs (Citizen vs Organization) */}
      <div className="flex justify-center mb-5 sm:mb-6">
        <div className="grid grid-cols-1 sm:inline-flex w-full sm:w-auto gap-1.5 sm:gap-0 p-1.5 bg-rose-100/70 rounded-2xl border border-rose-200 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveCategory('citizen')}
            className={`px-4 sm:px-7 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeCategory === 'citizen'
                ? 'bg-rose-700 text-white shadow-md shadow-rose-700/30'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            <Heart className={`w-4 h-4 shrink-0 ${activeCategory === 'citizen' ? 'fill-white' : ''}`} />
            <span>Category 1: Citizen (Donor & Requester)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveCategory('organization')}
            className={`px-4 sm:px-7 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 ${
              activeCategory === 'organization'
                ? 'bg-slate-900 text-white shadow-md'
                : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            <Building2 className="w-4 h-4 text-rose-400 shrink-0" />
            <span>Category 2: Organization / Camp Host</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl shadow-rose-950/5 border border-rose-100 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Visual Column */}
        <div className={`md:col-span-5 ${
          activeCategory === 'citizen' 
            ? 'bg-gradient-to-br from-rose-800 via-rose-700 to-rose-600' 
            : 'bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950'
        } text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden`}>
          <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-xl pointer-events-none" />
          <div className="absolute -left-12 -bottom-12 w-48 h-48 rounded-full bg-black/15 blur-xl pointer-events-none" />

          <div className="relative z-10 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-md">
              {activeCategory === 'citizen' ? (
                <Droplet className="w-6 h-6 fill-white" />
              ) : (
                <Building2 className="w-6 h-6 text-rose-300" />
              )}
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-200">
                {activeCategory === 'citizen' ? 'Citizen Access Grid' : 'Camp Host Partner Portal'}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1 leading-tight">
                {activeCategory === 'citizen' ? 'Everyone Could Be A Hero' : 'Empowering Community Camps'}
              </h1>
              <p className="text-xs text-rose-100/90 mt-2 leading-relaxed">
                {activeCategory === 'citizen'
                  ? 'Access your dual-mode donor & emergency requester dashboard with live GPS hospital discovery & AI clinical diet guidance.'
                  : 'Host voluntary blood camps, calculate donor food & refreshment orders, and partner with certified blood banks.'}
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 space-y-2.5 text-xs text-rose-100">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>{activeCategory === 'citizen' ? 'Dual-Mode Donor & Requester' : 'Host Community Blood Camps'}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>{activeCategory === 'citizen' ? 'Live GPS Nearby Hospitals & Maps' : 'Camp Food Order & NBTC Advisor'}</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>{activeCategory === 'citizen' ? 'Google Sign-In & Instant Access' : 'Google Workspace & Host Sign-In'}</span>
            </div>
          </div>
        </div>

        {/* Right Form Column: Sign In vs Sign Up Tabs */}
        <div className="md:col-span-7 p-4 sm:p-8 space-y-5">
          {/* Sign In vs Sign Up Sub-Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  authMode === 'signin'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>

              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`flex-1 sm:flex-initial px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  authMode === 'signup'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Sign Up</span>
              </button>
            </div>

            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200">
              {activeCategory === 'citizen' ? 'Category 1: Citizen' : 'Category 2: Host'}
            </span>
          </div>

          {/* ========================================================================= */}
          {/* GOOGLE SIGN IN / SIGN UP BUTTON FOR BOTH CATEGORIES */}
          {/* ========================================================================= */}
          <div>
            <button
              type="button"
              onClick={() => setShowGoogleModal(true)}
              className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-xs border-2 border-slate-200 hover:border-slate-300 shadow-xs transition-all flex items-center justify-center gap-2.5"
            >
              {GOOGLE_ICON_SVG}
              <span>
                {authMode === 'signin' ? 'Sign in with Google' : 'Sign up with Google'} (
                {activeCategory === 'citizen' ? 'Citizen Account' : 'Organization / Camp Host'})
              </span>
            </button>

            <div className="relative flex py-2.5 items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="flex-shrink mx-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Or continue with email & password
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>
          </div>

          {/* ========================================================================= */}
          {/* CATEGORY 1: CITIZEN */}
          {/* ========================================================================= */}
          {activeCategory === 'citizen' && (
            <>
              {authMode === 'signin' ? (
                /* CITIZEN EXISTING SIGN IN */
                <form onSubmit={handleCitizenSignInSubmit} className="space-y-4 text-xs">
                  <div>
                    <h2 className="text-base font-black text-slate-900">Sign In to Citizen Portal</h2>
                    <p className="text-slate-500 text-[11px]">Enter your registered credentials or use demo fill.</p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Email or Mobile Number *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          required
                          value={citizenSignInEmail}
                          onChange={(e) => setCitizenSignInEmail(e.target.value)}
                          placeholder="rahul.sharma@example.com"
                          className="w-full pl-10 pr-3.5 py-2.5 bg-[#FFF9F8] border border-rose-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Password *
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showCitizenSignInPassword ? 'text' : 'password'}
                          required
                          value={citizenSignInPassword}
                          onChange={(e) => setCitizenSignInPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-10 py-2.5 bg-[#FFF9F8] border border-rose-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCitizenSignInPassword(!showCitizenSignInPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-none"
                          title={showCitizenSignInPassword ? 'Hide password' : 'Show password'}
                          aria-label={showCitizenSignInPassword ? 'Hide password' : 'Show password'}
                        >
                          {showCitizenSignInPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                        <input
                          type="checkbox"
                          checked={citizenRememberMe}
                          onChange={(e) => setCitizenRememberMe(e.target.checked)}
                          className="rounded text-rose-600 focus:ring-rose-500"
                        />
                        <span>Remember credentials</span>
                      </label>
                      <span className="text-rose-700 hover:underline cursor-pointer font-bold">Forgot password?</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
                    <button
                      type="submit"
                      className="w-full sm:flex-1 bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-3 px-5 rounded-2xl transition-all shadow-md shadow-rose-600/30 flex items-center justify-center gap-2"
                    >
                      <span>Sign In & Access Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCitizenSignInEmail('rahul.sharma@example.com');
                        setCitizenSignInPassword('password123');
                        onCitizenLogin({
                          id: 'CITIZEN-101',
                          name: 'Rahul Sharma',
                          email: 'rahul.sharma@example.com',
                          phone: '+91 98765 43210',
                          bloodGroup: 'O+',
                          gender: 'Male',
                          location: 'Worli, Mumbai',
                          photoUrl: CITIZEN_PHOTO_PRESETS[0].url,
                          totalDonations: 8
                        });
                      }}
                      className="w-full sm:w-auto bg-rose-50 hover:bg-rose-100 text-rose-700 font-extrabold py-3 px-4 rounded-2xl border border-rose-200 transition-colors flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Zap className="w-3.5 h-3.5 fill-rose-600" />
                      <span>One-Click Demo Fill</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* CITIZEN NEW USER SIGN UP */
                <form onSubmit={handleCitizenSignUpSubmit} className="space-y-3.5 text-xs">
                  <div>
                    <h2 className="text-base font-black text-slate-900">Create New Citizen Account</h2>
                    <p className="text-slate-500 text-[11px]">Register as a voluntary donor and emergency requester.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={citizenSignUpName}
                        onChange={(e) => setCitizenSignUpName(e.target.value)}
                        placeholder="e.g. Priya Sharma"
                        className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Blood Group *
                      </label>
                      <select
                        value={citizenSignUpBloodGroup}
                        onChange={(e) => setCitizenSignUpBloodGroup(e.target.value as BloodGroup)}
                        className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3.5 py-2 text-rose-700 font-bold focus:outline-none focus:ring-2 focus:ring-rose-500"
                      >
                        {(['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'] as BloodGroup[]).map(bg => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={citizenSignUpEmail}
                        onChange={(e) => setCitizenSignUpEmail(e.target.value)}
                        placeholder="priya@example.com"
                        className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={citizenSignUpPhone}
                        onChange={(e) => setCitizenSignUpPhone(e.target.value)}
                        placeholder="+91 98111 22334"
                        className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Set Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showCitizenSignUpPassword ? 'text' : 'password'}
                          required
                          value={citizenSignUpPassword}
                          onChange={(e) => setCitizenSignUpPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl pl-3.5 pr-10 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                        />
                        <button
                          type="button"
                          onClick={() => setShowCitizenSignUpPassword(!showCitizenSignUpPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-none"
                          title={showCitizenSignUpPassword ? 'Hide password' : 'Show password'}
                        >
                          {showCitizenSignUpPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                          City / Location
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDetectGpsLocation('citizen')}
                          className="text-[10px] font-extrabold text-rose-600 hover:underline flex items-center gap-1"
                        >
                          {isDetectingLoc ? <Loader2 className="w-3 h-3 animate-spin" /> : <Crosshair className="w-3 h-3" />}
                          <span>Detect GPS</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={citizenSignUpLocation}
                        onChange={(e) => setCitizenSignUpLocation(e.target.value)}
                        placeholder="Mumbai, Maharashtra"
                        className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium"
                      />
                    </div>
                  </div>

                  {/* Photo Preset Selection */}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-bold text-slate-700">Choose Avatar:</span>
                    <div className="flex items-center gap-2">
                      {CITIZEN_PHOTO_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setCitizenSignUpPhoto(preset.url)}
                          className={`w-7 h-7 rounded-lg overflow-hidden border-2 transition-all ${
                            citizenSignUpPhoto === preset.url
                              ? 'border-rose-600 ring-2 ring-rose-200'
                              : 'border-slate-200 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-rose-600 hover:bg-rose-700 text-white font-extrabold py-3 px-5 rounded-2xl transition-all shadow-md shadow-rose-600/30 flex items-center justify-center gap-2 mt-2"
                  >
                    <span>Register & Start as Citizen</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </>
          )}

          {/* ========================================================================= */}
          {/* CATEGORY 2: ORGANIZATION / CAMP HOST */}
          {/* ========================================================================= */}
          {activeCategory === 'organization' && (
            <>
              {authMode === 'signin' ? (
                /* ORG EXISTING SIGN IN */
                <form onSubmit={handleOrgSignInSubmit} className="space-y-4 text-xs">
                  <div>
                    <h2 className="text-base font-black text-slate-900">Sign In to Camp Host Dashboard</h2>
                    <p className="text-slate-500 text-[11px]">Enter your official host credentials or use demo fill.</p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Official Host Email *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="email"
                          required
                          value={orgSignInEmail}
                          onChange={(e) => setOrgSignInEmail(e.target.value)}
                          placeholder="contact@rotary3141.org"
                          className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800 font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Password *
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type={showOrgSignInPassword ? 'text' : 'password'}
                          required
                          value={orgSignInPassword}
                          onChange={(e) => setOrgSignInPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800 font-medium"
                        />
                        <button
                          type="button"
                          onClick={() => setShowOrgSignInPassword(!showOrgSignInPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-none"
                          title={showOrgSignInPassword ? 'Hide password' : 'Show password'}
                          aria-label={showOrgSignInPassword ? 'Hide password' : 'Show password'}
                        >
                          {showOrgSignInPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <label className="flex items-center gap-2 cursor-pointer text-slate-600">
                        <input
                          type="checkbox"
                          checked={orgRememberMe}
                          onChange={(e) => setOrgRememberMe(e.target.checked)}
                          className="rounded text-slate-900 focus:ring-slate-800"
                        />
                        <span>Remember host credentials</span>
                      </label>
                      <span className="text-slate-900 hover:underline cursor-pointer font-bold">Help Desk</span>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
                    <button
                      type="submit"
                      className="w-full sm:flex-1 bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3 px-5 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2"
                    >
                      <span>Sign In & Open Camp Dashboard</span>
                      <ArrowRight className="w-4 h-4 text-rose-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setOrgSignInEmail('contact@rotary3141.org');
                        setOrgSignInPassword('hostpass123');
                        onOrgLogin({
                          id: 'HOST-01',
                          orgName: 'Rotary Club of Central Mumbai',
                          orgType: 'NGO',
                          registrationNumber: 'REG-MH-2018-8841',
                          email: 'contact@rotary3141.org',
                          phone: '+91 98200 12345',
                          location: 'Central Mumbai',
                          logoUrl: ORG_LOGO_PRESETS[0].url,
                          campsHosted: 14
                        });
                      }}
                      className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 font-extrabold py-3 px-4 rounded-2xl border border-slate-300 transition-colors flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Zap className="w-3.5 h-3.5 fill-slate-800 text-slate-800" />
                      <span>One-Click Demo Fill</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* ORG NEW REGISTRATION SIGN UP */
                <form onSubmit={handleOrgSignUpSubmit} className="space-y-3.5 text-xs">
                  <div>
                    <h2 className="text-base font-black text-slate-900">Register New Organization Host</h2>
                    <p className="text-slate-500 text-[11px]">Partner with state blood banks to host authorized camps.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Organization Legal Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={orgSignUpName}
                        onChange={(e) => setOrgSignUpName(e.target.value)}
                        placeholder="e.g. Lions Club Youth Unit"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Organization Type *
                      </label>
                      <select
                        value={orgSignUpType}
                        onChange={(e) => setOrgSignUpType(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-slate-800"
                      >
                        <option value="NGO">Registered NGO / Rotary</option>
                        <option value="College Club / NSS">College Club / NSS Unit</option>
                        <option value="Corporate CSR">Corporate CSR Foundation</option>
                        <option value="Hospital Trust">Hospital Welfare Trust</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Registration / Trust No. *
                      </label>
                      <input
                        type="text"
                        required
                        value={orgSignUpRegNo}
                        onChange={(e) => setOrgSignUpRegNo(e.target.value)}
                        placeholder="REG-MH-2026-XXXX"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-slate-800"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Official Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={orgSignUpEmail}
                        onChange={(e) => setOrgSignUpEmail(e.target.value)}
                        placeholder="contact@org.org"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800 font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Official Phone *
                      </label>
                      <input
                        type="tel"
                        required
                        value={orgSignUpPhone}
                        onChange={(e) => setOrgSignUpPhone(e.target.value)}
                        placeholder="+91 98200 44556"
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800 font-medium"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                        Set Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showOrgSignUpPassword ? 'text' : 'password'}
                          required
                          value={orgSignUpPassword}
                          onChange={(e) => setOrgSignUpPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-3.5 pr-10 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800 font-medium"
                        />
                        <button
                          type="button"
                          onClick={() => setShowOrgSignUpPassword(!showOrgSignUpPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 focus:outline-none"
                          title={showOrgSignUpPassword ? 'Hide password' : 'Show password'}
                        >
                          {showOrgSignUpPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                        Operating City / Location
                      </label>
                      <button
                        type="button"
                        onClick={() => handleDetectGpsLocation('org')}
                        className="text-[10px] font-extrabold text-rose-600 hover:underline flex items-center gap-1"
                      >
                        {isDetectingLoc ? <Loader2 className="w-3 h-3 animate-spin" /> : <Crosshair className="w-3 h-3" />}
                        <span>Detect GPS</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={orgSignUpLocation}
                      onChange={(e) => setOrgSignUpLocation(e.target.value)}
                      placeholder="Mumbai, Maharashtra"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800 font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold py-3 px-5 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 mt-2"
                  >
                    <span>Register Organization & Launch Dashboard</span>
                    <ArrowRight className="w-4 h-4 text-rose-400" />
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* GOOGLE ACCOUNT CHOOSER MODAL (Supports Both Citizen & Organization) */}
      {/* ========================================================================= */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                {GOOGLE_ICON_SVG}
                <div>
                  <h3 className="font-black text-slate-900 text-sm">
                    {authMode === 'signin' ? 'Sign in with Google' : 'Sign up with Google'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Continue to <strong>Rakt Seva ({activeCategory === 'citizen' ? 'Category 1: Citizen' : 'Category 2: Camp Host'})</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGoogleModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Location & Blood Group Quick Sync for Google Sign-In */}
            <div className="p-3 rounded-2xl bg-rose-50/70 border border-rose-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="font-extrabold text-slate-700 text-[11px] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-600" />
                  <span>Your Current City / Location:</span>
                </label>
                <button
                  type="button"
                  onClick={() => handleDetectGpsLocation('google')}
                  className="text-[10px] font-black text-rose-700 bg-white px-2.5 py-1 rounded-lg border border-rose-200 hover:bg-rose-100 flex items-center gap-1 shadow-2xs"
                >
                  {isDetectingLoc ? <Loader2 className="w-3 h-3 animate-spin" /> : <Crosshair className="w-3 h-3" />}
                  <span>Use My Live GPS</span>
                </button>
              </div>
              <input
                type="text"
                value={googleLocation}
                onChange={(e) => setGoogleLocation(e.target.value)}
                placeholder="e.g. Bengaluru, Karnataka or Mumbai, Maharashtra"
                className="w-full bg-white border border-rose-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
              {activeCategory === 'citizen' && (
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] font-bold text-slate-700">Blood Group:</span>
                  <select
                    value={googleBloodGroup}
                    onChange={(e) => setGoogleBloodGroup(e.target.value as BloodGroup)}
                    className="bg-white border border-rose-200 rounded-lg px-2.5 py-1 text-xs font-black text-rose-700"
                  >
                    {(['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'] as BloodGroup[]).map(bg => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Instant Verified Google Accounts */}
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Choose a Google Account
              </div>
              {(activeCategory === 'citizen'
                ? [
                    {
                      name: 'Yashas Gowda',
                      email: 'yashasgowdaav0505@gmail.com',
                      avatar: CITIZEN_PHOTO_PRESETS[0].url
                    },
                    {
                      name: 'Rahul Sharma',
                      email: 'rahul.sharma@gmail.com',
                      avatar: CITIZEN_PHOTO_PRESETS[1].url
                    }
                  ]
                : [
                    {
                      name: 'Rotary Blood Foundation',
                      email: 'camps.rotaryindia@gmail.com',
                      avatar: ORG_LOGO_PRESETS[0].url
                    },
                    {
                      name: 'Red Cross Youth NSS Unit',
                      email: 'nss.redcross.host@gmail.com',
                      avatar: ORG_LOGO_PRESETS[1].url
                    }
                  ]
              ).map((acc, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleCompleteGoogleAuth(acc)}
                  className="w-full p-3 rounded-2xl border border-slate-200 hover:border-rose-300 hover:bg-rose-50/40 flex items-center justify-between transition-all text-left group"
                >
                  <div className="flex items-center gap-3">
                    <img src={acc.avatar} alt={acc.name} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                    <div>
                      <div className="font-black text-slate-900 text-xs group-hover:text-rose-700">{acc.name}</div>
                      <div className="text-[11px] text-slate-500">{acc.email}</div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-rose-600" />
                </button>
              ))}
            </div>

            {/* Or Enter Any Google Account */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!googleCustomEmail.trim()) return;
                handleCompleteGoogleAuth({
                  name: googleCustomName.trim() || googleCustomEmail.split('@')[0],
                  email: googleCustomEmail.trim(),
                  avatar: activeCategory === 'citizen' ? CITIZEN_PHOTO_PRESETS[2].url : ORG_LOGO_PRESETS[2].url
                });
              }}
              className="pt-2 border-t border-slate-100 space-y-2.5"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Or use another Google Account
              </div>
              <input
                type="text"
                placeholder={activeCategory === 'citizen' ? 'Your Full Name' : 'Organization Name'}
                value={googleCustomName}
                onChange={(e) => setGoogleCustomName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              />
              <input
                type="email"
                required
                placeholder="yourname@gmail.com"
                value={googleCustomEmail}
                onChange={(e) => setGoogleCustomEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Continue with Google Account</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
