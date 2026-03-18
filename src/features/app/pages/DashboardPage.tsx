import { useEffect, useState } from 'react'
import { fetchDashboardSnapshot } from '../../../services/appService'
import type { AppPage, DashboardSnapshot } from '../../../types/app'

interface DashboardPageProps {
  onNavigate: (page: AppPage) => void
}

function QuickActionIcon({ type }: { type: 'update' | 'search' | 'activity' | 'adjust' }) {
  const commonProps = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  switch (type) {
    case 'update':
      return (
        <svg {...commonProps}>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      )
    case 'search':
      return (
        <svg {...commonProps}>
          <circle cx="11" cy="11" r="6" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      )
    case 'activity':
      return (
        <svg {...commonProps}>
          <path d="M4 12h4l2-5 4 10 2-5h4" />
          <path d="M21 12a9 9 0 1 1-3.1-6.8" />
        </svg>
      )
    case 'adjust':
      return (
        <svg {...commonProps}>
          <path d="M4 7h16" />
          <path d="M7 12h10" />
          <path d="M10 17h4" />
          <path d="M5 4h14v16H5z" />
        </svg>
      )
  }
}

export function DashboardPage({ onNavigate }: DashboardPageProps) {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null)

  useEffect(() => {
    void fetchDashboardSnapshot().then(setSnapshot)
  }, [])

  return (
    <section className="page-stack">
      <div className="dashboard-grid">
        <div className="metric-chip dashboard-metric">
          <span className="metric-label">Units moved today</span>
          <strong>{snapshot?.unitsMovedToday ?? '...'}</strong>
          <p>Across warehouse and storefront batches</p>
        </div>
        <div className="metric-chip dashboard-metric">
          <span className="metric-label">Open batches</span>
          <strong>{snapshot?.openBatchCount ?? '...'}</strong>
          <p>Draft sessions still in progress</p>
        </div>
        <div className="metric-chip dashboard-metric">
          <span className="metric-label">Low stock alerts</span>
          <strong>{snapshot?.lowStockCount ?? '...'}</strong>
          <p>Warehouse titles below target threshold</p>
        </div>
        <div className="metric-chip dashboard-metric">
          <span className="metric-label">Warnings</span>
          <strong>{snapshot?.unresolvedWarnings ?? '...'}</strong>
          <p>Rows needing attention before submit</p>
        </div>
      </div>

      <div className="dashboard-main">
        <section className="card page-card">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Quick actions</p>
              <h2>Fast operational shortcuts</h2>
            </div>
          </div>

          <div className="action-grid compact">
            <button className="action-card" type="button" onClick={() => onNavigate('inventory')}>
              <span className="action-icon">
                <QuickActionIcon type="update" />
              </span>
              <span className="metric-label">Primary</span>
              <strong>Quick update</strong>
              <p>Open batch deduction flow.</p>
            </button>
            <button className="action-card" type="button" onClick={() => onNavigate('search')}>
              <span className="action-icon">
                <QuickActionIcon type="search" />
              </span>
              <span className="metric-label">Lookup</span>
              <strong>Search inventory</strong>
              <p>Find by ISBN or SKU.</p>
            </button>
            <button className="action-card" type="button" onClick={() => onNavigate('activity')}>
              <span className="action-icon">
                <QuickActionIcon type="activity" />
              </span>
              <span className="metric-label">Review</span>
              <strong>Activity logs</strong>
              <p>Check recent movement.</p>
            </button>
            <button className="action-card" type="button" onClick={() => onNavigate('inventory')}>
              <span className="action-icon">
                <QuickActionIcon type="adjust" />
              </span>
              <span className="metric-label">Adjust</span>
              <strong>Stock adjustment</strong>
              <p>Correct stock counts fast.</p>
            </button>
          </div>
        </section>

        <section className="card page-card">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Low stock alerts</p>
              <h2>Warehouse attention list</h2>
            </div>
          </div>

          <div className="simple-list low-stock-list">
            {snapshot?.lowStockProducts.map((product) => (
              <button className="simple-list-row low-stock-row" type="button" key={product.id}>
                <div className="low-stock-main">
                  <strong>{product.title}</strong>
                  <span>ISBN {product.isbn}</span>
                </div>
                <div className="low-stock-meta">
                  <span className={`badge ${product.stockByLocation.WH <= 3 ? 'warning' : 'info'}`}>
                    {product.stockByLocation.WH <= 3 ? 'critical' : 'watch'}
                  </span>
                  <div className="list-highlight">
                    <span className="metric-label">WH stock</span>
                    <strong>{product.stockByLocation.WH ?? 0}</strong>
                  </div>
                  <span className="row-chevron" aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path
                        d="m9 6 6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>
              </button>
            )) ?? <div className="empty-state">Loading low stock items...</div>}
          </div>
        </section>

        <section className="card page-card dashboard-span-full">
          <div>
            <p className="section-kicker">Open batches</p>
            <h2>Active operational queues</h2>
          </div>

          <div className="simple-list">
            {snapshot?.openBatches.map((batch) => (
              <div className="simple-list-row batch-queue-row" key={batch.id}>
                <div>
                  <strong>{batch.label}</strong>
                  <span>
                    {batch.itemCount} items · {batch.totalUnits} units
                  </span>
                </div>
                <div className="batch-queue-meta">
                  <span className={`badge ${batch.actionType}`}>{batch.actionType}</span>
                  <span>{batch.updatedAt}</span>
                </div>
              </div>
            )) ?? <div className="empty-state">Loading open batches...</div>}
          </div>
        </section>
      </div>

      <section className="card page-card compact-activity-card">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Recent activity</p>
            <h2>Latest inventory changes</h2>
          </div>
        </div>

        <div className="table-shell">
          <div className="table-head table-activity">
            <span>Product</span>
            <span>Action</span>
            <span>Qty</span>
            <span>User</span>
            <span>Time</span>
          </div>
          {snapshot?.recentActivity.map((entry) => (
            <div key={entry.id} className="table-row table-activity">
              <div data-label="Product">
                <strong>{entry.productTitle}</strong>
                <span>{entry.locationLabel}</span>
              </div>
              <span data-label="Action" className={`badge ${entry.actionType}`}>
                {entry.actionType}
              </span>
              <span data-label="Qty">{entry.quantity}</span>
              <span data-label="User">{entry.userName}</span>
              <span data-label="Time">{entry.timestamp}</span>
            </div>
          )) ?? <div className="empty-state">Loading activity...</div>}
        </div>
      </section>
    </section>
  )
}
