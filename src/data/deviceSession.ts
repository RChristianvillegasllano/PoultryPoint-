import { Capacitor, registerPlugin } from '@capacitor/core'
import { accountServiceUnavailable, AuthApiError, checkAccount } from './authApi'
import type { Account, AuthSession } from './authApi'

export interface DeviceSessionInfo {
  fingerprint: boolean
  locked: boolean
  firstName?: string
  accountId?: number
}

interface DeviceSessionPlugin {
  info(): Promise<DeviceSessionInfo>
  remember(options: { token: string; expiresAt: number; firstName: string; account: Account; locked: boolean }): Promise<void>
  restore(options: { fingerprint: boolean }): Promise<{ token?: string; expiresAt?: number; account?: Account }>
  cacheAccount(options: { token: string; account: Account; firstName: string }): Promise<void>
  clear(): Promise<void>
}

export interface RestoredDeviceSession {
  session: AuthSession
  offline: boolean
}

const device = registerPlugin<DeviceSessionPlugin>('DeviceSession')
export const hasDeviceSession = () => Capacitor.isPluginAvailable('DeviceSession')
const firstName = (account: Account) => account.full_name.trim().split(/\s+/)[0]

export function deviceSessionInfo() {
  return device.info()
}

export function rememberDeviceSession(session: AuthSession, locked: boolean) {
  return device.remember({
    token: session.token,
    expiresAt: Date.parse(session.expires_at),
    firstName: firstName(session.user),
    account: session.user,
    locked,
  })
}

export function cacheDeviceAccount(token: string, account: Account) {
  if (!hasDeviceSession()) return Promise.resolve()
  return device.cacheAccount({ token, account, firstName: firstName(account) })
}

export function clearDeviceSession() {
  return hasDeviceSession() ? device.clear() : Promise.resolve()
}

export function fingerprintCanceled(error: unknown) {
  return error !== null && typeof error === 'object' && 'code' in error && error.code === 'FINGERPRINT_CANCELED'
}

export async function restoreDeviceSession(fingerprint = false): Promise<RestoredDeviceSession | null> {
  if (!hasDeviceSession()) return null
  const { token, expiresAt, account } = await device.restore({ fingerprint })
  if (!token || !expiresAt || expiresAt <= Date.now()) return null
  const expires_at = new Date(expiresAt).toISOString()
  const cached = account ? { session: { user: account, token, expires_at }, offline: true } : null
  if (!navigator.onLine) {
    if (cached) return cached
    throw new AuthApiError(0, 'Connect once to refresh this saved session for offline access.')
  }
  try {
    const user = await checkAccount(token, 4000)
    if (expiresAt <= Date.now()) return null
    await cacheDeviceAccount(token, user).catch(() => {})
    return { session: { user, token, expires_at }, offline: false }
  } catch (error) {
    if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
      await clearDeviceSession()
      return null
    }
    if (cached && expiresAt > Date.now() && accountServiceUnavailable(error)) return cached
    throw error
  }
}
