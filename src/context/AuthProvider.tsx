import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from './authContextDef'
import { accountServiceUnavailable, AuthApiError, checkAccount, fetchHardwareReading, forgetAccountAccess, loginAccount, logoutAccount, registerAccount, updateAccount } from '../data/authApi'
import type { AccountContact, AccountProfileInput, AuthSession } from '../data/authApi'
import { cacheDeviceAccount, clearDeviceSession, hasDeviceSession, rememberDeviceSession, restoreDeviceSession } from '../data/deviceSession'
import type { DeviceSessionInfo } from '../data/deviceSession'
import { withMinimumDuration } from '../data/loading'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [restoring, setRestoring] = useState(hasDeviceSession)
  const [offline, setOffline] = useState(() => !navigator.onLine)
  const profileRevision = useRef(0)
  const startupRestore = useRef<ReturnType<typeof restoreDeviceSession> | null>(null)
  const loggingOut = useRef(false)
  const token = session?.token
  const expiresAt = session?.expires_at

  useEffect(() => {
    const restore = { active: true }
    startupRestore.current ??= restoreDeviceSession()
    void startupRestore.current.then((saved) => {
      if (restore.active && saved) {
        setSession(saved.session)
        setOffline(saved.offline)
      }
    }).catch((error: unknown) => {
      if (restore.active && accountServiceUnavailable(error)) setOffline(true)
    }).finally(() => {
      if (restore.active) {
        startupRestore.current = null
        setRestoring(false)
      }
    })
    return () => { restore.active = false }
  }, [])

  useEffect(() => {
    const verification = { active: true, pending: false }
    const markOffline = () => setOffline(true)
    const clearSession = () => {
      if (!verification.active || loggingOut.current) return
      if (token) forgetAccountAccess(token)
      setSession((current) => current?.token === token ? null : current)
      void clearDeviceSession().catch(() => {})
    }
    const verify = async () => {
      if (loggingOut.current) return
      if (!navigator.onLine) { markOffline(); return }
      if (!token) { setOffline(false); return }
      if (verification.pending || document.visibilityState !== 'visible') return
      if (expiresAt && Date.parse(expiresAt) <= Date.now()) { clearSession(); return }
      verification.pending = true
      const revision = profileRevision.current
      try {
        const user = await checkAccount(token, 4000)
        if (!verification.active || loggingOut.current || !navigator.onLine) return
        setOffline(false)
        if (revision !== profileRevision.current) return
        setSession((current) => current?.token === token ? { ...current, user } : current)
        void cacheDeviceAccount(token, user).catch(() => {})
      } catch (error) {
        if (!verification.active || loggingOut.current) return
        if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
          setOffline(!navigator.onLine)
          clearSession()
        } else if (accountServiceUnavailable(error)) markOffline()
      } finally {
        verification.pending = false
      }
    }
    const timeout = expiresAt ? window.setTimeout(clearSession, Math.max(0, Date.parse(expiresAt) - Date.now())) : undefined
    const poll = token ? window.setInterval(verify, 30000) : undefined
    window.addEventListener('offline', markOffline)
    window.addEventListener('online', verify)
    document.addEventListener('visibilitychange', verify)
    return () => {
      verification.active = false
      window.clearTimeout(timeout)
      window.clearInterval(poll)
      window.removeEventListener('offline', markOffline)
      window.removeEventListener('online', verify)
      document.removeEventListener('visibilitychange', verify)
    }
  }, [token, expiresAt])

  async function logout() {
    if (loggingOut.current) return
    loggingOut.current = true
    try {
      await withMinimumDuration(() => Promise.allSettled([
        clearDeviceSession(),
        session ? logoutAccount(session.token, 3500) : Promise.resolve(),
      ]))
    } finally {
      setSession((current) => current?.token === token ? null : current)
      loggingOut.current = false
    }
  }

  const startSession = useCallback((next: AuthSession, cached = false) => {
    setSession(next)
    setOffline(cached)
  }, [])

  async function saveProfile(details: AccountProfileInput) {
    if (!session) throw new Error('Log in to edit your profile.')
    if (offline) throw new Error('Reconnect to save profile changes.')
    const { token } = session
    profileRevision.current += 1
    try {
      const user = await updateAccount(token, details)
      profileRevision.current += 1
      setSession((current) => current?.token === token ? { ...current, user } : current)
      void cacheDeviceAccount(token, user).catch(() => {})
    } catch (error) {
      if (error instanceof AuthApiError && error.status === 401) {
        forgetAccountAccess(token)
        setSession((current) => current?.token === token ? null : current)
        void clearDeviceSession().catch(() => {})
      }
      if (accountServiceUnavailable(error)) setOffline(true)
      throw error
    }
  }

  async function setFingerprintSignIn(enabled: boolean) {
    if (!session || Date.parse(session.expires_at) <= Date.now()) throw new Error('Log in again to change fingerprint sign-in.')
    if (enabled) await rememberDeviceSession(session, true)
    else await clearDeviceSession()
  }

  async function checkHardwareReading() {
    if (!session) throw new Error('Log in to check the gateway.')
    return (await fetchHardwareReading(session.token)).reading
  }

  return (
    <AuthContext.Provider value={{
      account: session?.user ?? null, restoring, offline,
      signIn, register: registerAccount, signInWithFingerprint, startSession, saveProfile, setFingerprintSignIn,
      checkHardwareReading, logout,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

// Commit these sessions only after the sign-in screen finishes its transition.
async function signIn(contact: AccountContact, password: string, remember: boolean, deviceInfo: DeviceSessionInfo | null) {
  const session = await loginAccount(contact, password)
  if (deviceInfo?.fingerprint && deviceInfo.locked && deviceInfo.accountId === session.user.id) return session

  await clearDeviceSession().catch(() => {})
  if (remember && deviceInfo) await rememberDeviceSession(session, false).catch(() => {})
  return session
}

function signInWithFingerprint() {
  return restoreDeviceSession(true)
}
