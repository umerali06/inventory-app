export type InventoryActionType = 'deduction' | 'addition' | 'direct_update'
export type ValidationTone = 'error' | 'warning' | 'info' | 'success'
export type BatchWarningState = 'none' | 'insufficient_stock' | 'invalid_input'

export interface InventoryLocation {
  id: string
  code: string
  name: string
  category: 'warehouse' | 'store' | 'buffer'
}

export interface Product {
  id: string
  title: string
  subtitle: string
  isbn: string
  sku: string
  author: string
  stockByLocation: Record<string, number>
}

export interface ValidationMessage {
  id: string
  type: ValidationTone
  code: string
  message: string
}

export interface BatchItem {
  id: string
  productId: string
  title: string
  isbn: string
  sku: string
  currentStock: number
  quantity: number
  actionType: InventoryActionType
  sourceLocation: InventoryLocation | null
  destinationLocation: InventoryLocation | null
  warningState: BatchWarningState
  note?: string
  validationMessages: ValidationMessage[]
  lastTouchedAt: number
}

export interface InventoryBatch {
  mode: InventoryActionType
  items: BatchItem[]
  sourceLocation: InventoryLocation | null
  destinationLocation: InventoryLocation | null
}

export interface AdjustmentRequest {
  code: string
  productId: string
  title: string
  isbn: string
  currentStock: number
  newStock: number
  location: InventoryLocation
  reason: string
  note?: string
}

export interface SubmitBatchResult {
  success: boolean
  reference: string
  processedAt: string
  totalUnits: number
}

export interface AdjustmentResult {
  success: boolean
  reference: string
  productTitle: string
  newStock: number
}

export interface DraftEntry {
  code: string
  quantity: number
}
