import { useState } from 'react'
import { getDefaultSettings } from '../../../services/appService'

export function SettingsPage() {
  const [settings, setSettings] = useState(getDefaultSettings())

  return (
    <section className="page-stack">
      <section className="card page-card">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Store settings</p>
            <h2>Operations preferences</h2>
          </div>
        </div>

        <div className="settings-grid">
          <label className="field">
            <span className="field-label">Store name</span>
            <input
              className="field-control"
              value={settings.storeName}
              onChange={(event) => setSettings((current) => ({ ...current, storeName: event.target.value }))}
            />
          </label>
          <label className="field">
            <span className="field-label">Timezone</span>
            <input
              className="field-control"
              value={settings.timezone}
              onChange={(event) => setSettings((current) => ({ ...current, timezone: event.target.value }))}
            />
          </label>
        </div>

        <div className="settings-grid">
          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={settings.keepScanEnabled}
              onChange={(event) => setSettings((current) => ({ ...current, keepScanEnabled: event.target.checked }))}
            />
            <div>
              <strong>Keep scanning enabled by default</strong>
              <span>Return focus to the scan input after each add.</span>
            </div>
          </label>

          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={settings.scanSound}
              onChange={(event) => setSettings((current) => ({ ...current, scanSound: event.target.checked }))}
            />
            <div>
              <strong>Play scan success sound</strong>
              <span>Frontend-only placeholder for scanner feedback settings.</span>
            </div>
          </label>

          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={settings.lowStockEmailAlerts}
              onChange={(event) =>
                setSettings((current) => ({ ...current, lowStockEmailAlerts: event.target.checked }))
              }
            />
            <div>
              <strong>Low stock email alerts</strong>
              <span>Prepare notification preferences for backend integration.</span>
            </div>
          </label>

          <label className="settings-toggle">
            <input
              type="checkbox"
              checked={settings.browserNotifications}
              onChange={(event) =>
                setSettings((current) => ({ ...current, browserNotifications: event.target.checked }))
              }
            />
            <div>
              <strong>Browser notifications</strong>
              <span>Enable future stock alert and batch confirmation prompts.</span>
            </div>
          </label>
        </div>
      </section>
    </section>
  )
}
