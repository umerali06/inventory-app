import { ACTION_LABELS } from '../../../constants/inventory'
import type { InventoryActionType } from '../../../types/inventory'

interface ModeSwitchProps {
  mode: InventoryActionType
  onChange: (mode: InventoryActionType) => void
}

export function ModeSwitch({ mode, onChange }: ModeSwitchProps) {
  return (
    <div className="mode-switch" aria-label="Inventory modes">
      <button
        className={`mode-button ${mode === 'deduction' ? 'active' : 'passive'}`}
        type="button"
        onClick={() => onChange('deduction')}
      >
        {ACTION_LABELS.deduction}
      </button>
      <button
        className={`mode-button ${mode === 'addition' ? 'active' : 'passive'}`}
        type="button"
        onClick={() => onChange('addition')}
      >
        {ACTION_LABELS.addition}
      </button>
      <button className="mode-button passive soon" type="button" disabled>
        {ACTION_LABELS.direct_update} Soon
      </button>
    </div>
  )
}
