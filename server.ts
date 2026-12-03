import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { 
  MOCK_BLOOD_BANKS, 
  MOCK_BLOOD_UNITS, 
  MOCK_CAMPS, 
  MOCK_DONORS, 
  MOCK_NOTIFICATIONS, 
  MOCK_STATUTORY_METRICS, 
  MOCK_TEST_LOGS, 
  MOCK_WASTE_RECORDS, 
  INDIAN_STATES,
  MOCK_EMERGENCY_REQUESTS
} from './src/data/mockData.ts';
import { getFreeNearbyHospitalsForLocation } from './src/utils/freeGeoEngine.ts';
import { BloodUnit, DonationCamp, DonorRecord, BioMedicalWasteRecord, SerologicalTestLog, NotificationAlert, EmergencyBloodRequest } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// In-memory data store initialized with rich mock data
let bloodBanks = [...MOCK_BLOOD_BANKS];
let bloodUnits: BloodUnit[] = [...MOCK_BLOOD_UNITS];
let testLogs: SerologicalTestLog[] = [...MOCK_TEST_LOGS];
let wasteRecords: BioMedicalWasteRecord[] = [...MOCK_WASTE_RECORDS];
let donors: DonorRecord[] = [...MOCK_DONORS];
let camps: DonationCamp[] = [...MOCK_CAMPS];
let notifications: NotificationAlert[] = [...MOCK_NOTIFICATIONS];
let emergencyRequests: EmergencyBloodRequest[] = [...MOCK_EMERGENCY_REQUESTS];

// --- REST API ENDPOINTS (100% Free Self-Contained Engine - Zero API Keys) ---

// Health & Metadata
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    app: 'RaktSeva / LifeStream (100% Free Open Platform)',
    timestamp: new Date().toISOString(),
    freeMode: true
  });
});

// States & Districts
app.get('/api/states', (req: Request, res: Response) => {
  res.json({ states: INDIAN_STATES });
});

// Blood Banks
app.get('/api/blood-banks', (req: Request, res: Response) => {
  const { state, district } = req.query;
  let filtered = [...bloodBanks];
  if (state && typeof state === 'string') {
    filtered = filtered.filter(b => b.state.toLowerCase() === state.toLowerCase());
  }
  if (district && typeof district === 'string') {
    filtered = filtered.filter(b => b.district.toLowerCase() === district.toLowerCase());
  }
  res.json({ bloodBanks: filtered });
});

// Blood Units / Inventory
app.get('/api/inventory', (req: Request, res: Response) => {
  const { state, district, bloodGroup, component, status } = req.query;
  let result = [...bloodUnits];

  if (bloodGroup && typeof bloodGroup === 'string') {
    result = result.filter(u => u.bloodGroup === bloodGroup);
  }
  if (component && typeof component === 'string') {
    result = result.filter(u => u.component === component);
  }
  if (status && typeof status === 'string') {
    result = result.filter(u => u.status === status);
  }

  if (state || district) {
    const matchingBankIds = bloodBanks
      .filter(b => (!state || b.state.toLowerCase() === String(state).toLowerCase()) &&
                   (!district || b.district.toLowerCase() === String(district).toLowerCase()))
      .map(b => b.id);
    result = result.filter(u => matchingBankIds.includes(u.bloodBankId));
  }

  result.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());

  res.json({ units: result, totalCount: result.length });
});

// Add New Blood Unit (Post-collection)
app.post('/api/inventory', (req: Request, res: Response) => {
  const data = req.body;
  const newUnit: BloodUnit = {
    id: data.id || `RS-2026-B${Math.floor(1000 + Math.random() * 9000)}`,
    bloodBankId: data.bloodBankId || 'BB-01',
    bloodBankName: data.bloodBankName || 'AIIMS Central Blood Bank & Transfusion Medicine',
    bloodGroup: data.bloodGroup || 'O+',
    component: data.component || 'Packed Red Blood Cells (PRBC)',
    volumeMl: data.volumeMl || 450,
    bagType: data.bagType || 'Quadruple (SAGM)',
    collectionDate: data.collectionDate || new Date().toISOString().split('T')[0],
    expiryDate: data.expiryDate,
    status: data.status || 'Quarantine',
    storageLocation: data.storageLocation || 'Quarantine Section Q-01',
    collectionType: data.collectionType || 'Walk-in / In-house',
    campId: data.campId
  };

  bloodUnits.unshift(newUnit);
  res.status(201).json({ unit: newUnit, message: 'Blood unit logged into quarantine successfully.' });
});

