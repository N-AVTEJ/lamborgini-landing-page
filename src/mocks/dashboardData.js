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

/* ============================================================================
 * MOCK DATA — DASHBOARD PHASE 5 (BOOKING CONFIGURATOR & COMMISSION STORE)
 * Non-sensitive build/order metadata only; zero auth tokens or payment cards.
 * ============================================================================ */

export const BOOKINGS_STORAGE_KEY = 'defender_mock_bookings_v1';
export const MOCK_RESERVATION_DEPOSIT_GBP = 2500;
export const MOCK_DELIVERY_FEE_GBP = 1450;
export const MOCK_CUSTOM_PAINT_FEE_GBP = 4500;

export const MOCK_BOOKABLE_MODELS = [
  {
    id: 'defender-octa',
    name: 'DEFENDER OCTA',
    tag: 'EXTREME HIGH-PERFORMANCE V8',
    basePriceGbp: 160800,
    guidePrice: '£160,800',
    image: '/images/defender-octa-yellow-spotlight.jpg',
    defaultPresetId: 'giallo-vivo',
    defaultHex: '#ffc000',
    specs: {
      powertrain: '4.4L TWIN-TURBO MHEV V8',
      power: '635 PS',
      accel: '3.8 SEC',
      topSpeed: '250 KM/H',
      wading: '1,000 MM'
    }
  },
  {
    id: 'defender-110',
    name: 'DEFENDER 110 V8',
    tag: 'EXPEDITION BENCHMARK',
    basePriceGbp: 118450,
    guidePrice: '£118,450',
    image: '/images/defender-110-hero-night.jpg',
    defaultPresetId: 'pangea-green',
    defaultHex: '#4b5b48',
    specs: {
      powertrain: '5.0L SUPERCHARGED V8',
      power: '525 PS',
      accel: '5.2 SEC',
      topSpeed: '240 KM/H',
      wading: '900 MM'
    }
  },
  {
    id: 'defender-90',
    name: 'DEFENDER 90 V8',
    tag: 'AGILE SHORT WHEELBASE',
    basePriceGbp: 112900,
    guidePrice: '£112,900',
    image: '/images/defender-90-studio.jpg',
    defaultPresetId: 'tasman-blue',
    defaultHex: '#2e434f',
    specs: {
      powertrain: '5.0L SUPERCHARGED V8',
      power: '525 PS',
      accel: '5.2 SEC',
      topSpeed: '240 KM/H',
      wading: '900 MM'
    }
  },
  {
    id: 'defender-130',
    name: 'DEFENDER 130 OUTBOUND',
    tag: '8-PASSENGER EXPEDITION',
    basePriceGbp: 116200,
    guidePrice: '£116,200',
    image: '/images/defender-130-outbound.jpg',
    defaultPresetId: 'fuji-white',
    defaultHex: '#f0f2f3',
    specs: {
      powertrain: '5.0L V8 OUTBOUND',
      power: '500 PS',
      accel: '5.7 SEC',
      topSpeed: '220 KM/H',
      wading: '900 MM'
    }
  },
  {
    id: 'defender-trophy',
    name: 'DEFENDER WORKS TROPHY',
    tag: 'LIMITED WORKS EXPEDITION',
    basePriceGbp: 145000,
    guidePrice: '£145,000',
    image: '/images/defender-rally-expedition.jpg',
    defaultPresetId: 'giallo-vivo',
    defaultHex: '#ffc000',
    specs: {
      powertrain: '5.0L NATURALLY ASPIRATED WORKS V8',
      power: '405 PS',
      accel: '5.6 SEC',
      topSpeed: '170 KM/H',
      wading: '500 MM'
    }
  }
];

export const MOCK_TRIM_PACKAGES = [
  {
    id: 'expedition-standard',
    name: 'EXPEDITION STANDARD SPEC',
    priceGbp: 0,
    wheels: '20" SATIN DARK GREY ALLOYS',
    summary: 'FACTORY D7X SPECIFICATION WITH ELECTRONIC AIR SUSPENSION AND TERRAIN RESPONSE 2.'
  },
  {
    id: 'svo-carbon',
    name: 'SVO CARBON CERAMIC PACK',
    priceGbp: 8400,
    wheels: '22" GLOSS BLACK FORGED',
    summary: 'CHOPPED CARBON INTERIOR FINISHER, BREMBO CARBON-CERAMIC BRAKING, AND FORGED 22" ALLOYS.'
  },
  {
    id: 'overland-trophy',
    name: 'OVERLAND TROPHY EQUIPMENT PACK',
    priceGbp: 6200,
    wheels: '20" GLOSS BLACK OFF-ROAD',
    summary: 'EXPEDITION ROOF RACK, RAISED AIR INTAKE, UNDERBODY ARMOR, AND DEPLOYABLE WINCH.'
  }
];

const SHORT_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function formatGbp(amount) {
  return `£${Math.round(Number(amount) || 0).toLocaleString('en-GB')}`;
}

function formatTodayLabel(dateObj = new Date()) {
  const d = String(dateObj.getDate()).padStart(2, '0');
  const m = SHORT_MONTHS[dateObj.getMonth()] || 'DEC';
  const y = dateObj.getFullYear();
  return `${d} ${m} ${y}`;
}

