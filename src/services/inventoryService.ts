import {
  DEFAULT_DESTINATION_BY_MODE,
  DEFAULT_SOURCE_BY_MODE,
  INVENTORY_LOCATIONS,
} from '../constants/inventory'
import { mockProducts } from '../data/mockProducts'
import type {
  AdjustmentRequest,
  BatchItem,
  InventoryActionType,
  InventoryBatch,
  InventoryLocation,
  Product,
  SubmitBatchResult,
  ValidationMessage,
} from '../types/inventory'
import { normalizeCode } from '../utils/validation'

interface AddBatchItemInput {
  quantity: number
  actionType: InventoryActionType
  sourceLocation: InventoryLocation | null
  destinationLocation: InventoryLocation | null
}

interface AddBatchItemResult {
  items: BatchItem[]
  merged: boolean
  touchedItem: BatchItem
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function createValidationMessage(
  code: string,
  type: ValidationMessage['type'],
  message: string,
): ValidationMessage {
  return {
    id: `${code}-${Math.random().toString(36).slice(2, 8)}`,
    code,
    type,
    message,
  }
}

function resolveStockForMode(
  product: Product,
  actionType: InventoryActionType,
  sourceLocation: InventoryLocation | null,
  destinationLocation: InventoryLocation | null,
) {
  if (actionType === 'deduction') {
    return sourceLocation ? (product.stockByLocation[sourceLocation.id] ?? 0) : 0
  }

  if (actionType === 'addition') {
    return destinationLocation ? (product.stockByLocation[destinationLocation.id] ?? 0) : 0
  }

  return destinationLocation ? (product.stockByLocation[destinationLocation.id] ?? 0) : 0
}

function getWarningState(messages: ValidationMessage[]): BatchItem['warningState'] {
  if (messages.some((message) => message.code === 'insufficient_stock')) {
    return 'insufficient_stock'
  }

  return 'none'
}

function createBatchItemId(productId: string) {
  return `${productId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function getInventoryLocation(id: string) {
  return INVENTORY_LOCATIONS.find((location) => location.id === id) ?? INVENTORY_LOCATIONS[0]
}

export function getDefaultLocations(mode: InventoryActionType) {
  return {
    sourceLocation: getInventoryLocation(DEFAULT_SOURCE_BY_MODE[mode]),
    destinationLocation: getInventoryLocation(DEFAULT_DESTINATION_BY_MODE[mode]),
  }
}

export function getProductById(productId: string) {
  return mockProducts.find((product) => product.id === productId) ?? null
}

export async function searchProductByCode(code: string) {
  const normalized = normalizeCode(code)
  await wait(320)

  return (
    mockProducts.find((product) => {
      return (
        normalizeCode(product.isbn) === normalized ||
        normalizeCode(product.sku) === normalized
      )
    }) ?? null
  )
}

export function validateStockForDeduction(item: Pick<BatchItem, 'quantity' | 'currentStock' | 'title'>) {
  const messages: ValidationMessage[] = []

  if (item.quantity > item.currentStock) {
    messages.push(
      createValidationMessage(
        'insufficient_stock',
        'error',
        `${item.title} only has ${item.currentStock} units available at the source location.`,
      ),
    )
  }

  if (item.currentStock === 0) {
    messages.push(
      createValidationMessage(
        'out_of_stock',
        'warning',
        `${item.title} is currently out of stock at the source location.`,
      ),
    )
  }

  return messages
}

export function validateDeduction(item: Pick<BatchItem, 'quantity' | 'currentStock' | 'title'>) {
  return validateStockForDeduction(item)
}

function buildBatchItem(
  product: Product,
  quantity: number,
  actionType: InventoryActionType,
  sourceLocation: InventoryLocation | null,
  destinationLocation: InventoryLocation | null,
  existingId?: string,
  previousTouchedAt?: number,
): BatchItem {
  const currentStock = resolveStockForMode(product, actionType, sourceLocation, destinationLocation)
  const validationMessages =
    actionType === 'deduction'
      ? validateStockForDeduction({ quantity, currentStock, title: product.title })
      : []

  return {
    id: existingId ?? createBatchItemId(product.id),
    productId: product.id,
    title: product.title,
    isbn: product.isbn,
    sku: product.sku,
    currentStock,
    quantity,
    actionType,
    sourceLocation,
    destinationLocation,
    warningState: getWarningState(validationMessages),
    validationMessages,
    note: product.subtitle,
    lastTouchedAt: previousTouchedAt ?? Date.now(),
  }
}

export function mergeScannedItem(items: BatchItem[], nextItem: BatchItem): AddBatchItemResult {
  const matchingIndex = items.findIndex((item) => {
    return (
      item.productId === nextItem.productId &&
      item.actionType === nextItem.actionType &&
      item.sourceLocation?.id === nextItem.sourceLocation?.id &&
      item.destinationLocation?.id === nextItem.destinationLocation?.id
    )
  })

  if (matchingIndex === -1) {
    return {
      items: [nextItem, ...items],
      merged: false,
      touchedItem: nextItem,
    }
  }

  const matchedItem = items[matchingIndex]
  const product = getProductById(nextItem.productId)

  if (!product) {
    return {
      items,
      merged: false,
      touchedItem: nextItem,
    }
  }

  const mergedItem = buildBatchItem(
    product,
    matchedItem.quantity + nextItem.quantity,
    nextItem.actionType,
    nextItem.sourceLocation,
    nextItem.destinationLocation,
    matchedItem.id,
  )

  const updated = [...items]
  updated[matchingIndex] = mergedItem

  return {
    items: updated,
    merged: true,
    touchedItem: mergedItem,
  }
}

export function addBatchItem(items: BatchItem[], product: Product, input: AddBatchItemInput): AddBatchItemResult {
  const nextItem = buildBatchItem(
    product,
    input.quantity,
    input.actionType,
    input.sourceLocation,
    input.destinationLocation,
  )

  return mergeScannedItem(items, nextItem)
}

export function syncBatchItemContext(
  item: BatchItem,
  actionType: InventoryActionType,
  sourceLocation: InventoryLocation | null,
  destinationLocation: InventoryLocation | null,
) {
  const product = getProductById(item.productId)

  if (!product) {
    return item
  }

  return buildBatchItem(
    product,
    item.quantity,
    actionType,
    sourceLocation,
    destinationLocation,
    item.id,
    item.lastTouchedAt,
  )
}

export async function submitInventoryBatch(batch: InventoryBatch): Promise<SubmitBatchResult> {
  await wait(850)

  const totalUnits = batch.items.reduce((sum, item) => sum + item.quantity, 0)
  const actionCode = batch.mode === 'deduction' ? 'DED' : 'ADD'

  return {
    success: true,
    reference: `${actionCode}-${Date.now().toString().slice(-6)}`,
    processedAt: new Date().toLocaleString(),
    totalUnits,
  }
}

export async function submitBatchInventoryUpdate(batch: InventoryBatch) {
  return submitInventoryBatch(batch)
}

export async function updateInventoryAdjustment(request: AdjustmentRequest) {
  await wait(760)

  return {
    success: true,
    reference: `ADJ-${Date.now().toString().slice(-6)}`,
    productTitle: request.title,
    newStock: request.newStock,
  }
}

export async function submitStockAdjustment(request: AdjustmentRequest) {
  return updateInventoryAdjustment(request)
}

export async function fetchInventoryCatalog() {
  await wait(240)
  return mockProducts
}
