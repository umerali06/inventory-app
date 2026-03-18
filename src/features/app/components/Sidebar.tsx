import type { AppPage } from '../../../types/app'

interface SidebarProps {
  activePage: AppPage
  onNavigate: (page: AppPage) => void
  isOpen: boolean
  onClose: () => void
}

const navItems: { id: AppPage; label: string; helper: string }[] = [
  { id: 'dashboard', label: 'Dashboard', helper: 'Overview and alerts' },
  { id: 'inventory', label: 'Quick Inventory Update', helper: 'Deduct, add, adjust' },
  { id: 'search', label: 'Inventory Search', helper: 'Lookup and open items' },
  { id: 'activity', label: 'Activity Logs', helper: 'Recent stock history' },
  { id: 'reports', label: 'Reports', helper: 'Movement summaries' },
  { id: 'settings', label: 'Settings', helper: 'Store and scan preferences' },
]

function SidebarIcon({ page }: { page: AppPage }) {
  const commonProps = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  switch (page) {
    case 'dashboard':
      return (
        <svg {...commonProps}>
          <path d="M4 13h7V4H4z" />
          <path d="M13 20h7v-9h-7z" />
          <path d="M13 11h7V4h-7z" />
          <path d="M4 20h7v-5H4z" />
        </svg>
      )
    case 'inventory':
      return (
        <svg {...commonProps}>
          <path d="M5 7h14" />
          <path d="M7 12h10" />
          <path d="M9 17h6" />
          <path d="M4 4h16v16H4z" />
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
          <path d="M4 4h16v16H4z" />
        </svg>
      )
    case 'reports':
      return (
        <svg {...commonProps}>
          <path d="M5 19V9" />
          <path d="M12 19V5" />
          <path d="M19 19v-7" />
        </svg>
      )
    case 'settings':
      return (
        <svg {...commonProps}>
          <path d="M12 8.5A3.5 3.5 0 1 0 12 15.5A3.5 3.5 0 1 0 12 8.5z" />
          <path d="M19.4 15a1.7 1.7 0 0 0 .33 1.88l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.88-.33 1.7 1.7 0 0 0-1 1.54V21a2 2 0 0 1-4 0v-.09a1.7 1.7 0 0 0-1-1.54 1.7 1.7 0 0 0-1.88.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .33-1.88 1.7 1.7 0 0 0-1.54-1H3a2 2 0 0 1 0-4h.09a1.7 1.7 0 0 0 1.54-1 1.7 1.7 0 0 0-.33-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.88.33h.08a1.7 1.7 0 0 0 1-1.54V3a2 2 0 0 1 4 0v.09a1.7 1.7 0 0 0 1 1.54 1.7 1.7 0 0 0 1.88-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.33 1.88v.08a1.7 1.7 0 0 0 1.54 1H21a2 2 0 0 1 0 4h-.09a1.7 1.7 0 0 0-1.54 1z" />
        </svg>
      )
  }
}

export function Sidebar({ activePage, onNavigate, isOpen, onClose }: SidebarProps) {
  return (
    <aside className={`sidebar card ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">
          <span>S</span>
        </div>
        <div>
          <p className="eyebrow">Shopline</p>
          <h2>Inventory Ops</h2>
        </div>
      </div>

      <div className="sidebar-section-label">Workspace</div>

      <nav className="sidebar-nav" aria-label="Primary">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`sidebar-link ${activePage === item.id ? 'active' : ''}`}
            type="button"
            onClick={() => onNavigate(item.id)}
          >
            <span className="sidebar-link-icon">
              <SidebarIcon page={item.id} />
            </span>
            <span className="sidebar-link-copy">
              <strong>{item.label}</strong>
              <span>{item.helper}</span>
            </span>
          </button>
        ))}
      </nav>

      <div className="sidebar-status">
        <span className="sidebar-status-dot" />
        <div>
          <strong>Scanner ready</strong>
          <span>Frontend mock online</span>
        </div>
      </div>

      <button type="button" className="sidebar-close" onClick={onClose}>
        Close
      </button>
    </aside>
  )
}
