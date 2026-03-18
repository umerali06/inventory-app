import { useState } from 'react'
import { submitLogin, verifyTwoFactorCode } from '../../../services/authService'
import type { AppUser, AuthFeedback, AuthStage } from '../../../types/app'

interface AuthFlowProps {
  onAuthenticated: (user: AppUser) => void
}

const initialFeedback: AuthFeedback = {
  tone: 'idle',
  title: 'Secure staff access',
  message: 'Sign in with your staff credentials to continue to the inventory workspace.',
}

export function AuthFlow({ onAuthenticated }: AuthFlowProps) {
  const [stage, setStage] = useState<AuthStage>('login')
  const [email, setEmail] = useState('ops@shopline-demo.com')
  const [password, setPassword] = useState('shopline123')
  const [code, setCode] = useState('246810')
  const [feedback, setFeedback] = useState<AuthFeedback>(initialFeedback)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleLogin() {
    setIsSubmitting(true)
    setFeedback({
      tone: 'loading',
      title: 'Checking credentials',
      message: 'Validating account details before 2FA verification.',
    })

    try {
      const result = await submitLogin(email, password)

      if (!result.success) {
        setFeedback({
          tone: 'error',
          title: 'Invalid login',
          message: result.message,
        })
        return
      }

      setStage('verification')
      setFeedback({
        tone: 'success',
        title: 'Login accepted',
        message: result.message,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleVerification() {
    setIsSubmitting(true)
    setFeedback({
      tone: 'loading',
      title: 'Verifying code',
      message: 'Checking your Google Authenticator code.',
    })

    try {
      const result = await verifyTwoFactorCode(code)

      if (!result.success || !result.user) {
        setFeedback({
          tone: 'error',
          title: 'Invalid verification code',
          message: result.message,
        })
        return
      }

      setFeedback({
        tone: 'success',
        title: 'Access granted',
        message: result.message,
      })
      window.setTimeout(() => onAuthenticated(result.user!), 320)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="app-bg app-bg-left" />
      <div className="app-bg app-bg-right" />

      <main className="auth-layout">
        <section className="auth-copy card">
          <p className="eyebrow">Shopline Inventory Automation</p>
          <h1>Warehouse stock movement made fast.</h1>
          <p className="lead">
            Staff can scan books continuously, batch quantity changes, and confirm inventory updates
            in one action.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature">
              <span className="metric-label">Batch deduction</span>
              <strong>Default warehouse-to-store workflow</strong>
            </div>
            <div className="auth-feature">
              <span className="metric-label">2FA security</span>
              <strong>Google Authenticator verification</strong>
            </div>
            <div className="auth-feature">
              <span className="metric-label">Phase 2 ready</span>
              <strong>Frontend structure prepared for API integration</strong>
            </div>
          </div>
        </section>

        <section className="auth-panel card">
          <div className="auth-panel-head">
            <p className="section-kicker">{stage === 'login' ? 'Staff login' : '2FA verification'}</p>
            <h2>{stage === 'login' ? 'Sign in to continue' : 'Enter your 6-digit code'}</h2>
          </div>

          {stage === 'login' ? (
            <div className="auth-form">
              <label className="field">
                <span className="field-label">Email</span>
                <input
                  className="field-control"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>

              <label className="field">
                <span className="field-label">Password</span>
                <input
                  className="field-control"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>

              <button className="button primary auth-submit" type="button" disabled={isSubmitting} onClick={() => void handleLogin()}>
                {isSubmitting ? 'Signing in...' : 'Login'}
              </button>
            </div>
          ) : (
            <div className="auth-form">
              <label className="field">
                <span className="field-label">Google Authenticator code</span>
                <input
                  className="field-control auth-code-input"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                />
              </label>

              <div className="auth-inline-actions">
                <button className="button secondary" type="button" onClick={() => setStage('login')}>
                  Back
                </button>
                <button className="button primary" type="button" disabled={isSubmitting} onClick={() => void handleVerification()}>
                  {isSubmitting ? 'Verifying...' : 'Verify code'}
                </button>
              </div>
            </div>
          )}

          <div className={`auth-feedback ${feedback.tone}`}>
            <strong>{feedback.title}</strong>
            <p>{feedback.message}</p>
          </div>

          <div className="auth-demo-note">
            Demo credentials: <strong>ops@shopline-demo.com</strong> / <strong>shopline123</strong>
            {' | '}2FA code: <strong>246810</strong>
          </div>
        </section>
      </main>
    </div>
  )
}
