import { useEffect, useState } from 'react'
import { INVENTORY_LOCATIONS } from '../../../constants/inventory'
import { searchInventoryCatalog } from '../../../services/appService'
import type { SearchFilters } from '../../../types/app'
import type { Product } from '../../../types/inventory'

interface SearchPageProps {
  onOpenQuickUpdate: (code: string) => void
}

export function SearchPage({ onOpenQuickUpdate }: SearchPageProps) {
  const [filters, setFilters] = useState<SearchFilters>({ query: '', stockLocationId: 'WH' })
  const [results, setResults] = useState<Product[]>([])

  useEffect(() => {
    void searchInventoryCatalog(filters).then(setResults)
  }, [filters])

  return (
    <section className="page-stack">
      <section className="card page-card">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Inventory search</p>
            <h2>Search books and preview stock</h2>
          </div>
        </div>

        <div className="filter-grid">
          <label className="field">
            <span className="field-label">ISBN / SKU / title</span>
            <input
              className="field-control"
              placeholder="Search by code or title"
              value={filters.query}
              onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
            />
          </label>

          <label className="field">
            <span className="field-label">Location</span>
            <select
              className="select-control"
              value={filters.stockLocationId}
              onChange={(event) => setFilters((current) => ({ ...current, stockLocationId: event.target.value }))}
            >
              {INVENTORY_LOCATIONS.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.code} - {location.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="card page-card">
        <div className="table-shell">
          <div className="table-head table-search">
            <span>Product</span>
            <span>ISBN</span>
            <span>SKU</span>
            <span>Stock</span>
            <span />
          </div>
          {results.map((product) => (
            <div key={product.id} className="table-row table-search">
              <div data-label="Product">
                <strong>{product.title}</strong>
                <span>{product.subtitle}</span>
              </div>
              <span data-label="ISBN">{product.isbn}</span>
              <span data-label="SKU">{product.sku}</span>
              <span data-label="Stock">{product.stockByLocation[filters.stockLocationId] ?? 0}</span>
              <div data-label="Action" className="table-action-cell">
                <button className="button secondary" type="button" onClick={() => onOpenQuickUpdate(product.isbn)}>
                  Open in update flow
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}
