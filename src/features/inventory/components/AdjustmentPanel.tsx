import { useEffect, useState } from 'react'
import { INVENTORY_LOCATIONS } from '../../../constants/inventory'
import { searchProductByCode, updateInventoryAdjustment } from '../../../services/inventoryService'
import type { AdjustmentResult, Product } from '../../../types/inventory'
import { normalizeCode } from '../../../utils/validation'

export function AdjustmentPanel() {
  const [code, setCode] = useState('')
  const [locationId, setLocationId] = useState('ST')
  const [product, setProduct] = useState<Product | null>(null)
  const [currentStock, setCurrentStock] = useState(0)
  const [newStock, setNewStock] = useState(0)
  const [reason, setReason] = useState('Cycle count correction')
  const [note, setNote] = useState('')
  const [status, setStatus] = useState<string | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<AdjustmentResult | null>(null)

  useEffect(() => {
    if (!product) {
      return
    }

    const nextStock = product.stockByLocation[locationId] ?? 0
    setCurrentStock(nextStock)
    setNewStock(nextStock)
  }, [locationId, product])

  async function handleSearch() {
    if (!normalizeCode(code)) {
      setStatus('Enter a code before searching for an adjustment target.')
      setProduct(null)
      return
    }

    setIsSearching(true)
    setStatus('Searching product catalog...')
    setResult(null)

    try {
      const nextProduct = await searchProductByCode(code)
      if (!nextProduct) {
        setStatus(`No product matched ${code.trim()}.`)
        setProduct(null)
        return
      }

      setProduct(nextProduct)
      const nextStock = nextProduct.stockByLocation[locationId] ?? 0
      setCurrentStock(nextStock)
      setNewStock(nextStock)
      setStatus(`Loaded ${nextProduct.title} for direct adjustment.`)
    } finally {
      setIsSearching(false)
    }
  }

  async function handleSubmit() {
    if (!product) {
      setStatus('Search for a product before submitting an adjustment.')
      return
    }

    if (!reason.trim()) {
      setStatus('Add a reason for the stock adjustment.')
      return
    }

    const location = INVENTORY_LOCATIONS.find((item) => item.id === locationId) ?? INVENTORY_LOCATIONS[1]
    setIsSubmitting(true)
    setStatus('Submitting mock inventory adjustment...')

    try {
      const nextResult = await updateInventoryAdjustment({
        code,
        productId: product.id,
        title: product.title,
        isbn: product.isbn,
        currentStock,
        newStock,
        location,
        reason,
        note,
      })

      setResult(nextResult)
      setStatus(`${nextResult.reference} processed for ${nextResult.productTitle}.`)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="card adjustment-card">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Future-ready adjustment</p>
          <h2>Stock adjustment / direct update support</h2>
        </div>
      </div>

      <div className="adjustment-grid">
        <div className="field">
          <span className="field-label">Search item by ISBN or SKU</span>
          <div className="button-row">
            <input
              className="field-control"
              value={code}
              placeholder="Search adjustment target"
              onChange={(event) => setCode(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  void handleSearch()
                }
              }}
            />
            <button
              className="button secondary"
              type="button"
              disabled={isSearching}
              onClick={() => void handleSearch()}
            >
              {isSearching ? 'Searching...' : 'Load item'}
            </button>
          </div>

          {product ? (
            <div className="search-result">
              <strong>{product.title}</strong>
              <p>
                ISBN {product.isbn} | SKU {product.sku}
              </p>
            </div>
          ) : null}
        </div>

        <label className="field">
          <span className="field-label">Location</span>
          <select
            className="select-control"
            value={locationId}
            onChange={(event) => setLocationId(event.target.value)}
          >
            {INVENTORY_LOCATIONS.map((location) => (
              <option key={location.id} value={location.id}>
                {location.code} - {location.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="adjustment-grid">
        <label className="field">
          <span className="field-label">Current stock</span>
          <input className="field-control" value={currentStock} disabled />
        </label>
        <label className="field">
          <span className="field-label">New stock value</span>
          <input
            className="field-control"
            type="number"
            min={0}
            value={newStock}
            onChange={(event) => setNewStock(Math.max(0, Number(event.target.value) || 0))}
          />
        </label>
      </div>

      <div className="adjustment-grid">
        <label className="field">
          <span className="field-label">Reason</span>
          <input
            className="field-control"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </label>

        <label className="field">
          <span className="field-label">Note</span>
          <textarea
            className="textarea-control"
            rows={4}
            placeholder="Optional adjustment note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
      </div>

      <div className="entry-actions">
        <div>{status ? <span className="loading-pill">{status}</span> : null}</div>
        <button
          className="button primary"
          type="button"
          disabled={isSubmitting}
          onClick={() => void handleSubmit()}
        >
          {isSubmitting ? 'Submitting adjustment...' : 'Confirm adjustment'}
        </button>
      </div>

      {result ? (
        <div className="adjustment-result">
          <strong>{result.reference}</strong>
          <p>
            {result.productTitle} adjusted to {result.newStock} units in this frontend mock flow.
          </p>
        </div>
      ) : null}
    </section>
  )
}
