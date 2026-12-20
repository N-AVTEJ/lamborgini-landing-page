import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, Plus, X, Check } from 'lucide-react';
import {
  getDashboardSnapshot,
  MOCK_RETAILERS,
  MOCK_TEST_DRIVE_MODELS,
  MOCK_TEST_DRIVE_SLOTS
} from '../mocks/dashboardData';

const MONTH_LABELS = {
  '01': 'JAN',
  '02': 'FEB',
  '03': 'MAR',
  '04': 'APR',
  '05': 'MAY',
  '06': 'JUN',
  '07': 'JUL',
  '08': 'AUG',
  '09': 'SEP',
  '10': 'OCT',
  '11': 'NOV',
  '12': 'DEC'
};

function formatBookingDateTime(dateStr, timeSlot) {
  const parts = String(dateStr || '').split('-');
  if (parts.length !== 3) {
    return `${dateStr} · ${timeSlot}`;
  }
  const [, month, day] = parts;
  const monthLabel = MONTH_LABELS[month] || month;
  const dayLabel = day.padStart(2, '0');
  return `${dayLabel} ${monthLabel} · ${timeSlot}`;
}

function TestDrivesContent({ snapshot }) {
  const [addedBookings, setAddedBookings] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [modelName, setModelName] = useState(MOCK_TEST_DRIVE_MODELS[0]);
  const [retailerId, setRetailerId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(MOCK_TEST_DRIVE_SLOTS[0]);
  const [formError, setFormError] = useState('');
  const [confirmationMessage, setConfirmationMessage] = useState('');

  const bookings = [...addedBookings, ...(snapshot.testDriveBookings || [])];
  const upcomingBookings = bookings.filter((booking) => booking.timeframe === 'UPCOMING');
  const pastBookings = bookings.filter((booking) => booking.timeframe === 'PAST');
  const hasBookings = upcomingBookings.length > 0 || pastBookings.length > 0;

  const openBookingForm = () => {
    setFormError('');
    setConfirmationMessage('');
    setIsFormOpen(true);
  };

  const closeBookingForm = () => {
    setFormError('');
    setIsFormOpen(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const selectedRetailer = MOCK_RETAILERS.find((retailer) => retailer.id === retailerId);

    if (!retailerId || !date || !selectedRetailer) {
      setFormError('SELECT A RETAILER AND PREFERRED DATE TO CONFIRM YOUR TEST DRIVE.');
      return;
    }

    const dateTimeLabel = formatBookingDateTime(date, timeSlot);
    const newBooking = {
      id: `td-local-${Date.now()}-${addedBookings.length + 1}`,
      modelName,
      location: selectedRetailer.name,
      retailerId: selectedRetailer.id,
      dateTimeLabel,
      scheduledAt: `${date}T${timeSlot.slice(0, 5)}:00Z`,
      timeframe: 'UPCOMING',
      status: 'CONFIRMED',
      sessionType: 'PRIVATE EXPERIENCE APPOINTMENT'
    };

    setAddedBookings((prev) => [newBooking, ...prev]);
    setFormError('');
    setConfirmationMessage(
      `TEST DRIVE CONFIRMED · ${modelName} AT ${selectedRetailer.name} — ${dateTimeLabel}.`
    );
    setIsFormOpen(false);
    setModelName(MOCK_TEST_DRIVE_MODELS[0]);
    setRetailerId('');
    setDate('');
    setTimeSlot(MOCK_TEST_DRIVE_SLOTS[0]);
  };

  return (
    <section
      aria-labelledby="test-drives-page-heading"
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-32)' }}
    >
      {/* Header Row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: '16px',
          borderBottom: '1px solid var(--color-graphite-border)',
          paddingBottom: 'var(--spacing-24)'
        }}
      >
        <div>
          <div
            style={{
              fontSize: '12px',
              color: 'var(--color-steel-mid)',
              letterSpacing: '0.0230em',
              marginBottom: '8px'
            }}
          >
            EXPERIENCE APPOINTMENTS · CONCIERGE SESSIONS
          </div>
          <h1
            id="test-drives-page-heading"
            style={{
              fontSize: 'clamp(36px, 5vw, 54px)',
              lineHeight: 1.0,
              letterSpacing: '0.0230em',
              color: 'var(--color-pearl-white)',
              fontWeight: 400
            }}
          >
            TEST DRIVES
          </h1>
        </div>

        {(hasBookings || isFormOpen) &&
          (isFormOpen ? (
            <button
              type="button"
              onClick={closeBookingForm}
              className="btn-outlined"
              style={{ color: 'var(--color-pearl-white)' }}
            >
              <X size={15} aria-hidden="true" />
              <span>CLOSE BOOKING FORM</span>
            </button>
          ) : (
            <button type="button" onClick={openBookingForm} className="btn-giallo">
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              <span>BOOK A TEST DRIVE</span>
            </button>
          ))}
      </div>

      {/* Booking Confirmation Feedback */}
      {confirmationMessage && (
        <div
          role="status"
          className="auth-feedback-box"
          style={{ marginBottom: 0, borderLeftColor: 'var(--color-giallo-vivo)' }}
        >
          {confirmationMessage}
        </div>
      )}

      {/* Inline Booking Stub Form */}
      {isFormOpen && (
        <div className="dashboard-inline-panel" data-testid="test-drive-booking-form">
          <div style={{ marginBottom: '20px' }}>
            <div
              style={{
                fontSize: '11px',
                color: 'var(--color-giallo-vivo)',
                letterSpacing: '0.0230em',
                marginBottom: '6px'
              }}
            >
              NEW EXPERIENCE APPOINTMENT
            </div>
            <h2
              style={{
                fontSize: '24px',
                lineHeight: 1.15,
                color: 'var(--color-pearl-white)',
                fontWeight: 400
              }}
            >
              SCHEDULE YOUR DEFENDER SESSION
            </h2>
          </div>

          {formError && (
            <div role="alert" className="auth-feedback-box is-error">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="dashboard-form-grid">
              <div className="dashboard-field">
                <label htmlFor="td-model">DEFENDER MODEL</label>
                <select
                  id="td-model"
                  className="dashboard-select"
                  value={modelName}
                  onChange={(event) => setModelName(event.target.value)}
                >
                  {MOCK_TEST_DRIVE_MODELS.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>

              <div className="dashboard-field">
                <label htmlFor="td-retailer">EXPERIENCE CENTRE / RETAILER</label>
                <select
                  id="td-retailer"
                  className="dashboard-select"
                  value={retailerId}
                  onChange={(event) => setRetailerId(event.target.value)}
                >
                  <option value="">SELECT RETAILER</option>
                  {MOCK_RETAILERS.map((retailer) => (
                    <option key={retailer.id} value={retailer.id}>
                      {retailer.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="dashboard-field">
                <label htmlFor="td-date">PREFERRED DATE</label>
                <input
                  id="td-date"
                  type="date"
                  aria-label="Preferred Date"
                  className="auth-input"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </div>

              <div className="dashboard-field">
                <label htmlFor="td-time">TIME SLOT</label>
                <select
                  id="td-time"
                  className="dashboard-select"
                  value={timeSlot}
                  onChange={(event) => setTimeSlot(event.target.value)}
                >
                  {MOCK_TEST_DRIVE_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '24px' }}>
              <button type="submit" className="btn-giallo">
                <Check size={16} strokeWidth={2} aria-hidden="true" />
                <span>CONFIRM BOOKING</span>
              </button>
              <button
                type="button"
                onClick={closeBookingForm}
                className="btn-outlined"
                style={{ color: 'var(--color-pearl-white)' }}
              >
                <span>CANCEL</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Empty State */}
      {!hasBookings && !isFormOpen ? (
        <div className="dashboard-empty-stage" data-testid="test-drives-empty-state">
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              lineHeight: 1.05,
              color: 'var(--color-pearl-white)',
              fontWeight: 400,
              marginBottom: '14px'
            }}
          >
            NO TEST DRIVES BOOKED
          </h2>
          <p
            style={{
              maxWidth: '520px',
              fontSize: '15px',
              lineHeight: 1.5,
              color: 'var(--color-steel-mid)',
              marginBottom: '28px'
            }}
          >
            RESERVE A PRIVATE CIRCUIT EVALUATION OR OFF-ROAD EXPEDITION DRIVE WITH A SOLIHULL SPECIALIST.
          </p>
          <button type="button" onClick={openBookingForm} className="btn-giallo">
            <Calendar size={16} strokeWidth={2} aria-hidden="true" />
            <span>BOOK A TEST DRIVE</span>
          </button>
        </div>
      ) : null}

      {/* Upcoming Bookings List */}
      {upcomingBookings.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
            UPCOMING SESSIONS ({upcomingBookings.length})
          </div>
          <div className="dashboard-quiet-list" data-testid="test-drives-upcoming-list">
            {upcomingBookings.map((booking) => (
              <article key={booking.id} className="dashboard-quiet-row is-upcoming">
                <div>
                  <div
                    style={{
                      fontSize: '18px',
                      lineHeight: 1.2,
                      color: 'var(--color-pearl-white)',
                      marginBottom: '4px'
                    }}
                  >
                    {booking.modelName}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                    {booking.sessionType}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: '10px',
                      color: 'var(--color-steel-mid)',
                      letterSpacing: '0.0230em',
                      marginBottom: '4px'
                    }}
                  >
                    LOCATION
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--color-pearl-white)' }}>{booking.location}</div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: '10px',
                      color: 'var(--color-steel-mid)',
                      letterSpacing: '0.0230em',
                      marginBottom: '4px'
                    }}
                  >
                    SCHEDULED
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--color-pearl-white)' }}>{booking.dateTimeLabel}</div>
                </div>

                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '6px 12px',
                      border: '1px solid var(--color-giallo-vivo)',
                      color: 'var(--color-giallo-vivo)',
                      fontSize: '11px',
                      letterSpacing: '0.0230em'
                    }}
                  >
                    {booking.status}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Past Bookings List */}
      {pastBookings.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
            PAST SESSIONS ({pastBookings.length})
          </div>
          <div className="dashboard-quiet-list" data-testid="test-drives-past-list">
            {pastBookings.map((booking) => (
              <article key={booking.id} className="dashboard-quiet-row is-past">
                <div>
                  <div
                    style={{
                      fontSize: '18px',
                      lineHeight: 1.2,
                      color: 'var(--color-pearl-white)',
                      marginBottom: '4px'
                    }}
                  >
                    {booking.modelName}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
                    {booking.sessionType}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: '10px',
                      color: 'var(--color-steel-mid)',
                      letterSpacing: '0.0230em',
                      marginBottom: '4px'
                    }}
                  >
                    LOCATION
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--color-pearl-white)' }}>{booking.location}</div>
                </div>

                <div>
                  <div
                    style={{
                      fontSize: '10px',
                      color: 'var(--color-steel-mid)',
                      letterSpacing: '0.0230em',
                      marginBottom: '4px'
                    }}
                  >
                    COMPLETED ON
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--color-steel-mid)' }}>{booking.dateTimeLabel}</div>
                </div>

                <div>
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '6px 12px',
                      border: '1px solid var(--color-graphite-border)',
                      color: 'var(--color-steel-mid)',
                      fontSize: '11px',
                      letterSpacing: '0.0230em'
                    }}
                  >
                    {booking.status}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default function TestDrivesPage({ dataOverride }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const snapshot =
    dataOverride ||
    getDashboardSnapshot({
      empty: params.get('empty') === '1',
      noBooking: params.get('nobooking') === '1'
    });

  return <TestDrivesContent key={location.search} snapshot={snapshot} />;
}
