import type { InventoryActionType, Product } from './inventory'

export type AppPage = 'dashboard' | 'inventory' | 'search' | 'activity' | 'reports' | 'settings'
export type AuthStage = 'login' | 'verification' | 'authenticated'
export type AuthFeedbackTone = 'idle' | 'loading' | 'error' | 'success'
export type InventoryWorkspaceView = 'deduction' | 'addition' | 'adjustment'

export interface AppUser {
  id: string
  name: string
  email: string
  role: string
  storeName: string
}

export interface AuthFeedback {
  tone: AuthFeedbackTone
  title: string
  message: string
}

export interface AuthResult {
  success: boolean
  requiresTwoFactor: boolean
  sessionToken?: string
  user?: AppUser
  message: string
}

export interface ActivityEntry {
  id: string
  productTitle: string
  isbn: string
  sku: string
  actionType: InventoryActionType
  quantity: number
  timestamp: string
  userName: string
  locationLabel: string
  note: string
}

export interface DashboardSnapshot {
  unitsMovedToday: number
  openBatchCount: number
  lowStockCount: number
  unresolvedWarnings: number
  recentActivity: ActivityEntry[]
  lowStockProducts: Product[]
  openBatches: OpenBatch[]
}

export interface OpenBatch {
  id: string
  label: string
  actionType: InventoryActionType
  itemCount: number
  totalUnits: number
  updatedAt: string
}

export interface SearchFilters {
  query: string
  stockLocationId: string
}

export interface SettingsState {
  storeName: string
  timezone: string
  keepScanEnabled: boolean
  scanSound: boolean
  compactRows: boolean
  lowStockEmailAlerts: boolean
  browserNotifications: boolean
}
