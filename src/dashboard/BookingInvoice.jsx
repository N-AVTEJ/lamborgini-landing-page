import React from 'react';
import { Printer } from 'lucide-react';
import { formatGbp } from '../mocks/dashboardData';

/**
 * Brand-consistent, print-ready HTML Commission Invoice (`@media print` styled).
 * Uses native `window.print()` with zero external PDF library dependencies.
 */
export default function BookingInvoice({ invoice }) {
  if (!invoice) return null;

  const { pricing } = invoice;

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <div className="booking-invoice-wrap">
      <div className="no-print" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
        <button type="button" onClick={handlePrint} className="btn-giallo">
          <Printer size={16} strokeWidth={2} aria-hidden="true" />
          <span>DOWNLOAD / PRINT INVOICE</span>
        </button>
      </div>

      <article
        className="booking-invoice-sheet"
        data-testid="booking-invoice"
        aria-label={`Commission Invoice ${invoice.transactionId}`}
      >
        {/* Header Band */}
        <div className="invoice-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <svg width="32" height="32" viewBox="0 0 100 100" fill="none" aria-hidden="true">
              <polygon points="50,4 96,22 96,78 50,96 4,78 4,22" stroke="currentColor" strokeWidth="4" fill="none" />
              <rect x="22" y="32" width="56" height="36" stroke="currentColor" strokeWidth="3.5" fill="none" />
              <line x1="22" y1="50" x2="78" y2="50" stroke="currentColor" strokeWidth="3" />
              <line x1="42" y1="32" x2="42" y2="68" stroke="currentColor" strokeWidth="3" />
              <line x1="58" y1="32" x2="58" y2="68" stroke="currentColor" strokeWidth="3" />
              <circle cx="50" cy="50" r="3" fill="var(--color-giallo-vivo)" />
            </svg>
            <div>
              <div style={{ fontSize: '18px', letterSpacing: '0.06em' }}>LAND ROVER DEFENDER</div>
              <div className="invoice-muted" style={{ fontSize: '11px', letterSpacing: '0.0230em' }}>
                SOLIHULL SPECIAL VEHICLE OPERATIONS · COMMISSION INVOICE
              </div>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div className="invoice-muted" style={{ fontSize: '10px', letterSpacing: '0.0230em' }}>
              TRANSACTION ID
            </div>
            <div data-testid="invoice-transaction-id" style={{ fontSize: '15px', letterSpacing: '0.0230em' }}>
              {invoice.transactionId}
            </div>
            <div className="invoice-muted" style={{ fontSize: '11px', letterSpacing: '0.0230em', marginTop: '4px' }}>
              REF #{invoice.orderReference} · ISSUED {invoice.issueDateLabel}
            </div>
          </div>
        </div>

        {/* Client & Retailer Grid */}
        <div className="invoice-meta-grid">
          <div className="invoice-meta-cell">
            <div className="invoice-muted" style={{ fontSize: '10px', marginBottom: '6px' }}>
              COMMISSIONING CLIENT
            </div>
            <div data-testid="invoice-buyer-name" style={{ fontSize: '15px', marginBottom: '4px' }}>
              {invoice.buyerName}
            </div>
            <div data-testid="invoice-buyer-email" className="invoice-muted" style={{ fontSize: '12px', overflowWrap: 'anywhere' }}>
              {invoice.buyerEmail}
            </div>
          </div>

          <div className="invoice-meta-cell">
            <div className="invoice-muted" style={{ fontSize: '10px', marginBottom: '6px' }}>
              ASSIGNED RETAILER
            </div>
            <div style={{ fontSize: '15px', marginBottom: '4px' }}>{invoice.retailerName}</div>
            <div className="invoice-muted" style={{ fontSize: '12px' }}>
              {invoice.retailerCity} · {invoice.paymentMethod}
            </div>
          </div>
        </div>

        {/* Vehicle Specification Summary */}
        <div className="invoice-spec-block">
          <div className="invoice-muted" style={{ fontSize: '10px', marginBottom: '10px' }}>
            VEHICLE SPECIFICATION
          </div>
          <div style={{ fontSize: '24px', lineHeight: 1.1, marginBottom: '8px' }}>{invoice.modelName}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px', fontSize: '12px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <span
                aria-hidden="true"
                style={{
                  width: '10px',
                  height: '10px',
                  backgroundColor: invoice.colorHex,
                  border: '1px solid currentColor',
                  display: 'inline-block',
                  printColorAdjust: 'exact',
                  WebkitPrintColorAdjust: 'exact'
                }}
              />
              <span>
                {invoice.colorName.toUpperCase().includes(invoice.colorHex.toUpperCase())
                  ? invoice.colorName
                  : `${invoice.colorName} (${invoice.colorHex.toUpperCase()})`}
              </span>
            </span>
            <span className="invoice-muted">·</span>
            <span>{invoice.trimName}</span>
            <span className="invoice-muted">·</span>
            <span className="invoice-muted">{invoice.wheels}</span>
          </div>
          <div className="invoice-muted" style={{ fontSize: '11px', marginTop: '8px' }}>
            {invoice.specs.powertrain} · {invoice.specs.power} · 0–100 KM/H IN {invoice.specs.accel} · MAX {invoice.specs.topSpeed}
          </div>
        </div>

        {/* Itemized Price Breakdown */}
        <div className="invoice-ledger" aria-label="Invoice Price Breakdown">
          <div className="invoice-ledger-row">
            <span>BASE MODEL ({invoice.modelName})</span>
            <span>{formatGbp(pricing.basePriceGbp)}</span>
          </div>
          <div className="invoice-ledger-row">
            <span>TRIM PACKAGE ({invoice.trimName})</span>
            <span>{pricing.trimPriceGbp > 0 ? formatGbp(pricing.trimPriceGbp) : 'INCLUDED'}</span>
          </div>
          <div className="invoice-ledger-row">
            <span>PAINTWORK ({invoice.colorName})</span>
            <span>{pricing.paintPriceGbp > 0 ? formatGbp(pricing.paintPriceGbp) : 'INCLUDED'}</span>
          </div>
          <div className="invoice-ledger-row">
            <span>SOLIHULL PREPARATION &amp; DELIVERY</span>
            <span>{formatGbp(pricing.deliveryFeeGbp)}</span>
          </div>
          <div className="invoice-ledger-row is-total">
            <span>COMMISSION TOTAL (GBP)</span>
            <span data-testid="invoice-total-price">{formatGbp(pricing.totalPriceGbp)}</span>
          </div>
          <div className="invoice-ledger-row">
            <span>RESERVATION DEPOSIT PAID (MOCK STUB)</span>
            <span>-{formatGbp(pricing.depositPaidGbp)}</span>
          </div>
          <div className="invoice-ledger-row is-balance">
            <span>ESTIMATED BALANCE DUE ON DELIVERY</span>
            <span>{formatGbp(pricing.balanceDueGbp)}</span>
          </div>
        </div>

        <div className="invoice-footer">
          PORTFOLIO PREVIEW INVOICE — MOCK RESERVATION ONLY (NO LIVE PAYMENT PROCESSED). ALLOCATION SUBJECT TO SOLIHULL CONCIERGE CONFIRMATION.
        </div>
      </article>
    </div>
  );
}