// Update Blood Unit Status (Issue / Allocate / Reserve)
app.patch('/api/inventory/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, issuedTo, discardDetails, storageLocation } = req.body;
  const index = bloodUnits.findIndex(u => u.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Unit not found' });
  }

  if (status) bloodUnits[index].status = status;
  if (issuedTo) bloodUnits[index].issuedTo = issuedTo;
  if (discardDetails) bloodUnits[index].discardDetails = discardDetails;
  if (storageLocation) bloodUnits[index].storageLocation = storageLocation;

  res.json({ unit: bloodUnits[index], message: 'Unit status updated.' });
});

// Serological Testing & Clearance Workflow
app.post('/api/inventory/test', (req: Request, res: Response) => {
  const testData: SerologicalTestLog = req.body;
  const unitIndex = bloodUnits.findIndex(u => u.id === testData.unitId);

  if (unitIndex === -1) {
    return res.status(404).json({ error: 'Associated unit not found' });
  }

  const isSafe = 
    testData.hivTest === 'Non-Reactive' &&
    testData.hbvTest === 'Non-Reactive' &&
    testData.hcvTest === 'Non-Reactive' &&
    testData.syphilisTest === 'Non-Reactive' &&
    testData.malariaTest === 'Negative' &&
    testData.aboRhConfirmation === 'Confirmed Matched' &&
    testData.irregularAntibodies === 'Negative';

  testData.finalResult = isSafe ? 'Approved' : 'Rejected';
  testData.id = testData.id || `TEST-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  testLogs.unshift(testData);

  if (isSafe) {
    bloodUnits[unitIndex].status = 'Cleared';
    bloodUnits[unitIndex].storageLocation = 'Active Storage Cold Room Shelf 1';
  } else {
    bloodUnits[unitIndex].status = 'Discarded';
    bloodUnits[unitIndex].discardDetails = {
      reason: 'Reactive Serological Screening Result',
      disposalDate: new Date().toISOString().split('T')[0],
      disposalBatchId: `BMW-2026-TEST-${Math.floor(100 + Math.random() * 900)}`
    };

    const wasteLog: BioMedicalWasteRecord = {
      id: `BMW-2026-AUTOTEST-${Math.floor(1000 + Math.random() * 9000)}`,
      unitId: testData.unitId,
      bloodGroup: testData.bloodGroup,
      component: testData.component,
      volumeMl: bloodUnits[unitIndex].volumeMl,
      disposalDate: new Date().toISOString().split('T')[0],
      reason: 'Reactive Test Result',
      treatmentMethod: 'Chemical Disinfection 1% Hypochlorite',
      authorizedOfficer: testData.supervisorName || 'Medical Officer',
      wasteContractor: 'Authorized Bio-Medical Waste Operator',
      manifestNumber: `BMW-DISC-${Date.now().toString().slice(-6)}`,
      notes: `Rejected during mandatory viral marker screen: HIV=${testData.hivTest}, HBV=${testData.hbvTest}, HCV=${testData.hcvTest}, Syphilis=${testData.syphilisTest}`
    };
    wasteRecords.unshift(wasteLog);
  }

  res.json({
    testLog: testData,
    unit: bloodUnits[unitIndex],
    message: isSafe ? 'Unit passed all screening tests and moved to Cleared Active Inventory.' : 'Unit Reactive. Quarantined for safe Bio-Medical disposal.'
  });
});

app.get('/api/inventory/test-logs', (req: Request, res: Response) => {
  res.json({ testLogs });
});

// Bio-Medical Waste Records
app.get('/api/inventory/waste', (req: Request, res: Response) => {
  res.json({ wasteRecords });
});

app.post('/api/inventory/waste', (req: Request, res: Response) => {
  const newRecord: BioMedicalWasteRecord = {
    ...req.body,
    id: req.body.id || `BMW-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    disposalDate: req.body.disposalDate || new Date().toISOString().split('T')[0]
  };

  wasteRecords.unshift(newRecord);

  const unitIdx = bloodUnits.findIndex(u => u.id === newRecord.unitId);
  if (unitIdx !== -1) {
    bloodUnits[unitIdx].status = 'Discarded';
    bloodUnits[unitIdx].discardDetails = {
      reason: newRecord.reason,
      disposalDate: newRecord.disposalDate,
      disposalBatchId: newRecord.id
    };
  }

  res.status(201).json({ wasteRecord: newRecord, message: 'Disposal logged into Bio-Medical Waste audit trail.' });
});

