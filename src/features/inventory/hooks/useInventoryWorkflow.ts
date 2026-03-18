import { startTransition, useEffect, useState } from 'react'
import { ACTION_CTA_LABELS } from '../../../constants/inventory'
import {
  addBatchItem,
  getDefaultLocations,
  getInventoryLocation,
  searchProductByCode,
  submitInventoryBatch,
  syncBatchItemContext,
} from '../../../services/inventoryService'
import type {
  BatchItem,
  DraftEntry,
  InventoryActionType,
  SubmitBatchResult,
  ValidationTone,
} from '../../../types/inventory'
import { getInvalidItemCount, validateDraftInput } from '../../../utils/validation'

interface BannerState {
  tone: ValidationTone
  title: string
  message: string
}

interface ToastState extends BannerState {
  id: string
}

function createToast(tone: ValidationTone, title: string, message: string): ToastState {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    tone,
    title,
    message,
  }
}

export function useInventoryWorkflow() {
  const initialLocations = getDefaultLocations('deduction')

  const [mode, setMode] = useState<InventoryActionType>('deduction')
  const [draftCode, setDraftCode] = useState('')
  const [draftQuantity, setDraftQuantity] = useState<number>(1)
  const [keepScanning, setKeepScanning] = useState(true)
  const [sourceLocationId, setSourceLocationId] = useState(initialLocations.sourceLocation.id)
  const [destinationLocationId, setDestinationLocationId] = useState(
    initialLocations.destinationLocation.id,
  )
  const [batchItems, setBatchItems] = useState<BatchItem[]>([])
  const [banner, setBanner] = useState<BannerState | null>(null)
  const [toasts, setToasts] = useState<ToastState[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [recentlyUpdatedId, setRecentlyUpdatedId] = useState<string | null>(null)
  const [lastSubmission, setLastSubmission] = useState<SubmitBatchResult | null>(null)

  const sourceLocation = getInventoryLocation(sourceLocationId)
  const destinationLocation = getInventoryLocation(destinationLocationId)

  const invalidCount = getInvalidItemCount(batchItems)
  const canSubmit = batchItems.length > 0 && invalidCount === 0 && !isSubmitting
  const summary = {
    uniqueItems: batchItems.length,
    totalUnits: batchItems.reduce((sum, item) => sum + item.quantity, 0),
    ctaLabel: ACTION_CTA_LABELS[mode],
  }

  function pushToast(tone: ValidationTone, title: string, message: string) {
    const toast = createToast(tone, title, message)
    setToasts((current) => [toast, ...current].slice(0, 4))
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== toast.id))
    }, 3200)
  }

  function dismissToast(id: string) {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }

  function applyContext(items: BatchItem[], actionType: InventoryActionType, sourceId: string, destinationId: string) {
    const source = getInventoryLocation(sourceId)
    const destination = getInventoryLocation(destinationId)
    return items.map((item) => syncBatchItemContext(item, actionType, source, destination))
  }

  function handleModeChange(nextMode: InventoryActionType) {
    setMode(nextMode)
    const defaults = getDefaultLocations(nextMode)
    setSourceLocationId(defaults.sourceLocation.id)
    setDestinationLocationId(defaults.destinationLocation.id)
  }

  async function addToBatch(entry: DraftEntry) {
    const issues = validateDraftInput(entry.code, entry.quantity)
    if (issues.length > 0) {
      setBanner({
        tone: 'error',
        title: 'Invalid input',
        message: issues[0].message,
      })
      pushToast('error', 'Invalid input', issues[0].message)
      return false
    }

    setIsSearching(true)
    setBanner({
      tone: 'info',
      title: 'Searching catalog',
      message: 'Checking the scanned code against the mock product catalog.',
    })

    try {
      const product = await searchProductByCode(entry.code)

      if (!product) {
        const message = `No product matched ${entry.code.trim()}.`
        setBanner({
          tone: 'warning',
          title: 'Unknown ISBN / code',
          message,
        })
        pushToast('warning', 'Unknown code', message)
        return false
      }

      const result = addBatchItem(batchItems, product, {
        quantity: entry.quantity,
        actionType: mode,
        sourceLocation,
        destinationLocation,
      })
      const touchedItem = result.touchedItem
      setBatchItems(result.items)

      startTransition(() => {
        setRecentlyUpdatedId(touchedItem?.id ?? null)
      })

      if (touchedItem.validationMessages.some((message) => message.type === 'error')) {
        setBanner({
          tone: 'warning',
          title: 'Stock warning',
          message: touchedItem.validationMessages[0].message,
        })
        pushToast('warning', 'Review quantity', touchedItem.validationMessages[0].message)
      } else {
        setBanner({
          tone: 'success',
          title: result.merged ? 'Duplicate scan merged' : 'Item added to batch',
          message: result.merged
            ? `${touchedItem.title} quantity is now ${touchedItem.quantity}.`
            : `${touchedItem.title} is ready in the batch.`,
        })
        pushToast(
          'success',
          result.merged ? 'Quantity updated' : 'Added to batch',
          result.merged
            ? `${touchedItem.title} now totals ${touchedItem.quantity} units.`
            : `${touchedItem.title} added with quantity ${touchedItem.quantity}.`,
        )
      }

      setLastSubmission(null)
      if (keepScanning) {
        setDraftCode('')
        setDraftQuantity(1)
      }

      return true
    } finally {
      setIsSearching(false)
    }
  }

  async function addDraftToBatch() {
    return addToBatch({ code: draftCode, quantity: draftQuantity })
  }

  function getItemById(itemId: string) {
    return batchItems.find((item) => item.id === itemId)
  }

  function removeItem(itemId: string) {
    setBatchItems((current) => current.filter((item) => item.id !== itemId))
  }

  function updateItemQuantity(itemId: string, nextQuantity: number) {
    if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
      return
    }

    const nextItems = batchItems.map((item) => {
      if (item.id !== itemId) {
        return item
      }

      return syncBatchItemContext(
        { ...item, quantity: nextQuantity },
        mode,
        sourceLocation,
        destinationLocation,
      )
    })

    setBatchItems(nextItems)

    setRecentlyUpdatedId(itemId)

    const nextTouchedItem = nextItems.find((item) => item.id === itemId) ?? null

    if (nextTouchedItem?.validationMessages.some((message) => message.type === 'error')) {
      setBanner({
        tone: 'warning',
        title: 'Quantity needs review',
        message: nextTouchedItem.validationMessages[0].message,
      })
    }
  }

  function decrementItem(itemId: string) {
    const item = getItemById(itemId)
    if (!item) {
      return
    }

    if (item.quantity <= 1) {
      removeItem(itemId)
      return
    }

    updateItemQuantity(itemId, item.quantity - 1)
  }

  function incrementItem(itemId: string) {
    const item = getItemById(itemId)
    if (!item) {
      return
    }

    updateItemQuantity(itemId, item.quantity + 1)
  }

  function openConfirmModal() {
    if (batchItems.length === 0) {
      setBanner({
        tone: 'error',
        title: 'Batch is empty',
        message: 'Scan or enter at least one item before confirming the batch.',
      })
      pushToast('error', 'Empty batch', 'Add at least one valid item before confirming.')
      return
    }

    setIsConfirmOpen(true)
  }

  function closeConfirmModal() {
    setIsConfirmOpen(false)
  }

  async function submitBatch() {
    if (!canSubmit) {
      setBanner({
        tone: 'warning',
        title: 'Batch cannot be submitted',
        message:
          invalidCount > 0
            ? 'Resolve stock warnings before submitting the batch.'
            : 'Add at least one valid item before submitting.',
      })
      return
    }

    setIsSubmitting(true)

    try {
      const result = await submitInventoryBatch({
        mode,
        items: batchItems,
        sourceLocation,
        destinationLocation,
      })

      setLastSubmission(result)
      setBatchItems([])
      setBanner({
        tone: 'success',
        title: 'Batch confirmed',
        message: `${result.totalUnits} units were processed in this mock submission.`,
      })
      pushToast('success', 'Batch confirmed', `${result.reference} submitted successfully.`)
      setIsConfirmOpen(false)
      setDraftCode('')
      setDraftQuantity(1)
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    setBatchItems((current) => applyContext(current, mode, sourceLocationId, destinationLocationId))
  }, [mode, sourceLocationId, destinationLocationId])

  useEffect(() => {
    if (!recentlyUpdatedId) {
      return
    }

    const timer = window.setTimeout(() => setRecentlyUpdatedId(null), 950)
    return () => window.clearTimeout(timer)
  }, [recentlyUpdatedId])

  return {
    mode,
    setMode: handleModeChange,
    draftCode,
    setDraftCode,
    draftQuantity,
    setDraftQuantity,
    keepScanning,
    setKeepScanning,
    sourceLocationId,
    setSourceLocationId,
    destinationLocationId,
    setDestinationLocationId,
    sourceLocation,
    destinationLocation,
    batchItems,
    banner,
    toasts,
    dismissToast,
    isSearching,
    isSubmitting,
    isConfirmOpen,
    recentlyUpdatedId,
    lastSubmission,
    addDraftToBatch,
    updateItemQuantity,
    incrementItem,
    decrementItem,
    removeItem,
    openConfirmModal,
    closeConfirmModal,
    submitBatch,
    summary,
    canSubmit,
    invalidCount,
  }
}
