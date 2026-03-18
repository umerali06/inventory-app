import { AdjustmentPanel } from './features/inventory/components/AdjustmentPanel'
import { BatchList } from './features/inventory/components/BatchList'
import { ConfirmationModal } from './features/inventory/components/ConfirmationModal'
import { ModeSwitch } from './features/inventory/components/ModeSwitch'
import { QuickInputCard } from './features/inventory/components/QuickInputCard'
import { StatusBanner } from './features/inventory/components/StatusBanner'
import { SummaryBar } from './features/inventory/components/SummaryBar'
import { ToastRegion } from './features/inventory/components/ToastRegion'
import { useInventoryWorkflow } from './features/inventory/hooks/useInventoryWorkflow'

function App() {
  const workflow = useInventoryWorkflow()

  return (
    <div className="app-shell">
      <div className="app-bg app-bg-left" />
      <div className="app-bg app-bg-right" />

      <ToastRegion toasts={workflow.toasts} onDismiss={workflow.dismissToast} />

      <main className="page">
        <section className="masthead card">
          <div className="masthead-copy">
            <p className="eyebrow">Shopline Inventory Automation</p>
            <div className="masthead-title-row">
              <h1>Inventory Update</h1>
              <span className="hero-mode">{workflow.mode}</span>
            </div>
            <p className="lead">
              Batch scanning and stock movement for warehouse to storefront operations.
            </p>

            <div className="hero-inline-metrics">
              <div className="metric-chip compact">
                <span className="metric-label">Default</span>
                <strong>Deduction</strong>
              </div>
              <div className="metric-chip compact">
                <span className="metric-label">Live batch</span>
                <strong>{workflow.summary.totalUnits} units</strong>
              </div>
              <div className="metric-chip compact">
                <span className="metric-label">Lines</span>
                <strong>{workflow.summary.uniqueItems}</strong>
              </div>
            </div>
          </div>

          <div className="masthead-side">
            <div className="route-hero">
              <div className="route-hero-top">
                <span className="metric-label">Current route</span>
              </div>
              <div className="route-hero-path">
                <strong>{workflow.sourceLocation.code}</strong>
                <span className="route-pill-arrow">to</span>
                <strong>{workflow.destinationLocation.code}</strong>
              </div>
              <div className="route-hero-meta">
                <span>{workflow.sourceLocation.name}</span>
                <span>{workflow.destinationLocation.name}</span>
              </div>
              <p className="hero-note">
                Optimized for fast warehouse deduction and storefront replenishment.
              </p>
            </div>
          </div>
        </section>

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

            <AdjustmentPanel />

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
        </section>
      </main>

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
    </div>
  )
}

export default App
