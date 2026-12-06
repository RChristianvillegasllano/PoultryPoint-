import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router'
import { Capacitor } from '@capacitor/core'
import { ThemeProvider } from './context/ThemeContext'
import LandingPage from './pages/LandingPage'
import MobileAppView from './pages/MobileAppView'
import PrivacyPolicy from './pages/PrivacyPolicy'
import { AuthApiError, checkAccount, logoutAccount, updateAccount } from './data/authApi'
import type { AccountProfileInput, AuthSession } from './data/authApi'
import { clearDeviceSession, hasDeviceSession, restoreDeviceSession } from './data/deviceSession'

function AndroidApp() {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [restoring, setRestoring] = useState(hasDeviceSession)

  useEffect(() => {
    let mounted = true
    void restoreDeviceSession().then((saved) => {
      if (mounted && saved) setSession(saved)
    }).catch(() => {}).finally(() => {
      if (mounted) setRestoring(false)
    })
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    if (!session) return
    const clearSession = () => setSession((current) => current === session ? null : current)
    const timeout = window.setTimeout(clearSession, Math.max(0, Date.parse(session.expires_at) - Date.now()))
    const checkOnReturn = () => {
      if (document.visibilityState !== 'visible') return
      void checkAccount(session.token).catch((error: unknown) => {
        if (error instanceof AuthApiError && error.status === 401) clearSession()
      })
    }
    document.addEventListener('visibilitychange', checkOnReturn)
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', checkOnReturn)
    }
  }, [session])

  function endSession() {
    void clearDeviceSession().catch(() => {})
    if (session) void logoutAccount(session.token).catch(() => {})
    setSession(null)
  }

  async function saveProfile(details: AccountProfileInput) {
    if (!session) throw new Error('Log in to edit your profile.')
    const { token } = session
    try {
      const user = await updateAccount(token, details)
      setSession((current) => current?.token === token ? { ...current, user } : current)
    } catch (error) {
      if (error instanceof AuthApiError && error.status === 401) {
        setSession((current) => current?.token === token ? null : current)
      }
      throw error
    }
  }

  if (restoring) return <main className="auth-page" aria-busy="true" />

  return (
    <MobileAppView account={session?.user ?? null} onAuthSuccess={setSession}
      onSaveProfile={saveProfile} onLogout={endSession} />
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
