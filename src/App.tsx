import { useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router'
import { Capacitor } from '@capacitor/core'
import { ThemeProvider } from './context/ThemeContext'
import AppLayout from './components/layout/AppLayout'
import LandingPage from './pages/LandingPage'
import Home from './pages/Home'
import Monitoring from './pages/Monitoring'
import Alerts from './pages/Alerts'
import Profile from './pages/Profile'
import MobileAppView from './pages/MobileAppView'
import AuthPage from './pages/AuthPage'
import PrivacyPolicy from './pages/PrivacyPolicy'

export default function App() {
  const isNative = Capacitor.isNativePlatform()
  const [isWebSignedIn, setIsWebSignedIn] = useState(false)
  const navigate = useNavigate()

  // On native Android APK, show the mobile companion app
  if (isNative) {
    return (
      <ThemeProvider>
        <MobileAppView />
      </ThemeProvider>
    )
  }

  function startWebSession() {
    setIsWebSignedIn(true)
    navigate('/dashboard', { replace: true })
  }

  function endWebSession() {
    setIsWebSignedIn(false)
    navigate('/login', { replace: true })
  }

  // On Web:
  // "/" shows the marketing and APK download Landing Page
  // "/dashboard", "/monitoring", "/alerts", "/profile" show web dashboard views
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/login" element={isWebSignedIn
          ? <Navigate to="/dashboard" replace />
          : <AuthPage onAuthSuccess={startWebSession} />} />
        <Route element={isWebSignedIn ? <AppLayout /> : <Navigate to="/login" replace />}>
          <Route path="dashboard" element={<Home />} />
          <Route path="monitoring" element={<Monitoring />} />
          <Route path="alerts" element={<Alerts />} />
          <Route path="profile" element={<Profile onLogout={endWebSession} />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  )
}
