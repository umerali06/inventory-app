export function ReportsPage() {
  return (
    <section className="page-stack">
      <div className="dashboard-grid">
        <div className="metric-chip">
          <span className="metric-label">Deductions this week</span>
          <strong>412 units</strong>
        </div>
        <div className="metric-chip">
          <span className="metric-label">Additions this week</span>
          <strong>265 units</strong>
        </div>
        <div className="metric-chip">
          <span className="metric-label">Low stock titles</span>
          <strong>6 titles</strong>
        </div>
      </div>

      <div className="dashboard-main">
        <section className="card page-card">
          <p className="section-kicker">Movement trend</p>
          <h2>Stock movement summary</h2>
          <div className="chart-placeholder">
            <div className="chart-bar" style={{ height: '42%' }} />
            <div className="chart-bar" style={{ height: '70%' }} />
            <div className="chart-bar" style={{ height: '54%' }} />
            <div className="chart-bar" style={{ height: '82%' }} />
            <div className="chart-bar" style={{ height: '64%' }} />
            <div className="chart-bar" style={{ height: '58%' }} />
          </div>
        </section>

        <section className="card page-card">
          <p className="section-kicker">Widgets</p>
          <h2>Report placeholders</h2>
          <div className="report-widget-list">
            <div className="report-widget">
              <strong>Top deduction window</strong>
              <p>10:00 AM to 1:00 PM remains the busiest warehouse deduction period.</p>
            </div>
            <div className="report-widget">
              <strong>Store replenishment pressure</strong>
              <p>Frontlist titles and tech books are leading rapid stock movement this week.</p>
            </div>
          </div>
        </section>
      </div>
    </section>
  )
}
