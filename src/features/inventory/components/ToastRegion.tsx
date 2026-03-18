interface Toast {
  id: string
  tone: 'error' | 'warning' | 'info' | 'success'
  title: string
  message: string
}

interface ToastRegionProps {
  toasts: Toast[]
  onDismiss: (id: string) => void
}

export function ToastRegion({ toasts, onDismiss }: ToastRegionProps) {
  return (
    <section className="toast-region" aria-live="polite" aria-label="Notifications">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          className={`toast ${toast.tone}`}
          type="button"
          onClick={() => onDismiss(toast.id)}
        >
          <strong>{toast.title}</strong>
          <p>{toast.message}</p>
        </button>
      ))}
    </section>
  )
}
