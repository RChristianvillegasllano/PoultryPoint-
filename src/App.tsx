import { useCallback, useEffect, useRef, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router'
import { Capacitor } from '@capacitor/core'
import { ThemeProvider } from './context/ThemeContext'
import LandingPage from './pages/LandingPage'
import MobileAppView from './pages/MobileAppView'
import PrivacyPolicy from './pages/PrivacyPolicy'
import { accountServiceUnavailable, AuthApiError, checkAccount, logoutAccount, updateAccount } from './data/authApi'
import type { AccountProfileInput, AuthSession } from './data/authApi'
import { cacheDeviceAccount, clearDeviceSession, hasDeviceSession, rememberDeviceSession, restoreDeviceSession } from './data/deviceSession'

function AndroidApp() {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [restoring, setRestoring] = useState(hasDeviceSession)
  const [offline, setOffline] = useState(() => !navigator.onLine)
  const profileRevision = useRef(0)
  const token = session?.token
  const expiresAt = session?.expires_at

  useEffect(() => {
    let mounted = true
    void restoreDeviceSession().then((saved) => {
      if (mounted && saved) {
        setSession(saved.session)
        setOffline(saved.offline)
      }
    }).catch((error: unknown) => {
      if (mounted && accountServiceUnavailable(error)) setOffline(true)
    }).finally(() => {
      if (mounted) setRestoring(false)
    })
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    let active = true
    let checking = false
    const markOffline = () => setOffline(true)
    const clearSession = () => {
      if (!active) return
      setSession((current) => current?.token === token ? null : current)
      void clearDeviceSession().catch(() => {})
    }
    const verify = async () => {
      if (!navigator.onLine) { markOffline(); return }
      if (!token) { setOffline(false); return }
      if (checking || document.visibilityState !== 'visible') return
      if (expiresAt && Date.parse(expiresAt) <= Date.now()) { clearSession(); return }
      checking = true
      const revision = profileRevision.current
      try {
        const user = await checkAccount(token, 4000)
        if (!active || !navigator.onLine) return
        setOffline(false)
        if (revision !== profileRevision.current) return
        setSession((current) => current?.token === token ? { ...current, user } : current)
        void cacheDeviceAccount(token, user).catch(() => {})
      } catch (error) {
        if (!active) return
        if (error instanceof AuthApiError && (error.status === 401 || error.status === 403)) {
          setOffline(!navigator.onLine)
          clearSession()
        } else if (accountServiceUnavailable(error)) markOffline()
      } finally {
        checking = false
      }
    }
    const timeout = expiresAt ? window.setTimeout(clearSession, Math.max(0, Date.parse(expiresAt) - Date.now())) : undefined
    const poll = token ? window.setInterval(verify, 30000) : undefined
    window.addEventListener('offline', markOffline)
    window.addEventListener('online', verify)
    document.addEventListener('visibilitychange', verify)
    return () => {
      active = false
      window.clearTimeout(timeout)
      window.clearInterval(poll)
      window.removeEventListener('offline', markOffline)
      window.removeEventListener('online', verify)
      document.removeEventListener('visibilitychange', verify)
    }
  }, [token, expiresAt])

  function endSession() {
    void clearDeviceSession().catch(() => {})
    if (session) void logoutAccount(session.token).catch(() => {})
    setSession(null)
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

  if (restoring) return <main className="auth-page" aria-busy="true" />

  return (
    <MobileAppView account={session?.user ?? null} offline={offline} onAuthSuccess={startSession}
      onSaveProfile={saveProfile} onSetFingerprint={setFingerprintSignIn} onLogout={endSession} />
  )
}

export default function App() {
  return (
    <ThemeProvider>
      {Capacitor.isNativePlatform() ? <AndroidApp /> : <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>}
    </ThemeProvider>
  )
}