export function readPersistedCommissions() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { builds: [], orders: [] };
  }
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return { builds: [], orders: [] };
    const parsed = JSON.parse(raw);
    return {
      builds: Array.isArray(parsed?.builds) ? parsed.builds : [],
      orders: Array.isArray(parsed?.orders) ? parsed.orders : []
    };
  } catch {
    return { builds: [], orders: [] };
  }
}

export function clearPersistedCommissions() {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(BOOKINGS_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

export function createBookedCommission({
  modelId,
  colorHex,
  colorName,
  presetId,
  trimId,
  retailerId,
  paymentMethod = 'CONCIERGE WIRE STUB',
  buyerName = 'DEFENDER CLIENT',
  buyerEmail = 'CLIENT@DEFENDER-PORTAL.COM'
}) {
  const model = MOCK_BOOKABLE_MODELS.find((m) => m.id === modelId) || MOCK_BOOKABLE_MODELS[0];
  const trim = MOCK_TRIM_PACKAGES.find((t) => t.id === trimId) || MOCK_TRIM_PACKAGES[0];
  const retailer = MOCK_RETAILERS.find((r) => r.id === retailerId) || MOCK_RETAILERS[0];

  const basePriceGbp = model.basePriceGbp;
  const trimPriceGbp = trim.priceGbp;
  const paintPriceGbp = presetId === 'custom' ? MOCK_CUSTOM_PAINT_FEE_GBP : 0;
  const deliveryFeeGbp = MOCK_DELIVERY_FEE_GBP;
  const totalPriceGbp = basePriceGbp + trimPriceGbp + paintPriceGbp + deliveryFeeGbp;
  const depositPaidGbp = MOCK_RESERVATION_DEPOSIT_GBP;
  const balanceDueGbp = Math.max(0, totalPriceGbp - depositPaidGbp);

  const now = new Date();
  const suffix = String(now.getTime()).slice(-4);
  const transactionId = `TXN-DEF-${now.getFullYear()}-${suffix}`;
  const orderReference = `SVO-${now.getFullYear()}-${suffix}`;
  const dateLabel = formatTodayLabel(now);
  const safeColorName = (colorName || 'GIALLO VIVO').toUpperCase();
  const safeColorHex = colorHex || model.defaultHex;

  const build = {
    id: `booked-${now.getTime()}`,
    modelId: model.id,
    modelName: model.name,
    colorName: safeColorName,
    colorHex: safeColorHex,
    presetId: presetId || model.defaultPresetId,
    trim: trim.name,
    savedDaysAgo: 0,
    savedDateLabel: dateLabel,
    savedAt: now.toISOString(),
    specs: {
      ...model.specs,
      wheels: trim.wheels,
      guidePrice: formatGbp(totalPriceGbp)
    }
  };

  const order = {
    id: `ord-booked-${now.getTime()}`,
    reference: orderReference,
    transactionId,
    modelName: model.name,
    colorName: safeColorName,
    colorHex: safeColorHex,
    trim: trim.name,
    retailerName: retailer.name,
    status: 'enquiry sent',
    submittedDateLabel: dateLabel,
    estimatedHandoverLabel: 'PENDING ALLOCATION',
    guidePrice: formatGbp(totalPriceGbp)
  };

  const invoice = {
    transactionId,
    orderReference,
    issueDateLabel: dateLabel,
    buyerName: (buyerName || 'DEFENDER CLIENT').toUpperCase(),
    buyerEmail: (buyerEmail || 'CLIENT@DEFENDER-PORTAL.COM').toUpperCase(),
    retailerName: retailer.name,
    retailerCity: retailer.city,
    paymentMethod,
    modelName: model.name,
    colorName: safeColorName,
    colorHex: safeColorHex,
    trimName: trim.name,
    wheels: trim.wheels,
    specs: model.specs,
    pricing: {
      basePriceGbp,
      trimPriceGbp,
      paintPriceGbp,
      deliveryFeeGbp,
      totalPriceGbp,
      depositPaidGbp,
      balanceDueGbp
    }
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const existing = readPersistedCommissions();
      window.localStorage.setItem(
        BOOKINGS_STORAGE_KEY,
        JSON.stringify({
          builds: [build, ...existing.builds],
          orders: [order, ...existing.orders]
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  return { build, order, invoice };
}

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
  const persisted = empty ? { builds: [], orders: [] } : readPersistedCommissions();
  const savedBuilds = empty ? [] : [...persisted.builds, ...MOCK_SAVED_BUILDS];
  const testDriveBookings = empty || noBooking ? [] : MOCK_TEST_DRIVE_BOOKINGS;
  const orders = empty || noOrders ? [] : [...persisted.orders, ...MOCK_ORDERS];
  const vehicleService = empty || noVehicle ? null : MOCK_VEHICLE_SERVICE;

  return {
    savedBuilds,
    upcomingTestDrive: testDriveBookings.find((b) => b.timeframe === 'UPCOMING') || testDriveBookings[0] || null,
    testDriveBookings,
    orders,
    vehicleService
  };
}