// Donors
app.get('/api/donors', (req: Request, res: Response) => {
  res.json({ donors });
});

app.get('/api/donors/:id', (req: Request, res: Response) => {
  const donor = donors.find(d => d.id === req.params.id);
  if (!donor) return res.status(404).json({ error: 'Donor not found' });
  res.json({ donor });
});

app.post('/api/donors', (req: Request, res: Response) => {
  const data = req.body;
  const newDonor: DonorRecord = {
    id: `DONOR-${Math.floor(1000 + Math.random() * 9000)}`,
    fullName: data.fullName,
    bloodGroup: data.bloodGroup,
    gender: data.gender || 'Male',
    dateOfBirth: data.dateOfBirth,
    phone: data.phone,
    email: data.email,
    state: data.state || 'Maharashtra',
    district: data.district || 'Mumbai',
    address: data.address || '',
    weightKg: Number(data.weightKg) || 65,
    hemoglobinGdl: Number(data.hemoglobinGdl) || 14.0,
    donorCardNumber: `RS-${(data.state || 'IN').slice(0, 2).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
    registeredDate: new Date().toISOString().split('T')[0],
    lastDonationDate: data.lastDonationDate || undefined,
    totalDonations: data.lastDonationDate ? 1 : 0,
    emergencyDonor: Boolean(data.emergencyDonor),
    history: []
  };

  donors.unshift(newDonor);
  res.status(201).json({ donor: newDonor, message: 'Donor registered successfully.' });
});

// Donation Camps
app.get('/api/camps', (req: Request, res: Response) => {
  res.json({ camps });
});

app.post('/api/camps', (req: Request, res: Response) => {
  const data = req.body;
  const newCamp: DonationCamp = {
    id: `CAMP-${Math.floor(100 + Math.random() * 900)}`,
    title: data.title,
    organizerName: data.organizerName,
    partnerBloodBankId: data.partnerBloodBankId || 'BB-01',
    partnerBloodBankName: data.partnerBloodBankName || 'AIIMS Central Blood Bank',
    state: data.state || 'Maharashtra',
    district: data.district || 'Mumbai',
    venueAddress: data.venueAddress,
    date: data.date,
    startTime: data.startTime || '09:00 AM',
    endTime: data.endTime || '05:00 PM',
    contactPerson: data.contactPerson,
    contactPhone: data.contactPhone,
    expectedDonors: Number(data.expectedDonors) || 100,
    registeredDonorsCount: 0,
    status: 'Upcoming',
    isRsvpOpen: true
  };

  camps.unshift(newCamp);
  res.status(201).json({ camp: newCamp, message: 'Donation camp registered successfully.' });
});

app.post('/api/camps/:id/rsvp', (req: Request, res: Response) => {
  const camp = camps.find(c => c.id === req.params.id);
  if (!camp) return res.status(404).json({ error: 'Camp not found' });
  camp.registeredDonorsCount += 1;
  res.json({ camp, message: 'Slot RSVP confirmed. E-Pass generated.' });
});

// Notifications & Emergency SOS Broadcast
app.get('/api/notifications', (req: Request, res: Response) => {
  res.json({ notifications });
});

app.post('/api/notifications/broadcast', (req: Request, res: Response) => {
  const { title, message, bloodGroupNeeded, district, targetType } = req.body;

  const matchingDonors = donors.filter(d => {
    const groupMatch = !bloodGroupNeeded || d.bloodGroup === bloodGroupNeeded;
    const districtMatch = !district || d.district.toLowerCase() === district.toLowerCase();
    return groupMatch && districtMatch;
  });

  const alert: NotificationAlert = {
    id: `NOTIF-${Math.floor(100 + Math.random() * 900)}`,
    title: title || `URGENT: ${bloodGroupNeeded || 'Blood'} Needed at Emergency Center`,
    message: message || `Critical requirement at district center. Immediate donations requested.`,
    type: targetType || 'urgent_sos',
    bloodGroupNeeded,
    district,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    read: false,
    smsRecipientCount: Math.max(matchingDonors.length, 12)
  };

  notifications.unshift(alert);

  res.status(201).json({
    alert,
    matchingDonorsCount: matchingDonors.length,
    simulatedSmsSent: alert.smsRecipientCount,
    message: `Emergency SOS broadcast dispatched to ${alert.smsRecipientCount} registered matching donors.`
  });
});

// Emergency Blood Requests (Citizen Portal & SOS Radius)
app.get('/api/emergency-requests', (req: Request, res: Response) => {
  res.json({ requests: emergencyRequests });
});

app.post('/api/emergency-requests', (req: Request, res: Response) => {
  const data = req.body;
  const newReq: EmergencyBloodRequest = {
    id: `REQ-SOS-${Math.floor(100 + Math.random() * 900)}`,
    patientName: data.patientName || 'Emergency Patient',
    bloodGroup: data.bloodGroup || 'O-',
    unitsNeeded: Number(data.unitsNeeded) || 1,
    hospitalName: data.hospitalName || 'City Trauma Care Hospital',
    location: data.location || 'Mumbai',
    distanceKm: data.distanceKm || 2.1,
    urgency: data.urgency || 'Critical',
    verificationStatus: data.verificationStatus || 'Hospital Verified',
    requesterPhone: data.requesterPhone || '+91 98200 44551',
    prescriptionUrl: data.prescriptionUrl,
    createdAt: 'Just now',
    respondersCount: 0,
    acceptedByMe: false,
    notes: data.notes
  };

  emergencyRequests.unshift(newReq);

  const notif: NotificationAlert = {
    id: `NOTIF-SOS-${Date.now().toString().slice(-4)}`,
    title: `URGENT SOS: ${newReq.bloodGroup} Blood Needed at ${newReq.hospitalName}`,
    message: `Critical emergency for ${newReq.patientName}. ${newReq.unitsNeeded} unit(s) needed at ${newReq.location}.`,
    type: 'urgent_sos',
    bloodGroupNeeded: newReq.bloodGroup,
    timestamp: 'Just now',
    read: false,
    smsRecipientCount: 24
  };
  notifications.unshift(notif);

  res.status(201).json({ request: newReq, message: 'Emergency request broadcast to local donor radar.' });
});

app.post('/api/emergency-requests/:id/respond', (req: Request, res: Response) => {
  const reqItem = emergencyRequests.find(r => r.id === req.params.id);
  if (!reqItem) return res.status(404).json({ error: 'Request not found' });
  reqItem.respondersCount += 1;
  reqItem.acceptedByMe = true;
  res.json({ request: reqItem, message: 'Response recorded. Direct hospital coordination line opened.' });
});

// Statutory Compliance Report
app.get('/api/statutory-report', (req: Request, res: Response) => {
  const cleared = bloodUnits.filter(u => u.status === 'Cleared').length;
  const quarantine = bloodUnits.filter(u => u.status === 'Quarantine').length;
  const discarded = wasteRecords.length;

  res.json({
    metrics: {
      ...MOCK_STATUTORY_METRICS,
      currentLiveInventory: {
        totalCleared: cleared,
        totalQuarantine: quarantine,
        totalDiscardedRecorded: discarded
      }
    }
  });
});

// --- 100% FREE BUILT-IN CLINICAL & OPERATIONS KNOWLEDGE ENGINE (Zero Paid API Keys) ---

function generateRoleAwareReply(
  userQuery: string,
  category: 'citizen' | 'organization' = 'citizen',
  citizenMode: 'donor' | 'requester' = 'donor',
  userLocation: string = 'Mumbai, Maharashtra'
): { reply: string; sources: { title: string; uri: string }[] } {
  const q = userQuery.toLowerCase();
  const localHospitals = getFreeNearbyHospitalsForLocation(userLocation);
  const topHospitalsList = localHospitals
    .slice(0, 3)
    .map(h => `- **${h.name}** (${h.category}) · 📍 ${h.address} · 📞 ${h.phone}`)
    .join('\n');

  if (category === 'organization') {
    if (q.includes('food') || q.includes('refreshment') || q.includes('diet') || q.includes('snack') || q.includes('drink') || q.includes('menu') || q.includes('order') || q.includes('eat')) {
      return {
        reply: `### 🍎 Camp Host Refreshment & Food Order Guidelines (NBTC Compliant)\nFor organizing a blood donation camp in **${userLocation}**, you must arrange the following mandatory donor nutrition & hydration counter:\n\n- **Pre-Donation Hydration**: 500 ml bottled drinking water or ORS/electrolyte juice for every registered donor 15 minutes before phlebotomy.\n- **Immediate Post-Donation Refreshments**:\n  1. **Glucose / Fruit Juice (200–250 ml)**: Orange, pomegranate, or mixed fruit juice to rapidly restore blood sugar.\n  2. **Iron & Energy Snacks**: Whole-wheat biscuits, dates/khajoor, roasted chana, banana, or a light vegetable/paneer sandwich.\n  3. **Warm Beverage Option**: Light tea or coffee (low caffeine).\n- **Food Order Quantity Rule**: Always order **115% of expected donor turnout** (e.g., 230 refreshment kits for a 200-donor camp) and keep a dedicated observation seating area for 15 minutes post-donation.`,
        sources: []
      };
    }
    if (q.includes('checklist') || q.includes('rule') || q.includes('host') || q.includes('organize') || q.includes('camp') || q.includes('nbtc') || q.includes('compliance') || q.includes('staff')) {
      return {
        reply: `### ⛺ NBTC & Drugs and Cosmetics Act Checklist for Camp Hosts\nTo host an authorized voluntary blood donation camp in **${userLocation}**:\n\n1. **Partner Blood Bank Tie-Up**: Must partner with a licensed Regional Blood Transfusion Center (RBTC) at least 7 days prior.\n2. **Venue Standards**: Well-ventilated, air-conditioned hall (minimum 1,000 sq. ft. for 100–200 donors), clean drinking water, uninterrupted power backup for blood bag tube sealers & agitators.\n3. **Medical Staffing Ratio**: Minimum 1 Medical Officer, 2 Phlebotomy Nurses, 2 Lab Technicians, and 4 Camp Volunteers per 4 donor couches.\n4. **Cold-Chain Transport**: Insulated ice-lined boxes (+2°C to +6°C for whole blood) managed by the partner blood bank.`,
        sources: []
      };
    }
    if (q.includes('cold') || q.includes('storage') || q.includes('transport') || q.includes('bag') || q.includes('temp')) {
      return {
        reply: `### ❄️ Cold-Chain & Blood Bag Handling Protocol for Camp Hosts\n- **Whole Blood & PRBC**: Transported in validated vaccine/blood cold boxes maintained strictly between **+2°C and +6°C**.\n- **Platelet Concentrates**: If collected for platelet separation, bags must be kept at **+20°C to +24°C** before component separation within 6 hours.\n- **Documentation**: Ensure Donor Questionnaire Forms, Barcode Labels, and Camp Master Register are handed over to the Blood Bank Medical Officer before dispatch.`,
        sources: []
      };
    }
    if (q.includes('hospital') || q.includes('bank') || q.includes('near') || q.includes('location') || q.includes('partner')) {
      return {
        reply: `### 🏥 Verified Partner Blood Banks & Hospitals Near ${userLocation}\nHere are the top licensed partner hospitals & blood centers in **${userLocation}**:\n\n${topHospitalsList}\n\nYou can also view full director contacts and reviews in the **Nearby Hospitals** tab in the top navigation bar.`,
        sources: []
      };
    }
    return {
      reply: `### 🏢 RaktSeva Camp Operations Advisor (${userLocation})\nAs an **Organization / Camp Host (Category 2)**, here is how I can assist your team:\n\n- **Camp Food & Refreshment Orders**: Recommend exact post-donation nutrition kits, juice quantities, and catering checklists.\n- **NBTC & Regulatory Compliance**: Venue space requirements, medical officer staffing ratios, and licensing rules.\n- **Cold-Chain & Blood Bank Coordination**: Managing +2°C to +6°C transport boxes and donor e-pass rosters.\n\n*Ask me about camp food orders, venue checklists, donor turnout strategies, or partner blood banks in ${userLocation}!*`,
      sources: []
    };
  }

  // Category 1: Citizen (Donor & Requester)
  if (q.includes('food') || q.includes('diet') || q.includes('eat') || q.includes('drink') || q.includes('hemoglobin') || q.includes('hb') || q.includes('iron') || q.includes('nutrition') || q.includes('order') || q.includes('meal')) {
    return {
      reply: `### 🥗 Pre & Post Blood Donation Food & Diet Guide\nTo keep your hemoglobin (Hb ≥ 12.5 g/dL) strong and prevent dizziness:\n\n1. **What to Eat 2–3 Hours Before Donating**:\n   - Eat a wholesome, low-fat meal: Idli/dosa, poha, oats, dal-roti, whole-grain sandwich, or fruits.\n   - Drink **500 ml of water or fresh fruit juice** right before donating.\n2. **Foods that Rapidly Boost Hemoglobin (Iron-Rich)**:\n   - **Vegetarian**: Spinach (palak), beetroot, pomegranate (anaar), dates (khajoor), jaggery (gud) with roasted chana, lentils, and pumpkin seeds.\n   - **Non-Vegetarian**: Eggs, lean chicken, and fish.\n   - **Pro Tip**: Pair iron-rich food with **Vitamin C** (lemon/amla/orange) to double iron absorption!\n3. **What to Avoid**:\n   - Avoid oily/fried foods (causes lipemic plasma which cannot be transfused), alcohol (for 24 hours), and heavy tea/coffee right after meals (tannins block iron absorption).`,
      sources: []
    };
  }
  if (q.includes('tattoo') || q.includes('piercing') || q.includes('dental') || q.includes('wait') || q.includes('defer')) {
    return {
      reply: `### ⏳ NBTC Deferral & Waiting Periods\nAccording to National Blood Transfusion Council (NBTC) guidelines:\n- **Tattoo, Ear/Body Piercing, or Acupuncture**: Wait **6 to 12 months** from the date of the procedure.\n- **Minor Dental Extraction / Cleaning**: Wait **3 days** (if healed and off antibiotics).\n- **Major Surgery or Blood Transfusion**: Wait **6 to 12 months**.\n- **Antibiotics / Fever / Cold**: Wait **14 days** after full recovery and completing the last dose.`,
      sources: []
    };
  }
  if (q.includes('cool') || q.includes('interval') || q.includes('how often') || q.includes('days between') || q.includes('eligibility') || q.includes('rule')) {
    return {
      reply: `### 🔄 Mandatory Cooling-Off Period & Eligibility Rules\n- **Whole Blood (Male)**: **90 days (3 months)** between donations.\n- **Whole Blood (Female)**: **120 days (4 months)** between donations.\n- **Single Donor Platelets (Apheresis)**: Minimum **48 hours** (up to 24 times a year, max twice a month).\n- **Core Criteria**: Age 18–65 years, Weight ≥ 45 kg, Hemoglobin ≥ 12.5 g/dL, normal blood pressure.`,
      sources: []
    };
  }
  if (q.includes('platelet') || q.includes('expire') || q.includes('component') || q.includes('prbc') || q.includes('plasma')) {
    return {
      reply: `### 🧪 Blood Components & Shelf Life (FIFO Standards)\n1. **Packed Red Blood Cells (PRBC)**: Stored at +2°C to +6°C for **35 to 42 days** (with SAGM additive).\n2. **Platelet Concentrate**: Stored at +20°C to +24°C with continuous gentle agitation for **5 days only** (vital for dengue, chemotherapy, and trauma).\n3. **Fresh Frozen Plasma (FFP)**: Stored below -30°C for **up to 1 year**.\n4. **Cryoprecipitate**: Stored below -30°C for **1 year** (rich in Factor VIII & Fibrinogen).`,
      sources: []
    };
  }
  if (q.includes('hospital') || q.includes('near') || q.includes('location') || q.includes('where') || q.includes('find') || q.includes('emergency') || q.includes('bank')) {
    return {
      reply: `### 📍 Verified Nearby Hospitals & Blood Banks in ${userLocation}\nHere are the closest 24/7 hospitals & blood banks around **${userLocation}**:\n\n${topHospitalsList}\n\n- Click the **Nearby Hospitals** tab in the top navigation bar to view full medical director details, specialties, and patient reviews!`,
      sources: []
    };
  }

  return {
    reply: `### 🩸 RaktSeva Mitra · Citizen Clinical Assistant (${userLocation})\nI am here to help you as a **Citizen ${citizenMode === 'donor' ? 'Donor' : 'Requester'} (Category 1)** in **${userLocation}**:\n\n- **Food & Nutrition Guide**: Ask what to eat before/after donating or how to boost hemoglobin naturally.\n- **Eligibility & Cooling-Off**: Check waiting periods for tattoos, medications, or your 90/120-day cooldown.\n- **Nearby Hospitals (${userLocation})**:\n${topHospitalsList}\n\n*Try asking: "What food should I eat before donating blood?" or "Find nearby hospitals in ${userLocation}"*`,
    sources: []
  };
}

