/* ============================================================================
 * MOCK DATA — DASHBOARD PHASES 2 & 3 (OVERVIEW, GARAGE, TEST DRIVES, ORDERS, MY VEHICLE, PROFILE)
 * ----------------------------------------------------------------------------
 * Replace with real API/backend integration in a later phase.
 * Shaped like real REST/JSON API responses so swapping to `fetch()` requires
 * replacing only this module, without changing dashboard page components.
 * ============================================================================ */

export const MOCK_SAVED_BUILDS = [
  {
    id: 'octa-01',
    modelId: 'defender-octa',
    modelName: 'DEFENDER OCTA',
    colorName: 'GIALLO VIVO',
    colorHex: '#ffc000',
    presetId: 'giallo-vivo',
    trim: 'OCTA EDITION ONE · CARBON CERAMIC PACK',
    savedDaysAgo: 2,
    savedDateLabel: '16 DEC 2026',
    savedAt: '2026-12-16T14:20:00Z',
    specs: {
      powertrain: '4.4L TWIN-TURBO MHEV V8',
      power: '635 PS',
      accel: '3.8 SEC',
      topSpeed: '250 KM/H',
      wading: '1,000 MM',
      wheels: '22" GLOSS BLACK FORGED',
      guidePrice: '£160,800'
    }
  },
  {
    id: '110-02',
    modelId: 'defender-110',
    modelName: 'DEFENDER 110 V8',
    colorName: 'PANGEA GREEN',
    colorHex: '#4b5b48',
    presetId: 'pangea-green',
    trim: 'CARPATHIAN EXPEDITION SPEC',
    savedDaysAgo: 6,
    savedDateLabel: '12 DEC 2026',
    savedAt: '2026-12-12T09:15:00Z',
    specs: {
      powertrain: '5.0L SUPERCHARGED V8',
      power: '525 PS',
      accel: '5.2 SEC',
      topSpeed: '240 KM/H',
      wading: '900 MM',
      wheels: '20" SATIN DARK GREY ALLOYS',
      guidePrice: '£118,450'
    }
  },
  {
    id: '90-03',
    modelId: 'defender-90',
    modelName: 'DEFENDER 90 V8',
    colorName: 'TASMAN BLUE',
    colorHex: '#2e434f',
    presetId: 'tasman-blue',
    trim: 'SHORT WHEELBASE DYNAMIC',
    savedDaysAgo: 14,
    savedDateLabel: '04 DEC 2026',
    savedAt: '2026-12-04T17:45:00Z',
    specs: {
      powertrain: '5.0L SUPERCHARGED V8',
      power: '525 PS',
      accel: '5.2 SEC',
      topSpeed: '240 KM/H',
      wading: '900 MM',
      wheels: '22" DARK SATIN GREY',
      guidePrice: '£112,900'
    }
  },
  {
    id: '130-04',
    modelId: 'defender-130',
    modelName: 'DEFENDER 130 OUTBOUND',
    colorName: 'FUJI WHITE',
    colorHex: '#f0f2f3',
    presetId: 'fuji-white',
    trim: '8-PASSENGER OVERLAND RIG',
    savedDaysAgo: 21,
    savedDateLabel: '27 NOV 2026',
    savedAt: '2026-11-27T11:00:00Z',
    specs: {
      powertrain: '5.0L V8 OUTBOUND',
      power: '500 PS',
      accel: '5.7 SEC',
      topSpeed: '220 KM/H',
      wading: '900 MM',
      wheels: '20" GLOSS BLACK OFF-ROAD',
      guidePrice: '£116,200'
    }
  }
];

export const MOCK_RETAILERS = [
  { id: 'solihull-track', name: 'SOLIHULL EXPERIENCE TRACK', city: 'SOLIHULL, UK' },
  { id: 'mayfair-lounge', name: 'MAYFAIR PRIVATE CLIENT LOUNGE', city: 'LONDON, UK' },
  { id: 'eastnor-centre', name: 'EASTNOR CASTLE OFF-ROAD CENTRE', city: 'HEREFORDSHIRE, UK' },
  { id: 'edinburgh-svo', name: 'EDINBURGH SVO STUDIO', city: 'EDINBURGH, UK' }
];

export const MOCK_TEST_DRIVE_MODELS = [
  'DEFENDER OCTA',
  'DEFENDER 110 V8',
  'DEFENDER 90 V8',
  'DEFENDER 130 OUTBOUND'
];

export const MOCK_TEST_DRIVE_SLOTS = [
  '09:30 GMT',
  '10:30 GMT',
  '14:00 GMT',
  '16:00 GMT'
];

