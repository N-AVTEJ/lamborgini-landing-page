import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getDashboardSnapshot, MOCK_ORDER_STAGES } from '../mocks/dashboardData';

export default function OrdersPage({ dataOverride }) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const snapshot =
    dataOverride ||
    getDashboardSnapshot({
      empty: params.get('empty') === '1',
      noOrders: params.get('noorders') === '1'
    });

  const orders = snapshot.orders || [];

  return (
    <section
      aria-labelledby="orders-page-heading"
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
            FACTORY ALLOCATION LEDGER · SOLIHULL BUILDS
          </div>
          <h1
            id="orders-page-heading"
            style={{
              fontSize: 'clamp(36px, 5vw, 54px)',
              lineHeight: 1.0,
              letterSpacing: '0.0230em',
              color: 'var(--color-pearl-white)',
              fontWeight: 400
            }}
          >
            ORDERS
          </h1>
        </div>

        {orders.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                backgroundColor: 'var(--surface-carbon-deep)',
                border: '1px solid var(--color-graphite-border)',
                padding: '10px 14px',
                fontSize: '11px',
                letterSpacing: '0.0230em',
                color: 'var(--color-steel-mid)'
              }}
            >
              ALLOCATION RECORDS: {orders.length}
            </div>
            <Link
              to="/dashboard/book"
              className="btn-outlined"
              style={{ color: 'var(--color-pearl-white)', padding: '10px 16px', fontSize: '11px' }}
            >
              <span>NEW COMMISSION</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {/* Empty State */}
      {orders.length === 0 ? (
        <div className="dashboard-empty-stage" data-testid="orders-empty-state">
          <h2
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              lineHeight: 1.05,
              color: 'var(--color-pearl-white)',
              fontWeight: 400,
              marginBottom: '14px'
            }}
          >
            NO ACTIVE ORDERS
          </h2>
          <p
            style={{
              maxWidth: '560px',
              fontSize: '15px',
              lineHeight: 1.5,
              color: 'var(--color-steel-mid)',
              marginBottom: '28px'
            }}
          >
            NO FACTORY ALLOCATIONS OR ENQUIRIES ARE CURRENTLY ON FILE. OPEN YOUR SAVED CONFIGURATIONS IN GARAGE AND
            SELECT CONVERT TO ENQUIRY TO INITIATE A COMMISSION.
          </p>
          <Link to="/dashboard/garage" className="btn-giallo">
            <span>OPEN GARAGE · CONVERT TO ENQUIRY</span>
            <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-24)' }}>
          {orders.map((order) => {
            const normalizedStatus =
              typeof order.status === 'string' ? order.status.trim().toLowerCase() : '';
            const activeIndex = MOCK_ORDER_STAGES.findIndex(
              (stage) => stage.id === normalizedStatus
            );
            const statusDisplay = normalizedStatus
              ? normalizedStatus.toUpperCase()
              : 'STATUS PENDING';

            return (
              <article
                key={order.id}
                className="order-ledger-card"
                data-testid={`order-card-${order.id}`}
                data-order-status={normalizedStatus || 'unknown'}
              >
                {/* Top Identity & Status Row */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '16px',
                    paddingBottom: '18px',
                    borderBottom: '1px solid var(--color-graphite-border)'
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '11px',
                        color: 'var(--color-steel-mid)',
                        letterSpacing: '0.0230em',
                        marginBottom: '8px'
                      }}
                    >
                      REF #{order.reference}
                    </div>
                    <h2
                      style={{
                        fontSize: '24px',
                        lineHeight: 1.15,
                        color: 'var(--color-pearl-white)',
                        fontWeight: 400,
                        marginBottom: '8px'
                      }}
                    >
                      {order.modelName}
                    </h2>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '12px',
                        color: 'var(--color-steel-mid)',
                        letterSpacing: '0.0230em'
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          width: '10px',
                          height: '10px',
                          backgroundColor: order.colorHex,
                          border: '1px solid rgba(255, 255, 255, 0.45)',
                          display: 'inline-block',
                          flexShrink: 0
                        }}
                      />
                      <span>
                        {order.colorName} · {order.trim}
                      </span>
                    </div>
                  </div>

                  <span
                    style={{
                      display: 'inline-block',
                      padding: '6px 12px',
                      border:
                        normalizedStatus === 'delivered'
                          ? '1px solid var(--color-ash-border)'
                          : '1px solid var(--color-giallo-vivo)',
                      color:
                        normalizedStatus === 'delivered'
                          ? 'var(--color-pearl-white)'
                          : 'var(--color-giallo-vivo)',
                      fontSize: '11px',
                      letterSpacing: '0.0230em',
                      flexShrink: 0
                    }}
                  >
                    {statusDisplay}
                  </span>
                </div>

                {/* Metadata Strip */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                    gap: '16px'
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: '10px',
                        color: 'var(--color-steel-mid)',
                        letterSpacing: '0.0230em',
                        marginBottom: '4px'
                      }}
                    >
                      RETAILER
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--color-pearl-white)' }}>{order.retailerName}</div>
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
                      SUBMITTED
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--color-pearl-white)' }}>
                      {order.submittedDateLabel}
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
                      ESTIMATED HANDOVER
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--color-pearl-white)' }}>
                      {order.estimatedHandoverLabel}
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
                      GUIDE PRICE
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--color-pearl-white)' }}>{order.guidePrice}</div>
                  </div>
                </div>

                {/* Telemetry/HUD Visual Status Progress Indicator */}
                <ol className="order-hud-stepper" aria-label={`Allocation status for ${order.modelName}`}>
                  {MOCK_ORDER_STAGES.map((stage, idx) => {
                    const isCompleted = idx < activeIndex;
                    const isActive = idx === activeIndex;
                    const stateClass = isCompleted ? 'is-completed' : isActive ? 'is-active' : 'is-pending';
                    const stageState = isCompleted ? 'completed' : isActive ? 'active' : 'pending';
                    const stateLabel = isCompleted ? 'COMPLETE' : isActive ? 'CURRENT STAGE' : 'PENDING';

                    return (
                      <li
                        key={stage.id}
                        className={`order-hud-step ${stateClass}`}
                        data-stage-state={stageState}
                        aria-current={isActive ? 'step' : undefined}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px'
                          }}
                        >
                          <span className="order-hud-node">{stage.code}</span>
                          <span
                            style={{
                              fontSize: '10px',
                              letterSpacing: '0.0230em',
                              color: isActive
                                ? 'var(--color-giallo-vivo)'
                                : isCompleted
                                  ? 'var(--color-pearl-white)'
                                  : 'var(--color-steel-mid)'
                            }}
                          >
                            {stateLabel}
                          </span>
                        </div>

                        <div className="order-hud-track" aria-hidden="true" />

                        <div
                          style={{
                            fontSize: '12px',
                            letterSpacing: '0.0230em',
                            color: isActive || isCompleted ? 'var(--color-pearl-white)' : 'var(--color-steel-mid)'
                          }}
                        >
                          {stage.label}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
