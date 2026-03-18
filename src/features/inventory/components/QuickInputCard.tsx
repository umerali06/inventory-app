import type { KeyboardEvent } from 'react'
import { useEffect, useRef } from 'react'
import { INVENTORY_LOCATIONS } from '../../../constants/inventory'
import type { InventoryActionType } from '../../../types/inventory'

interface QuickInputCardProps {
  code: string
  quantity: number
  keepScanning: boolean
  isSearching: boolean
  mode: InventoryActionType
  sourceLocationId: string
  destinationLocationId: string
  onCodeChange: (value: string) => void
  onQuantityChange: (value: number) => void
  onKeepScanningChange: (value: boolean) => void
  onSourceChange: (value: string) => void
  onDestinationChange: (value: string) => void
  onSubmit: () => Promise<boolean>
}

export function QuickInputCard({
  code,
  quantity,
  keepScanning,
  isSearching,
  mode,
  sourceLocationId,
  destinationLocationId,
  onCodeChange,
  onQuantityChange,
  onKeepScanningChange,
  onSourceChange,
  onDestinationChange,
  onSubmit,
}: QuickInputCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleSubmit() {
    const added = await onSubmit()
    if (added && keepScanning) {
      window.setTimeout(() => inputRef.current?.focus(), 0)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      void handleSubmit()
    }
  }

  const actionCopy =
    mode === 'deduction'
      ? 'Scan continuously or enter a larger quantity before moving stock out of WH.'
      : 'Add inbound stock in one batch without leaving the scan field.'

  return (
    <section className="input-card">
      <div className="input-topline">
        <div>
          <p className="input-title">Continuous scan and quick-entry panel</p>
          <p className="input-help">{actionCopy}</p>
        </div>

        <div className="scan-badge">
          <span className="dot" aria-hidden="true" />
          Ready for scan
        </div>
      </div>

      <div className="entry-grid">
        <label className="field">
          <span className="field-label">ISBN / barcode / SKU</span>
          <input
            ref={inputRef}
            className="field-control scan-input"
            placeholder="Scan or type code"
            value={code}
            onChange={(event) => onCodeChange(event.target.value)}
            onKeyDown={handleKeyDown}
          />
        </label>

        <label className="field">
          <span className="field-label">Quantity</span>
          <input
            className="field-control"
            type="number"
            min={1}
            value={quantity}
            onChange={(event) => onQuantityChange(Math.max(1, Number(event.target.value) || 1))}
            onKeyDown={handleKeyDown}
          />
        </label>

        <div className="field">
          <span className="field-label">Action</span>
          <button
            className="button primary"
            type="button"
            disabled={isSearching}
            onClick={() => void handleSubmit()}
          >
            {mode === 'deduction' ? 'Add deduction' : 'Add addition'}
          </button>
        </div>
      </div>

      <div className="location-grid">
        <label className="field">
          <span className="field-label">Source location</span>
          <select
            className="select-control"
            value={sourceLocationId}
            onChange={(event) => onSourceChange(event.target.value)}
          >
            {INVENTORY_LOCATIONS.map((location) => (
              <option key={location.id} value={location.id}>
                {location.code} - {location.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Destination location</span>
          <select
            className="select-control"
            value={destinationLocationId}
            onChange={(event) => onDestinationChange(event.target.value)}
          >
            {INVENTORY_LOCATIONS.map((location) => (
              <option key={location.id} value={location.id}>
                {location.code} - {location.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="entry-actions">
        <label className="inline-toggle">
          <input
            checked={keepScanning}
            type="checkbox"
            onChange={(event) => onKeepScanningChange(event.target.checked)}
          />
          <span>Keep Scanning</span>
        </label>

        <div className="button-row">
          {isSearching ? (
            <span className="loading-pill">
              <span className="spinner" aria-hidden="true" />
              Looking up product
            </span>
          ) : null}
          <button className="button secondary" type="button" onClick={() => onQuantityChange(1)}>
            Reset qty
          </button>
        </div>
      </div>

      <div className="scan-hints">
        <span className="scan-hint">Repeated scans merge quantities automatically.</span>
        <span className="scan-hint">Use quantity for heavy picks before adding.</span>
        <span className="scan-hint">One confirm action submits the whole batch.</span>
      </div>
    </section>
  )
}
