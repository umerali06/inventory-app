import type { AppUser, AuthResult } from '../types/app'

const mockUser: AppUser = {
  id: 'user-1',
  name: 'Ayesha Khan',
  email: 'ops@shopline-demo.com',
  role: 'Operations Lead',
  storeName: 'Shopline Central Store',
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

export async function submitLogin(email: string, password: string): Promise<AuthResult> {
  await wait(700)

  if (email.trim().toLowerCase() !== mockUser.email || password !== 'shopline123') {
    return {
      success: false,
      requiresTwoFactor: false,
      message: 'Invalid email or password. Use ops@shopline-demo.com / shopline123 for the mock flow.',
    }
  }

  return {
    success: true,
    requiresTwoFactor: true,
    message: 'Credentials accepted. Enter the 6-digit Google Authenticator code.',
  }
}

export async function verifyTwoFactorCode(code: string): Promise<AuthResult> {
  await wait(680)

  if (code.trim() !== '246810') {
    return {
      success: false,
      requiresTwoFactor: true,
      message: 'Invalid verification code. Use 246810 for the mock 2FA flow.',
    }
  }

  return {
    success: true,
    requiresTwoFactor: false,
    sessionToken: 'mock-session-token',
    user: mockUser,
    message: 'Verification successful. Redirecting to the inventory workspace.',
  }
}
