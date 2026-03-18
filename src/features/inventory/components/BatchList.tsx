import { SAMPLE_CODES } from '../../../constants/inventory'
import type { BatchItem, InventoryActionType } from '../../../types/inventory'

interface BatchListProps {
  items: BatchItem[]
  recentlyUpdatedId: string | null
  mode: InventoryActionType
  onIncrement: (itemId: string) => void
  onDecrement: (itemId: string) => void
  onQuantityChange: (itemId: string, quantity: number) => void
  onRemove: (itemId: string) => void
}

export function BatchList({
  items,
  recentlyUpdatedId,
  mode,
  onIncrement,
  onDecrement,
  onQuantityChange,
  onRemove,
}: BatchListProps) {
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <section className="batch-card">
      <div className="batch-header">
        <div>
          <h2>Batch review list</h2>
          <p>Repeated scans merge automatically so staff can confirm the full move once.</p>
        </div>

        <div className="mini-stats">
          <div className="mini-stat">
            <span className="metric-label">Unique items</span>
            <strong>{items.length}</strong>
          </div>
          <div className="mini-stat">
            <span className="metric-label">Pending units</span>
            <strong>{totalUnits}</strong>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <strong>Batch is empty.</strong>
          <p>Scan a book, enter a manual quantity, or try one of the demo codes below.</p>
          <div className="sample-codes">
            {SAMPLE_CODES.map((sample) => (
              <span key={sample} className="sample-code">
                {sample}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="batch-grid">
          <div className="batch-head">
            <span>Product</span>
            <span>Stock</span>
            <span>Pending quantity</span>
            <span>Action</span>
            <span>Route / status</span>
            <span />
          </div>

          {items.map((item) => {
            const rowTone =
              item.validationMessages.some((message) => message.type === 'error')
                ? 'error'
                : item.validationMessages.length > 0
                  ? 'warning'
                  : ''

            return (
              <div
                key={item.id}
                className={`batch-row ${recentlyUpdatedId === item.id ? 'fresh' : ''} ${rowTone}`}
              >
                <div className="product-cell batch-cell">
                  <span className="cell-label">Product</span>
                  <strong>{item.title}</strong>
                  <span className="product-meta">
                    ISBN {item.isbn} | SKU {item.sku}
                  </span>
                  <span className="row-note">{item.note}</span>
                </div>

                <div className="batch-cell">
                  <span className="cell-label">Stock</span>
                  <strong>{item.currentStock}</strong>
                  <span className="stock-note">
                    Available in {mode === 'deduction' ? item.sourceLocation?.code : item.destinationLocation?.code}
                  </span>
                </div>

                <div className="batch-cell">
                  <span className="cell-label">Pending quantity</span>
                  <div className="qty-stepper">
                    <button
                      className="icon-button"
                      type="button"
                      aria-label={`Decrease ${item.title}`}
                      onClick={() => onDecrement(item.id)}
                    >
                      -
                    </button>
                    <input
                      aria-label={`${item.title} quantity`}
                      type="number"
                      min={1}
                      value={item.quantity}
                      onChange={(event) => {
                        const nextValue = event.currentTarget.valueAsNumber
                        if (!Number.isNaN(nextValue)) {
                          onQuantityChange(item.id, nextValue)
                        }
                      }}
                    />
                    <button
                      className="icon-button"
                      type="button"
                      aria-label={`Increase ${item.title}`}
                      onClick={() => onIncrement(item.id)}
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="batch-cell">
                  <span className="cell-label">Action</span>
                  <div className="badge-row">
                    <span className={`badge ${item.actionType}`}>{item.actionType}</span>
                    <span className="badge info">{item.quantity > 1 ? 'merged scans' : 'single entry'}</span>
                  </div>
                </div>

                <div className="row-route batch-cell">
                  <span className="cell-label">Route / status</span>
                  <span className="route-note">
                    {item.sourceLocation?.code ?? '--'} -&gt; {item.destinationLocation?.code ?? '--'}
                  </span>
                  <div className="status-cell">
                    {item.validationMessages.length === 0 ? (
                      <span className="badge info">Ready to confirm</span>
                    ) : (
                      item.validationMessages.map((message) => (
                        <span
                          key={message.id}
                          className={`badge ${message.type === 'error' ? 'warning' : 'info'}`}
                        >
                          {message.message}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className="actions-cell batch-cell">
                  <span className="cell-label">Controls</span>
                  <div className="row-actions">
                    <button className="button ghost" type="button" onClick={() => onRemove(item.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
