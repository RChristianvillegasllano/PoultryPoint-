import { Capacitor, registerPlugin } from '@capacitor/core'
import { AuthApiError, checkAccount } from './authApi'
import type { AuthSession } from './authApi'

export interface DeviceSessionInfo {
  fingerprint: boolean
  locked: boolean
  firstName?: string
}

interface DeviceSessionPlugin {
  info(): Promise<DeviceSessionInfo>
  remember(options: { token: string; expiresAt: number; firstName: string; locked: boolean }): Promise<void>
  restore(options: { fingerprint: boolean }): Promise<{ token?: string; expiresAt?: number }>
  clear(): Promise<void>
}

const device = registerPlugin<DeviceSessionPlugin>('DeviceSession')
export const hasDeviceSession = () => Capacitor.isPluginAvailable('DeviceSession')

export function deviceSessionInfo() {
  return device.info()
}

export function rememberDeviceSession(session: AuthSession, locked: boolean) {
  return device.remember({
    token: session.token,
    expiresAt: Date.parse(session.expires_at),
    firstName: session.user.full_name.trim().split(/\s+/)[0],
    locked,
  })
}

export function clearDeviceSession() {
  return hasDeviceSession() ? device.clear() : Promise.resolve()
}

export async function restoreDeviceSession(fingerprint = false): Promise<AuthSession | null> {
  if (!hasDeviceSession()) return null
  const { token, expiresAt } = await device.restore({ fingerprint })
  if (!token || !expiresAt) return null
  try {
    const user = await checkAccount(token)
    return { user, token, expires_at: new Date(expiresAt).toISOString() }
  } catch (error) {
    if (error instanceof AuthApiError && error.status === 401) {
      await clearDeviceSession()
      return null
    }
    throw error
  }
}
