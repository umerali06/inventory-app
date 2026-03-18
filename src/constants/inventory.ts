import type { InventoryActionType, InventoryLocation } from '../types/inventory'

export const INVENTORY_LOCATIONS: InventoryLocation[] = [
  { id: 'WH', code: 'WH', name: 'Warehouse', category: 'warehouse' },
  { id: 'ST', code: 'ST', name: 'Storefront', category: 'store' },
  { id: 'RCV', code: 'RCV', name: 'Receiving Buffer', category: 'buffer' },
]

export const DEFAULT_SOURCE_BY_MODE: Record<InventoryActionType, string> = {
  deduction: 'WH',
  addition: 'RCV',
  direct_update: 'ST',
}

export const DEFAULT_DESTINATION_BY_MODE: Record<InventoryActionType, string> = {
  deduction: 'ST',
  addition: 'ST',
  direct_update: 'ST',
}

export const ACTION_LABELS: Record<InventoryActionType, string> = {
  deduction: 'Deduction',
  addition: 'Addition',
  direct_update: 'Direct Update',
}

export const ACTION_CTA_LABELS: Record<InventoryActionType, string> = {
  deduction: 'Confirm Deduction',
  addition: 'Confirm Addition',
  direct_update: 'Confirm Update',
}

export const SAMPLE_CODES = [
  '9780735211292',
  '9780441172719',
  '9780345339683',
  'BK-4510',
]
