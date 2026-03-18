interface StatusBannerProps {
  banner: {
    tone: 'error' | 'warning' | 'info' | 'success'
    title: string
    message: string
  }
}

export function StatusBanner({ banner }: StatusBannerProps) {
  return (
    <section className={`banner ${banner.tone}`} aria-live="polite">
      <h3>{banner.title}</h3>
      <p>{banner.message}</p>
    </section>
  )
}
