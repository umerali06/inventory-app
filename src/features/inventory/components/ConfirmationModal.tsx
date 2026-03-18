import type { BatchItem, InventoryActionType } from '../../../types/inventory'

interface ConfirmationModalProps {
  isOpen: boolean
  mode: InventoryActionType
  items: BatchItem[]
  summary: {
    uniqueItems: number
    totalUnits: number
    ctaLabel: string
  }
  invalidCount: number
  isSubmitting: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
}

export function ConfirmationModal({
  isOpen,
  mode,
  items,
  summary,
  invalidCount,
  isSubmitting,
  onClose,
  onConfirm,
}: ConfirmationModalProps) {
  if (!isOpen) {
    return null
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-batch-title"
        onClick={(event) => event.stopPropagation()}
      >
        <p className="section-kicker">Confirm batch</p>
        <h2 id="confirm-batch-title">Review this {mode} batch</h2>
        <p>
          One submit action will process all currently aggregated rows. Repeated scans are already
          merged into their latest quantities.
        </p>

        <div className="modal-summary">
          <div className="mini-stat">
            <span className="metric-label">Unique items</span>
            <strong>{summary.uniqueItems}</strong>
          </div>
          <div className="mini-stat">
            <span className="metric-label">Total units</span>
            <strong>{summary.totalUnits}</strong>
          </div>
          <div className="mini-stat">
            <span className="metric-label">Needs review</span>
            <strong>{invalidCount}</strong>
          </div>
        </div>

        <div className="modal-list">
          {items.map((item) => (
            <div className="modal-row" key={item.id}>
              <div>
                <strong>{item.title}</strong>
                <span className="row-note">
                  {item.quantity} units | {item.sourceLocation?.code ?? '--'} -&gt;{' '}
                  {item.destinationLocation?.code ?? '--'}
                </span>
              </div>
              <span className={`badge ${item.actionType}`}>{item.actionType}</span>
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button className="button secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="button primary"
            type="button"
            disabled={invalidCount > 0 || isSubmitting}
            onClick={() => void onConfirm()}
          >
            {isSubmitting ? 'Submitting...' : summary.ctaLabel}
          </button>
        </div>
      </section>
    </div>
  )
}
