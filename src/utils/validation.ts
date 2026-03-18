import type { BatchItem, ValidationMessage } from '../types/inventory'

export function normalizeCode(code: string) {
  return code.trim().toUpperCase()
}

export function validateDraftInput(code: string, quantity: number): ValidationMessage[] {
  const messages: ValidationMessage[] = []

  if (!normalizeCode(code)) {
    messages.push({
      id: 'invalid-code',
      type: 'error',
      code: 'invalid_code',
      message: 'Enter or scan a valid ISBN, barcode, or SKU before adding to the batch.',
    })
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    messages.push({
      id: 'invalid-quantity',
      type: 'error',
      code: 'invalid_quantity',
      message: 'Quantity must be greater than zero.',
    })
  }

  return messages
}

export function isBatchItemValid(item: BatchItem) {
  return !item.validationMessages.some((message) => message.type === 'error')
}

export function getInvalidItemCount(items: BatchItem[]) {
  return items.filter((item) => !isBatchItemValid(item)).length
}