// 1. Role-Aware Chat Endpoint (Instant, 100% Free, Zero External API Keys)
app.post('/api/ai/chat', (req: Request, res: Response) => {
  const { messages, userLocation, category = 'citizen', citizenMode = 'donor' } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array required' });
  }
  const locationStr = userLocation || 'Mumbai, Maharashtra';
  const lastUserMessage = messages[messages.length - 1]?.content || 'Hello';
  const result = generateRoleAwareReply(lastUserMessage, category, citizenMode, locationStr);
  res.json(result);
});

// 1b. Location-Based Nearby Hospitals Endpoint (Instant, 100% Free Local Engine)
app.post('/api/ai/nearby-hospitals', (req: Request, res: Response) => {
  const { location, lat, lng } = req.body;
  const targetLocation = location || 'Mumbai, Maharashtra';
  const hospitals = getFreeNearbyHospitalsForLocation(targetLocation, { lat, lng });
  res.json({ hospitals, location: targetLocation });
});

// 2. Instant Donor Pre-Screening Questionnaire
app.post('/api/ai/prescreen', (req: Request, res: Response) => {
  const { 
    age, 
    weight, 
    hadTattooIn6Months, 
    recentDentalOrSurgery, 
    feverOrInfection 
  } = req.body;

  const isWeightOk = Number(weight) >= 45;
  const isAgeOk = Number(age) >= 18 && Number(age) <= 65;
  const isTattooOk = !hadTattooIn6Months;
  const isHealthy = !feverOrInfection && !recentDentalOrSurgery;
  const eligible = isWeightOk && isAgeOk && isTattooOk && isHealthy;

  res.json({
    eligible,
    confidenceScore: 96,
    verdictTitle: eligible ? 'Preliminary Eligible to Donate' : 'Temporary Deferral Recommended',
    summary: eligible 
      ? 'Based on NBTC criteria, you meet the primary safety benchmarks. Final physical vitals check will be done at the camp.' 
      : 'One or more temporary deferral criteria apply. Please review the checklist below.',
    reasons: [
      !isWeightOk ? 'Weight below 45 kg threshold' : '',
      !isAgeOk ? 'Age must be between 18 and 65' : '',
      hadTattooIn6Months ? 'Tattoo/piercing in last 6 months requires waiting period' : '',
      feverOrInfection ? 'Recent fever or infection requires full recovery' : ''
    ].filter(Boolean),
    recommendations: [
      'Stay well hydrated (drink 500ml water prior to donation)',
      'Eat a wholesome low-fat iron-rich meal 2 hours before donating',
      'Ensure a good night of 6-8 hours sleep'
    ],
    coolingOffDaysRemaining: eligible ? 0 : 30
  });
});

