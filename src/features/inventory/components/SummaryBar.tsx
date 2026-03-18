import type { InventoryActionType, InventoryLocation } from '../../../types/inventory'

interface SummaryBarProps {
  summary: {
    uniqueItems: number
    totalUnits: number
    ctaLabel: string
  }
  sourceLocation: InventoryLocation
  destinationLocation: InventoryLocation
  mode: InventoryActionType
  canSubmit: boolean
  invalidCount: number
  isSubmitting: boolean
  onConfirm: () => void
}

export function SummaryBar({
  summary,
  sourceLocation,
  destinationLocation,
  mode,
  canSubmit,
  invalidCount,
  isSubmitting,
  onConfirm,
}: SummaryBarProps) {
  return (
    <aside className="card summary-panel">
      <div className="summary-command">
        <div className="summary-heading">
          <p className="section-kicker">Batch summary</p>
          <h2>{summary.ctaLabel}</h2>
          <p>{summary.uniqueItems} unique items grouped into one confirmation.</p>
        </div>

        <button
          className="button primary summary-primary"
          type="button"
          disabled={!canSubmit || isSubmitting}
          onClick={onConfirm}
        >
          {isSubmitting ? 'Submitting batch...' : summary.ctaLabel}
        </button>
      </div>

      <div className="summary-grid">
        <div className="mini-stat">
          <span className="metric-label">Unique items</span>
          <strong>{summary.uniqueItems}</strong>
        </div>
        <div className="mini-stat">
          <span className="metric-label">Total units</span>
          <strong>{summary.totalUnits}</strong>
        </div>
        <div className="mini-stat">
          <span className="metric-label">Mode</span>
          <strong>{mode}</strong>
        </div>
        <div className="mini-stat">
          <span className="metric-label">Source</span>
          <strong>{sourceLocation.code}</strong>
        </div>
        <div className="mini-stat">
          <span className="metric-label">Destination</span>
          <strong>{destinationLocation.code}</strong>
        </div>
      </div>

      <div className="summary-route">
        <span className="metric-label">Movement route</span>
        <div className="route-line">
          <span>{sourceLocation.name}</span>
          <span>{destinationLocation.name}</span>
        </div>
        <div className="route-arrow" />
        <div className="route-line">
          <span>{sourceLocation.code}</span>
          <span>{destinationLocation.code}</span>
        </div>
      </div>

      <div className={`summary-alert ${invalidCount > 0 ? 'error' : 'ok'}`}>
        {invalidCount > 0
          ? `${invalidCount} item${invalidCount > 1 ? 's' : ''} need stock review before confirmation.`
          : 'Batch is valid and ready for one-click confirmation.'}
      </div>

      <div className="summary-actions">
        <div className="summary-secondary">Shopline sync and backend submission come in Phase 2.</div>
        <p className="summary-footnote">Batch confirmation stays visible on mobile for scan-floor use.</p>
      </div>
    </aside>
  )
}
