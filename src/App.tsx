import { useState } from 'react'
import { AuthFlow } from './features/app/components/AuthFlow'
import { Sidebar } from './features/app/components/Sidebar'
import { TopBar } from './features/app/components/TopBar'
import { ActivityLogsPage } from './features/app/pages/ActivityLogsPage'
import { DashboardPage } from './features/app/pages/DashboardPage'
import { InventoryWorkspacePage } from './features/app/pages/InventoryWorkspacePage'
import { ReportsPage } from './features/app/pages/ReportsPage'
import { SearchPage } from './features/app/pages/SearchPage'
import { SettingsPage } from './features/app/pages/SettingsPage'
import type { AppPage, AppUser } from './types/app'

function App() {
  const [user, setUser] = useState<AppUser | null>(null)
  const [activePage, setActivePage] = useState<AppPage>('dashboard')
  const [inventoryPrefillCode, setInventoryPrefillCode] = useState('')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  function handleOpenQuickUpdate(code?: string) {
    setActivePage('inventory')
    setInventoryPrefillCode(code ?? '')
    setSidebarOpen(false)
  }

  if (!user) {
    return <AuthFlow onAuthenticated={setUser} />
  }

  return (
    <div className="app-shell">
      <div className="app-bg app-bg-left" />
      <div className="app-bg app-bg-right" />
      <button
        type="button"
        className={`sidebar-overlay ${sidebarOpen ? 'visible' : ''}`}
        aria-label="Close navigation"
        onClick={() => setSidebarOpen(false)}
      />

      <main className="app-layout">
        <Sidebar
          activePage={activePage}
          onNavigate={(page) => {
            setActivePage(page)
            setSidebarOpen(false)
          }}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="app-main">
          <TopBar
            activePage={activePage}
            user={user}
            onQuickUpdate={() => handleOpenQuickUpdate()}
            onLogout={() => setUser(null)}
            onToggleSidebar={() => setSidebarOpen((current) => !current)}
          />

          {activePage === 'dashboard' ? <DashboardPage onNavigate={setActivePage} /> : null}
          {activePage === 'inventory' ? <InventoryWorkspacePage prefillCode={inventoryPrefillCode} /> : null}
          {activePage === 'search' ? <SearchPage onOpenQuickUpdate={handleOpenQuickUpdate} /> : null}
          {activePage === 'activity' ? <ActivityLogsPage /> : null}
          {activePage === 'reports' ? <ReportsPage /> : null}
          {activePage === 'settings' ? <SettingsPage /> : null}
        </div>
      </main>
    </div>
  )
}

export default App
