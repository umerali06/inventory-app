import { useEffect, useState } from 'react'
import { fetchRecentActivity } from '../../../services/appService'
import type { ActivityEntry } from '../../../types/app'

export function ActivityLogsPage() {
  const [entries, setEntries] = useState<ActivityEntry[]>([])

  useEffect(() => {
    void fetchRecentActivity().then(setEntries)
  }, [])

  return (
    <section className="page-stack">
      <section className="card page-card">
        <div className="section-heading">
          <div>
            <p className="section-kicker">History</p>
            <h2>Recent inventory change log</h2>
          </div>
        </div>

        <div className="table-shell">
          <div className="table-head table-log">
            <span>Product</span>
            <span>Action</span>
            <span>Qty</span>
            <span>Route</span>
            <span>User</span>
            <span>Timestamp</span>
          </div>
          {entries.map((entry) => (
            <div key={entry.id} className="table-row table-log">
              <div data-label="Product">
                <strong>{entry.productTitle}</strong>
                <span>{entry.sku}</span>
              </div>
              <span data-label="Action" className={`badge ${entry.actionType}`}>
                {entry.actionType}
              </span>
              <span data-label="Qty">{entry.quantity}</span>
              <span data-label="Route">{entry.locationLabel}</span>
              <span data-label="User">{entry.userName}</span>
              <span data-label="Timestamp">{entry.timestamp}</span>
            </div>
          ))}
        </div>
      </section>
    </section>
  )
}
