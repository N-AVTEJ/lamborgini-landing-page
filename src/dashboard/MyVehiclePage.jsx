import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Car, Gauge, ShieldCheck, Wrench } from 'lucide-react';
import { getDashboardSnapshot } from '../mocks/dashboardData';

function MyVehicleContent({ vehicleService }) {
  const [serviceRequested, setServiceRequested] = useState(false);

  const handleScheduleService = () => {
    setServiceRequested(true);
  };

  return (
    <section
      aria-labelledby="my-vehicle-page-heading"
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
            OWNERSHIP DOSSIER · DELIVERED VEHICLE
          </div>
          <h1
            id="my-vehicle-page-heading"
            style={{
              fontSize: 'clamp(36px, 5vw, 54px)',
              lineHeight: 1.0,
              letterSpacing: '0.0230em',
              color: 'var(--color-pearl-white)',
              fontWeight: 400
            }}
          >
            MY VEHICLE
          </h1>
        </div>
      </div>

      {vehicleService ? (
        <>
          {/* Vehicle Identity Header Panel */}
          <div className="vehicle-dossier-panel" data-testid="vehicle-dossier-panel">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '16px',
                borderBottom: '1px solid var(--color-graphite-border)',
                paddingBottom: 'var(--spacing-16)'
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--color-giallo-vivo)',
                    letterSpacing: '0.0230em',
                    marginBottom: '6px'
                  }}
                >
                  REGISTERED DEFENDER TELEMETRY
                </div>
                <h2
                  style={{
                    fontSize: 'clamp(28px, 4vw, 40px)',
                    lineHeight: 1.05,
                    color: 'var(--color-pearl-white)',
                    fontWeight: 400,
                    marginBottom: '6px'
                  }}
                >
                  {vehicleService.modelName}
                </h2>
                <div
                  style={{
                    fontSize: '13px',
                    color: 'var(--color-steel-mid)',
                    letterSpacing: '0.0230em'
                  }}
                >
                  {vehicleService.trim}
                </div>
              </div>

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
                STATUS: {vehicleService.status}
              </span>
            </div>

            <div className="dashboard-status-grid">
              <div className="dashboard-status-cell">
                <div
                  style={{
                    fontSize: '10px',
                    color: 'var(--color-steel-mid)',
                    letterSpacing: '0.0230em',
                    marginBottom: '6px'
                  }}
                >
                  CHASSIS VIN
                </div>
                <div
                  style={{
                    fontSize: '15px',
                    color: 'var(--color-pearl-white)',
                    letterSpacing: '0.0230em',
                    overflowWrap: 'anywhere'
                  }}
                >
                  {vehicleService.vin}
                </div>
              </div>

              <div className="dashboard-status-cell">
                <div
                  style={{
                    fontSize: '10px',
                    color: 'var(--color-steel-mid)',
                    letterSpacing: '0.0230em',
                    marginBottom: '6px'
                  }}
                >
                  ASSIGNED SERVICE CENTER
                </div>
                <div
                  style={{
                    fontSize: '15px',
                    color: 'var(--color-pearl-white)',
                    letterSpacing: '0.0230em',
                    overflowWrap: 'anywhere'
                  }}
                >
                  {vehicleService.serviceCenter}
                </div>
              </div>
            </div>

            {/* 4 HUD-Style Stat Chips reusing Overview's exact HUD rail & chip classes */}
            <div className="overview-hud-rail" aria-label="Owned Vehicle Telemetry Summary">
              <div className="overview-hud-chip" data-testid="vehicle-chip-model">
                <Car size={13} color="var(--color-giallo-vivo)" aria-hidden="true" />
                <span>MODEL: {vehicleService.modelName}</span>
              </div>

              <div className="overview-hud-chip" data-testid="vehicle-chip-service">
                <Wrench size={13} color="var(--color-giallo-vivo)" aria-hidden="true" />
                <span>
                  NEXT SERVICE: {vehicleService.nextServiceDateLabel} ({vehicleService.nextServiceDays} DAYS)
                </span>
              </div>

              <div className="overview-hud-chip" data-testid="vehicle-chip-mileage">
                <Gauge size={13} color="var(--color-giallo-vivo)" aria-hidden="true" />
                <span>MILEAGE: {vehicleService.mileageLabel}</span>
              </div>

              <div className="overview-hud-chip" data-testid="vehicle-chip-warranty">
                <ShieldCheck size={13} color="var(--color-giallo-vivo)" aria-hidden="true" />
                <span>WARRANTY: {vehicleService.warrantyStatus}</span>
              </div>
            </div>

            {/* Service Stub CTA + Confirmation */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '16px' }}>
              <button type="button" onClick={handleScheduleService} className="btn-giallo">
                <Wrench size={16} strokeWidth={2} aria-hidden="true" />
                <span>SCHEDULE SERVICE</span>
              </button>

              {serviceRequested && (
                <div
                  role="status"
                  className="auth-feedback-box"
                  style={{ marginBottom: 0, width: '100%', borderLeftColor: 'var(--color-giallo-vivo)' }}
                >
                  SERVICE REQUEST LOGGED · {vehicleService.serviceCenter} — CONCIERGE WILL CONFIRM APPOINTMENT.
                </div>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Not-Applicable State */
        <div className="dashboard-empty-stage" data-testid="my-vehicle-empty-state">
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              lineHeight: 1.05,
              color: 'var(--color-pearl-white)',
              fontWeight: 400,
              marginBottom: '14px'
            }}
          >
            YOU DON&apos;T HAVE A REGISTERED VEHICLE YET
          </h2>
          <p
            style={{
              maxWidth: '540px',
              fontSize: '15px',
              lineHeight: 1.5,
              color: 'var(--color-steel-mid)',
              marginBottom: '28px'
            }}
          >
            YOUR OWNERSHIP DOSSIER, VIN TELEMETRY, AND SERVICE SCHEDULE UNLOCK AUTOMATICALLY UPON DELIVERY HANDOVER OF YOUR COMMISSIONED DEFENDER.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
            <Link to="/dashboard/orders" className="btn-giallo">
              <span>VIEW ORDERS</span>
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link
              to="/dashboard/garage"
              className="btn-outlined"
              style={{ color: 'var(--color-pearl-white)' }}
            >
              <span>OPEN GARAGE</span>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}

export default function MyVehiclePage({ dataOverride }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const snapshot =
    dataOverride ||
    getDashboardSnapshot({
      empty: params.get('empty') === '1',
      noVehicle: params.get('novehicle') === '1'
    });

  return <MyVehicleContent key={location.search} vehicleService={snapshot.vehicleService} />;
}
