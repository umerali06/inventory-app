import { mockProducts } from '../data/mockProducts'
import { mockActivity } from '../data/mockActivity'
import type { DashboardSnapshot, SearchFilters, SettingsState } from '../types/app'
import type { Product } from '../types/inventory'

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export async function fetchRecentActivity() {
  await wait(260)
  return mockActivity
}

export async function fetchDashboardSnapshot(): Promise<DashboardSnapshot> {
  await wait(320)

  const lowStockProducts = mockProducts.filter((product) => (product.stockByLocation.WH ?? 0) <= 10)

  return {
    unitsMovedToday: 143,
    openBatchCount: 4,
    lowStockCount: lowStockProducts.length,
    unresolvedWarnings: 2,
    recentActivity: mockActivity.slice(0, 4),
    lowStockProducts,
    openBatches: [
      {
        id: 'batch-1',
        label: 'WH morning pull',
        actionType: 'deduction',
        itemCount: 18,
        totalUnits: 54,
        updatedAt: 'Updated 12 min ago',
      },
      {
        id: 'batch-2',
        label: 'Receiving intake',
        actionType: 'addition',
        itemCount: 9,
        totalUnits: 26,
        updatedAt: 'Updated 28 min ago',
      },
      {
        id: 'batch-3',
        label: 'Shelf correction',
        actionType: 'deduction',
        itemCount: 4,
        totalUnits: 7,
        updatedAt: 'Updated 46 min ago',
      },
    ],
  }
}

export async function searchInventoryCatalog(filters: SearchFilters): Promise<Product[]> {
  await wait(220)

  const query = filters.query.trim().toLowerCase()

  return mockProducts.filter((product) => {
    const matchesQuery =
      !query ||
      product.title.toLowerCase().includes(query) ||
      product.isbn.toLowerCase().includes(query) ||
      product.sku.toLowerCase().includes(query)

    const hasLocation =
      !filters.stockLocationId || (product.stockByLocation[filters.stockLocationId] ?? 0) >= 0

    return matchesQuery && hasLocation
  })
}

export function getDefaultSettings(): SettingsState {
  return {
    storeName: 'Shopline Central Store',
    timezone: 'Asia/Karachi',
    keepScanEnabled: true,
    scanSound: true,
    compactRows: false,
    lowStockEmailAlerts: true,
    browserNotifications: true,
  }
}