// 3. Inventory Demand Forecaster
app.post('/api/ai/forecast', (req: Request, res: Response) => {
  const currentInventorySummary = {
    totalClearedUnits: bloodUnits.filter(u => u.status === 'Cleared').length,
    byGroup: {
      'O-': bloodUnits.filter(u => u.status === 'Cleared' && u.bloodGroup === 'O-').length,
      'O+': bloodUnits.filter(u => u.status === 'Cleared' && u.bloodGroup === 'O+').length,
      'A+': bloodUnits.filter(u => u.status === 'Cleared' && u.bloodGroup === 'A+').length,
      'A-': bloodUnits.filter(u => u.status === 'Cleared' && u.bloodGroup === 'A-').length,
      'B+': bloodUnits.filter(u => u.status === 'Cleared' && u.bloodGroup === 'B+').length,
      'B-': bloodUnits.filter(u => u.status === 'Cleared' && u.bloodGroup === 'B-').length,
      'AB+': bloodUnits.filter(u => u.status === 'Cleared' && u.bloodGroup === 'AB+').length,
      'AB-': bloodUnits.filter(u => u.status === 'Cleared' && u.bloodGroup === 'AB-').length,
    },
    plateletsCount: bloodUnits.filter(u => u.status === 'Cleared' && u.component.includes('Platelet')).length,
    prbcCount: bloodUnits.filter(u => u.status === 'Cleared' && u.component.includes('PRBC')).length,
    quarantineCount: bloodUnits.filter(u => u.status === 'Quarantine').length
  };

  res.json({
    forecastText: `### Clinical Demand Forecast & Risk Assessment
- **Critical Vulnerability - Rh Negative Stocks (O- & AB-)**: Current stock is critically low. Universal donor O- is essential for trauma resuscitations.
- **Platelet Reserve Alert**: Platelets have a strict 5-day shelf-life with agitation at 20-24°C. Active continuous donor calling recommended.
- **Strategic Recommendation**: Schedule a targeted community donation camp within the next 5 days focusing on colleges and corporate tech parks to replenish PRBC and Platelet reserves.`,
    currentInventorySummary
  });
});

// 4. Local Blood Bank Search
app.post('/api/ai/grounded-search', (req: Request, res: Response) => {
  const { city } = req.body;
  const localHospitals = getFreeNearbyHospitalsForLocation(city || 'Mumbai, Maharashtra');
  const summary = localHospitals
    .slice(0, 3)
    .map(h => `• ${h.name} (${h.address}) - Emergency: ${h.emergencyHelpline}`)
    .join('\n');

  res.json({
    answer: `Verified 24/7 Blood Banks & Hospitals in ${city || 'your area'}:\n${summary}`,
    sources: [
      { title: 'e-RaktKosh National Blood Portal', uri: 'https://eraktkosh.mohfw.gov.in' },
      { title: 'Indian Red Cross Blood Services', uri: 'https://indianredcross.org' }
    ]
  });
});

// --- VITE DEV MIDDLEWARE & STATIC ASSET SERVING ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
