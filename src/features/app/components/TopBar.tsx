import { useState } from 'react'
import type { AppPage, AppUser } from '../../../types/app'

interface TopBarProps {
  activePage: AppPage
  user: AppUser
  onQuickUpdate: () => void
  onLogout: () => void
  onToggleSidebar: () => void
}

const pageTitles: Record<AppPage, { title: string; helper: string }> = {
  dashboard: { title: 'Dashboard', helper: 'Operations overview, alerts, and quick actions.' },
  inventory: { title: 'Quick Inventory Update', helper: 'Batch deduction, addition, and adjustment workflow.' },
  search: { title: 'Inventory Search', helper: 'Find products by ISBN, SKU, or title and open them in the update flow.' },
  activity: { title: 'Activity Logs', helper: 'Review recent stock changes across warehouse and store operations.' },
  reports: { title: 'Reports', helper: 'Frontend-ready movement summaries and replenishment visibility.' },
  settings: { title: 'Settings', helper: 'Store, profile, scan, and notification preferences.' },
}

export function TopBar({ activePage, user, onQuickUpdate, onLogout, onToggleSidebar }: TopBarProps) {
  const page = pageTitles[activePage]
  const [menuOpen, setMenuOpen] = useState(false)
  const initials = user.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)

  return (
    <header className="topbar card">
      <div className="topbar-copy">
        <button
          type="button"
          className="topbar-menu-button"
          onClick={onToggleSidebar}
          aria-label="Open navigation"
        >
          <span />
          <span />
          <span />
        </button>

        <p className="section-kicker">{user.storeName}</p>
        <h1 className="topbar-title">{page.title}</h1>
        <p className="lead">{page.helper}</p>
      </div>

      <div className="topbar-actions">
        <button className="button primary topbar-cta" type="button" onClick={onQuickUpdate}>
          <span className="topbar-cta-icon" aria-hidden="true">
            +
          </span>
          Quick Inventory Update
        </button>

        <div className="topbar-user-wrap">
          <button
            className="topbar-user"
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-expanded={menuOpen}
          >
            <div className="topbar-user-avatar">{initials}</div>
            <div className="topbar-user-copy">
              <strong>{user.name}</strong>
              <span>{user.role}</span>
            </div>
            <span className="topbar-user-chevron" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="m7 10 5 5 5-5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </button>

          {menuOpen ? (
            <div className="topbar-user-menu">
              <button className="topbar-user-menu-item" type="button">
                Profile settings
              </button>
              <button className="topbar-user-menu-item" type="button">
                Scan preferences
              </button>
              <button className="topbar-user-menu-item danger" type="button" onClick={onLogout}>
                Logout
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}
