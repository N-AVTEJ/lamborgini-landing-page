import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

/**
 * Scoped React Error Boundary for unstable WebGL and media stage surfaces.
 * Catches runtime render errors without blanking out the entire showroom page.
 */
export default class StageErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'UNEXPECTED STAGE RENDERING ERROR'
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error(`[StageErrorBoundary:${this.props.stageName || 'STAGE'}]`, error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      const stageLabel = this.props.stageName || 'SHOWROOM STAGE';
      const fallbackMessage =
        this.props.fallbackMessage ||
        'THIS INTERACTIVE MEDIA SURFACE ENCOUNTERED AN UNEXPECTED RENDER ERROR.';

      return (
        <div
          role="alert"
          data-testid="stage-error-fallback"
          style={{
            width: '100%',
            height: '100%',
            minHeight: '280px',
            backgroundColor: 'var(--surface-carbon-deep)',
            border: '1px solid var(--color-graphite-border)',
            color: 'var(--color-pearl-white)',
            padding: 'var(--spacing-32)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: '16px'
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '11px',
              color: 'var(--color-giallo-vivo)',
              letterSpacing: '0.0230em'
            }}
          >
            <AlertTriangle size={14} aria-hidden="true" />
            <span>{stageLabel} · RECOVERY FALLBACK</span>
          </div>

          <p
            style={{
              maxWidth: '460px',
              fontSize: '13px',
              lineHeight: 1.5,
              color: 'var(--color-pearl-white)'
            }}
          >
            {fallbackMessage}
          </p>

          <button
            type="button"
            onClick={this.handleReset}
            className="btn-outlined spec-chip-tactile"
            style={{
              padding: '10px 18px',
              fontSize: '11px',
              color: 'var(--color-pearl-white)',
              borderColor: 'var(--color-pearl-white)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>RETRY STAGE</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
