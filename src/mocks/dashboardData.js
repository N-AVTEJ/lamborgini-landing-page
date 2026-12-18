/* ============================================================================
 * MOCK DATA — DASHBOARD PHASE 2 (OVERVIEW + GARAGE)
 * ----------------------------------------------------------------------------
 * Replace with real API/backend integration in a later phase.
 * Shaped like real REST/JSON API responses so swapping to `fetch()` requires
 * replacing only this module, without changing OverviewPage or GaragePage code.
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

export const MOCK_TEST_DRIVE_BOOKINGS = [
  {
    id: 'td-001',
    modelName: 'DEFENDER OCTA',
    location: 'SOLIHULL EXPERIENCE TRACK',
    dateTimeLabel: '24 DEC · 10:30 GMT',
    scheduledAt: '2026-12-24T10:30:00Z',
    status: 'CONFIRMED'
  }
];

export const MOCK_VEHICLE_SERVICE = {
  vin: 'SAL1P9EU7SA104821',
  modelName: 'DEFENDER 110 V8',
  nextServiceDays: 18,
  serviceCenter: 'SOLIHULL SVO WORKSHOP',
  status: 'NOMINAL'
};

/**
 * Returns an API-shaped dashboard payload.
 * `empty` and `noBooking` flags support deterministic empty-state QA & tests
 * without mutating the mock data module.
 */
export function getDashboardSnapshot({ empty = false, noBooking = false } = {}) {
  const savedBuilds = empty ? [] : MOCK_SAVED_BUILDS;
  const bookings = noBooking ? [] : MOCK_TEST_DRIVE_BOOKINGS;
  return {
    savedBuilds,
    upcomingTestDrive: bookings[0] || null,
    vehicleService: MOCK_VEHICLE_SERVICE
  };
}
