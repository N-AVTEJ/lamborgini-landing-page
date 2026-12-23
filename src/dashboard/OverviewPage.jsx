import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Wrench, Calendar, Clock } from 'lucide-react';
import { getDashboardSnapshot } from '../mocks/dashboardData';
import BuildStudioRender from './BuildStudioRender';

export default function OverviewPage({ dataOverride }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const snapshot =
    dataOverride ||
    getDashboardSnapshot({
      empty: params.get('empty') === '1',
      noBooking: params.get('nobooking') === '1',
      noVehicle: params.get('novehicle') === '1'
    });

  const { savedBuilds, upcomingTestDrive, vehicleService } = snapshot;
  const latestBuild = savedBuilds[0] || null;

  if (!latestBuild) {
    return (
      <section className="dashboard-empty-stage" data-testid="overview-empty-state" aria-label="Overview Empty State">
        <h1 className="sr-only">OVERVIEW</h1>
        <div
          style={{
            fontSize: '12px',
            color: 'var(--color-steel-mid)',
            letterSpacing: '0.0230em',
            marginBottom: '12px'
          }}
        >
          SOLIHULL CLIENT PORTAL · OVERVIEW
        </div>
        <h2
          style={{
            fontSize: 'clamp(36px, 5vw, 54px)',
            lineHeight: 1.0,
            color: 'var(--color-pearl-white)',
            fontWeight: 400,
            marginBottom: '16px'
          }}
        >
          NO SAVED BUILDS YET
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
          COMMISSION YOUR FIRST DEFENDER SPECIFICATION IN THE STUDIO CONFIGURATOR TO STAGE IT HERE.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <Link to="/#showroom-spotlight" className="btn-giallo">
            <span>OPEN STUDIO CONFIGURATOR</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
          <Link
            to="/dashboard/garage"
            className="btn-outlined"
            style={{ padding: '14px 22px', color: 'var(--color-pearl-white)' }}
          >
            <span>VIEW GARAGE</span>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      className="overview-hero-stage"
      data-testid="overview-hero-stage"
      aria-label="Latest Saved Build Showcase"
    >
      <h1 className="sr-only">OVERVIEW</h1>

      {/* Full-bleed 2D Color-Tinted Studio Build Render */}
      <div className="overview-hero-media">
        <BuildStudioRender
          modelId={latestBuild.modelId}
          colorHex={latestBuild.colorHex}
          presetId={latestBuild.presetId}
          alt={`${latestBuild.modelName} finished in ${latestBuild.colorName}`}
        />
        <div className="overview-hero-vignette" aria-hidden="true" />
      </div>

      {/* 3 Telemetry-Style HUD Chips (Cockpit/Studio HUD language) */}
      <div className="overview-hud-rail" aria-label="Vehicle Telemetry Summary">
        <Link
          to="/dashboard/my-vehicle"
          className="overview-hud-chip overview-hud-chip-link"
          data-testid="hud-next-service"
        >
          <Wrench size={13} color="var(--color-giallo-vivo)" aria-hidden="true" />
          <span>
            {vehicleService
              ? `NEXT SERVICE: ${vehicleService.nextServiceDays} DAYS`
              : 'NEXT SERVICE: NO VEHICLE REGISTERED'}
          </span>
        </Link>

        {upcomingTestDrive ? (
          <Link
            to="/dashboard/test-drives"
            className="overview-hud-chip overview-hud-chip-link"
            data-testid="hud-test-drive"
          >
            <Calendar size={13} color="var(--color-giallo-vivo)" aria-hidden="true" />
            <span>TEST DRIVE: {upcomingTestDrive.dateTimeLabel}</span>
          </Link>
        ) : (
          <Link
            to="/dashboard/test-drives"
            className="overview-hud-chip overview-hud-chip-cta"
            data-testid="hud-test-drive-cta"
          >
            <Calendar size={13} color="var(--color-giallo-vivo)" aria-hidden="true" />
            <span>TEST DRIVE: NONE BOOKED — SCHEDULE ONE</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )}

        <Link
          to="/dashboard/garage"
          className="overview-hud-chip overview-hud-chip-link"
          data-testid="hud-build-saved"
        >
          <Clock size={13} color="var(--color-giallo-vivo)" aria-hidden="true" />
          <span>
            BUILD SAVED: {latestBuild.savedDaysAgo} {latestBuild.savedDaysAgo === 1 ? 'DAY' : 'DAYS'} AGO
          </span>
        </Link>
      </div>

      {/* Bottom-left Build Identity Overlay */}
      <div className="overview-build-identity">
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12px',
            color: 'var(--color-steel-mid)',
            letterSpacing: '0.0230em',
            marginBottom: '10px'
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: '10px',
              height: '10px',
              backgroundColor: latestBuild.colorHex,
              border: '1px solid rgba(255, 255, 255, 0.45)',
              display: 'inline-block'
            }}
          />
          <span>LATEST SAVED BUILD · {latestBuild.colorName}</span>
        </div>

        <h2
          style={{
            fontSize: 'clamp(40px, 6vw, 72px)',
            lineHeight: 0.94,
            letterSpacing: '0.0230em',
            color: 'var(--color-pearl-white)',
            fontWeight: 400,
            marginBottom: '10px'
          }}
        >
          {latestBuild.modelName}
        </h2>

        <div
          style={{
            fontSize: '13px',
            color: 'var(--color-steel-mid)',
            letterSpacing: '0.0230em',
            marginBottom: '20px'
          }}
        >
          {latestBuild.trim}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          <Link to="/dashboard/book" className="btn-giallo">
            <span>NEW COMMISSION</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
          <Link
            to="/dashboard/garage"
            className="btn-outlined"
            style={{ color: 'var(--color-pearl-white)', backgroundColor: 'rgba(20, 20, 20, 0.72)' }}
          >
            <span>OPEN GARAGE</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
