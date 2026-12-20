import React, { useState } from 'react';
import { useAuth } from '../auth/authContext';
import { MOCK_DEFAULT_PROFILE_PREFS, MOCK_RETAILERS } from '../mocks/dashboardData';

const COMMS_TOGGLE_OPTIONS = [
  {
    key: 'allocationUpdates',
    label: 'ALLOCATION & PRODUCTION UPDATES',
    description: 'FACTORY BUILD SLOT MILESTONES AND CHASSIS ASSEMBLY NOTIFICATIONS.'
  },
  {
    key: 'expeditionInvitations',
    label: 'EXPEDITION TROPHY INVITATIONS',
    description: 'PRIVATE INVITATIONS TO GLOBAL OFF-ROAD FINALS AND TRACK SESSIONS.'
  },
  {
    key: 'conciergeSms',
    label: 'CONCIERGE SMS DISPATCH',
    description: 'DIRECT SMS COORDINATION FROM YOUR ASSIGNED SOLIHULL SPECIALIST.'
  }
];

export default function ProfilePage() {
  const { session } = useAuth();
  const [preferredRetailerId, setPreferredRetailerId] = useState(
    MOCK_DEFAULT_PROFILE_PREFS.preferredRetailerId
  );
  const [retailerFeedback, setRetailerFeedback] = useState('');
  const [commsPrefs, setCommsPrefs] = useState(() => ({
    ...MOCK_DEFAULT_PROFILE_PREFS.commsPreferences
  }));
  const [privacyRequested, setPrivacyRequested] = useState(false);

  const handleRetailerChange = (event) => {
    const nextId = event.target.value;
    setPreferredRetailerId(nextId);
    const selected = MOCK_RETAILERS.find((retailer) => retailer.id === nextId);
    setRetailerFeedback(
      `PREFERRED RETAILER UPDATED: ${selected ? selected.name : nextId}.`
    );
  };

  const toggleCommsPref = (key) => {
    setCommsPrefs((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handlePrivacyRequest = () => {
    setPrivacyRequested(true);
  };

  return (
    <section
      aria-labelledby="profile-page-heading"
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
            CLIENT CREDENTIALS · CONCIERGE PREFERENCES
          </div>
          <h1
            id="profile-page-heading"
            style={{
              fontSize: 'clamp(36px, 5vw, 54px)',
              lineHeight: 1.0,
              letterSpacing: '0.0230em',
              color: 'var(--color-pearl-white)',
              fontWeight: 400
            }}
          >
            PROFILE
          </h1>
        </div>
      </div>

      {/* Authenticated Account Information (strictly from Auth Session) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
          CLIENT SESSION CREDENTIALS
        </div>
        <div className="dashboard-status-grid profile-credentials-grid">
          <div className="dashboard-status-cell">
            <div
              style={{
                fontSize: '11px',
                color: 'var(--color-steel-mid)',
                letterSpacing: '0.0230em',
                marginBottom: '8px'
              }}
            >
              CLIENT NAME
            </div>
            <div style={{ fontSize: '18px', color: 'var(--color-pearl-white)' }}>
              {session?.name || 'DEFENDER CLIENT'}
            </div>
          </div>

          <div className="dashboard-status-cell">
            <div
              style={{
                fontSize: '11px',
                color: 'var(--color-steel-mid)',
                letterSpacing: '0.0230em',
                marginBottom: '8px'
              }}
            >
              REGISTERED EMAIL
            </div>
            <div style={{ fontSize: '18px', color: 'var(--color-pearl-white)' }}>
              {session?.email || 'UNAVAILABLE'}
            </div>
          </div>

          <div className="dashboard-status-cell">
            <div
              style={{
                fontSize: '11px',
                color: 'var(--color-steel-mid)',
                letterSpacing: '0.0230em',
                marginBottom: '8px'
              }}
            >
              SESSION METHOD
            </div>
            <div style={{ fontSize: '18px', color: 'var(--color-giallo-vivo)' }}>
              {(session?.method || 'SESSION').toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      {/* Preferred Retailer Selector */}
      <div className="dashboard-inline-panel" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="dashboard-field">
          <label htmlFor="profile-retailer">PREFERRED RETAILER</label>
          <select
            id="profile-retailer"
            className="dashboard-select"
            value={preferredRetailerId}
            onChange={handleRetailerChange}
          >
            {MOCK_RETAILERS.map((retailer) => (
              <option key={retailer.id} value={retailer.id}>
                {retailer.name}
              </option>
            ))}
          </select>
        </div>

        {retailerFeedback && (
          <div
            role="status"
            className="auth-feedback-box"
            style={{ marginBottom: 0, borderLeftColor: 'var(--color-giallo-vivo)' }}
          >
            {retailerFeedback}
          </div>
        )}
      </div>

      {/* Communications Preference Switches */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ fontSize: '12px', color: 'var(--color-steel-mid)', letterSpacing: '0.0230em' }}>
          COMMUNICATIONS PREFERENCES
        </div>
        <div className="profile-switch-list">
          {COMMS_TOGGLE_OPTIONS.map((item) => {
            const isOn = Boolean(commsPrefs[item.key]);
            return (
              <div key={item.key} className="profile-switch-row">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOn}
                  className="profile-switch-btn"
                  onClick={() => toggleCommsPref(item.key)}
                >
                  <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '14px', color: 'var(--color-pearl-white)' }}>
                      {item.label}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--color-steel-mid)' }}>
                      {item.description}
                    </span>
                  </span>
                  <span
                    className={`profile-switch-indicator ${isOn ? 'is-on' : 'is-off'}`}
                    aria-hidden="true"
                  >
                    {isOn ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Data & Privacy Governance Stub (No duplicate logout button) */}
      <div
        className="dashboard-inline-panel"
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '16px' }}
      >
        <div>
          <div
            style={{
              fontSize: '11px',
              color: 'var(--color-steel-mid)',
              letterSpacing: '0.0230em',
              marginBottom: '6px'
            }}
          >
            DATA &amp; PRIVACY GOVERNANCE
          </div>
          <p style={{ fontSize: '13px', lineHeight: 1.5, color: 'var(--color-steel-mid)', maxWidth: '620px' }}>
            SESSION CREDENTIALS REMAIN SCOPED TO YOUR ACTIVE AUTHENTICATION TOKEN. CONCIERGE PREFERENCES SHOWN HERE DO NOT PERSIST TO BROWSER STORAGE.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePrivacyRequest}
          className="btn-outlined"
          style={{ color: 'var(--color-pearl-white)' }}
        >
          <span>REQUEST ACCOUNT DELETION OR DATA EXPORT</span>
        </button>

        {privacyRequested && (
          <div
            role="status"
            className="auth-feedback-box"
            style={{ marginBottom: 0, width: '100%', borderLeftColor: 'var(--color-giallo-vivo)' }}
          >
            PRIVACY REQUEST LOGGED · DATA EXPORT &amp; DELETION REQUESTS ARE HANDLED BY SOLIHULL CONCIERGE IN LIVE ENVIRONMENTS.
          </div>
        )}
      </div>
    </section>
  );
}
