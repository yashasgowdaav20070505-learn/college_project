import React from 'react';
import { Droplet, ShieldCheck, MapPin, Activity, Hospital, PhoneCall, Award, ArrowRight, HeartPulse, Building2, Stethoscope, Sparkles } from 'lucide-react';

interface LandingHomepageProps {
  onOpenApp: (defaultMode: 'blood' | 'hospitals') => void;
}

export const LandingHomepage: React.FC<LandingHomepageProps> = ({ onOpenApp }) => {
  return (
    <div className="min-h-screen bg-[var(--theme-app-bg)] text-slate-900 flex flex-col font-sans selection:bg-rose-500 selection:text-white">
      {/* Top Banner / Navbar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-rose-100 px-3 sm:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-rose-700 to-rose-600 text-white flex items-center justify-center shadow-md shadow-rose-900/20 shrink-0">
              <Droplet className="w-5 h-5 sm:w-6 sm:h-6 fill-white" />
            </div>
            <div className="min-w-0">
              <span className="font-black text-base sm:text-xl tracking-tight text-slate-900 block leading-none truncate">Rakt Seva</span>
              <span className="block text-[9px] sm:text-[10px] font-bold text-rose-700 uppercase tracking-wider sm:tracking-widest truncate mt-0.5">National Blood Grid</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              onClick={() => onOpenApp('hospitals')}
              className="flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 sm:px-4 py-2 rounded-xl transition"
            >
              <Hospital className="w-4 h-4 text-rose-700 shrink-0" />
              <span className="hidden sm:inline">Hospital Directory</span>
              <span className="sm:hidden">Hospitals</span>
            </button>
            <button
              onClick={() => onOpenApp('blood')}
              className="flex items-center gap-1.5 text-xs font-extrabold text-white bg-gradient-to-r from-rose-700 to-red-600 hover:from-rose-800 hover:to-red-700 px-3.5 sm:px-5 py-2 sm:py-2.5 rounded-xl shadow-md shadow-rose-700/25 transition active:scale-95"
            >
              <span className="hidden sm:inline">Open Portal / Login</span>
              <span className="sm:hidden">Login</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with Medical Imagery */}
      <section className="relative overflow-hidden py-16 lg:py-24 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-rose-100/80 border border-rose-200 px-3.5 py-1.5 rounded-full text-xs font-bold text-rose-800">
              <Sparkles className="w-3.5 h-3.5 text-rose-600" />
              <span>Certified Drug & Cosmetics Act Compliant Grid</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.1]">
              Every Drop Matters. <br />
              <span className="bg-gradient-to-r from-rose-700 via-red-600 to-rose-800 bg-clip-text text-transparent">
                Saving Lives Across the Nation.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Rakt Seva integrates real-time FIFO blood inventory tracking, emergency SOS radius broadcasts, certified camp scheduling, and a verified multi-specialty hospital directory in one secure grid.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
              <button
                onClick={() => onOpenApp('blood')}
                className="flex items-center justify-center gap-3 bg-rose-700 hover:bg-rose-800 text-white font-extrabold px-8 py-4 rounded-2xl shadow-xl shadow-rose-700/30 transition transform hover:-translate-y-0.5"
              >
                <Droplet className="w-5 h-5 fill-white" />
                <span>Search Blood & Inventory</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onOpenApp('hospitals')}
                className="flex items-center justify-center gap-3 bg-white hover:bg-slate-50 text-slate-800 font-bold px-8 py-4 rounded-2xl border border-slate-200 shadow-sm transition"
              >
                <Hospital className="w-5 h-5 text-rose-700" />
                <span>Explore Hospital Directory</span>
              </button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-3 gap-4 pt-8 border-t border-rose-100">
              <div>
                <span className="block text-2xl lg:text-3xl font-black text-slate-900">1,450+</span>
                <span className="text-xs font-semibold text-slate-500">Verified Blood Banks</span>
              </div>
              <div>
                <span className="block text-2xl lg:text-3xl font-black text-rose-700">24/7</span>
                <span className="text-xs font-semibold text-slate-500">Emergency SOS Grid</span>
              </div>
              <div>
                <span className="block text-2xl lg:text-3xl font-black text-slate-900">99.8%</span>
                <span className="text-xs font-semibold text-slate-500">FIFO Stock Accuracy</span>
              </div>
            </div>
          </div>

          {/* Right Side: Sterile Medical & Blood Bag Imagery (No human donor photos) */}
          <div className="lg:col-span-5 relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-rose-500/10 to-red-600/10 rounded-3xl blur-2xl -z-10" />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl shadow-lg border border-white/80 bg-white">
                  <img
                    src="https://images.unsplash.com/photo-1579165466741-7f35e4755660?q=80&w=600&auto=format&fit=crop"
                    alt="Blood collection tubes and vials in laboratory"
                    className="w-full h-44 object-cover transform hover:scale-105 transition duration-500"
                  />
                  <div className="p-3 bg-white">
                    <span className="text-xs font-bold text-slate-800 block">Serological Screening</span>
                    <span className="text-[11px] text-slate-500">NACO approved testing protocols</span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl shadow-lg border border-white/80 bg-white">
                  <img
                    src="https://images.unsplash.com/photo-1615461066841-6116e61058f4?q=80&w=600&auto=format&fit=crop"
                    alt="Sterile medical laboratory equipment"
                    className="w-full h-36 object-cover transform hover:scale-105 transition duration-500"
                  />
                  <div className="p-3 bg-white">
                    <span className="text-xs font-bold text-slate-800 block">Cold Chain Storage</span>
                    <span className="text-[11px] text-slate-500">Precision temperature monitoring</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-6">
                <div className="overflow-hidden rounded-2xl shadow-lg border border-white/80 bg-white">
                  <img
                    src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?q=80&w=600&auto=format&fit=crop"
                    alt="Blood bank inventory management vials"
                    className="w-full h-36 object-cover transform hover:scale-105 transition duration-500"
                  />
                  <div className="p-3 bg-white">
                    <span className="text-xs font-bold text-slate-800 block">Component Separation</span>
                    <span className="text-[11px] text-slate-500">PRBC, FFP & Platelets</span>
                  </div>
                </div>

                <div className="overflow-hidden rounded-2xl shadow-lg border border-white/80 bg-white">
                  <img
                    src="https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?q=80&w=600&auto=format&fit=crop"
                    alt="Advanced medical laboratory research"
                    className="w-full h-44 object-cover transform hover:scale-105 transition duration-500"
                  />
                  <div className="p-3 bg-white">
                    <span className="text-xs font-bold text-slate-800 block">Hospital Network</span>
                    <span className="text-[11px] text-slate-500">Instant crossmatch dispatch</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section className="bg-white py-16 px-6 border-y border-rose-100">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-extrabold text-rose-700 uppercase tracking-widest">Comprehensive Infrastructure</span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Designed for Maximum Clinical Reliability</h2>
            <p className="text-slate-600 text-sm">Empowering blood banks, hospitals, camp hosts, and citizens with end-to-end digital transparency.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-rose-50/50 border border-rose-100 hover:shadow-xl transition space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-700 text-white flex items-center justify-center shadow-md">
                <Droplet className="w-6 h-6 fill-white" />
              </div>
              <h3 className="text-lg font-black text-slate-900">Rakt Seva Blood Platform</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Real-time stock search across 8 blood groups and components (Whole Blood, PRBC, FFP, Platelets) with FIFO automated expiry alerts and digital donor cards.
              </p>
              <button
                onClick={() => onOpenApp('blood')}
                className="inline-flex items-center gap-2 text-xs font-extrabold text-rose-700 hover:text-rose-800 pt-2"
              >
                <span>Access Blood Platform</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200 hover:shadow-xl transition space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-md">
                <Hospital className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">Verified Hospital Directory</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Detailed hospital profiles with Google Maps location links, emergency helplines, chief medical directors, blood bank officers, and medical specialties.
              </p>
              <button
                onClick={() => onOpenApp('hospitals')}
                className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-900 hover:text-slate-950 pt-2"
              >
                <span>Explore Hospital Directory</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="p-8 rounded-3xl bg-rose-50/50 border border-rose-100 hover:shadow-xl transition space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-md">
                <HeartPulse className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">Emergency SOS & Camps</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Instant SOS radius broadcasting to nearby verified donors and host portal for managing voluntary donation camps with digital certificates.
              </p>
              <button
                onClick={() => onOpenApp('blood')}
                className="inline-flex items-center gap-2 text-xs font-extrabold text-rose-700 hover:text-rose-800 pt-2"
              >
                <span>View Emergency SOS</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Floating / Fixed Action Bar for Opening App */}
      <footer className="bg-slate-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-rose-600 flex items-center justify-center">
                <Droplet className="w-4 h-4 fill-white" />
              </div>
              <span className="font-black text-lg">Rakt Seva & Hospital Network</span>
            </div>
            <p className="text-xs text-slate-400">National Voluntary Blood Donation Grid & Healthcare Directory · Fully Compliant</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <button
              onClick={() => onOpenApp('hospitals')}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-6 py-3 rounded-xl border border-slate-700 text-sm transition text-center"
            >
              Search Hospitals
            </button>
            <button
              onClick={() => onOpenApp('blood')}
              className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold px-8 py-3 rounded-xl shadow-lg shadow-rose-600/30 text-sm transition text-center"
            >
              Open Rakt Seva Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
