import React, { useState } from 'react';
import { DonationCamp, BloodBank, CampHostRecord } from '../../types';
import { MOCK_CAMP_HOST_ORGS, INDIAN_STATES } from '../../data/mockData';
import { OrgUser } from '../Auth/LoginPage';
import { 
  Building, 
  Calendar, 
  Users, 
  MapPin, 
  Plus, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  FileCheck, 
  Award,
  Download,
  AlertCircle,
  Building2,
  Sparkles,
  Search,
  Filter,
  Check,
  Phone,
  Mail,
  ExternalLink
} from 'lucide-react';

interface CampHostPortalProps {
  camps: DonationCamp[];
  bloodBanks: BloodBank[];
  onCreateCamp: (camp: Partial<DonationCamp>) => void;
  currentOrg?: OrgUser | null;
}

export const CampHostPortal: React.FC<CampHostPortalProps> = ({
  camps,
  bloodBanks,
  onCreateCamp,
  currentOrg
}) => {
  const [selectedHostId, setSelectedHostId] = useState<string>(MOCK_CAMP_HOST_ORGS[0].id);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [activeTabSub, setActiveTabSub] = useState<'camps' | 'partners' | 'certificates'>('camps');

  // Form State
  const [campName, setCampName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [campDate, setCampDate] = useState('2026-10-24');
  const [startTime, setStartTime] = useState('09:30 AM');
  const [endTime, setEndTime] = useState('04:30 PM');
  const [expectedTurnout, setExpectedTurnout] = useState('200');
  const [partnerBankId, setPartnerBankId] = useState(bloodBanks[0]?.id || 'BB-01');
  const [selectedState, setSelectedState] = useState('Maharashtra');
  const [selectedDistrict, setSelectedDistrict] = useState('Mumbai');
  const [contactName, setContactName] = useState('Harish Mehta (Camp Coordinator)');
  const [contactPhone, setContactPhone] = useState('+91 98200 12345');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [downloadSuccessMessage, setDownloadSuccessMessage] = useState<string | null>(null);

  const fallbackHost = MOCK_CAMP_HOST_ORGS.find(h => h.id === selectedHostId) || MOCK_CAMP_HOST_ORGS[0];
  const orgDisplayName = currentOrg?.orgName || fallbackHost.orgName;
  const orgDisplayType = currentOrg?.orgType || fallbackHost.orgType;
  const orgCampsHosted = currentOrg ? Math.max(currentOrg.campsHosted, camps.length) : fallbackHost.campsHostedCount;
  const orgDonorsMobilized = currentOrg ? orgCampsHosted * 140 : fallbackHost.totalDonorsMobilized;

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!campName || !venueAddress) return;

    const partner = bloodBanks.find(b => b.id === partnerBankId) || bloodBanks[0];

    onCreateCamp({
      title: campName,
      organizerName: orgDisplayName,
      partnerBloodBankId: partner.id,
      partnerBloodBankName: partner.name,
      state: selectedState,
      district: selectedDistrict,
      venueAddress,
      date: campDate,
      startTime,
      endTime,
      contactPerson: contactName,
      contactPhone,
      expectedDonors: Number(expectedTurnout),
      registeredDonorsCount: 0,
      status: 'Upcoming'
    });

    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setShowCreateModal(false);
      setCampName('');
      setVenueAddress('');
    }, 1800);
  };

  const handleExportRoster = (camp: DonationCamp) => {
    setDownloadSuccessMessage(`Exported verified pass roster for "${camp.title}" (${camp.registeredDonorsCount || 45} donors).`);
    setTimeout(() => setDownloadSuccessMessage(null), 4000);
  };

  const filteredCamps = camps.filter(c => 
    c.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
    c.venueAddress.toLowerCase().includes(searchFilter.toLowerCase()) ||
    c.partnerBloodBankName.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Building className="w-4 h-4" />
            <span>Community Outreach Network · Authorized Camp Host Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {orgDisplayName}
          </h1>
          <p className="mt-1 text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed">
            Coordinated management for NGOs, university clubs, and corporate CSR entities partnering with state-certified blood transfusion centers.
          </p>
        </div>

        {/* Action Button & Host Switcher */}
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-3">
          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold py-3 px-5 rounded-2xl shadow-lg shadow-rose-600/30 transition-all flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Host New Camp</span>
          </button>
        </div>
      </div>

      {downloadSuccessMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{downloadSuccessMessage}</span>
          </div>
          <button onClick={() => setDownloadSuccessMessage(null)} className="text-emerald-700 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Host Organization KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-rose-100 rounded-2xl p-5 shadow-xs">
          <div className="text-slate-500 text-xs font-semibold">Total Camps Hosted</div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            {orgCampsHosted}
          </div>
          <div className="text-[11px] text-emerald-700 font-medium mt-0.5">
            100% Regulatory Cleared
          </div>
        </div>

        <div className="bg-white border border-rose-100 rounded-2xl p-5 shadow-xs">
          <div className="text-slate-500 text-xs font-semibold">Donors Mobilized</div>
          <div className="text-2xl font-black text-rose-700 mt-1">
            {orgDonorsMobilized.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Voluntary attendance
          </div>
        </div>

        <div className="bg-white border border-rose-100 rounded-2xl p-5 shadow-xs">
          <div className="text-slate-500 text-xs font-semibold">Units Successfully Banked</div>
          <div className="text-2xl font-black text-amber-700 mt-1">
            {Math.round(orgDonorsMobilized * 0.92).toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Avg 92% collection yield
          </div>
        </div>

        <div className="bg-white border border-rose-100 rounded-2xl p-5 shadow-xs">
          <div className="text-slate-500 text-xs font-semibold">Institution Status</div>
          <div className="text-sm font-bold text-emerald-800 mt-2 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Accredited Host Partner</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Reg: {currentOrg?.registrationNumber || 'REG-MH-2024-8841'}
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-rose-100 pb-2">
        <button
          onClick={() => setActiveTabSub('camps')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
            activeTabSub === 'camps'
              ? 'bg-rose-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-rose-50'
          }`}
        >
          Hosted Camps ({camps.length})
        </button>
        <button
          onClick={() => setActiveTabSub('partners')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
            activeTabSub === 'partners'
              ? 'bg-rose-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-rose-50'
          }`}
        >
          Partner Blood Banks ({bloodBanks.length})
        </button>
      </div>

      {/* Sub-Tab 1: Managed Camps Section */}
      {activeTabSub === 'camps' && (
        <div className="bg-white border border-rose-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-rose-100 pb-3">
            <div>
              <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
                Outreach Schedule
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">
                Hosted Community Camps Roster
              </h3>
            </div>
            
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter camps by title, venue..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-rose-500 w-full sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition shrink-0"
              >
                + Schedule
              </button>
            </div>
          </div>

          {/* Mobile Card View (< md) */}
          <div className="md:hidden space-y-3">
            {filteredCamps.map(camp => {
              const isCompleted = camp.status === 'Completed';
              const statusBadge = isCompleted 
                ? 'bg-slate-100 text-slate-700' 
                : camp.status === 'Ongoing' 
                ? 'bg-emerald-100 text-emerald-800 font-bold animate-pulse'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200';
              return (
                <div key={camp.id} className="p-4 rounded-2xl border border-rose-100 bg-[#FFF9F8] space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-black text-slate-900 text-sm leading-snug">{camp.title}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${statusBadge}`}>
                      {camp.status === 'Upcoming' ? 'Active' : camp.status}
                    </span>
                  </div>
                  <div className="space-y-1 text-slate-600">
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                      <span>{camp.venueAddress}, {camp.district}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                      <Calendar className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span>{camp.date} ({camp.startTime})</span>
                    </div>
                    <div className="text-[11px]">
                      Partner: <strong className="text-slate-800">{camp.partnerBloodBankName}</strong>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-rose-100">
                    <div className="flex items-center gap-1.5 font-bold text-slate-800">
                      <Users className="w-3.5 h-3.5 text-rose-600" />
                      <span>{camp.registeredDonorsCount} / {camp.expectedDonors} cap</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleExportRoster(camp)}
                      className="text-xs font-bold text-rose-700 hover:underline flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Export Passes</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FFF9F8] text-slate-500 font-semibold border-b border-rose-100">
                <tr>
                  <th className="py-3 px-4">Camp Name</th>
                  <th className="py-3 px-4">Venue & City</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Partner Blood Bank</th>
                  <th className="py-3 px-4">Pre-Registrations</th>
                  <th className="py-3 px-4">Approval Status</th>
                  <th className="py-3 px-4 text-right">Roster Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-50">
                {filteredCamps.map(camp => {
                  const isCompleted = camp.status === 'Completed';
                  const statusBadge = isCompleted 
                    ? 'bg-slate-100 text-slate-700' 
                    : camp.status === 'Ongoing' 
                    ? 'bg-emerald-100 text-emerald-800 font-bold animate-pulse'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200';

                  return (
                    <tr key={camp.id} className="hover:bg-rose-50/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {camp.title}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{camp.venueAddress}, {camp.district}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {camp.date} ({camp.startTime})
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-semibold">
                        {camp.partnerBloodBankName}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                          <Users className="w-3.5 h-3.5 text-rose-600" />
                          <span>{camp.registeredDonorsCount}</span>
                          <span className="text-slate-400 font-normal">/ {camp.expectedDonors} cap</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${statusBadge}`}>
                          {camp.status === 'Upcoming' ? 'Active / Approved' : camp.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleExportRoster(camp)}
                          className="text-xs font-semibold text-rose-700 hover:text-rose-800 hover:underline flex items-center gap-1 ml-auto"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Export Passes</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Partner Blood Banks */}
      {activeTabSub === 'partners' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bloodBanks.map(bb => (
            <div key={bb.id} className="p-5 bg-white border border-slate-200 rounded-3xl shadow-xs space-y-3">
              <div className="flex items-start justify-between">
                <span className="px-2.5 py-1 bg-rose-50 text-rose-700 rounded-lg text-[10px] font-bold uppercase">
                  {bb.category}
                </span>
                <span className="text-xs text-slate-400 font-mono">{bb.licenseNumber}</span>
              </div>
              <h4 className="font-black text-slate-900 text-sm">{bb.name}</h4>
              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{bb.address}, {bb.district}</span>
              </p>
              <div className="text-xs text-slate-600 space-y-1 pt-1 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{bb.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{bb.operatingHours}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Host New Camp Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 shadow-2xl relative my-4 sm:my-8 space-y-4 text-xs">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">
                  Partner Drive Intake
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  Host New Voluntary Blood Donation Camp
                </h2>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Organizing entity: <strong className="text-slate-800">{orgDisplayName}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 text-base"
              >
                ✕
              </button>
            </div>

            {formSubmitted ? (
              <div className="p-6 text-center space-y-2 bg-emerald-50 rounded-2xl border border-emerald-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="text-sm font-bold text-emerald-900">Camp Scheduled Successfully!</h3>
                <p className="text-xs text-emerald-700">
                  Published to the National Voluntary Grid. Pre-registration links are now live.
                </p>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Camp Name / Drive Theme *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. LifeStream Community Heroes Drive 2026"
                    value={campName}
                    onChange={(e) => setCampName(e.target.value)}
                    className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Venue Full Address *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Community Hall, Central Ground, Worli, Mumbai"
                    value={venueAddress}
                    onChange={(e) => setVenueAddress(e.target.value)}
                    className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Target State
                    </label>
                    <select
                      value={selectedState}
                      onChange={(e) => {
                        setSelectedState(e.target.value);
                        setSelectedDistrict(INDIAN_STATES[e.target.value]?.[0] || '');
                      }}
                      className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      {Object.keys(INDIAN_STATES).map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      District / City
                    </label>
                    <select
                      value={selectedDistrict}
                      onChange={(e) => setSelectedDistrict(e.target.value)}
                      className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      {(INDIAN_STATES[selectedState] || []).map(dt => (
                        <option key={dt} value={dt}>{dt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={campDate}
                      onChange={(e) => setCampDate(e.target.value)}
                      className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Start Time
                    </label>
                    <input
                      type="text"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      End Time
                    </label>
                    <input
                      type="text"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Expected Turnout
                    </label>
                    <input
                      type="number"
                      value={expectedTurnout}
                      onChange={(e) => setExpectedTurnout(e.target.value)}
                      className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Partner Blood Bank
                    </label>
                    <select
                      value={partnerBankId}
                      onChange={(e) => setPartnerBankId(e.target.value)}
                      className="w-full bg-[#FFF9F8] border border-rose-200 rounded-xl px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      {bloodBanks.map(b => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 px-4 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-md shadow-rose-600/30 transition-all"
                  >
                    Publish Hosted Camp
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
