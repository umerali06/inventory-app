import { useEffect, useState } from 'react'
import { AdjustmentPanel } from '../../inventory/components/AdjustmentPanel'
import { BatchList } from '../../inventory/components/BatchList'
import { ConfirmationModal } from '../../inventory/components/ConfirmationModal'
import { ModeSwitch } from '../../inventory/components/ModeSwitch'
import { QuickInputCard } from '../../inventory/components/QuickInputCard'
import { StatusBanner } from '../../inventory/components/StatusBanner'
import { SummaryBar } from '../../inventory/components/SummaryBar'
import { ToastRegion } from '../../inventory/components/ToastRegion'
import { useInventoryWorkflow } from '../../inventory/hooks/useInventoryWorkflow'
import type { InventoryWorkspaceView } from '../../../types/app'

interface InventoryWorkspacePageProps {
  prefillCode: string
}

export function InventoryWorkspacePage({ prefillCode }: InventoryWorkspacePageProps) {
  const workflow = useInventoryWorkflow()
  const [view, setView] = useState<InventoryWorkspaceView>('deduction')

  useEffect(() => {
    if (!prefillCode) {
      return
    }

    workflow.setDraftCode(prefillCode)
  }, [prefillCode])

  function handleViewChange(nextView: InventoryWorkspaceView) {
    setView(nextView)

    if (nextView === 'deduction') {
      workflow.setMode('deduction')
    }

    if (nextView === 'addition') {
      workflow.setMode('addition')
    }
  }

  return (
    <section className="page-stack inventory-page">
      <ToastRegion toasts={workflow.toasts} onDismiss={workflow.dismissToast} />

      <section className="card page-card">
        <div className="inventory-page-head">
          <div>
            <p className="section-kicker">Inventory update</p>
            <h2>Batch stock movement workspace</h2>
            <p className="lead">Default deduction flow keeps scanning fast and confirms the whole batch once.</p>
          </div>

          <div className="mode-switch inventory-view-switch" aria-label="Inventory workspace modes">
            <button
              className={`mode-button ${view === 'deduction' ? 'active' : 'passive'}`}
              type="button"
              onClick={() => handleViewChange('deduction')}
            >
              Deduction
            </button>
            <button
              className={`mode-button ${view === 'addition' ? 'active' : 'passive'}`}
              type="button"
              onClick={() => handleViewChange('addition')}
            >
              Addition
            </button>
            <button
              className={`mode-button ${view === 'adjustment' ? 'active' : 'passive'}`}
              type="button"
              onClick={() => handleViewChange('adjustment')}
            >
              Adjustment
            </button>
          </div>
        </div>
      </section>

      {view === 'adjustment' ? (
        <section className="inventory-adjustment-layout">
          <AdjustmentPanel />
          <aside className="card page-card adjustment-note-card">
            <p className="section-kicker">Adjustment support</p>
            <h2>Future-ready direct stock updates</h2>
            <p className="lead">
              Use this panel for direct stock corrections while keeping the same frontend design
              language as the main batch workflow.
            </p>
            <div className="simple-list">
              <div className="simple-list-row">
                <div>
                  <strong>Current stock preview</strong>
                  <span>Shows the selected location before adjustment.</span>
                </div>
              </div>
              <div className="simple-list-row">
                <div>
                  <strong>Reason and note fields</strong>
                  <span>Prepared for audit trails and backend validation in Phase 2.</span>
                </div>
              </div>
            </div>
          </aside>
        </section>
      ) : (
        <section className="workspace">
          <div className="workspace-main">
            <div className="card section-card">
              <div className="section-heading">
                <div>
                  <p className="section-kicker">Batch workflow</p>
                  <h2>Fast scan-first stock movement</h2>
                </div>
                <ModeSwitch mode={workflow.mode} onChange={workflow.setMode} />
              </div>

              <QuickInputCard
                quantity={workflow.draftQuantity}
                code={workflow.draftCode}
                keepScanning={workflow.keepScanning}
                isSearching={workflow.isSearching}
                mode={workflow.mode}
                sourceLocationId={workflow.sourceLocation.id}
                destinationLocationId={workflow.destinationLocation.id}
                onCodeChange={workflow.setDraftCode}
                onQuantityChange={workflow.setDraftQuantity}
                onKeepScanningChange={workflow.setKeepScanning}
                onSourceChange={workflow.setSourceLocationId}
                onDestinationChange={workflow.setDestinationLocationId}
                onSubmit={workflow.addDraftToBatch}
              />

              {workflow.banner ? <StatusBanner banner={workflow.banner} /> : null}

              <BatchList
                items={workflow.batchItems}
                recentlyUpdatedId={workflow.recentlyUpdatedId}
                mode={workflow.mode}
                onIncrement={workflow.incrementItem}
                onDecrement={workflow.decrementItem}
                onRemove={workflow.removeItem}
                onQuantityChange={workflow.updateItemQuantity}
              />
            </div>

            {workflow.lastSubmission ? (
              <section className="card success-card">
                <p className="section-kicker">Latest batch</p>
                <h2>Batch submitted successfully</h2>
                <div className="success-grid">
                  <div>
                    <span className="metric-label">Reference</span>
                    <strong>{workflow.lastSubmission.reference}</strong>
                  </div>
                  <div>
                    <span className="metric-label">Processed</span>
                    <strong>{workflow.lastSubmission.processedAt}</strong>
                  </div>
                  <div>
                    <span className="metric-label">Units moved</span>
                    <strong>{workflow.lastSubmission.totalUnits}</strong>
                  </div>
                </div>
              </section>
            ) : null}
          </div>

          <SummaryBar
            summary={workflow.summary}
            sourceLocation={workflow.sourceLocation}
            destinationLocation={workflow.destinationLocation}
            mode={workflow.mode}
            canSubmit={workflow.canSubmit}
            invalidCount={workflow.invalidCount}
            isSubmitting={workflow.isSubmitting}
            onConfirm={workflow.openConfirmModal}
          />

          <ConfirmationModal
            isOpen={workflow.isConfirmOpen}
            mode={workflow.mode}
            items={workflow.batchItems}
            summary={workflow.summary}
            invalidCount={workflow.invalidCount}
            isSubmitting={workflow.isSubmitting}
            onClose={workflow.closeConfirmModal}
            onConfirm={workflow.submitBatch}
          />
        </section>
      )}
    </section>
  )
}