export const MOCK_TEST_DRIVE_BOOKINGS = [
  {
    id: 'td-001',
    modelName: 'DEFENDER OCTA',
    location: 'SOLIHULL EXPERIENCE TRACK',
    retailerId: 'solihull-track',
    dateTimeLabel: '24 DEC · 10:30 GMT',
    scheduledAt: '2026-12-24T10:30:00Z',
    timeframe: 'UPCOMING',
    status: 'CONFIRMED',
    sessionType: 'DYNAMIC CIRCUIT & 6D CALIBRATION'
  },
  {
    id: 'td-002',
    modelName: 'DEFENDER 110 V8',
    location: 'EASTNOR CASTLE OFF-ROAD CENTRE',
    retailerId: 'eastnor-centre',
    dateTimeLabel: '08 JAN · 14:00 GMT',
    scheduledAt: '2027-01-08T14:00:00Z',
    timeframe: 'UPCOMING',
    status: 'CONFIRMED',
    sessionType: 'ALL-TERRAIN EXPEDITION COURSE'
  },
  {
    id: 'td-003',
    modelName: 'DEFENDER 90 V8',
    location: 'MAYFAIR PRIVATE CLIENT LOUNGE',
    retailerId: 'mayfair-lounge',
    dateTimeLabel: '12 NOV · 11:00 GMT',
    scheduledAt: '2026-11-12T11:00:00Z',
    timeframe: 'PAST',
    status: 'COMPLETED',
    sessionType: 'URBAN CHASSIS CONSULTATION'
  },
  {
    id: 'td-004',
    modelName: 'DEFENDER 130 OUTBOUND',
    location: 'EDINBURGH SVO STUDIO',
    retailerId: 'edinburgh-svo',
    dateTimeLabel: '19 OCT · 15:30 GMT',
    scheduledAt: '2026-10-19T15:30:00Z',
    timeframe: 'PAST',
    status: 'COMPLETED',
    sessionType: 'OVERLAND RIG ORIENTATION'
  }
];

export const MOCK_ORDER_STAGES = [
  { id: 'enquiry sent', code: '01', label: 'ENQUIRY SENT' },
  { id: 'confirmed', code: '02', label: 'CONFIRMED' },
  { id: 'in production', code: '03', label: 'IN PRODUCTION' },
  { id: 'delivered', code: '04', label: 'DELIVERED' }
];

export const MOCK_ORDERS = [
  {
    id: 'ord-001',
    reference: 'SVO-2026-8412',
    modelName: 'DEFENDER OCTA',
    colorName: 'GIALLO VIVO',
    colorHex: '#ffc000',
    trim: 'OCTA EDITION ONE · CARBON CERAMIC PACK',
    retailerName: 'SOLIHULL EXPERIENCE TRACK',
    status: 'in production',
    submittedDateLabel: '02 NOV 2026',
    estimatedHandoverLabel: 'EST. Q1 2027',
    guidePrice: '£160,800'
  },
  {
    id: 'ord-002',
    reference: 'SVO-2026-8390',
    modelName: 'DEFENDER 110 V8',
    colorName: 'PANGEA GREEN',
    colorHex: '#4b5b48',
    trim: 'CARPATHIAN EXPEDITION SPEC',
    retailerName: 'EASTNOR CASTLE OFF-ROAD CENTRE',
    status: 'confirmed',
    submittedDateLabel: '28 NOV 2026',
    estimatedHandoverLabel: 'EST. FEB 2027',
    guidePrice: '£118,450'
  },
  {
    id: 'ord-003',
    reference: 'SVO-2026-8455',
    modelName: 'DEFENDER 90 V8',
    colorName: 'TASMAN BLUE',
    colorHex: '#2e434f',
    trim: 'SHORT WHEELBASE DYNAMIC',
    retailerName: 'MAYFAIR PRIVATE CLIENT LOUNGE',
    status: 'enquiry sent',
    submittedDateLabel: '14 DEC 2026',
    estimatedHandoverLabel: 'PENDING ALLOCATION',
    guidePrice: '£112,900'
  },
  {
    id: 'ord-004',
    reference: 'SVO-2026-7910',
    modelName: 'DEFENDER 130 OUTBOUND',
    colorName: 'FUJI WHITE',
    colorHex: '#f0f2f3',
    trim: '8-PASSENGER OVERLAND RIG',
    retailerName: 'EDINBURGH SVO STUDIO',
    status: 'delivered',
    submittedDateLabel: '18 AUG 2026',
    estimatedHandoverLabel: 'HANDED OVER 09 NOV 2026',
    guidePrice: '£116,200'
  }
];

export const MOCK_VEHICLE_SERVICE = {
  vin: 'SAL1P9EU7SA104821',
  modelName: 'DEFENDER 110 V8',
  trim: 'CARPATHIAN EDITION · SVO PACK',
  nextServiceDays: 18,
  nextServiceDate: '2027-01-07',
  nextServiceDateLabel: '07 JAN 2027',
  mileageKm: 14820,
  mileageLabel: '14,820 KM',
  warrantyExpiry: '2029-09-14',
  warrantyExpiryLabel: '14 SEP 2029',
  warrantyStatus: 'ACTIVE · THROUGH 14 SEP 2029',
  serviceCenter: 'SOLIHULL SVO WORKSHOP',
  status: 'NOMINAL'
};

export const MOCK_DEFAULT_PROFILE_PREFS = {
  preferredRetailerId: 'solihull-track',
  commsPreferences: {
    allocationUpdates: true,
    expeditionInvitations: true,
    conciergeSms: false
  }
};

/**
 * Returns an API-shaped dashboard payload.
 * `empty`, `noBooking`, `noOrders`, and `noVehicle` flags support deterministic
 * empty-state QA & tests without mutating the mock data module.
 */
export function getDashboardSnapshot({
  empty = false,
  noBooking = false,
  noOrders = false,
  noVehicle = false
} = {}) {
  const savedBuilds = empty ? [] : MOCK_SAVED_BUILDS;
  const testDriveBookings = empty || noBooking ? [] : MOCK_TEST_DRIVE_BOOKINGS;
  const orders = empty || noOrders ? [] : MOCK_ORDERS;
  const vehicleService = empty || noVehicle ? null : MOCK_VEHICLE_SERVICE;

  return {
    savedBuilds,
    upcomingTestDrive: testDriveBookings.find((b) => b.timeframe === 'UPCOMING') || testDriveBookings[0] || null,
    testDriveBookings,
    orders,
    vehicleService
  };
}
